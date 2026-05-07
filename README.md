# 2025 Annual Personal Summary

A production-ready, Dockerized Personal Summary website featuring Markdown rendering, project showcases, and activity charts (ZenTao & Git).

## How to Run

1. Open a terminal in this directory.
2. Run the following command:

```bash
docker compose up
```

3. Open your browser and navigate to:

```
http://localhost:3000
```

## Services

- **frontend**: http://localhost:3000 (Vite Dev Server)

## Verification

1. **Access the Page**: Go to `http://localhost:3000`. You should see the "2025 Annual Summary" title.
2. **Check Charts**: Scroll down to the "Activity Analysis" section. You should see a Bar chart for ZenTao issues and a Line chart for Git activity.
3. **Check Project Gallery**: Verify that the project section contains placeholders for screenshots.
4. **Markdown Content**: Verify that the text below the header is rendered from the `content.md` file.

## Tech Stack

- **Frontend**: Vanilla JS, Vite
- **Styling**: Vanilla CSS (Premium Dark Theme)
- **Libraries**: `marked` (Markdown), `chart.js` (Visualizations)
