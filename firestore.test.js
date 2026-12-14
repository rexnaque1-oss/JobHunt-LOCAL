const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_applicant_1";
const BOB_UID = "bob_manager_2";
const EVE_UID = "eve_outsider_3";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users cannot read or write profiles, jobs, or applications", async () => {
  const unauth = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauth.collection("users").doc(ALICE_UID).get());
  await assertFails(unauth.collection("jobs").where("visibility", "==", "public").get());
  await assertFails(unauth.collection("applications").where("participantUids", "array-contains", ALICE_UID).get());
});

test("User profile PII isolation and partial update enforcement", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const eveDb = testEnv.authenticatedContext(EVE_UID).firestore();
  const ts = new Date(Date.now() - 5000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      fullName: "Alice Santos",
      email: "alice@davor.edu.ph",
      phone: "09171234567",
      location: "Mati City, Davao Oriental",
      role: "APPLICANT",
      skillsCsv: "Kotlin, Compose",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Partial update succeeds
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      degree: "BS Information Technology",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Another user cannot read or update Alice's PII
  await assertFails(eveDb.collection("users").doc(ALICE_UID).get());
  await assertFails(eveDb.collection("users").doc(ALICE_UID).update({ fullName: "Hijacked" }));

  // Reject ghost field & future timestamp tampering
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      isAdmin: true,
      updatedAt: new Date(Date.now() - 1000),
    })
  );
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      location: "Lupon",
      updatedAt: new Date(Date.now() + 60000),
    })
  );
});

