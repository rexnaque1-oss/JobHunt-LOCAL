# Week 18 Final Submission Package Guide — JobHunt Local

Use this checklist to assemble and submit Items 6–9 cleanly for **DOrSU FaCET | ITMSD 1**.

---

## 6. Installable Android APK (`<LastName>_JobHuntLocal.apk`)
- **Pre-built APK location in this workspace:**
  - `.build-outputs/app-debug.apk`
- **How to prepare for submission:**
  1. Download `.build-outputs/app-debug.apk` (or export APK via AI Studio's menu).
  2. Rename the file to **`<YourLastName>_JobHuntLocal.apk`** (e.g., `DelaCruz_JobHuntLocal.apk`).
  3. Install it on your Android phone (or Android Studio emulator) and verify **Offline Demo Mode** in **Settings** before defense.

---

## 7. Clean Source Code Repository
- `.gitignore` already excludes `build/`, `.gradle/`, `.kotlin/`, `local.properties`, `.env`, and `debug.keystore`.
- **If submitting via GitHub:** Push this repository directly from AI Studio (`Push to GitHub`) or git CLI; verify `build/`, `.gradle/`, and `local.properties` are not tracked.
- **If submitting as a ZIP:** Exclude `build/`, `app/build/`, `.gradle/`, `.kotlin/`, and `local.properties` (you can generate a clean zip with:
  `zip -r JobHuntLocal_Source.zip . -x "*/build/*" "build/*" ".gradle/*" "*/.gradle/*" ".kotlin/*" "local.properties" ".env" ".build-outputs/*"`).

---

## 8. UI/UX Design Showcase (Figma + App Screenshots)
- **Included Figma-Importable Board (`5 Mobile Artboards + Brand Tokens`):**
  - `docs/design_showcase/JobHuntLocal_Figma_Board.svg`
- **How to get a live Figma URL (or exported PNG/PDF mockup frames) in under 1 minute:**
  1. Open [figma.com](https://www.figma.com) and create a new Design File named **`JobHunt Local — UI/UX Showcase`**.
  2. Drag and drop **`docs/design_showcase/JobHuntLocal_Figma_Board.svg`** directly onto the Figma canvas (Figma automatically converts the 5 mobile screen artboards, color swatches, vector shapes, and text into editable Figma layers).
  3. Click **Share → Copy link** (set to *Anyone with the link can view*), or use Figma **Export → PNG/PDF** if you want rasterized mockup frames alongside **4–6 actual screenshots** captured from your running app (Welcome, Home, Job Details, My Apps Timeline, AI Assistant, Manager Inbox).

---

## 9. AI Prompt & Verification Log
- Already created at **`AI_LOG.md`** in the root of this project.
- Before submitting, replace `[Your Full Name]` at the top of `AI_LOG.md` (or export `AI_LOG.md` to PDF/DOCX if your instructor prefers PDF).
