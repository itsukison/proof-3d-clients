# Proof · 3D Clients

A studio lead can scan five shoots, open the seven decisions that need a human, and see who takes over next. Photos waiting on the editor grow in place. Smaller prints keep the rest of the shoot in view. The curved wall opens at the root URL.

## MeritFirst

Use the [offline import guide](MERITFIRST.md) with the existing preview on port 3000. The standalone commands below are for a separate local checkout.

## Run locally

Use Node.js 18.3 or newer. From this directory run

```sh
npm run dev
```

Open the forwarded preview for port **3000**. Locally, open [Proof](http://localhost:3000/). The server listens on `0.0.0.0` and honors `PORT`. For a fixed preview port, use `npm run dev -- --host 0.0.0.0 --port 5173` with the port your workspace expects. `npm start` also works.

There are no runtime dependencies, environment secrets or external asset requests. To use an existing static server, serve the contents of `public/` together. To make one offline file, run `npm run build` and open `dist/index.html`. See [MeritFirst setup](MERITFIRST.md) for import options.

## Review a shoot

1. Let the checks appear, or choose **Show all**. Drag to rotate, scroll to zoom, and select a client name to move closer. Use the side arrows to change clients. Select the focused name again to return.
2. Filter by **Needs input**, **Needs approval** or **Failed**. Open a labeled photo to decide. The bottom arrows step between decisions. A smaller print opens its working preview.
3. **Skip** preserves the draft. **Hold** keeps a gallery private and leaves the release decision open. **Activity** shows decisions and handoffs. When the last decision is complete, open **All caught up**.
4. **Restart** replays checks. Reload to start a fresh demo. The alternate layouts in the Proof menu remain available for comparison.

## How it works

The app uses browser JavaScript, CSS perspective and the original proportions of 29 local photos. The 51 prints include detail crops and alternate treatments. Client groups share a curved surface, so zooming and filtering keep the same spatial context. Reduced motion shows open decisions immediately.

- `public/index.html` loads the presentation and scripts in order.
- `clients.js`, `clients-3d.js` and `clients-motion.js` handle grouping, projection, navigation and check playback.
- `studio.js`, `client-review.js`, `review.js`, `exceptions.js` and `activity.js` handle decisions and session history.

The prototype uses sample assignments. Edits, checks, sends and handoffs are simulated. Nothing is sent or stored on a server. Reloading clears decisions and attached references. The selection example uses nine of twelve photos, with three missing. The crop check measures preview resolution. See [walkthrough notes](WALKTHROUGH.md) for the examples and limitations.

## Verify

`npm test` checks startup, local assets and the portable build using Node alone. To run the optional browser tests with Chrome installed, use Node 20 or newer and run

```sh
npm install --no-save --package-lock=false playwright@1.66.1
npm run test:browser
```

The browser suites open local files by default. To test a running server set `PROOF_URL=http://127.0.0.1:3000/` with the trailing slash. Use `PROOF_BROWSER=chromium` for Playwright's installed Chromium.

## Assets

The supplied reference photos were collected via Pinterest for this prototype. Rights remain with the respective creators. Replace them with cleared images before broader distribution. [Inter Tight](public/Inter-Tight-LICENSE.txt) is bundled under the SIL Open Font License.
