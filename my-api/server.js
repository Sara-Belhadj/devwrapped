const express = require("express");
const app = express();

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

startServer().catch((error) => {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
});