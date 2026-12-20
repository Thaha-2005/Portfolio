# Thaha Nabeel K A — Developer Portfolio

A responsive, dark editorial-style portfolio with an interactive 3D holographic hero, project showcase, technical toolkit, experience timeline and contact links.

## Live site

- GitHub Pages: https://thaha-2005.github.io/Portfolio_demo/
- Hatchable deployment: https://thaha-nabeel-k-a.hatchable.site

## Features

- Custom canvas-rendered 3D wireframe globe with pointer-responsive perspective
- Animated holographic rings, floating panels and ambient particles
- 3D hover depth on project and skill cards
- Scroll progress, staggered reveals and active-section navigation
- Responsive mobile navigation
- Reduced-motion accessibility support
- No build system or JavaScript framework required

## Tech

HTML, CSS and vanilla JavaScript. The globe is drawn directly with the Canvas 2D API; no 3D runtime or build step is required.

## GitHub Pages deployment

The workflow at `.github/workflows/deploy-pages.yml` publishes the root of `main` when code is pushed.

To activate the first deployment:

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open the **Actions** tab and check the **Deploy portfolio to GitHub Pages** workflow.

After activation, pushes to `main` automatically publish the site.

## Local preview

Open `index.html` directly in a browser, or run a simple local static server:

```powershell
python -m http.server 5500
```

Then visit http://localhost:5500.
