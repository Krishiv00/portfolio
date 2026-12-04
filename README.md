# Portfolio

`index.html` is the page layout. `registry.js` is all the content. `scripts/build.js` fills the one into the other. Pushing to `main` builds and publishes to the single-commit `deploy` branch.

## Preview

```
npm run dev
```

Needs Node 20+. Opens a live preview that reloads on every save to the registry, template, CSS or JS; build errors show as an overlay. `npm run build` writes `dist/` once. `node scripts/build.js --strict` turns warnings into failures (CI uses it).

## Layout

```
registry.js            content: site, profile, tags, featured, projects, explorations, writing, icons
index.html             page template
assets/                css, js, images, icons (copied as-is)
sitemap.xml            copied as-is; build stamps today's date into <lastmod>
scripts/build.js       template engine, validation, dev server
.github/workflows/     Build & Deploy
```

## Editing content

- **Add a project**: copy an entry in `projects`, give it a unique `id`, and pick `tags` from the `tags` vocabulary. Image goes in `assets/images/`.
- **Add a tag**: add it to `tags` (label + accent). It becomes a filter chip automatically; unknown tags on a project produce a warning.
- **Accents**: `green | amber | purple | blue | red | dim`. **Status**: `wip | paused | done`. **Featured media**: `site | image | code`.
- **Writing covers** are loaded live from `<post url>/images/cover.webp`; nothing is stored in the repo.
- Template syntax in `index.html`: `{{ expr }}`, `{{{ raw }}}`, `{% if %} / {% else if %} / {% else %} / {% end %}`, `{% each list as item, i %}`, `{% let x = expr %}`.

## Hosting setup (once)

1. Delete `.github/workflows/static.yml`.
2. Repo Settings → Pages → Source: **Deploy from a branch** → `deploy` / `(root)`.
3. Push to `main`. The Action creates the `deploy` branch on its first run.
