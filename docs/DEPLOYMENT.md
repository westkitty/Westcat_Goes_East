# Deploy with GitHub Pages

## Enable the workflow source

1. Open **Settings → Pages** for the repository. Under **Build and deployment → Source**, select **GitHub Actions**. The repository must be eligible for Pages and have Actions enabled.
2. Check **Settings → Environments → github-pages**. GitHub can create it during the first deployment. If you manage environment protection rules, allow deployments from the configured default branch and satisfy any required approvals.
3. Push to the configured default branch, or open **Actions → Deploy GitHub Pages → Run workflow**, choose the default branch, and run it.

GitHub's trigger filter accepts branch pushes, then the build job compares the event ref with the repository's current configured default branch. Other branch pushes and manual runs selected on other branches skip build and deploy. Tag pushes do not trigger deployment. The independent validation workflow checks pushes and pull requests. The workflow file supplies the automation. The publishing source and environment settings are managed per repository.

## What gets published

The build validates the checkout and stages `index.html`, `styles.css`, `app.js`, `sw.js`, `game.webmanifest`, `.nojekyll`, and the `src/` and `assets/` directories into `dist-pages/`. The workflow creates `release.json` with the exact deployed commit and runtime manifest digest. Add public files to the staging step when needed. Use site-relative asset references such as `./styles.css` because project Pages sites can be served below a repository path. Keep Git metadata, source tooling, local configuration, and anything private out of the artifact.

With a framework, add the necessary dependency installation, validation, and build steps. Upload the static export directory with `index.html` at its root. Set the framework's base path for the configured Pages URL, confirm asset references, and adapt the starter tests to the new entry point. Pages serves static output. An application requiring a server needs a separate host for the server component.

## Diagnose a failed or skipped run

- **Jobs skipped** — Confirm the event selected the repository's configured default branch and that the workflow exists there.
- **Configure Pages fails** — Confirm Pages is available and enabled and its source is **GitHub Actions**. Confirm repository policy permits the official Pages actions.
- **Deploy cannot get authorization** — Check the deploy job's `pages: write` and `id-token: write` permissions. Check environment branch rules and any pending approval. The repository-wide token default can stay read-only.
- **Deployment succeeds but the site or assets return 404** — Inspect the deployment URL, the artifact's root `index.html`, filename case, and asset paths at the repository subpath. Verify the action uploaded the intended output directory.

## Verify the live site

Open the successful run, match its commit to the intended release, and check both jobs. Follow the deployment URL displayed under the `github-pages` environment. Load the page and its CSS and JavaScript, exercise the checklist on the live site, and repeat the affected behavior at narrow and wide viewport widths. Record the commit, run link, live URL and results in [EVIDENCE.md](../EVIDENCE.md). Update the live URL in [PROJECT_STATE.md](../PROJECT_STATE.md).

[GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Unified public release — 2026-12-29

- The Mac v6.0 DMG is 218,350,021 bytes, SHA-256 `7ffa078e4f8029b120d13b2a06b3eef7a7d18ae3c56044bcaa35a6ebd0e72cbe`, matching the existing distribution download exactly. No replacement binary was required.
- The browser game is the latest public source, whose observed baseline was `4d9427c3c30d18d43e7f1124e2e6dc01e2962a85` (two commits after the original v6.0 release target, including title/start-film and cutaway changes). The release tag records its original target; do not infer exact packaged source solely from the tag.
- The Pages URL is [https://westkitty.github.io/Westcat_Goes_East/](https://westkitty.github.io/Westcat_Goes_East/). The deployed `release.json` identifies the actual workflow source; verify that file and launch/play before claiming deployment.
- Keep existing previous assets/releases and unrelated divergent experimental branches intact.

### Phone and fullscreen play
Tap **Full screen** on the studio opening or title screen to request real
browser fullscreen. Pause the game to exit or re-enter. On phones the game fits
the usable viewport, respects display cutouts, and keeps the thumb controls at
accessible sizes. Turn sideways for a larger 16:9 canvas. The original portrait
layout remains available. Image loading is limited to six concurrent jobs on
smaller touch devices; needed assets and gameplay are unchanged.

Browsers that reject fullscreen (including some embedded/mobile browsers)
show help rather than pretending their bars disappeared. Install/Add to Home
Screen is an optional browser-dependent alternative, using the existing
fullscreen/landscape web app manifest. The game still works in an ordinary tab.

### Cold mobile startup
The initial loader reports actual image completions. Hanging manifest or image requests
have finite timeouts, required image group failures cancel remaining queued work,
and the Retry button starts a fresh attempt without deleting save data. Custom lettering
loads independently and cannot hold the title screen. Test a cold phone-sized browser on
a throttled connection, including a failed request and successful retry; fullscreen
alone is not a successful startup test.

For returning tablets and installed browser views, the service worker revalidates mutable HTML, JS, CSS and JSON resources online while retaining existing offline fallback caches. The loading progress line is compatible with the previously released cached HTML. Wide and desktop-mode touch devices use the same bounded image-decode queue as phones. No save-data migration or storage reset is required.

### Browser startup compatibility

Older browser engines may lack structuredClone, relative .at(), or findLastIndex(). The compatibility module runs before the game imports, leaves native methods intact, and supplies only the game-data operations it needs when missing. The classic HTML boot observer reports module/init failures and a non-starting script locally; no telemetry, cookies, cache reset, or saved-game deletion. Completely disabled JavaScript gets a visible instruction in noscript. Browser feature-removal regression tests supplement (not replace) physical tablet acceptance. The shell continues to revalidate online and retain offline cache fallback.

### Public Pages single-entry build

Some tablet browsers fail to fetch/evaluate the source module graph even when the server and individual art assets are healthy. Pages now uses a pinned, build-only esbuild 0.28.2 dependency in `tools/pages-build/` to bundle the same source into a Chrome 80-targeted classic script embedded directly in the staged HTML. Native/source packaging remains unchanged. No CDN, runtime package download, external JavaScript request, or additional user permission is needed for the game itself. The staged service worker caches the self-contained HTML instead of requiring the old module entry on install; assets stay separate and the existing offline fallback remains. Deployment metadata distinguishes staged index, source index, source app, and exact entry bundle hashes. Verification parses and checks the staged script; no game functionality is removed.
