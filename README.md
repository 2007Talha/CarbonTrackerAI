# CarbonTrackerAI

[![Static App](https://img.shields.io/badge/app-static%20web-14b8a6?style=for-the-badge)](#)
[![Chart.js](https://img.shields.io/badge/charts-Chart.js-f97316?style=for-the-badge)](https://www.chartjs.org/)
[![Cloud Run Ready](https://img.shields.io/badge/deploy-Google%20Cloud%20Run-4285f4?style=for-the-badge)](#deploy)
[![GitHub Pages Ready](https://img.shields.io/badge/deploy-GitHub%20Pages-181717?style=for-the-badge)](#github-pages)

CarbonTrackerAI is a polished, client-side carbon footprint dashboard for logging everyday emissions, modeling reduction strategies, and turning sustainability goals into visible progress.

It runs as a simple static web app, but includes production-ready deployment files for Docker, Google Cloud Run, Google Cloud Build, and GitHub Pages.

## Preview

Open `index.html` in a browser for a local preview, or deploy the repository through GitHub Pages / Cloud Run.

```text
index.html   -> app shell and dashboard markup
styles.css   -> responsive glass-style interface
app.js       -> calculators, simulation logic, charts, local storage
Dockerfile   -> Nginx container for Cloud Run
cloudbuild.yaml -> Cloud Build pipeline
```

## Highlights

- Multi-category carbon tracking for travel, flights, utilities, diet, shopping, and waste.
- Interactive what-if simulator for commute reduction, clean energy, diet changes, and recycling.
- Chart.js visualizations for current footprint, projected footprint, and category comparisons.
- Eco rank, points, badges, personalized insights, and forest offset indicators.
- Local-first persistence through `localStorage`, with no backend required.
- Deployment-ready static assets and container configuration.

## Product Flow

```mermaid
flowchart LR
    A[User Inputs] --> B[Emission Calculator]
    B --> C[Current Footprint]
    B --> D[What-if Simulator]
    D --> E[Projected Savings]
    C --> F[Charts and Benchmarks]
    E --> F
    F --> G[Eco Rank, Badges, and Insights]
```

## Emission Model Mix

The dashboard combines high-impact daily and annual lifestyle categories into one footprint profile.

```mermaid
pie title Default Annual Footprint Mix
    "Transport and Flights" : 36
    "Home Energy and Water" : 28
    "Diet" : 18
    "Shopping and Waste" : 18
```

## Reduction Scenario

A typical reduction plan can show meaningful annual savings when users combine cleaner power, smarter commuting, dietary changes, and better recycling.

```mermaid
xychart-beta
    title "Projected CO2 Reduction Path"
    x-axis ["Start", "Commute", "Clean Energy", "Diet", "Recycle"]
    y-axis "Annual footprint, tons CO2e" 0 --> 10
    bar [8.4, 7.3, 6.1, 5.4, 5.0]
```

## Run Locally

No build step is required.

```bash
# Option 1: open directly
start index.html

# Option 2: serve with any static server
python -m http.server 8080
```

Then visit:

```text
http://localhost:8080
```

## GitHub Pages

This repository includes a Pages deployment workflow at `.github/workflows/deploy-pages.yml`.

After pushing to GitHub:

1. Open the repository settings.
2. Go to **Pages**.
3. Set the source to **GitHub Actions**.
4. Re-run the workflow if it did not start automatically.

The workflow uploads the static app files and deploys them as a GitHub Pages site.

## Deploy

### Google Cloud Run

The included `Dockerfile`, `nginx.conf`, and `cloudbuild.yaml` deploy the static app as an Nginx container.

```bash
gcloud config set project YOUR_PROJECT_ID

gcloud artifacts repositories create carbon-tracker-repo \
  --repository-format=docker \
  --location=us-central1 \
  --description="CarbonTrackerAI Docker Repository"

gcloud builds submit --config=cloudbuild.yaml
```

Cloud Build will build the image, push it to Artifact Registry, and deploy it to Cloud Run as `carbontracker-app`.

### Static Hosting

Because the app is static, it can also be hosted on Netlify, Vercel, Firebase Hosting, Cloudflare Pages, or any object storage bucket configured for website hosting.

## Architecture

```mermaid
flowchart TB
    Browser[Browser] --> HTML[index.html]
    Browser --> CSS[styles.css]
    Browser --> JS[app.js]
    JS --> Storage[localStorage]
    JS --> Charts[Chart.js CDN]
    Docker[Dockerfile] --> Nginx[Nginx static server]
    CloudBuild[cloudbuild.yaml] --> CloudRun[Google Cloud Run]
    Pages[GitHub Actions] --> GitHubPages[GitHub Pages]
```

## Tech Stack

| Layer | Tooling |
| --- | --- |
| UI | HTML, CSS, responsive dashboard layout |
| Logic | Vanilla JavaScript |
| Charts | Chart.js |
| Persistence | Browser `localStorage` |
| Container | Nginx on Alpine Linux |
| Cloud deploy | Google Cloud Build and Cloud Run |
| Static deploy | GitHub Pages workflow |

## Repository Structure

```text
.
|-- index.html
|-- styles.css
|-- app.js
|-- Dockerfile
|-- nginx.conf
|-- cloudbuild.yaml
|-- deploy.bat
|-- install-gcloud.ps1
|-- .gcloudignore
`-- .github/
    `-- workflows/
        `-- deploy-pages.yml
```

## Notes

- The app is fully client-side and does not send user data to a server.
- User progress and calculator inputs are saved in the browser through `localStorage`.
- Internet access is required for the Chart.js CDN and Google Fonts when running the current HTML file.
