# Open Proof in the assignment workspace

Use the preview port and workspace folder shown by the virtual desktop. The examples below assume port 3000. Change that number if the preview uses a different port.

## If the workspace supports GitHub access

This repository is public and requires no GitHub credentials. Clone into a new subdirectory to keep existing assignment files intact.

```sh
git clone https://github.com/itsukison/proof-3d-clients.git
cd proof-3d-clients
npm run dev -- --host 0.0.0.0 --port 3000
```

Open the web preview at its root. The first screen should show **Proof**, five client groups and **3D clients** selected. Choose **Show all** to see three input decisions, two approvals and two failures.

## If GitHub access is unavailable

- **Source ZIP** — Extract the project in the workspace. Run `npm run dev` in the folder containing `package.json`.
- **Static files** — Serve `public/` from the existing preview server. Keep the photos directory beside `index.html`.
- **One file** — If file uploads are available, upload the built `index.html` into its own static directory and serve that directory. All CSS, JS, fonts and photos are embedded. This version needs permission to run inline scripts. Use the source ZIP if the preview blocks them.

If a starter app already owns the preview port, use its static directory or switch the preview to Proof. Avoid starting a second server on the same port. Keep the app files in the saved workspace so the preview can be restarted after a session ends.

## Instructions for MeritBot

> Clone https://github.com/itsukison/proof-3d-clients.git into a new folder in the saved workspace, or use the supplied files if GitHub is unavailable. Preserve the assignment instructions and any existing work. Run the project from its package.json directory with npm run dev on the port used by the web preview. If I provided a standalone HTML file, serve it as index.html instead. Keep the current 3D Clients design, local photos and interactions intact. Verify the default page displays five client groups. Click Show all, open one decision, then return to Clients. Leave the preview running.
