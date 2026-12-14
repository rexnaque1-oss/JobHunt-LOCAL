# AI Prompt & Verification Log (`AI_LOG.md`)

**Student / Developer:** `[Your Full Name]`  
**Course:** DOrSU FaCET | ITMSD 1 (AY 2026–2027)  
**Project:** **JobHunt Local** — Davao Oriental Smart Local Career & Hiring Portal  
**Application ID:** `com.aistudio.jobhuntlocal.dvorxj`  
**AI Stack:** Google AI Studio Build + Firebase AI Logic (`Firebase.ai` with `gemini-3.8-flash` & `gemini-3.5-flash-lite`) + Firebase App Check

---

## (a) 5 Key Prompts Used in Google AI Studio

1. **Core Local Job Portal & Role-Isolated Architecture**
   > *"Build JobHunt Local, an Android Jetpack Compose + Room SQLite job portal tailored for Davao Oriental (Mati City, Baganga, Lupon, Davao City) with dual Applicant and Hiring Manager roles, strict company data isolation, PDF resume upload/export, and Firebase Firestore cloud sync."*
   - **Outcome:** Created MVVM architecture (`MainViewModel`, `JobHuntRepository`, `JobHuntDatabase`), seeded Davao Oriental jobs, in-app A4 `ResumePdfBuilder`, and `FirestoreSyncRepository` gated by Google Sign-In (`CredentialManager`).

2. **Structured Gemini AI Career Assistant & Compatibility Engine**
   > *"Integrate Google Gemini via Firebase AI Logic (no hardcoded API keys) for AI Job Match scoring, tailored Cover Letter drafting, Interview Prep questions, and a 24/7 Career Chatbot grounded in Davao Oriental vacancies with an Offline Demo Mode toggle."*
   - **Outcome:** Built `GeminiJobAiService.kt` using structured JSON `Schema` definitions (`matchSchema`, `interviewPrepSchema`), coroutine timeouts (`withTimeout`), and `OfflineDemoAiEngine` for offline defense safety.

3. **Applicant Experience Upgrades (Timeline Stepper, 1-Tap Interview Scheduler & Career Quiz)**
   > *"Add 3 high-impact features in English: (1) a Visual Application Status Tracker timeline stepper with congratulations messaging when hired, (2) a 1-Tap Interview Calendar Scheduler in direct chat showing the interview location/address, and (3) a 3-Minute 5-question Local Career & Skills Match Quiz."*
   - **Outcome:** Implemented `ApplicationTimelineStepper.kt`, `ScheduleInterviewDialog` + `InterviewInviteCard` in `ChatModalSheet.kt`, `InterviewScheduleCalendarCard`, and `LocalCareerQuizModal.kt`, plus Room v4 `interviewLocation` storage.

4. **Indigo, Soft Lavender & Warm Amber UI/UX Redesign**
   > *"Redesign the app using an Indigo (#574AE2), Soft Lavender (#F1EFFD), and Warm Amber (#F7B928) visual system with a full-bleed Indigo Welcome hero, Home screen filter pills & 2×2 Quick Tools grid, floating Indigo pill bottom navigation bar, and tabbed Job Details view."*
   - **Outcome:** Updated `Color.kt`, `Theme.kt`, `Type.kt`, `WelcomeScreen.kt`, `HomeScreen.kt`, `JobDetailsScreen.kt`, `AuthScreen.kt`, and `CommonComponents.kt`, plus bundled hero artwork in `res/drawable/`.

5. **Custom Adaptive App Icon & Brand Identity**
   > *"Replace the launcher icon and in-app brand emblem with a cohesive Indigo and Warm Amber career briefcase/star logo across all Android densities."*
   - **Outcome:** Generated `ic_launcher_indigo_logo` (`#4842E4` background), updated `ic_launcher_foreground.xml` / `ic_launcher_background.xml`, and generated `ic_launcher.png` + circular-masked `ic_launcher_round.png` across `mdpi`–`xxxhdpi`.

