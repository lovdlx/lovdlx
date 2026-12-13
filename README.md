# LOVDLX Archive

Portfolio of Semyon Shvetsov, art director and visual designer.

Published at [lovdlx.github.io/lovdlx](https://lovdlx.github.io/lovdlx/).

## Development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

## Publish

A push to `main` builds and publishes the site through GitHub Actions.

For a local build with the GitHub Pages path:

```sh
LOVDLX_BASE=/lovdlx/ npm run build
```

## Content

Projects and media are stored in `src/data/projects.json` and `public/media/`.
The order in ALL is stored in `src/data/all-order.json`.
The primary discipline determines whether a project appears in Design, A-Dir or Video.
