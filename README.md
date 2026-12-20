# HashVault — File Security & Hash Analyzer

HashVault is a client-side file hashing and integrity-checking utility built with React, Vite, Tailwind CSS, and Lucide React. Files are processed locally in your browser; the project has no backend, database, authentication, or external API.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Features

- Choose a file or drag and drop it to inspect its name, type, extension, size, and last-modified date.
- Generate MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes individually or together.
- Copy hashes and download a local TXT analysis report.
- Verify a file against an expected hash, or compare two hash strings.
- File hashing runs in a Web Worker so the interface remains responsive.
- Files over 256 MiB are not hashed; the application reports this limit before starting to avoid excessive browser memory use. There are no file-type restrictions.

## How the algorithms work

Hash functions deterministically map file bytes to a fixed-size digest. Even a small change in file contents should produce a different digest. Hashing is one-way and is not encryption: it does not conceal or protect the original file.

- **MD5** produces a 128-bit digest. It is included for compatibility only; collision attacks make it unsuitable for security-sensitive integrity checks. HashVault uses the `js-md5` implementation.
- **SHA-1** produces a 160-bit digest. It is also considered legacy and unsuitable for security-sensitive integrity guarantees.
- **SHA-256** produces a 256-bit digest.
- **SHA-384** produces a 384-bit digest.
- **SHA-512** produces a 512-bit digest.

SHA-1 and SHA-2 digests use the browser's Web Crypto `SubtleCrypto.digest()` API. MD5 is provided by the lightweight `js-md5` package because Web Crypto does not implement MD5. Prefer SHA-256 or stronger for security-critical checks.

## Privacy

The selected file is read in the browser and passed to a local Web Worker for hashing. HashVault does not send files, hashes, or reports to a server. Generated report files are created locally and are not stored by the application. Closing or refreshing the page clears the app's in-memory state.

## Deploy to Vercel

1. Push the project to a GitHub repository.
2. Import the repository in Vercel.
3. Keep the framework preset as **Vite** (or select it), with the default build command `npm run build` and output directory `dist`.
4. Deploy. No environment variables or backend services are needed.

The included `vercel.json` directs application routes to the Vite single-page app entry point.
