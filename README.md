# Authward website

The website and documentation of [Authward](https://github.com/MoElsherbiny/Authward), an
authentication library for TypeScript. It is live at
[authward.buildwithsherbo.com](https://authward.buildwithsherbo.com).

- **Found a mistake in the docs?** Every page's text is in [`lib/docs/pages`](lib/docs/pages). Edit it
  and open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.
- **Found a problem in the library?** Report it in the
  [library's repository](https://github.com/MoElsherbiny/Authward/issues).

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The page reloads when you save a file.

| Command             | What it does                                                                         |
| ------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`       | Starts the site for development                                                      |
| `npm run typecheck`   | Checks the types                                                                     |
| `npm run check:lines` | Checks that every source file stays within 250 lines                                 |
| `npm run build`       | Builds the static site into `out/`, then checks links, code samples and spelling     |
| `npm start`           | Serves the built site the way Cloudflare does                                        |

## Where things are

| Folder                                    | What is in it                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| `lib/docs/pages/`                         | The text of every docs page, as typed blocks                                  |
| `lib/docs/registry.ts`                    | The order of the pages in the sidebar, which also feeds search and next links |
| `lib/docs/reference-data.json`            | The API reference, copied from the library. Don't edit it by hand             |
| `lib/content/`, `lib/demo/`               | Text and data of the landing page and the demo                                |
| `lib/playground/authward.js`              | A bundled copy of the library that the demo runs in the browser               |
| `app/`                                    | Routes: landing page, `docs/`, and `demo/`                                    |
| `public/authward-battle.js`               | The moving background: zeros and ones, mounted by `components/battle/`        |
| `lib/war/`                                 | The war behind the home page hero, directed by `components/war/useDirector.ts` |
| `public/brands.svg`                       | Logos of the moving cards, listed in `lib/content/brands.ts`                  |
| `components/`                             | The parts of each page                                                        |
| `scripts/`                                | Build checks and sync scripts that copy reference data, UI gallery and playground |

It is built with Next.js, React, Tailwind CSS, Motion and Shiki. Every page is static.

## Update it after a library change

With the library checked out next to this folder and built (`pnpm build`):

```bash
npm run reference:sync -- ../Authward/docs/reference/reference.json
npm run gallery:sync -- ../Authward
npm run playground:sync -- ../Authward
```

The first line updates the API reference, the second updates the UI component gallery snapshots, and
the third rebuilds the browser bundle that the `/demo` page runs.

## Deploy

Cloudflare builds and publishes every push to `main`, so merge only what should go live.

## License

[MIT](LICENSE) © 2026 Mohamed Elsherbiny and Authward contributors.
