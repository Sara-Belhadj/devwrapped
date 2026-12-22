const express = require("express");
const app = express();

app.get("/", (req, res) => {
    res.send("DevWrapped API is running!");
});

app.listen(3000, () => {
    console.log("Server running on port");
});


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
    res.json({ login: profile.login });
});