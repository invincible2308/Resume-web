# Sameer Kumar — Interactive Portfolio & Resume

An animation-rich, dark-themed personal portfolio and resume website built with **HTML5**, **CSS3**, **vanilla JavaScript**, **GSAP + ScrollTrigger**, and **Lenis** smooth scrolling.

Live Site: https://invincible2308.github.io/Resume-web/

## Highlights & Motion Features

- **Interactive Particle & Ripple Hero Canvas**: Custom HTML5 Canvas with cursor-reactive particle connections and click-triggered ripple waves.
- **Orbital Tech Ring & Kinetic Typography**: Counter-rotating orbital skill badges around the `SK` core, paired with `Space Grotesk` + `Instrument Serif` italic display typography and an infinite marquee ticker.
- **GSAP ScrollTrigger & Lenis**: Silky smooth wheel scrolling, staggered section/card reveals, and a scrubbed timeline progress line.
- **3D Tilt & Spotlight Cards**: Cursor-reactive 3D perspective transforms (`rotateX` / `rotateY`) and radial spotlight borders across Bento, Skill, Project, and Timeline cards.
- **Magnetic Buttons & Custom Cursor**: Interactive magnetic pull on CTAs and a smooth-lerp custom cursor ring on desktop.
- **Floating Chapter HUD & Theme Switcher**: Live chapter indicator (`01 / HERO` → `06 / CONTACT`) with one-click accent switching (**Violet**, **Cyber Lime**, **Electric Cyan**).
- **Downloadable Resume PDF**: Direct download of `Sameer_Kumar_Resume.pdf`.

## Project Structure

```text
Resume-web/
├── index.html                # Entry redirect to Resume.html (for GitHub Pages)
├── Resume.html               # Interactive portfolio & resume markup
├── Resume.css                # 3D transforms, themes, orbital animations, and responsive layout
├── Resume.js                 # GSAP, Lenis, Canvas particles, 3D tilt, filters, and modal logic
├── Sameer_Kumar_Resume.pdf   # Downloadable ATS-friendly resume PDF
└── README.md                 # Project documentation
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/invincible2308/Resume-web.git
   cd Resume-web
   ```
2. Open `Resume.html` in your browser or start a local server:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.
