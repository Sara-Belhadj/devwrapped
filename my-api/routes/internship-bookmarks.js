const { Router } = require('express');
const { ObjectId } = require('mongodb');

const router = Router();

router.get('/internship-bookmarks', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const user = await req.app.locals.db.collection('users').findOne(
            { _id: new ObjectId(userId) },
            { projection: { internshipBookmarks: 1 } },
        );
        if (!user) return res.status(401).json({ error: 'Sign in first.' });

        const offers = await req.app.locals.db.collection('internships')
            .find({ _id: { $in: user.internshipBookmarks ?? [] } })
            .toArray();

        res.set('Cache-Control', 'no-store');
        return res.json(offers);
    } catch (error) {
        return next(error);
    }
});

router.put('/internship-bookmarks/:id', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const { id } = req.params;
        const offer = await req.app.locals.db.collection('internships').findOne({ _id: id });
        if (!offer) return res.status(404).json({ error: 'Offer not found.' });

        const result = await req.app.locals.db.collection('users').updateOne(
            { _id: new ObjectId(userId) },
            { $addToSet: { internshipBookmarks: id } },
        );
        if (!result.matchedCount) return res.status(401).json({ error: 'Sign in first.' });

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