test("Cloud Jobs: owner can create/update, signed-in users can query public, non-owners cannot mutate", async () => {
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const ts = new Date(Date.now() - 5000);

  await assertSucceeds(
    bobDb.collection("jobs").doc("job_1").set({
      ownerUid: BOB_UID,
      visibility: "public",
      title: "Junior Kotlin Developer",
      companyName: "Davao Oriental TechWorks",
      managerName: "Bob Manager",
      managerEmail: "bob@davor-tech.ph",
      location: "Mati City, Davao Oriental",
      category: "Information Technology",
      employmentType: "Full-time",
      salaryDisplay: "₱24,000 – ₱32,000 / mo",
      salaryMin: 24000,
      salaryMax: 32000,
      openSlots: 2,
      closed: false,
      freshGradFriendly: true,
      description: "Build mobile apps",
      requirements: "BSIT or CS",
      skillsCsv: "Kotlin, Compose",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Filtered public list query succeeds; unfiltered query fails
  await assertSucceeds(aliceDb.collection("jobs").where("visibility", "==", "public").get());
  await assertFails(aliceDb.collection("jobs").get());

  // Applicant cannot close manager's job
  await assertFails(aliceDb.collection("jobs").doc("job_1").update({ closed: true, updatedAt: new Date(Date.now() - 1000) }));

  // Manager can decrement slots & close job
  await assertSucceeds(
    bobDb.collection("jobs").doc("job_1").update({
      openSlots: 0,
      closed: true,
      updatedAt: new Date(Date.now() - 1000),
    })
  );
});

test("Applications & Chat: participant isolation, applicant status lock, terminal lock, and chat Parent Gate", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const eveDb = testEnv.authenticatedContext(EVE_UID).firestore();
  const ts = new Date(Date.now() - 10000);

  await assertSucceeds(
    aliceDb.collection("applications").doc("app_1").set({
      applicantUid: ALICE_UID,
      managerUid: BOB_UID,
      participantUids: [ALICE_UID, BOB_UID],
      jobDocId: "job_1",
      jobTitle: "Junior Kotlin Developer",
      companyName: "Davao Oriental TechWorks",
      applicantName: "Alice Santos",
      applicantEmail: "alice@davor.edu.ph",
      status: "Applied",
      resumeFileName: "alice_resume.pdf",
      coverLetter: "Excited to contribute!",
      availability: "Immediate",
      readByManager: false,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Applicant cannot escalate own status!
  await assertFails(
    aliceDb.collection("applications").doc("app_1").update({
      status: "Accepted",
      updatedAt: new Date(Date.now() - 5000),
    })
  );

  // Outsider cannot read or list
  await assertFails(eveDb.collection("applications").doc("app_1").get());
  await assertFails(eveDb.collection("applications").get());

  // Participants can list using array-contains filter
  await assertSucceeds(aliceDb.collection("applications").where("participantUids", "array-contains", ALICE_UID).get());
  await assertSucceeds(bobDb.collection("applications").where("participantUids", "array-contains", BOB_UID).get());

  // Manager moves to Interview and offers slot
  await assertSucceeds(
    bobDb.collection("applications").doc("app_1").update({
      status: "Interview",
      managerReply: "Please choose a slot",
      offeredInterviewSlotsPipe: "2026-12-08 · 9:00 AM",
      readByManager: true,
      updatedAt: new Date(Date.now() - 4000),
    })
  );

  // Applicant selects offered interview slot while status is Interview
  await assertSucceeds(
    aliceDb.collection("applications").doc("app_1").update({
      selectedInterviewSlot: "2026-12-08 · 9:00 AM",
      updatedAt: new Date(Date.now() - 3000),
    })
  );

  // Chat messages under /applications/app_1/messages
  await assertSucceeds(
    aliceDb.collection("applications").doc("app_1").collection("messages").doc("msg_1").set({
      applicationDocId: "app_1",
      senderUid: ALICE_UID,
      senderName: "Alice Santos",
      senderRole: "APPLICANT",
      participantUids: [ALICE_UID, BOB_UID],
      body: "Confirmed for Dec 8 at 9 AM!",
      createdAt: new Date(Date.now() - 2500),
    })
  );
  await assertSucceeds(
    bobDb.collection("applications").doc("app_1").collection("messages")
      .where("participantUids", "array-contains", BOB_UID).get()
  );
  await assertFails(
    eveDb.collection("applications").doc("app_1").collection("messages").doc("msg_2").set({
      applicationDocId: "app_1",
      senderUid: EVE_UID,
      senderName: "Eve",
      senderRole: "APPLICANT",
      participantUids: [ALICE_UID, BOB_UID, EVE_UID],
      body: "Spam",
      createdAt: new Date(Date.now() - 2000),
    })
  );

  // Manager marks Accepted (terminal state)
  await assertSucceeds(
    bobDb.collection("applications").doc("app_1").update({
      status: "Accepted",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Terminal state lock: cannot modify Accepted application status afterward
  await assertFails(
    bobDb.collection("applications").doc("app_1").update({
      status: "Rejected",
      updatedAt: new Date(Date.now() - 500),
    })
  );
});

test("User subcollections (saved_jobs, ai_reports, notifications) enforce strict owner isolation & field schemas", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const eveDb = testEnv.authenticatedContext(EVE_UID).firestore();
  const ts = new Date(Date.now() - 2000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("saved_jobs").doc("saved_1").set({
      userId: ALICE_UID,
      jobDocId: "job_1",
      jobTitle: "Junior Kotlin Developer",
      companyName: "Davao Oriental TechWorks",
      createdAt: ts,
    })
  );
  await assertFails(eveDb.collection("users").doc(ALICE_UID).collection("saved_jobs").doc("saved_1").get());

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("ai_reports").doc("report_1").set({
      userId: ALICE_UID,
      jobDocId: "job_1",
      jobTitle: "Junior Kotlin Developer",
      companyName: "Davao Oriental TechWorks",
      score: 88,
      offlineDemo: false,
      createdAt: ts,
    })
  );
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("ai_reports").doc("report_bad").set({
      userId: ALICE_UID,
      jobDocId: "job_1",
      jobTitle: "Junior Kotlin Developer",
      companyName: "Davao Oriental TechWorks",
      score: 120,
      offlineDemo: false,
      createdAt: ts,
    })
  );

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("notifications").doc("notif_1").set({
      userId: ALICE_UID,
      jobDocId: "job_1",
      companyName: "Davao Oriental TechWorks",
      managerName: "Bob Manager",
      type: "Available Job",
      title: "New opening",
      message: "Check out this role!",
      readFlag: false,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("notifications").doc("notif_1").update({
      readFlag: true,
    })
  );
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("notifications").doc("notif_1").update({
      message: "Tampered",
    })
  );
});

