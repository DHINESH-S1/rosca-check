# ROSCA Collective – Rotational Savings Platform

A professional, multi-page website for managing Rotational Savings and Credit Associations (ROSCAs). The experience mirrors a modern SaaS product with distinct pages for marketing, analytics, group exploration, authentication, and coordinator tools.

## Highlights

- **Multi-page layout** with dedicated Home, About, Dashboard, Groups directory, and Auth views
- **Coordinator dashboard** featuring live KPIs, group creation workflow, and modal-based detail views
- **Groups explorer** with filtering for status and cadence plus detail modals for payouts and membership
- **Responsive design system** using gradients, imagery, and modern typography
- **LocalStorage-backed data layer** for demo-ready authentication, group creation, contributions, and payouts
- **Accessible navigation** across desktop and mobile with sticky nav, hamburger menu, and active-link states

## Getting Started

1. Open `index.html` in any modern browser to view the landing experience.
2. Use `auth.html` to register or sign in (credentials persist in `localStorage`).
3. Visit `dashboard.html` to create groups, log contributions, and process payouts.
4. Explore `groups.html` for an overview of all circles, including filtering options.

For optional local hosting and device testing, run a static server (e.g. `npx serve .`) and browse to the provided localhost URL.

## Project Structure

```
├── index.html        # Marketing homepage with hero, testimonials, and CTAs
├── about.html        # Story, values, FAQs, and resource hub
├── dashboard.html    # Coordinator KPIs, group creation modal, and member management
├── groups.html       # Discoverable directory with filters and detail modal
├── auth.html         # Split-pane login and registration experience
├── styles.css        # Global design system and responsive layout rules
├── script.js         # Page-aware interactivity, storage, and modal logic
└── README.md         # Documentation
```

## Stack

- HTML5 with semantic structure
- CSS3 (Grid, Flexbox, custom properties, responsive breakpoints)
- Vanilla JavaScript (ES6) with modular page initialization
- Font Awesome iconography
- Browser `localStorage` for persistence

## Notes & Next Steps

- All data lives locally for demonstration purposes; production deployments should integrate a secure backend, database, and real authentication.
- Replace placeholder images and contact details with organization-specific assets.
- Consider adding payment integrations, automated reminders, exportable reports, and role-based permissions as follow-on enhancements.

