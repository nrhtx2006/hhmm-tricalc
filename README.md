# HH:MM TriCalc — Windows desktop app (Electron)

A three-mode calculator (HH:MM time, standard, and date & time difference) packaged
as a native Windows app. Building this project produces **two** things:

- **HH-MM-TriCalc-Setup-1.0.0.exe** — an installer (Start Menu + desktop shortcut).
- **HH-MM-TriCalc-Portable-1.0.0.exe** — a single portable file that runs from
  anywhere (USB stick, Downloads folder) with no installation.

You don't build the `.exe` by hand — pick one of the two ways below.

---

## Option A — Let GitHub build it for you (recommended, nothing to install)

This repo includes a workflow that builds the Windows `.exe` files on a cloud
Windows machine for free.

1. Create a new **public** repository on GitHub and upload all of these files
   (keep the folder structure: `main.js`, `package.json`, the `app/` folder,
   the `build/` folder, and the `.github/` folder).
2. Go to the repo's **Actions** tab. If prompted, enable Actions.
3. Build it one of two ways:
   - **Quick test:** click the **Build Windows App** workflow → **Run workflow**.
     When it finishes (a few minutes), open the run and download the
     **HH-MM-TriCalc-Windows** artifact — it contains both `.exe` files.
   - **Public release:** create a version tag so the files are published to your
     Releases page for users to download. In the repo, go to
     **Releases → Draft a new release → Choose a tag →** type `v1.0.0` → publish.
     The workflow runs automatically and attaches both `.exe` files to that release.
4. Share the **Releases** page link — users download the `.exe` they want and run it.

To ship an update later: raise the `version` in `package.json` (e.g. `1.0.1`) and
publish a new tag (`v1.0.1`).

---

## Option B — Build it yourself on a Windows PC

1. Install **Node.js (LTS)** from https://nodejs.org (one-time).
2. Download/clone this project to your PC.
3. Open **PowerShell** in the project folder and run:
   ```
   npm install
   npm run dist
   ```
4. Both `.exe` files appear in the **`dist`** folder.

To run it without packaging (for testing): `npm start`.

---

## Notes

- The app works fully offline and stores its calculation history on the local
  machine.
- An Electron app bundles a browser engine, so each `.exe` is roughly 80–90 MB.
- Windows may show a "Windows protected your PC" SmartScreen warning for a new,
  unsigned app — users click **More info → Run anyway**. To remove that warning
  you'd need a paid code-signing certificate (optional, not required to run).
