# ShipNote

ShipNote is a product changelog platform for teams — write releases in Markdown, publish them publicly, embed a widget, and sync updates from GitHub.

**Frontend repository:** [https://github.com/satyamkale27/shipNote-FrontEnd](https://github.com/satyamkale27/shipNote-FrontEnd)

## Features

- Create, edit, and publish versioned changelogs per project
- Markdown editor with live preview
- Project workspace with settings and GitHub webhook support
- Analytics for views, engagement, and publish status
- Embeddable changelog widget
- Public landing page and authenticated dashboard

## Quick start

```bash
npm install
npm run dev
```

Copy `.env.local.example` to `.env.local` and set your API URL.

---

## Product tour

Screenshots live in [`public/more-assets`](./public/more-assets).

### Landing page

Full marketing landing page for ShipNote.

<img src="./public/more-assets/complete-landing-page-shipNote.png" alt="ShipNote complete landing page" width="720" />

### Dashboard overview

Welcome screen with views, published posts, auto-generated stats, and recent changelogs.

<img src="./public/more-assets/shipnote-dashboard.png" alt="ShipNote dashboard" width="720" />

### Projects

Manage projects, open settings, and jump into changelogs. Email notifications are marked coming soon.

<img src="./public/more-assets/shipnote-projects.png" alt="ShipNote projects" width="720" />

### Changelogs list

Browse all changelogs across projects with version, status, and quick actions.

<img src="./public/more-assets/shipnote-app-changlogs.png" alt="ShipNote changelogs list" width="720" />

### Published changelog

Example published release page with version badge, markdown content, and edit/delete actions.

<img src="./public/more-assets/shipnote-changlog-sample.png" alt="ShipNote published changelog" width="720" />

### Changelog editor

Edit version, title, and Markdown content with formatting tools and preview.

<img src="./public/more-assets/shipnote-edit-changlog-sample.png" alt="ShipNote changelog editor" width="720" />

### Analytics

Track published vs draft counts, views & engagement over time, and changelog status breakdown.

<img src="./public/more-assets/shipnote-analytics.png" alt="ShipNote analytics" width="720" />

### Project settings

Project-level configuration for GitHub sync, webhooks, and related options.

<img src="./public/more-assets/shipnote-project-seetings.png" alt="ShipNote project settings" width="720" />

### Account settings

Account profile, API keys, and subscription-related settings.

<img src="./public/more-assets/shipnote-seetings.png" alt="ShipNote account settings" width="720" />

---

## Asset index

| File | What it shows |
|------|----------------|
| `complete-landing-page-shipNote.png` | Full landing page |
| `shipnote-dashboard.png` | Dashboard / overview |
| `shipnote-projects.png` | Projects list |
| `shipnote-app-changlogs.png` | Changelogs list |
| `shipnote-changlog-sample.png` | Published changelog detail |
| `shipnote-edit-changlog-sample.png` | Changelog editor |
| `shipnote-analytics.png` | Analytics dashboard |
| `shipnote-project-seetings.png` | Project settings |
| `shipnote-seetings.png` | Account settings |

## Tech stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
