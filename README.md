# The Marble Reserve

A premium steakhouse concept website for **The Marble Reserve**, a fine dining restaurant in Scottsdale, AZ. Built with vanilla HTML, CSS, and JavaScript — no frameworks or dependencies.

## Pages

- **Home** (`index.html`) — Hero, primary cuts showcase, craft section, wine cellar, and reservation form
- **About** (`about.html`) — Origin story, key figures, and standards of perfection
- **Menu** (`menu.html`) — Full menu: appetizers, prime steaks, wine selection, and desserts

## Tech Stack

- Vanilla HTML5, CSS3, JavaScript (ES6+)
- BEM naming convention
- Google Fonts — Cinzel Decorative, Cormorant Infant
- No build tools, no dependencies

## Features

- Scroll-driven hero with parallax and smoke canvas animation
- Live-fire flame canvas animation
- Horizontal drag-to-scroll cuts carousel
- Flip cards for wine cellar section
- Animated reservation form with floating labels
- Component loader (navbar, footer, reservation injected via JS)
- Fully responsive — 1024px down to 320px
- WCAG 2.1 AA accessible — skip links, landmark regions, ARIA labels, reduced motion support
- SEO meta tags and Open Graph on all pages

## Structure

```
/
├── index.html
├── about.html
├── menu.html
├── navbar.html         # Injected component
├── footer.html         # Injected component
├── reservation.html    # Injected component
├── styles.css
├── script.js
└── images/
```
