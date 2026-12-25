const { Router } = require('express');
const { ObjectId } = require('mongodb');
const { apiError, invalidFields } = require('../validation');

const router = Router();

router.get('/recaps', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return apiError(res, 401, 'Sign in first.');
    }
    try {
        const recaps = await req.app.locals.db.collection('recaps')
            .find({ ownerId })
            .sort({ createdAt: -1 })
            .toArray();

        return res.json(recaps);
    } catch {
        return apiError(res, 500, 'Could not load saved recaps.');
    }
});

router.post('/recaps', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return apiError(res, 401, 'Sign in first.');
    }

    const { githubUsername } = req.body ?? {};
    const username = typeof githubUsername === 'string' ? githubUsername.trim() : '';

    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
        return invalidFields(res, {
            githubUsername: 'Enter a valid GitHub username.',
        }); 
    }
    try {
        const recap = { ownerId, githubUsername: username, createdAt: new Date() };
        const result = await req.app.locals.db.collection('recaps').insertOne(recap);
        return res.status(201).json({ id: result.insertedId, githubUsername: username });
    } catch {
        return apiError(res, 500, 'Could not save the recap.');
    }
});

router.put('/recaps/:id', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return apiError(res, 401, 'Sign in first.');
    }
    const { id } = req.params;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const fields = {};

    if (!/^[a-f\d]{24}$/i.test(id)) {
        fields.id = 'Provide a valid recap ID.';
    }

    if (!title || title.length > 80) {
        fields.title = 'Enter a title of 1 to 80 characters.';
    }

    if (Object.keys(fields).length > 0) {
        return invalidFields(res, fields);
    }
    try {
        const _id = new ObjectId(id);
        const recaps = req.app.locals.db.collection('recaps');
        const result = await recaps.updateOne({ _id, ownerId }, { $set: { title } });

        if (result.matchedCount === 0) {
            const recap = await recaps.findOne({ _id });
            return recap
                ? apiError(res, 403, 'You can only rename your own recaps.')
                : apiError(res, 404, 'Recap not found.');
        }
        return res.json({ id, title });
    } catch (error) {
        console.error('Rename recap failed:', error);
        return apiError(res, 500, 'Could not rename the recap.');
    }
});

router.delete('/recaps/:id', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return apiError(res, 401, 'Sign in first.');
    }

    const { id } = req.params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
        return invalidFields(res, {
            id: 'Provide a valid recap ID.',
        });
    }

    try {
        const _id = new ObjectId(id);
        const recaps = req.app.locals.db.collection('recaps');
        const result = await recaps.deleteOne({ _id, ownerId });

        if (result.deletedCount === 0) {
            const recap = await recaps.findOne({ _id });
            return recap
                ? apiError(res, 403, 'You can only delete your own recaps.')
                : apiError(res, 404, 'Recap not found.');
        }

        return res.json({ id, deleted: true });
    } catch (error) {
        console.error('Delete recap failed:', error);
        return apiError(res, 500, 'Could not delete the recap.');
    }
});

module.exports = router;
