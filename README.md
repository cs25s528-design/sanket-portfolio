# Sanket Sandip Kumbhar Portfolio

Static React/Vite portfolio prepared for free GitHub Pages hosting.

This copy is frontend-only. It does not include Python, Node server routes, inference code, model weights, or project demo pages.

## Run Locally

```bash
npm install
npm run dev
```

## Build Static Site

```bash
npm run build
```

The production files are generated in `dist/`. The entry file is `dist/index.html`, suitable for GitHub Pages.

## GitHub Pages

1. Push this `portfolio` folder as a GitHub repository.
2. In GitHub, open repository **Settings > Pages**.
3. Set **Source** to **GitHub Actions**.
4. Push to the `main` branch.

Because the app uses hash routing and `base: './'`, it works under both:

- `https://username.github.io/`
- `https://username.github.io/repository-name/`