---

## (b) Real Bugs, Layout Issues & AI Issues Caught and Fixed

1. **AI Chatbot Quota / Network Failure Fixed with Multi-Tier Model Fallback**
   - **Issue Caught:** Calling `gemini-3.8-flash` directly during high-traffic or rate-limited sessions caused the chatbot to fail or stall instead of returning helpful local job advice.
   - **Fix Applied:** Updated `GeminiJobAiService.chatMessage(...)` to inject live Davao job listings into the prompt, enforce a 25-second timeout, automatically fall back to `gemini-3.5-flash-lite` on quota/rate-limit errors, and finally fall back to the domain-grounded `OfflineDemoAiEngine` so users always receive a coherent answer.

2. **Navigation Route Typo (`job_detail` vs `job_details`)**
   - **Issue Caught:** Selecting a recommended job directly from the `LocalCareerQuizModal` in `MainActivity.kt` navigated to `"job_detail/$jobId"` instead of the registered NavHost route `"job_details/{jobId}"`, causing a runtime navigation error.
   - **Fix Applied:** Corrected the route string to `"job_details/$jobId"` and verified navigation backstack behavior across Home, Explore, Quiz, and Job Details.

3. **Missing Interview Venue Address & Room v4 Migration + Firestore Rules**
   - **Issue Caught:** When a Hiring Manager scheduled an interview, the applicant saw the date/time slot but did not see the physical interview venue/address on their tracker or reminder.
   - **Fix Applied:** Upgraded `JobHuntDatabase` to **version 4** adding `interviewLocation` to `ApplicationEntity`, updated `CloudModels.kt`, `firestore.rules` (and deployed via `deploy_firebase`), `ManagerInboxScreen`, `MyAppsScreen`, `ChatModalSheet`, and `InterviewReminderScheduler`.

4. **Compose Layout Brace & Edge-to-Edge Inset Alignment**
   - **Issue Caught:** During the AuthScreen indigo header refactor, an unclosed `Box` container triggered a Kotlin compiler failure on `AuthSegmentButton`, and early screens needed explicit `statusBarsPadding()` / `navigationBarsPadding()` so the floating Indigo pill navigation bar never overlapped scrollable lists.
   - **Fix Applied:** Fixed the container scope in `AuthScreen.kt`, moved screen top-bars to per-screen edge-to-edge headers, and ensured `Scaffold` inner padding cleanly clears the floating bottom bar.

---

## (c) Pre-Submission Testing & Verification Summary

- **Compilation & Unit Tests:**
  - Verified clean Android Gradle APK build (`compile_applet` / `:app:assembleDebug`).
  - Executed local JVM unit tests (`gradle :app:testDebugUnitTest --tests com.example.ExampleUnitTest`) covering domain logic and `interviewLocation` propagation — **all tests passed**.
- **Core Device / Emulator Flows Tested:**
  - **Guest & Auth Flow:** Launched Welcome screen → browsed jobs as guest → signed in / registered applicant & Google Sign-In.
  - **Local Persistence Across Restarts:** Submitted an application, bookmarked jobs, ran AI Job Match (saved report), force-closed and reopened the app; confirmed Room SQLite v4 & DataStore preserved all records and Dark Mode toggle state.
  - **Offline-Safe AI Verification:** Toggled **Offline Demo Mode ON** in Settings and tested AI Job Match, Cover Letter, Interview Prep, and AI Chatbot with zero crashes or hangs.
  - **End-to-End Manager ↔ Applicant Cycle:** Logged into an isolated company Manager Portal → updated status (`Submitted` → `Under Review` → `Interview Scheduled`) with a Mati City interview address → verified Visual Timeline Stepper, 1-tap accept, and chat sync on the Applicant side.
  - **Media & PDF Export:** Uploaded/picked a profile photo via Android Photo Picker (`PickVisualMedia`), generated an in-app A4 PDF resume (`ResumePdfBuilder`), and exported/shared via `FileProvider`.
