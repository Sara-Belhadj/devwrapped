const { Router } = require('express');
const { apiError, invalidFields } = require('../validation');

const router = Router();
const githubUsernamePattern = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;

router.get('/internships', async (req, res) => {
    try {
        const offers = await req.app.locals.db.collection('internships')
            .find()
            .toArray();

        return res.json(offers);
    } catch {
        return apiError(res, 500, 'Could not load internship offers.');
    }
});

router.get('/internships/matches/:username', async (req, res) => {
    const { username } = req.params;

    if (!githubUsernamePattern.test(username)) {
        return invalidFields(res, {
            username: 'Enter a valid GitHub username.',
        });
    }

    try {
        const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`;
        const response = await fetch(url, {
            headers: process.env.GITHUB_TOKEN
                ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
                : {},
            signal: AbortSignal.timeout(12000),
        });

        if (response.status === 404) {
            return apiError(res, 404, 'GitHub user not found.');
        }

        if (!response.ok) {
            return apiError(res, 502, 'Could not load GitHub repositories.');
        }
        const repositories = await response.json();
        const languages = new Set(
            repositories
                .map((repo) => repo.language)
                .filter((language) => typeof language === 'string')
                .map((language) => language.toLowerCase()),
        );
        const offers = await req.app.locals.db.collection('internships')
            .find()
            .toArray();
        const matches = offers.map((offer) => ({
            ...offer,
            matchedTechnologies: offer.technologies.filter(
                (technology) => languages.has(technology.toLowerCase()),
            ),
        }));
        matches.sort((a, b) => b.matchedTechnologies.length - a.matchedTechnologies.length);
        return res.json(matches);
    } catch {
        return apiError(res, 500, 'Could not match internship offers.');
    }
});

module.exports = router;