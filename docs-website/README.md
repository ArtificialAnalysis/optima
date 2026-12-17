# Optima CLI docs

The site at optima.artificialanalysis.ai. It is one Next.js page that documents the `optima` CLI.

## How the page stays current

`pnpm dev` and `pnpm build` first download `reference.json` from the latest CLI release. The CLI's release process generates that file from its command definitions, so every command, argument, option and exit code on the page comes from the released CLI. The build fails when the download fails or the file has no commands.

Every CLI release attaches the file:

```sh
gh release upload cli-v<version> reference.json --repo ArtificialAnalysis/optima
```

Vercel then needs a new production build, which a push to `main` triggers.

## Commands

From `docs-website/`:

```sh
pnpm install --frozen-lockfile
pnpm dev        # http://localhost:3940
pnpm build
pnpm ts-check
```

## Where the code comes from

`src/components/CliDocs.tsx` is the page. `src/ds/optima/` is a copy of the parts of Optima's design system that the page uses. The fonts load from artificialanalysis.ai, so no font files live in this repo.

## Deploy with Vercel

The Vercel project builds from `docs-website` as its root directory, with the Next.js preset and Node.js 24.x, and deploys `main` to optima.artificialanalysis.ai.
