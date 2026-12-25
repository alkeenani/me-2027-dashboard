// ============================================================
// Me 2027 Dashboard — optional cloud sync configuration
// ============================================================
//
// This app works fully WITHOUT any account or cloud sync.
// If the values below are left empty (""), the app runs in
// guest / local mode: all your data stays on this device only,
// and everything still works exactly the same.
//
// To turn on optional accounts + cloud sync (so your data comes
// back after reinstalling, or follows you to another device),
// connect a free Firebase project (Spark plan — free, no card):
//
//   1. Go to https://console.firebase.google.com and click
//      "Add project". Create a NEW project just for this app
//      (suggested name: me-2027-dashboard). Google Analytics
//      is optional — you can turn it off.
//   2. In the left menu: Build -> Authentication ->
//      "Get started" -> enable the "Email/Password" provider.
//   3. Build -> Firestore Database -> "Create database" ->
//      start in production mode and choose a region.
//   4. In Firestore, open the "Rules" tab, paste the whole
//      contents of the file "firestore.rules" from this
//      folder, and click "Publish". This is what makes sure
//      every signed-in user can only ever read/write their
//      own dashboard — do not skip this step.
//   5. Project settings (gear icon) -> "Your apps" -> register
//      a Web app (</> icon). Firebase shows a firebaseConfig
//      object; copy three values from it into the fields
//      below: apiKey, authDomain, projectId.
//   6. Save this file and reload the app.
//
// IMPORTANT — which keys are safe here?
//   - The Firebase web apiKey is a public identifier for your
//     project, not a secret. It is safe to publish (for
//     example on GitHub). Your data stays safe because of
//     Firebase Authentication + the Firestore rules in
//     step 4: even with the apiKey, a signed-in user can only
//     access their own document, never anyone else's.
//   - NEVER paste a service account key (the private JSON key
//     from Project settings -> Service accounts) here, or
//     anywhere in this app. That key bypasses all security
//     rules and must stay secret on a server only. This app
//     never needs it.
//
// Example of what filled-in values look like (fake example):
//   firebase: {
//     apiKey: "AIzaSyExampleExampleExampleExample12",
//     authDomain: "me-2027-dashboard.firebaseapp.com",
//     projectId: "me-2027-dashboard"
//   }
// ============================================================

window.ME2027_CONFIG = {
  firebase: {
    apiKey: "AIzaSyDoXA1aP66PpHjcHdQH6fdKnrP188p2R4I",
    authDomain: "me-2027-dashboard.firebaseapp.com",
    projectId: "me-2027-dashboard",
    // Optional: "Sign in with Google" needs the OAuth Web client ID from
    // Firebase console -> Authentication -> Sign-in method -> Google
    // (enable the provider there first; the Web SDK configuration shows
    // the client ID). It is a public identifier, safe to publish.
    // Leave "" to hide the Google button; email + guest still work.
    googleClientId: "840655053296-bbidiumjkm5bk7no74pebgh20lsu3buk.apps.googleusercontent.com"
  }
};
