const { Router } = require('express');
const argon2 = require('argon2');
const { ObjectId } = require('mongodb');

const router = Router();

router.post('/auth/login', async (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string' ||
        password.length > 128) {
        return res.status(400).json({ error: 'Enter a valid email and password.' });
    }
    try {
        const user = await req.app.locals.db.collection('users').findOne({
            email: email.trim().toLowerCase(),
        });
        if (!user || !(await argon2.verify(user.passwordHash, password))) {
            return res.status(401).json({ error: 'Invalid email or password.' });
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
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const user = await req.app.locals.db.collection('users').findOne(
            { _id: new ObjectId(userId) },
            { projection: { username: 1, email: 1, githubUsername: 1 } },
        );

        if (!user) return res.status(401).json({ error: 'Sign in first.' });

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

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== 'string' || password.length < 15 || password.length > 128) {
        return res.status(400).json({
            error: 'Enter a valid email and a password with 15 to 128 characters.',
        });
    }

    if (username !== undefined && (!displayName || displayName.length > 40)) {
        return res.status(400).json({ error: 'Enter a username of 1 to 40 characters.' });
    }
    if (githubUsername !== undefined && !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(githubLogin)) {
        return res.status(400).json({ error: 'Enter a valid GitHub username.' });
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
            return res.status(409).json({ error: 'An account already uses that email.' });
        }
        return res.status(500).json({ error: 'Could not create the account.' });
    }
});

module.exports = router;
