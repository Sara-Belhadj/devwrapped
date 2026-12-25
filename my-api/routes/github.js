const { Router } = require('express');
const { apiError, invalidFields } = require('../validation');
const router = Router();

router.get('/github/users/:username', async (req, res) => {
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

router.get('/github/users/:username/contributions', async (req, res) => {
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

router.get('/github/users/:username/languages', async (req, res) => {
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

module.exports = router;
