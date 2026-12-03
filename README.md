# Java Backend Study Tracker

A responsive study-time tracker built with HTML, CSS, JavaScript, Chart.js and browser LocalStorage.

## Features
- Log study sessions by subject, date and duration
- Dynamic doughnut chart with all-time, weekly and monthly views
- Total time, weekly time, session and subject summaries
- Filter session history and delete individual sessions
- Export records as CSV
- Records persist in the same browser using LocalStorage

## Run locally
Open `index.html` in a modern browser. An internet connection is needed to load Chart.js from its CDN.

## Publish with GitHub Pages
1. Create a **public** repository named `study-tracker` under your GitHub account.
2. Upload `index.html`, `style.css`, `app.js` and `README.md` to the repository root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then click **Save**.
6. Wait for the deployment to finish. Your site should be available at:
   `https://priyanka070520.github.io/study-tracker/`

GitHub Pages may take several minutes to publish after the first setup.

## Data and privacy
Study records are stored in LocalStorage in the browser where they were entered. They are not synced between devices or browsers. Clearing browser data can remove them. Use **Export CSV** to keep a backup.
