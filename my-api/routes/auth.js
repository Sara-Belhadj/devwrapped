const { Router } = require('express');
const argon2 = require('argon2');
const { ObjectId } = require('mongodb');
const { apiError, invalidFields } = require('../validation');

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const githubUsernamePattern = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;

router.post('/auth/login', async (req, res, next) => {
    const { email, password } = req.body ?? {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const fields = {};

    if (!emailPattern.test(normalizedEmail)) {
        fields.email = 'Enter a valid email address.';
    }

    if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
        fields.password = 'Enter a password of 1 to 128 characters.';
    }

    if (Object.keys(fields).length > 0) {
        return invalidFields(res, fields);
    }

    try {
        const user = await req.app.locals.db.collection('users').findOne({
            email: normalizedEmail,
        });

        if (!user || !(await argon2.verify(user.passwordHash, password))) {
            return apiError(res, 401, 'Invalid email or password.');
        }

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.userId = user._id.toString();
            req.session.save((saveError) => {
                if (saveError) return next(saveError);
                return res.json({ id: req.session.userId, email: user.email });
            });
        });
    } catch (error) {
        return next(error);
    }
});

router.get('/auth/me', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return apiError(res, 401, 'Sign in first.');

    try {
        const user = await req.app.locals.db.collection('users').findOne(
            { _id: new ObjectId(userId) },
            { projection: { username: 1, email: 1, githubUsername: 1 } },
        );

        if (!user) return apiError(res, 401, 'Sign in first.');

        res.set('Cache-Control', 'no-store');
        return res.json({
            id: userId,
            username: user.username,
            email: user.email,
            githubUsername: user.githubUsername,
        });
    } catch (error) {
        return next(error);
    }
});

router.post('/auth/logout', (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie('connect.sid', { path: '/' });
        return res.sendStatus(204);
    });
});

router.post('/auth/register', async (req, res) => {
    const { email, password, username, githubUsername } = req.body ?? {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const displayName = typeof username === 'string' ? username.trim() : '';
    const githubLogin = typeof githubUsername === 'string' ? githubUsername.trim() : '';
    const fields = {};

    if (!emailPattern.test(normalizedEmail)) {
        fields.email = 'Enter a valid email address.';
    }

    if (typeof password !== 'string' || password.length < 15 || password.length > 128) {
        fields.password = 'Enter a password of 15 to 128 characters.';
    }

    if (username !== undefined && (!displayName || displayName.length > 40)) {
        fields.username = 'Enter a username of 1 to 40 characters.';
    }

    if (githubUsername !== undefined && !githubUsernamePattern.test(githubLogin)) {
        fields.githubUsername = 'Enter a valid GitHub username.';
    }

    if (Object.keys(fields).length > 0) {
        return invalidFields(res, fields);
    }

    try {
        const passwordHash = await argon2.hash(password);
        const result = await req.app.locals.db.collection('users').insertOne({
            email: normalizedEmail,
            passwordHash,
            ...(displayName && { username: displayName }),
            ...(githubLogin && { githubUsername: githubLogin }),
        });

        return res.status(201).json({ id: result.insertedId, email: normalizedEmail });
    } catch (error) {
        if (error.code === 11000) {
            return apiError(res, 409, 'An account already uses that email.', {
                email: 'This email is already registered.',
            });
        }

        return apiError(res, 500, 'Could not create the account.');
    }
});

module.exports = router;