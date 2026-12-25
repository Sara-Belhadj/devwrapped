const { Router } = require('express');
const { ObjectId } = require('mongodb');
const { apiError, invalidFields } = require('../validation');

const router = Router();

router.get('/internship-bookmarks', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return apiError(res, 401, 'Sign in first.');

    try {
        const user = await req.app.locals.db.collection('users').findOne(
            { _id: new ObjectId(userId) },
            { projection: { internshipBookmarks: 1 } },
        );

        if (!user) return apiError(res, 401, 'Sign in first.');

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
    if (!userId) return apiError(res, 401, 'Sign in first.');

    const { id } = req.params;

    if (!/^[a-z0-9-]{1,80}$/i.test(id)) {
        return invalidFields(res, { id: 'Provide a valid internship ID.' });
    }
    try {
        const offer = await req.app.locals.db.collection('internships').findOne({
            _id: id,
        });

        if (!offer) return apiError(res, 404, 'Offer not found.');
        const result = await req.app.locals.db.collection('users').updateOne(
            { _id: new ObjectId(userId) },
            { $addToSet: { internshipBookmarks: id } },
        );
        if (!result.matchedCount) return apiError(res, 401, 'Sign in first.');

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
});

router.delete('/internship-bookmarks/:id', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return apiError(res, 401, 'Sign in first.');

    try {
        const result = await req.app.locals.db.collection('users').updateOne(
            { _id: new ObjectId(userId) },
            { $pull: { internshipBookmarks: req.params.id } },
        );
        if (!result.matchedCount) return apiError(res, 401, 'Sign in first.');

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
});

module.exports = router;