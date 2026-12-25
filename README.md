# DevWrapped

DevWrapped lets users look up a public GitHub profile, save it to their account,
and manage saved recaps. It also ranks sample internship offers using the primary
languages GitHub reports for the user's public repositories.

## Run locally

1. Start your local MongoDB server.
2. Create `my-api/.env` with `MONGODB_URI=mongodb://127.0.0.1:27017`
   and a `SESSION_SECRET`. Generate the secret with:
   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
3. From the project root, start the API in one terminal:
   ```powershell
   cd my-api
   npm install
   node server.js
   ```
4. From the project root, start Vue in another terminal:
   ```powershell
   cd client
   npm install
   npm run dev
   ```
5. Open the Local URL that Vite prints.

## Demo

Create an account, sign in, and look up `octocat`. Save the recap, open
Saved Recaps, and rename or delete a test entry. Return to the dashboard
and select Find internship matches. Then sign out and verify that Saved Recaps
asks you to sign in.

The GitHub profile and repository languages come from GitHub. The dashboard's
contribution counts and charts use sample data. Saved recaps store the GitHub
username and an optional title. Internship offers are sample records seeded
into MongoDB when the API starts.