require('dotenv').config();

const express = require('express');
const argon2 = require('argon2');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        dbName: 'devwrapped',
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
    },
}));



app.get("/", (req, res) => {
    res.send("DevWrapped API is running!");
});


app.post('/api/auth/login', async (req, res, next) => {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string' ||
        password.length > 128) {
        return res.status(400).json({ error: 'Enter a valid email and password.' });
    }
    try {
        const user = await app.locals.db.collection('users').findOne({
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

app.get('/api/recaps', async (req, res) => {
    const ownerId = req.session.userId;
    if (!ownerId) {
        return res.status(401).json({ error: 'Sign in first.' });
    }
    try {
        const recaps = await app.locals.db.collection('recaps')
            .find({ ownerId })
            .sort({ createdAt: -1 })
            .toArray();

        return res.json(recaps);
    } catch {
        return res.status(500).json({ error: 'Could not load saved recaps.' });
    }
});

app.get('/api/auth/me', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const user = await app.locals.db.collection('users').findOne(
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

app.get('/api/internship-bookmarks', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const user = await app.locals.db.collection('users').findOne(
            { _id: new ObjectId(userId) },
            { projection: { internshipBookmarks: 1 } },
        );
        if (!user) return res.status(401).json({ error: 'Sign in first.' });

        const offers = await app.locals.db.collection('internships')
            .find({ _id: { $in: user.internshipBookmarks ?? [] } })
            .toArray();

        res.set('Cache-Control', 'no-store');
        return res.json(offers);
    } catch (error) {
        return next(error);
    }
});

app.put('/api/internship-bookmarks/:id', async (req, res, next) => {
    const userId = req.session.userId;
    if (!userId) return res.status(401).json({ error: 'Sign in first.' });

    try {
        const { id } = req.params;
        const offer = await app.locals.db.collection('internships').findOne({ _id: id });
        if (!offer) return res.status(404).json({ error: 'Offer not found.' });

        const result = await app.locals.db.collection('users').updateOne(
            { _id: new ObjectId(userId) },
            { $addToSet: { internshipBookmarks: id } },
        );
        if (!result.matchedCount) return res.status(401).json({ error: 'Sign in first.' });

        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
});

app.post('/api/auth/logout', (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie('connect.sid', { path: '/' });
        return res.sendStatus(204);
    });
});

async function startServer() {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();

    app.locals.db = client.db('devwrapped');
    await app.locals.db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('Connected to MongoDB');

    const sampleOffers = [
    { _id: 'web-intern', title: 'Web Developer Intern', technologies: ['JavaScript', 'Vue', 'HTML'] },
    { _id: 'backend-intern', title: 'Back-End Developer Intern', technologies: ['JavaScript', 'Node.js', 'MongoDB'] },
    { _id: 'mobile-intern', title: 'iOS Developer Intern', technologies: ['Swift', 'SwiftUI'] },
    { _id: 'nom-entreprise-stage-01', title: 'Titre exact du stage', company: 'Nom de l’entreprise', location: 'Ville ou télétravail', technologies: ['JavaScript', 'Vue'], url: 'https://lien-original-de-lannonce',},
];

await app.locals.db.collection('internships').bulkWrite(
    sampleOffers.map((offer) => {
        const { _id, ...details } = offer;
        return {
            updateOne: {
                filter: { _id },
                update: { $setOnInsert: details },
                upsert: true,
            },
        };
    }),
);

    app.listen(3000, () => {
        console.log('Server running on port 3000');
    });
}


// Echo the username until the GitHub API is connected.
app.get('/api/github/users/:username', async (req, res) => {
    const username = req.params.username;
    const githubUrl = `https://api.github.com/users/${username}`;
    const response = await fetch(githubUrl);

    if (response.status === 404) {
        return res.status(404).json({ error: 'GitHub user not found' });
    }
    if (!response.ok) {
        return res.status(502).json({ error: 'GitHub could not return the profile' });
    }

    const profile = await response.json();

    res.json({
        login: profile.login,
        avatar_url: profile.avatar_url,
        html_url: profile.html_url,
    });
});

app.post('/api/auth/register', async (req, res) => {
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
        const result = await app.locals.db.collection('users').insertOne({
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

app.post('/api/recaps', async (req, res) => {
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
        const result = await app.locals.db.collection('recaps').insertOne(recap);
        return res.status(201).json({ id: result.insertedId, githubUsername: username });
    } catch {
        return res.status(500).json({ error: 'Could not save the recap.' });
    }
});


app.put('/api/recaps/:id', async (req, res) => {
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
        const recaps = app.locals.db.collection('recaps');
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

app.delete('/api/recaps/:id', async (req, res) => {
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
        const recaps = app.locals.db.collection('recaps');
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

app.get('/api/internships', async (req, res) => {
    try {
        const offers = await app.locals.db.collection('internships').find().toArray();
        return res.json(offers);
    } catch {
        return res.status(500).json({ error: 'Could not load internship offers.' });
    }
});

app.get('/api/internships/matches/:username', async (req, res) => {
    const { username } = req.params;

    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
        return res.status(400).json({ error: 'Enter a valid GitHub username.' });
    }

    try {
        const url = `https://api.github.com/users/${username}/repos?per_page=100`;
        const response = await fetch(url);

        if (response.status === 404) {
            return res.status(404).json({ error: 'GitHub user not found.' });
        }
        if (!response.ok) {
            return res.status(502).json({ error: 'Could not load GitHub repositories.' });
        }

        const repositories = await response.json();
        const languages = new Set(
            repositories
                .map((repo) => repo.language)
                .filter((language) => typeof language === 'string')
                .map((language) => language.toLowerCase()),
        );

        const offers = await app.locals.db.collection('internships').find().toArray();
        const matches = offers.map((offer) => ({
            ...offer,
            matchedTechnologies: offer.technologies.filter(
                (technology) => languages.has(technology.toLowerCase()),
            ),
        }));

        matches.sort((a, b) => b.matchedTechnologies.length - a.matchedTechnologies.length);
        return res.json(matches);
    } catch {
        return res.status(500).json({ error: 'Could not match internship offers.' });
    }
});


app.get('/api/github/users/:username/contributions', async (req, res) => {
    const { username } = req.params;
    const year = Number(req.query.year);
    const now = new Date();

    if (!Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear()) {
        return res.status(400).json({ error: 'Enter a valid year.' });
    }

    if (!process.env.GITHUB_TOKEN) {
        return res.status(503).json({ error: 'GitHub token is not configured.' });
    }

    const from = new Date(Date.UTC(year, 0, 1)).toISOString();
    const endOfYear = Date.UTC(year + 1, 0, 1) - 1;
    const to = new Date(Math.min(endOfYear, now.getTime())).toISOString();

    const query = `
        query ($username: String!, $from: DateTime!, $to: DateTime!) {
            user(login: $username) {
                contributionsCollection(from: $from, to: $to) {
                    contributionCalendar {
                        totalContributions
                        weeks {
                            contributionDays {
                                date
                                contributionCount
                            }
                        }
                    }
                }
            }
        }
    `;

    try {
        const response = await fetch('https://api.github.com/graphql', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query, variables: { username, from, to } }),
        });

        if (!response.ok) {
            return res.status(502).json({ error: 'GitHub could not return contributions.' });
        }

        const result = await response.json();
        console.log('GitHub contributions:', {
            username,
            from,
            to,
            total: result.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions,
            errors: result.errors?.map((error) => error.message),
        });
        const total = result.data?.user?.contributionsCollection
            ?.contributionCalendar?.totalContributions;

        if (typeof total !== 'number') {
            return res.status(502).json({ error: 'GitHub did not return a contribution total.' });
        }

        const calendar = result.data.user.contributionsCollection.contributionCalendar;
        const monthlyContributions = Array.from({ length: 12 }, (_, index) => ({
            month: index + 1,
            count: 0,
        }));

        for (const week of calendar.weeks) {
            for (const day of week.contributionDays) {
                if (day.date.slice(0, 4) !== String(year)) continue;

                const monthIndex = Number(day.date.slice(5, 7)) - 1;
                monthlyContributions[monthIndex].count += day.contributionCount;
            }
        }

        return res.json({ username, year, totalContributions: total, monthlyContributions, });
    } catch {
        return res.status(502).json({ error: 'Could not reach the GitHub API.' });
    }
});

app.get('/api/github/users/:username/languages', async (req, res) => {
    const { username } = req.params;

    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
        return res.status(400).json({ error: 'Enter a valid GitHub username.' });
    }

    const user = encodeURIComponent(username);
    const headers = { Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const signal = AbortSignal.timeout(12000);

    try {
        const repoResponse = await fetch(
            `https://api.github.com/users/${user}/repos?type=owner&sort=pushed&direction=desc&per_page=30`,
            { headers, signal },
        );

        if (repoResponse.status === 404) {
            return res.status(404).json({ error: 'GitHub user not found.' });
        }
        if (!repoResponse.ok) throw new Error('Repository lookup failed.');

        const repos = (await repoResponse.json())
            .filter((repo) => !repo.fork && !repo.private)
            .slice(0, 12);

        const totals = new Map();
        let totalBytes = 0;

        // Fetch in small batches so a profile lookup doesn't send a burst of requests.
        for (let index = 0; index < repos.length; index += 4) {
            const batch = repos.slice(index, index + 4);
            const languageMaps = await Promise.all(batch.map(async (repo) => {
                const name = encodeURIComponent(repo.name);
                const response = await fetch(
                    `https://api.github.com/repos/${user}/${name}/languages`,
                    { headers, signal },
                );
                if (!response.ok) throw new Error('Language lookup failed.');
                return response.json();
            }));
            for (const languages of languageMaps) {
                for (const [name, bytes] of Object.entries(languages)) {
                    if (typeof bytes !== 'number' || bytes <= 0) continue;
                    totals.set(name, (totals.get(name) ?? 0) + bytes);
                    totalBytes += bytes;
                }
            }
        }
        const languages = [...totals.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .slice(0, 5)
            .map(([name, bytes]) => ({
                name,
                percentage: (bytes / totalBytes) * 100,
            }));

        return res.json({ languages, repositoryCount: repos.length });
    } catch {
        return res.status(502).json({ error: 'Could not load GitHub language data.' });
    }
});

startServer().catch((error) => {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
});

