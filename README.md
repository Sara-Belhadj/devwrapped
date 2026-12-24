# DevWrapped

DevWrapped turns your public GitHub activity into a yearly recap and helps you decide what to practice next.

I started DevWrapped as my Web 2 capstone at Collège Ahuntsic. I wanted to answer a question I had while preparing for internships: given the projects I’ve already built, what can I improve next?

## How it works

1. Enter a GitHub username to generate a recap.
2. Explore your total contributions, activity by month, and most active month.
3. Highlight up to two projects. Describe what you personally built and add a link to a pull request, commit, or demo..
4. Save your recap and publish it as a shareable page.

## Project status

DevWrapped is in development. The first milestone is a Vue screen that generates a preview from sample data. The planned first release adds live GitHub data, user accounts, saved recaps, and public sharing.

A later feature will suggest a small practice task based on the user’s goal and experience. For example, a student preparing for a full-stack internship could get a suggestion to add validation tests to an Express API they already built.

## Tech stack

- **Frontend** — Vue 3, JavaScript, and CSS
- **Backend** — Node.js and Express
- **Database** — MySQL
- **Data source** — GitHub GraphQL API for contribution history

## About the data


The recap reports GitHub contributions, which can include commits, pull requests, and issues. Project descriptions let users explain their role in team projects and link directly to their work.

[GitHub contribution calendar documentation](https://docs.github.com/en/graphql/reference/users#contributionscollection)
