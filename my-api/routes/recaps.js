const { Router } = require('express');
const { ObjectId } = require('mongodb');

const router = Router();

router.get('/recaps', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return res.status(401).json({ error: 'Sign in first.' });
    }
    try {
        const recaps = await req.app.locals.db.collection('recaps')
            .find({ ownerId })
            .sort({ createdAt: -1 })
            .toArray();

        return res.json(recaps);
    } catch {
        return res.status(500).json({ error: 'Could not load saved recaps.' });
    }
});

router.post('/recaps', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return res.status(401).json({ error: 'Sign in first.' });
    }

    const { githubUsername } = req.body ?? {};
    const username = typeof githubUsername === 'string' ? githubUsername.trim() : '';

    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
        return res.status(400).json({
            errors: { githubUsername: 'Enter a valid GitHub username.' },
        });
    }
    try {
        const recap = { ownerId, githubUsername: username, createdAt: new Date() };
        const result = await req.app.locals.db.collection('recaps').insertOne(recap);
        return res.status(201).json({ id: result.insertedId, githubUsername: username });
    } catch {
        return res.status(500).json({ error: 'Could not save the recap.' });
    }
});

router.put('/recaps/:id', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return res.status(401).json({ error: 'Sign in first.' });
    }
    const { id } = req.params;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';

    if (!/^[a-f\d]{24}$/i.test(id) || !title || title.length > 80) {
        return res.status(400).json({ error: 'Provide a valid recap ID and a title of 1 to 80 characters.' });
    }
    try {
        const _id = new ObjectId(id);
        const recaps = req.app.locals.db.collection('recaps');
        const result = await recaps.updateOne({ _id, ownerId }, { $set: { title } });

        if (result.matchedCount === 0) {
            const recap = await recaps.findOne({ _id });
            return recap
                ? res.status(403).json({ error: 'You can only rename your own recaps.' })
                : res.status(404).json({ error: 'Recap not found.' });
        }
        return res.json({ id, title });
    } catch (error) {
        console.error('Rename recap failed:', error);
        return res.status(500).json({ error: 'Could not rename the recap.' });
    }
});

router.delete('/recaps/:id', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return res.status(401).json({ error: 'Sign in first.' });
    }

    const { id } = req.params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
        return res.status(400).json({ error: 'Provide a valid recap ID.' });
    }

    try {
        const _id = new ObjectId(id);
        const recaps = req.app.locals.db.collection('recaps');
        const result = await recaps.deleteOne({ _id, ownerId });

        if (result.deletedCount === 0) {
            const recap = await recaps.findOne({ _id });
            return recap
                ? res.status(403).json({ error: 'You can only delete your own recaps.' })
                : res.status(404).json({ error: 'Recap not found.' });
        }

        return res.json({ id, deleted: true });
    } catch (error) {
        console.error('Delete recap failed:', error);
        return res.status(500).json({ error: 'Could not delete the recap.' });
    }
});

module.exports = router;
