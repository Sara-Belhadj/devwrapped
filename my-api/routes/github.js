const { Router } = require('express');
const { apiError, invalidFields } = require('../validation');

const router = Router();
const githubUsernamePattern = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;

router.get('/github/users/:username', async (req, res) => {
    const { username } = req.params;

    if (!githubUsernamePattern.test(username)) {
        return invalidFields(res, { username: 'Enter a valid GitHub username.' });
    }

    try {
        const user = encodeURIComponent(username);
        const response = await fetch(`https://api.github.com/users/${user}`, {
            headers: process.env.GITHUB_TOKEN
                ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
                : {},
            signal: AbortSignal.timeout(12000),
        });

        if (response.status === 404) {
            return apiError(res, 404, 'GitHub user not found.');
        }

        if (!response.ok) {
            return apiError(res, 502, 'GitHub could not return the profile.');
        }

        const profile = await response.json();

        return res.json({
            login: profile.login,
            avatar_url: profile.avatar_url,
            html_url: profile.html_url,
        });
    } catch {
        return apiError(res, 502, 'Could not load the GitHub profile.');
    }
});

router.get('/github/users/:username/contributions', async (req, res) => {
    const { username } = req.params;
    const yearText = req.query.year;
    const year = typeof yearText === 'string' && /^\d{4}$/.test(yearText)
        ? Number(yearText)
        : NaN;
    const now = new Date();
    const fields = {};

    if (!githubUsernamePattern.test(username)) {
        fields.username = 'Enter a valid GitHub username.';
    }

    if (!Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear()) {
        fields.year = 'Enter a valid year.';
    }

    if (Object.keys(fields).length > 0) {
        return invalidFields(res, fields);
    }

    if (!process.env.GITHUB_TOKEN) {
        return apiError(res, 503, 'GitHub token is not configured.');
    }

    const from = new Date(Date.UTC(year, 0, 1)).toISOString();
    const endOfYear = Date.UTC(year + 1, 0, 1) - 1;
    const to = new Date(Math.min(endOfYear, now.getTime())).toISOString();

    const query = `
        query ($username: String!, $from: DateTime!, $to: DateTime!) {
            user(login: $username) {
                contributionsCollection(from: $from, to: $to) {
                    totalPullRequestContributions
                    totalPullRequestReviewContributions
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
            signal: AbortSignal.timeout(12000),
        });

        if (!response.ok) {
            return apiError(res, 502, 'GitHub could not return contributions.');
        }
        const result = await response.json();
        const calendar = result.data?.user?.contributionsCollection?.contributionCalendar;

        if (typeof calendar?.totalContributions !== 'number') {
            return apiError(res, 502, 'GitHub did not return a contribution total.');
        }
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

        let streak = 0;
        let longestStreak = 0;
        for (const day of calendar.weeks.flatMap((week) => week.contributionDays)) {
            if (day.date.slice(0, 4) !== String(year)) continue;
            streak = day.contributionCount > 0 ? streak + 1 : 0;
            longestStreak = Math.max(longestStreak, streak);
        }
        const collection = result.data.user.contributionsCollection;

        return res.json({
            pullRequests: collection.totalPullRequestContributions,
            reviews: collection.totalPullRequestReviewContributions,
            longestStreak,
            username,
            year,
            totalContributions: calendar.totalContributions,
            monthlyContributions,
        });
    } catch {
        return apiError(res, 502, 'Could not load GitHub contributions.');
    }
});

router.get('/github/users/:username/languages', async (req, res) => {
    const { username } = req.params;

    if (!githubUsernamePattern.test(username)) {
        return invalidFields(res, { username: 'Enter a valid GitHub username.' });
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
            return apiError(res, 404, 'GitHub user not found.');
        }
        if (!repoResponse.ok) {
            return apiError(res, 502, 'Could not load GitHub repositories.');
        }
        const repositories = await repoResponse.json();
        const repos = repositories.filter((repo) => !repo.fork && !repo.private).slice(0, 12);

        const totals = new Map();
        let totalBytes = 0;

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
        return apiError(res, 502, 'Could not load GitHub language data.');
    }
});

module.exports = router;