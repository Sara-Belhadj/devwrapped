const express = require("express");
const app = express();

app.get("/", (req, res) => {
    res.send("DevWrapped API is running!");
});

app.listen(3000, () => {
    console.log("Server running on port");
});


// Echo the username until the GitHub API is connected.
app.get('/api/github/users/:username', (req, res)=> {
    const username = req.params.username
    res.json({ username: username })
});