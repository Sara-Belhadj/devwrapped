const { Router } = require('express');

const router = Router();

router.get('/internships', async (req, res) => {
    try {
        const offers = await req.app.locals.db.collection('internships').find().toArray();
        return res.json(offers);
    } catch {
        return res.status(500).json({ error: 'Could not load internship offers.' });
    }
});

router.get('/internships/matches/:username', async (req, res) => {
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

        const offers = await req.app.locals.db.collection('internships').find().toArray();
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

module.exports = router;
