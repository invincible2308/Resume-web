# Sameer Kumar — Personal Resume & Portfolio

A modern, dark-themed personal portfolio and resume website built with **HTML5**, **CSS3**, and **vanilla JavaScript**.

## Features

- **Responsive Navigation**: Sticky glassmorphism navbar with active section highlighting and a mobile hamburger menu.
- **Hero & Stats**: Animated gradient avatar, quick action buttons, social links, and scroll-triggered animated stat counters.
- **About & Print-Ready Resume**: Personal bio, key details card, one-click **Copy Email**, and a **Download Resume** button backed by `@media print` styling.
- **Interactive Skills**: Category filter tabs (`All`, `Frontend`, `AI / ML & Core`, `Tools`) with animated progress bars on scroll.
- **Featured Projects**: Filterable project grid (`All`, `Web`, `AI / ML`, `JavaScript`) with a **View Details** modal for each project.
- **Experience & Education Timeline**: Clean vertical timeline highlighting academic and self-driven milestones.
- **Contact Section**: Direct contact cards and a validated contact form with toast notifications.

## Project Structure

```text
Resume-web/
├── index.html                # Entry redirect to Resume.html (for GitHub Pages)
├── Resume.html               # Main portfolio and resume markup
├── Resume.css                # Dark/purple theme, responsive layout, and print styles
├── Resume.js                 # Scroll animations, filters, modal, counters, and form logic
├── Sameer_Kumar_Resume.pdf   # Downloadable ATS-friendly resume PDF
└── README.md                 # Project documentation
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/invincible2308/Resume-web.git
   cd Resume-web
   ```
2. Open `Resume.html` (or `index.html`) directly in your browser, or run a local static server:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

## Customization

- Update personal details (email, LinkedIn, Twitter/X, location) in `Resume.html`.
- Add or edit project cards in `Resume.html` and their modal descriptions in the `projectData` object inside `Resume.js`.
- Tweak theme colors via the CSS custom properties at the top of `Resume.css`.
