const express = require("express");
const app = express();
app.use(express.json());
const argon2 = require('argon2');

//connect Express to MongoDB
require('dotenv').config();
const { MongoClient } = require('mongodb');


app.get("/", (req, res) => {
    res.send("DevWrapped API is running!");
});


async function startServer() {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();

    app.locals.db = client.db('devwrapped');
    await app.locals.db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('Connected to MongoDB');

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
    const { email, password } = req.body ?? {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== 'string' || password.length < 15 || password.length > 128) {
        return res.status(400).json({
            error: 'Enter a valid email and a password with 15 to 128 characters.',
        });
    }
    try {
        const passwordHash = await argon2.hash(password);
        const result = await app.locals.db.collection('users').insertOne({
            email: normalizedEmail,
            passwordHash,
        });
        return res.status(201).json({ id: result.insertedId, email: normalizedEmail });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'An account already uses that email.' });
        }
        return res.status(500).json({ error: 'Could not create the account.' });
    }
});

startServer().catch((error) => {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
});

