# Proof in the MeritFirst workspace

The challenge already runs a Vite app on port 3000. Keep using that app. No GitHub access, npm installation or additional server is needed.

## Load the prototype

1. On the computer holding the source, run `npm run build`. The resulting `dist/index.html` includes the code, 29 photos and Inter Tight. A prebuilt copy is available from [the release](https://github.com/itsukison/proof-3d-clients/releases/download/v1.0.0/index.html) on a networked computer.
2. Transfer that file into the saved project's `public/proof.html` using an available workspace import option. Keep it in the project, outside temporary and build directories.
3. Open `/proof.html` in the existing preview. To display it at the root while preserving the starter app, render a full-window frame from the existing entry point.

```jsx
<iframe
  title="Proof — 3D Clients"
  src="./proof.html"
  style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }}
/>
```

If transferring the editable files instead, copy the contents of this repository's `public/` into the host app's `public/proof/`. Use `./proof/index.html` as the frame URL. Keep the relative paths intact.

## Check the existing preview

A 502 with SANDBOX_NOT_LISTENING concerns the host preview. If the challenge provides a restart script, follow its instructions to restart the existing preview and use **Reload page**. Do not launch the standalone project server inside the challenge.

The root preview should open **3D clients**. Select **Show all** if checks are still running. Verify five groups, three input decisions, two approvals and two failures. Open a review, return to Clients and reload the root page. The demo resets on reload.

## Instructions for the workspace assistant once the file is in place

> Use the existing port 3000 Vite preview. Keep the original prototype source and the exercise setup intact. Show the supplied public/proof.html in a borderless, full-window iframe at the root. Keep all assets local. Verify the build and confirm the original source is preserved. Do not clone, install dependencies or start a second server.
