"use strict";
/* Me 2027 — personal planning dashboard. Made by Mohamed Ebrahim.
   Guest data lives in localStorage on this device only. With an account
   (optional, Firebase — see config.js) the same state syncs online.
   Passwords/tokens are never logged; passwords go only to Firebase Auth. */

const STORAGE_KEY = "me2027.dashboard.v1";
const HINT_KEY = "me2027.installHintDismissed.v1";
const SESSION_KEY = "me2027.session.v1";
const FOCUS_KEY = "me2027.focusTimer.v1";

const HABIT_COLORS = [
  "#2b4acb", "#2f9e44", "#1c7ed6", "#7048e8", "#b35c1e",
  "#d64545", "#3b5bdb", "#0b7285", "#c2255c", "#5f7a1f",
];
const LIST_COLORS = ["#ffa94d", "#63e6be", "#74c0fc", "#ff8787", "#b197fc", "#ffd43b"];
const GOAL_COLORS = {
  work: "#4dabf7", health: "#ff8787", money: "#51cf66",
  growth: "#f783ac", people: "#ffa94d",
};
const MOODS = [
  { face: "😖", labelKey: "mood0" },
  { face: "🙁", labelKey: "mood1" },
  { face: "😐", labelKey: "mood2" },
  { face: "🙂", labelKey: "mood3" },
  { face: "😄", labelKey: "mood4" },
];
function moodLabel(index) { return t(MOODS[index].labelKey); }
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
/* ---------- language (Arabic / English) ----------
   Default: Arabic on a truly first run (Mohamed is Arabic-first and the
   toggle is obvious in the header and on the welcome screen); existing
   users who already have dashboard data but no saved language choice
   keep English so nothing flips under them. Choice persists locally. */
const LANG_KEY = "me2027.lang.v1";
const GUEST_KEY = "me2027.guestChosen.v1";
const STRINGS = {
  en: {
    appTitle: "Me 2027 — Personal Planning Dashboard",
    installApp: "Install app",
    installHint: "Tip: add this page to your home screen to use it like an app — it works offline and your data stays on this device.",
    dismiss: "Dismiss",
    tabHabits: "Habits", tabMoney: "Money", tabLists: "Lists",
    tabCounters: "Counters", tabReminders: "Reminders", tabFocus: "Focus",
    yearLineLabel: "One line for the year", yearLinePh: "2027 is the year I…",
    countersTitle: "⏳ Counters",
    countersHint: "Add a counter for anything — recovery, a habit streak, a big day — and watch the days and months add up. Counters save with your dashboard and sync with your account.",
    addCounter: "+ Add a counter", addCounterTitle: "Add a counter",
    editCounter: "Edit counter", counterName: "Counter name",
    counterNamePh: "e.g. Since my surgery",
    counterStartDate: "Start date", saveCounter: "Save counter",
    noCounters: "No counters yet. Add your first one below — anything you want to count the days from.",
    deleteCounterConfirm: "Delete counter \"{title}\"?",
    counterDays: "{days} days",
    counterMonthsDays: "{months} months and {days} days",
    counterMonthsOnly: "{months} months",
    counterDaysOnly: "{days} days so far",
    counterCelebration: "🎉 {label}: {months} months today — keep going, you're doing great!",
    counterNext: "Next month milestone in {days} days ({date})",
    counterFuture: "Starts in {days} days ({date})",
    counterSince: "Since {date}",
    aclInjuryCounter: "ACL injury", aclSurgeryCounter: "ACL surgery",
    goals: "Goals", yearMap: "Year map", lookBack: "Look back at 2026",
    addGoal: "+ Add a goal", addGoalTitle: "Add a goal", editGoal: "Edit goal",
    goal: "Goal", goalPh: "e.g. Read 24 books", category: "Category",
    targetDate: "Target date", noteOptional: "Note (optional)",
    noteGoalPh: "How will you get there?", progress: "Progress",
    saveGoal: "Save goal", cancel: "Cancel",
    addHabitTitle: "Add a habit", habit: "Habit", habitPh: "e.g. Drink 2L water",
    detailOptional: "Detail (optional)", detailPh: "A small reminder",
    saveHabit: "Save habit", journal: "Journal", howDay: "How was your day?",
    saveEntry: "Save entry", savingsGoal: "Savings goal", label: "Label",
    target: "Target", save: "Save", addMoney: "Add money entry", kind: "Kind",
    income: "Income", expense: "Expense", savings: "Savings", amount: "Amount",
    noteMoneyPh: "What was it for?", addEntry: "Add entry",
    notifyTitle: "🔔 Reminder notifications",
    notifyNote: "In the browser/PWA, reminders fire reliably while the app is open or recently used. In the Android app, they are scheduled on the phone and fire even when the app is closed.",
    allowNotifications: "Allow notifications",
    addReminder: "Add a reminder", editReminder: "Edit reminder",
    reminderWhat: "What do you have to do?", reminderWhatPh: "e.g. Submit the assignment",
    dateTime: "Date & time", remindBefore: "Remind me before",
    atTime: "At the time", min5: "5 minutes before", min15: "15 minutes before",
    min30: "30 minutes before", hour1: "1 hour before", day1: "1 day before",
    custom: "Custom…", customLead: "Custom lead time (minutes)", customLeadPh: "e.g. 45",
    noteReminderPh: "Anything to remember?", saveReminder: "Save reminder",
    saveChanges: "Save changes", cancelEdit: "Cancel edit",
    upcoming: "Upcoming", pastDone: "Past & done",
    focusTimer: "⏱️ Focus timer", focusWhat: "What are you studying / doing?",
    focusWhatPh: "e.g. Database Systems revision", minUnit: "min",
    customMinutes: "Custom minutes", customMinPh: "e.g. 90", set: "Set",
    ready: "Ready", stopwatch: "⏲️ Stopwatch", start: "Start", pause: "Pause",
    resume: "Resume", reset: "Reset", lap: "Lap", focusSessions: "Focus sessions",
    account: "Account", yourAccount: "Your account", closeAccount: "Close account",
    guestExplain: "Guest: no sign-in needed. Your data stays only on this device — if you delete the app or clear the browser, it is gone.",
    accountExplain: "With an account: your dashboard is saved online. Delete the app, install it again, sign in, and your data comes back. You can also use the same account on your phone and computer.",
    configNote: "☁️ Cloud sync is not configured yet on this copy of the app, so sign-in is disabled for now. You can keep using everything as a guest — your data is saved on this device.",
    signIn: "Sign in", createAccount: "Create account", email: "Email",
    password: "Password", passwordPh: "At least 6 characters",
    forgot: "Forgot password?", continueGuest: "Continue as guest",
    syncNow: "Sync now", signOut: "Sign out",
    signOutNote: "Signing out keeps a copy of your data on this device as a guest. Your online copy stays saved in your account.",
    madeBy: "Made by Mohamed Ebrahim.",
    welcomeTitle: "Welcome to Me 2027",
    or: "or",
    googleNoteEmpty: "Google sign-in is not set up yet on this copy. Email sign-in and guest mode work as usual.",
    googleNoteNative: "Google sign-in is not available in this build. Email sign-in and guest mode still work.",
    signInWithGoogle: "Sign in with Google",
    showPassword: "Show password", hidePassword: "Hide password",
    settingsHelp: "Settings & help", closeHelp: "Close settings and help",
    helpAccountTitle: "Account or guest",
    helpNotifTitle: "Notifications",
    helpNotifDenied: "Notifications are off for this app. To turn them on, open your phone or browser settings for Me 2027 and allow notifications there.",
    helpLangTitle: "Language",
    helpLangBody: "Switch the whole interface between Arabic and English with the language button at the top. Your choice is remembered; your own content is never translated.",
    helpProfileTitle: "Profile picture",
    helpInstallTitle: "Install the app",
    helpInstallBody: "In the browser, tap Install app (or Add to Home Screen) to use Me 2027 like an app, offline, from your home screen.",
    helpIphoneTitle: "On iPhone",
    helpIphoneBody: "Open this site in Safari, tap Share, then Add to Home Screen. Notifications on iPhone work after adding it to the Home Screen (iOS 16.4 or newer).",
    iosInstallHint: "On iPhone: tap Share, then Add to Home Screen to install Me 2027.",
    helpRemindersTitle: "Reminders",
    helpRemindersBody: "Add a reminder with a date and time, and choose how early to be reminded. It will nudge you before it is due.",
    helpFocusTitle: "Focus timer",
    helpFocusBody: "Pick a preset or your own minutes, add what you are studying, and start. Finished sessions are logged with today and total summaries; the stopwatch has laps.",
    googleNoteFail: "Google sign-in could not load (check your connection). Email sign-in and guest mode still work.",
    profile: "Profile", displayName: "Display name", displayNamePh: "Your name",
    uploadPhoto: "Upload a picture", changePhoto: "Change picture",
    removePhoto: "Remove picture", saveProfile: "Save profile",
    photoHint: "A small picture, saved with your dashboard. It syncs with your account; as a guest it stays on this device.",
    photoTooLarge: "That picture is still too large after shrinking. Try a smaller or simpler image.",
    photoInvalid: "Please choose an image file.",
    photoSaved: "Profile saved ✓",
    guest: "Guest", signedInAs: "Signed in as {email}",
    guestUsing: "You are using Me 2027 as a guest.",
    statusLine: "Status: {status}. Changes save automatically while you are signed in.",
    syncing: "Syncing…", synced: "Synced ✓", offline: "Offline — will sync",
    syncProblem: "Sync problem", signedIn: "Signed in",
    all: "All", general: "General",
    noGoals: "No goals here yet. Add your first one below.",
    targetPrefix: "Target {date}", add10: "Add 10 percent to {title}",
    editItem: "Edit {title}", deleteItem: "Delete {title}",
    completePct: "{value}% complete",
    dayToGo: "1 day to go", daysToGo: "{days} days to go",
    dayOfYear: "Day {day} of 2027 · {left} days left",
    yearComplete: "2027 complete — time to look back",
    strongest: "Strongest habit this week", strongestCount: "Strongest habit this week ({count}×)",
    savedSoFar: "Saved so far", goalsCompleted: "Goals completed",
    keep: "Keep", stop: "Stop", startCard: "Start",
    keepPrompt: "What worked this year?", stopPrompt: "What drained you?",
    startPrompt: "What do you want more of?", add: "Add", addTo: "Add to {title}",
    prevWeek: "Previous week", nextWeek: "Next week",
    habitsDonePct: "{value}% of habits done", today: "Today",
    ofCount: "{done} of {total}", editHabits: "Edit habits", done: "Done",
    addHabit: "+ Add habit",
    mood0: "Rough", mood1: "Not great", mood2: "Okay", mood3: "Good", mood4: "Great",
    noJournal: "No entries yet. Pick a mood, write a line, save it.",
    deleteJournal: "Delete journal entry",
    savingsProgress: "Savings progress {value}%",
    savedOf: "{saved} of {target} saved",
    savedSetTarget: "{saved} saved — set a target below",
    expenses: "Expenses", leftOver: "Left over", noMoney: "No money entries yet. Add your first one above.",
    deleteMoney: "Delete money entry",
    openItems: "{count} open items", deleteList: "Delete list {title}",
    markDone: "Mark {title} done", markNotDone: "Mark {title} not done",
    newList: "New list", listName: "List name", create: "Create",
    deleteGoalConfirm: "Delete goal \"{title}\"?",
    deleteHabitConfirm: "Delete habit \"{title}\" and its check-ins?",
    deleteListConfirm: "Delete list \"{title}\"?",
    deleteReminderConfirm: "Delete reminder \"{title}\"?",
    welcomeBack: "Welcome back — your saved dashboard is loaded.",
    signedInSaved: "Signed in — your dashboard is saved to your account.",
    syncProblemToast: "Signed in, but sync hit a problem. Your data is safe on this device; tap Sync now to retry.",
    sessionExpired: "Your sign-in expired. Please sign in again — your data is still on this device.",
    continuingGuest: "Continuing as guest — data stays on this device.",
    creatingAccount: "Creating your account…", signingIn: "Signing in…",
    configNot: "Cloud sync is not configured yet on this copy of the app.",
    somethingWrong: "Something went wrong. Please try again.",
    resetSent: "Password reset email sent. Check your inbox, then sign in with the new password.",
    resetTypeEmail: "Type your email above first, then tap Forgot password.",
    resetFail: "Could not send the reset email. Please try again.",
    signedOutToast: "Signed out. Your data stays on this device as a guest, and online in your account.",
    syncedToast: "Synced ✓",
    syncRetry: "Sync problem — check your connection and try again.",
    leadAt: "at the time", leadDay: "1 day before", leadHour: "1 hour before",
    leadHours: "{count} hours before", leadMin: "{count} min before",
    dueNow: "due now", inTime: "in {text}", timeAgo: "{text} ago",
    duePrefix: "Due {when}", comingUp: "{count} coming up",
    noUpcoming: "Nothing coming up. Add a reminder above and Me 2027 will nudge you before it is due.",
    noPast: "No past reminders yet.", reminderSaved: "Reminder saved 🔔",
    notifAllowed: "Notifications allowed ✓", notifOn: "Notifications are on ✓",
    notifNotAllowed: "Notifications not allowed — reminders will show inside the app.",
    notifFail: "Could not enable notifications here — reminders will show inside the app.",
    notifyNative: "Android app: reminders are scheduled on your phone and fire even when the app is closed.",
    notifyUnsupported: "This browser does not support notifications. Reminders will still show inside the app.",
    notifyGranted: "Notifications are on ✓ — you will be reminded before things are due.",
    notifyBlocked: "Notifications are blocked in your browser settings. Allow them there, or reminders will only show inside the app.",
    notifyDefault: "Allow notifications so Me 2027 can remind you before something is due.",
    focusing: "Focusing", paused: "Paused", lapLabel: "Lap {count}",
    focusedToday: "Focused today", focusedTotal: "Focused in total",
    sessionsDone: "Sessions done",
    noFocus: "No focus sessions yet. Set a timer, study, and it will be logged here.",
    timesUp: "⏱️ Time's up: {label}",
    focusedFor: "You focused for {minutes} minutes. Nice work!",
    timerAway: "⏱️ Your focus timer finished while you were away.",
    sessionSaved: "Session saved to your focus history ✓",
    stopwatchSession: "Stopwatch session", focusDefault: "Focus",
    timerKind: "timer", stopwatchKind: "stopwatch",
    focusLeftPct: "{value}% of focus time left",
    err_EMAIL_EXISTS: "This email already has an account. Try signing in instead.",
    err_INVALID_LOGIN_CREDENTIALS: "Email or password is wrong. Check them and try again.",
    err_EMAIL_NOT_FOUND: "No account with this email. Create an account first.",
    err_INVALID_PASSWORD: "Email or password is wrong. Check them and try again.",
    err_WEAK_PASSWORD: "Password is too weak — use at least 6 characters.",
    err_INVALID_EMAIL: "That email address does not look right.",
    err_TOO_MANY_ATTEMPTS_TRY_LATER: "Too many tries. Wait a little, then try again.",
    err_OPERATION_NOT_ALLOWED: "This sign-in method is not enabled yet for this app.",
    err_USER_DISABLED: "This account has been disabled.",
    err_ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL: "This email already has an account with a different sign-in method. Sign in with email and password instead.",
    err_FEDERATED_USER_ID_ALREADY_LINKED: "This Google account is already linked to another account.",
    err_INVALID_IDP_RESPONSE: "Google sign-in did not complete. Please try again.",
    err_MISSING_OR_INVALID_NONCE: "Google sign-in did not complete. Please try again.",
  },
  ar: {
    appTitle: "Me 2027 — داشبورد تخطيط سنتك",
    installApp: "ثبّت التطبيق",
    installHint: "نصيحة: ضيف الصفحة دي لشاشة موبايلك الرئيسية عشان تستخدمها كتطبيق — بتشتغل من غير نت وبياناتك على جهازك.",
    dismiss: "إغلاق",
    tabHabits: "العادات", tabMoney: "الفلوس", tabLists: "القوائم",
    tabCounters: "العدّادات", tabReminders: "التذكيرات", tabFocus: "التركيز",
    yearLineLabel: "جملة واحدة للسنة", yearLinePh: "2027 هي السنة اللي…",
    countersTitle: "⏳ العدّادات",
    countersHint: "ضيف عدّاد لأي حاجة — تعافي، عادة مكمل عليها، يوم مهم — وشوف الأيام والشهور وهي بتزيد. العدّادات بتتحفظ مع داشبوردك وتتزامن مع حسابك.",
    addCounter: "+ ضيف عدّاد", addCounterTitle: "ضيف عدّاد",
    editCounter: "عدّل العدّاد", counterName: "اسم العدّاد",
    counterNamePh: "مثال: من يوم العملية",
    counterStartDate: "تاريخ البداية", saveCounter: "احفظ العدّاد",
    noCounters: "لسه مفيش عدّادات. ضيف أول واحد تحت — أي حاجة عاوز تعدّ الأيام من يومها.",
    deleteCounterConfirm: "تمسح عدّاد \"{title}\"؟",
    counterDays: "{days} يوم",
    counterMonthsDays: "{months} شهر و{days} يوم",
    counterMonthsOnly: "{months} شهر",
    counterDaysOnly: "{days} يوم لحد دلوقتي",
    counterCelebration: "🎉 {label}: النهارده كملت {months} شهر — عاش يا بطل، كمّل!",
    counterNext: "الاحتفال الجاي بعد {days} يوم ({date})",
    counterFuture: "هيبدأ بعد {days} يوم ({date})",
    counterSince: "من {date}",
    aclInjuryCounter: "إصابة ACL", aclSurgeryCounter: "عملية ACL",
    goals: "الأهداف", yearMap: "خريطة السنة", lookBack: "نظرة على 2026",
    addGoal: "+ ضيف هدف", addGoalTitle: "ضيف هدف", editGoal: "عدّل الهدف",
    goal: "الهدف", goalPh: "مثال: أقرأ 24 كتاب", category: "التصنيف",
    targetDate: "تاريخ الهدف", noteOptional: "ملاحظة (اختياري)",
    noteGoalPh: "هتوصل له إزاي؟", progress: "التقدم",
    saveGoal: "احفظ الهدف", cancel: "إلغاء",
    addHabitTitle: "ضيف عادة", habit: "العادة", habitPh: "مثال: أشرب 2 لتر مية",
    detailOptional: "تفصيلة (اختياري)", detailPh: "تذكير صغير",
    saveHabit: "احفظ العادة", journal: "اليوميات", howDay: "يومك كان عامل إيه؟",
    saveEntry: "احفظ", savingsGoal: "هدف الادخار", label: "الاسم",
    target: "المبلغ المستهدف", save: "احفظ", addMoney: "ضيف حركة فلوس", kind: "النوع",
    income: "دخل", expense: "مصروف", savings: "ادخار", amount: "المبلغ",
    noteMoneyPh: "كانت ليه؟", addEntry: "ضيف الحركة",
    notifyTitle: "🔔 إشعارات التذكير",
    notifyNote: "في المتصفح، التذكيرات بتوصلك والتطبيق مفتوح أو لسه مستخدمه قريب. في تطبيق الأندرويد، بتتجدول على الموبايل وبتوصلك حتى والتطبيق مقفول.",
    allowNotifications: "اسمح بالإشعارات",
    addReminder: "ضيف تذكير", editReminder: "عدّل التذكير",
    reminderWhat: "وراك إيه؟", reminderWhatPh: "مثال: أسلّم التكليف",
    dateTime: "التاريخ والوقت", remindBefore: "فكّرني قبلها بـ",
    atTime: "في نفس المعاد", min5: "5 دقائق", min15: "15 دقيقة",
    min30: "30 دقيقة", hour1: "ساعة", day1: "يوم",
    custom: "مدة تانية…", customLead: "قبلها بكام دقيقة؟", customLeadPh: "مثال: 45",
    noteReminderPh: "في حاجة تفتكرها؟", saveReminder: "احفظ التذكير",
    saveChanges: "احفظ التعديل", cancelEdit: "إلغاء التعديل",
    upcoming: "اللي جاي", pastDone: "اللي فات واللي خلص",
    focusTimer: "⏱️ مؤقّت التركيز", focusWhat: "بتذاكر / بتعمل إيه؟",
    focusWhatPh: "مثال: مراجعة قواعد البيانات", minUnit: "دقيقة",
    customMinutes: "دقائق من اختيارك", customMinPh: "مثال: 90", set: "ظبّط",
    ready: "جاهز", stopwatch: "⏲️ ساعة إيقاف", start: "ابدأ", pause: "إيقاف مؤقت",
    resume: "كمّل", reset: "تصفير", lap: "لفة", focusSessions: "جلسات التركيز",
    account: "الحساب", yourAccount: "حسابك", closeAccount: "إغلاق الحساب",
    guestExplain: "كضيف: من غير تسجيل. بياناتك على الجهاز ده بس — لو مسحت التطبيق أو نظّفت المتصفح، هتضيع.",
    accountExplain: "بحساب: داشبوردك بتتحفظ أونلاين. امسح التطبيق ونزّله تاني وسجّل دخول، وبياناتك هترجع. وتقدر تستخدم نفس الحساب على الموبايل والكمبيوتر.",
    configNote: "☁️ المزامنة لسه مش مفعّلة في النسخة دي، فتسجيل الدخول مقفول دلوقتي. تقدر تكمل كضيف عادي — بياناتك محفوظة على جهازك.",
    signIn: "تسجيل الدخول", createAccount: "إنشاء حساب", email: "الإيميل",
    password: "كلمة السر", passwordPh: "6 حروف على الأقل",
    forgot: "نسيت كلمة السر؟", continueGuest: "كمّل كضيف",
    syncNow: "زامن دلوقتي", signOut: "تسجيل الخروج",
    signOutNote: "تسجيل الخروج بيخلي نسخة من بياناتك على الجهاز ده كضيف، ونسختك الأونلاين محفوظة في حسابك.",
    madeBy: "من صنع محمد إبراهيم",
    welcomeTitle: "أهلًا بيك في Me 2027",
    or: "أو",
    googleNoteEmpty: "تسجيل الدخول بجوجل لسه مش مفعّل في النسخة دي. تسجيل الدخول بالإيميل ووضع الضيف شغالين عادي.",
    googleNoteNative: "تسجيل الدخول بجوجل مش متاح في النسخة دي. تسجيل الدخول بالإيميل ووضع الضيف شغالين عادي.",
    signInWithGoogle: "تسجيل الدخول بجوجل",
    showPassword: "إظهار كلمة السر", hidePassword: "إخفاء كلمة السر",
    settingsHelp: "الإعدادات والتعليمات", closeHelp: "إغلاق الإعدادات والتعليمات",
    helpAccountTitle: "حساب ولا ضيف",
    helpNotifTitle: "الإشعارات",
    helpNotifDenied: "الإشعارات مقفولة للتطبيق ده. عشان تشغّلها، افتح إعدادات موبايلك أو متصفحك لـ Me 2027 واسمح بالإشعارات من هناك.",
    helpLangTitle: "اللغة",
    helpLangBody: "بدّل واجهة التطبيق كلها بين العربي والإنجليزي من زرار اللغة اللي فوق. اختيارك بيتحفظ، والمحتوى بتاعك مش بيترجم أبدًا.",
    helpProfileTitle: "صورة البروفايل",
    helpInstallTitle: "تثبيت التطبيق",
    helpInstallBody: "في المتصفح، دوس «ثبّت التطبيق» (أو ضيفه للشاشة الرئيسية) عشان تستخدم Me 2027 كتطبيق، من غير نت، من شاشتك الرئيسية.",
    helpIphoneTitle: "على الآيفون",
    helpIphoneBody: "افتح الموقع ده في سفاري، دوس مشاركة، وبعدين «إضافة إلى الشاشة الرئيسية». إشعارات الآيفون بتشتغل بعد ما تضيفه للشاشة الرئيسية (iOS 16.4 أو أحدث).",
    iosInstallHint: "على الآيفون: دوس مشاركة، وبعدين «إضافة إلى الشاشة الرئيسية» عشان تثبّت Me 2027.",
    helpRemindersTitle: "التذكيرات",
    helpRemindersBody: "ضيف تذكير بتاريخ ووقت، واختار نفكّرك قبلها بإد إيه. هننبّهك قبل معاده.",
    helpFocusTitle: "مؤقّت التركيز",
    helpFocusBody: "اختار مدة جاهزة أو دقائق من عندك، اكتب بتذاكر إيه، وابدأ. الجلسات اللي تخلص بتتسجل بملخص النهارده والكل، وساعة الإيقاف فيها لفات.",
    googleNoteFail: "تسجيل الدخول بجوجل ما حمّلش (اتأكد من النت). تسجيل الدخول بالإيميل ووضع الضيف شغالين.",
    profile: "الملف الشخصي", displayName: "اسمك اللي يظهر", displayNamePh: "اسمك",
    uploadPhoto: "ارفع صورة", changePhoto: "غيّر الصورة",
    removePhoto: "امسح الصورة", saveProfile: "احفظ الملف الشخصي",
    photoHint: "صورة صغيرة بتتحفظ مع داشبوردك. بتتزامن مع حسابك، وكضيف بتفضل على الجهاز ده.",
    photoTooLarge: "الصورة لسه كبيرة حتى بعد تصغيرها. جرّب صورة أصغر أو أبسط.",
    photoInvalid: "اختار ملف صورة من فضلك.",
    photoSaved: "اتحفظ الملف الشخصي ✓",
    guest: "ضيف", signedInAs: "مسجل دخول بـ {email}",
    guestUsing: "إنت بتستخدم Me 2027 كضيف.",
    statusLine: "الحالة: {status}. التعديلات بتتحفظ لوحدها وإنت مسجل دخول.",
    syncing: "بيزامن…", synced: "متزامن ✓", offline: "مفيش نت — هيزامن بعدين",
    syncProblem: "مشكلة في المزامنة", signedIn: "مسجل دخول",
    all: "الكل", general: "عام",
    noGoals: "لسه مفيش أهداف هنا. ضيف أول هدف تحت.",
    targetPrefix: "الهدف: {date}", add10: "زوّد 10% على {title}",
    editItem: "عدّل {title}", deleteItem: "امسح {title}",
    completePct: "اكتمل {value}%",
    dayToGo: "باقي يوم واحد", daysToGo: "باقي {days} يوم",
    dayOfYear: "اليوم {day} من 2027 · باقي {left} يوم",
    yearComplete: "2027 خلصت — وقت النظرة للورا",
    strongest: "أقوى عادة الأسبوع ده", strongestCount: "أقوى عادة الأسبوع ده ({count} مرة)",
    savedSoFar: "اللي ادخرته لحد دلوقتي", goalsCompleted: "أهداف اكتملت",
    keep: "كمّل", stop: "وقّف", startCard: "ابدأ",
    keepPrompt: "إيه اللي نجح السنة دي؟", stopPrompt: "إيه اللي استنزفك؟",
    startPrompt: "عاوز إيه أكتر؟", add: "ضيف", addTo: "ضيف لـ {title}",
    prevWeek: "الأسبوع اللي فات", nextWeek: "الأسبوع الجاي",
    habitsDonePct: "خلصت {value}% من العادات", today: "النهارده",
    ofCount: "{done} من {total}", editHabits: "عدّل العادات", done: "خلاص",
    addHabit: "+ ضيف عادة",
    mood0: "صعب", mood1: "مش أوي", mood2: "عادي", mood3: "كويس", mood4: "رائع",
    noJournal: "لسه مفيش حاجة. اختار مزاجك واكتب سطر واحفظه.",
    deleteJournal: "امسح تدوينة اليوميات",
    savingsProgress: "تقدم الادخار {value}%",
    savedOf: "ادخرت {saved} من {target}",
    savedSetTarget: "ادخرت {saved} — حدد مبلغ مستهدف تحت",
    expenses: "المصروفات", leftOver: "اللي فاضل", noMoney: "لسه مفيش حركات فلوس. ضيف أول واحدة فوق.",
    deleteMoney: "امسح حركة الفلوس",
    openItems: "{count} حاجة لسه مفتوحة", deleteList: "امسح قائمة {title}",
    markDone: "علّم {title} كخلصت", markNotDone: "علّم {title} كلسه مخلصتش",
    newList: "قائمة جديدة", listName: "اسم القائمة", create: "إنشاء",
    deleteGoalConfirm: "تمسح هدف \"{title}\"؟",
    deleteHabitConfirm: "تمسح عادة \"{title}\" وتسجيلاتها؟",
    deleteListConfirm: "تمسح قائمة \"{title}\"؟",
    deleteReminderConfirm: "تمسح تذكير \"{title}\"؟",
    welcomeBack: "أهلًا بعودتك — داشبوردك المحفوظة اتحمّلت.",
    signedInSaved: "سجلت دخول — داشبوردك محفوظة في حسابك.",
    syncProblemToast: "سجلت دخول بس المزامنة فيها مشكلة. بياناتك في أمان على جهازك؛ دوس «زامن دلوقتي» للمحاولة تاني.",
    sessionExpired: "تسجيل دخولك انتهى. سجّل دخول تاني — بياناتك لسه على جهازك.",
    continuingGuest: "مكمّل كضيف — البيانات على الجهاز ده بس.",
    creatingAccount: "بنعمل حسابك…", signingIn: "بنسلّج دخولك…",
    configNot: "المزامنة لسه مش مفعّلة في النسخة دي.",
    somethingWrong: "حصلت مشكلة. جرّب تاني.",
    resetSent: "بعتنا إيميل إعادة تعيين كلمة السر. بص في بريدك وسجّل دخول بالجديدة.",
    resetTypeEmail: "اكتب إيميلك فوق الأول وبعدين دوس «نسيت كلمة السر».",
    resetFail: "معرفناش نبعت إيميل إعادة التعيين. جرّب تاني.",
    signedOutToast: "سجلت خروج. بياناتك على الجهاز ده كضيف، وأونلاين في حسابك.",
    syncedToast: "متزامن ✓",
    syncRetry: "مشكلة في المزامنة — اتأكد من النت وجرّب تاني.",
    leadAt: "في نفس المعاد", leadDay: "قبلها بيوم", leadHour: "قبلها بساعة",
    leadHours: "قبلها بـ {count} ساعة", leadMin: "قبلها بـ {count} دقيقة",
    dueNow: "معاده دلوقتي", inTime: "بعد {text}", timeAgo: "من {text}",
    duePrefix: "المعاد: {when}", comingUp: "{count} جايين",
    noUpcoming: "مفيش حاجة جاية. ضيف تذكير فوق وMe 2027 هيفكّرك قبل معاده.",
    noPast: "لسه مفيش تذكيرات فاتت.", reminderSaved: "اتحفظ التذكير 🔔",
    notifAllowed: "الإشعارات مسموحة ✓", notifOn: "الإشعارات شغالة ✓",
    notifNotAllowed: "الإشعارات مش مسموحة — التذكيرات هتظهر جوه التطبيق.",
    notifFail: "معرفناش نفعّل الإشعارات هنا — التذكيرات هتظهر جوه التطبيق.",
    notifyNative: "تطبيق الأندرويد: التذكيرات متجدولة على موبايلك وبتوصلك حتى والتطبيق مقفول.",
    notifyUnsupported: "المتصفح ده مش بيدعم الإشعارات. التذكيرات هتظهر جوه التطبيق.",
    notifyGranted: "الإشعارات شغالة ✓ — هنفكّرك قبل المواعيد.",
    notifyBlocked: "الإشعارات مقفولة من إعدادات المتصفح. اسمح بيها من هناك، أو التذكيرات هتظهر جوه التطبيق بس.",
    notifyDefault: "اسمح بالإشعارات عشان Me 2027 يفكّرك قبل مواعيدك.",
    focusing: "مركّز", paused: "متوقف مؤقتًا", lapLabel: "لفة {count}",
    focusedToday: "تركيز النهارده", focusedTotal: "التركيز كله",
    sessionsDone: "جلسات خلصت",
    noFocus: "لسه مفيش جلسات تركيز. ظبّط المؤقّت وذاكر، وهتتسجل هنا.",
    timesUp: "⏱️ الوقت خلص: {label}",
    focusedFor: "ركّزت {minutes} دقيقة. عاش!",
    timerAway: "⏱️ مؤقّت التركيز خلص وإنت بعيد.",
    sessionSaved: "اتحفظت الجلسة في سجل تركيزك ✓",
    stopwatchSession: "جلسة ساعة إيقاف", focusDefault: "تركيز",
    timerKind: "مؤقّت", stopwatchKind: "ساعة إيقاف",
    focusLeftPct: "باقي {value}% من وقت التركيز",
    err_EMAIL_EXISTS: "الإيميل ده عنده حساب أصلًا. جرّب تسجل دخول بدل كده.",
    err_INVALID_LOGIN_CREDENTIALS: "الإيميل أو كلمة السر غلط. راجعهم وجرّب تاني.",
    err_EMAIL_NOT_FOUND: "مفيش حساب بالإيميل ده. اعمل حساب الأول.",
    err_INVALID_PASSWORD: "الإيميل أو كلمة السر غلط. راجعهم وجرّب تاني.",
    err_WEAK_PASSWORD: "كلمة السر ضعيفة — خليها 6 حروف على الأقل.",
    err_INVALID_EMAIL: "الإيميل ده شكله مش صح.",
    err_TOO_MANY_ATTEMPTS_TRY_LATER: "محاولات كتير. استنى شوية وجرّب تاني.",
    err_OPERATION_NOT_ALLOWED: "طريقة تسجيل الدخول دي لسه مش مفعّلة في التطبيق.",
    err_USER_DISABLED: "الحساب ده متعطّل.",
    err_ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL: "الإيميل ده عنده حساب بطريقة تسجيل تانية. سجّل دخول بالإيميل وكلمة السر بدل كده.",
    err_FEDERATED_USER_ID_ALREADY_LINKED: "حساب جوجل ده مربوط بحساب تاني أصلًا.",
    err_INVALID_IDP_RESPONSE: "تسجيل الدخول بجوجل ما كملش. جرّب تاني.",
    err_MISSING_OR_INVALID_NONCE: "تسجيل الدخول بجوجل ما كملش. جرّب تاني.",
  },
};
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

function initialLang() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === "ar" || stored === "en") return stored;
    return localStorage.getItem(STORAGE_KEY) ? "en" : "ar";
  } catch (err) {
    return "ar";
  }
}
let lang = initialLang();

function t(key, vars) {
  let text = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  if (vars) {
    Object.keys(vars).forEach((name) => {
      text = text.split("{" + name + "}").join(String(vars[name]));
    });
  }
  return text;
}

function locale() {
  return lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
}

function monthName(index) {
  return lang === "ar" ? MONTHS_AR[index] : MONTHS[index];
}

/* Translate static markup (data-i18n / data-i18n-ph / data-i18n-aria)
   and flip direction. Dynamic content re-renders through t(). */
function applyLanguage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("appTitle");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPh));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  document.querySelectorAll(".lang-toggle").forEach((btn) => {
    btn.textContent = lang === "ar" ? "EN" : "عربي";
    btn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل للعربي");
  });
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    const visible = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-label", t(visible ? "hidePassword" : "showPassword"));
  });
  const hintText = document.getElementById("installHintText");
  if (hintText && isIosSafari()) hintText.textContent = t("iosInstallHint");
  if (typeof renderNotifyStatus === "function") renderNotifyStatus();
}

function setLanguage(next) {
  lang = next === "ar" ? "ar" : "en";
  try { localStorage.setItem(LANG_KEY, lang); } catch (err) { /* ignore */ }
  applyLanguage();
  renderAll();
  renderGoogleButtons();
}


function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* Default counters shown to everyone, at Mohamed's request: his ACL
   injury and surgery recovery counters. Users can edit or delete them
   like any other counter; countersSeeded makes sure they are only
   added once and never come back after a user deletes them. */
const DEFAULT_COUNTERS = [
  { seedKey: "aclInjuryCounter", title: "إصابة ACL", startDate: "2026-07-21" },
  { seedKey: "aclSurgeryCounter", title: "عملية ACL", startDate: "2026-08-06" },
];

function defaultCounters() {
  return DEFAULT_COUNTERS.map((c) => ({ id: uid(), ...c }));
}

function counterTitle(counter) {
  return (counter.seedKey && t(counter.seedKey)) || counter.title;
}

function seedState() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  return {
    version: 1,
    updatedAt: 0,
    localModified: false,
    settings: {
      yearLine: "2027 is the year I build in public and finish what I start.",
      savingsLabel: "Savings goal",
      savingsTarget: 50000,
    },
    goals: [
      { id: uid(), title: "Read 24 books", category: "Growth", note: "Two books a month, notes after each one.", targetDate: "2027-12-31", progress: 10, done: false },
      { id: uid(), title: "Save for a trip", category: "Money", note: "A fixed amount from every income.", targetDate: "2027-09-30", progress: 25, done: false },
      { id: uid(), title: "Run 10K without stopping", category: "Health", note: "Three runs a week, build up slowly.", targetDate: "2027-06-30", progress: 30, done: false },
      { id: uid(), title: "Ship one side project", category: "Work", note: "Small, finished, and shared publicly.", targetDate: "2027-04-30", progress: 0, done: false },
      { id: uid(), title: "Host one dinner a month", category: "People", note: "Family or friends, phones away.", targetDate: "2027-12-31", progress: 0, done: false },
    ],
    habits: [
      { id: uid(), title: "Sleep 8 hours", detail: "Screens off before bed", color: HABIT_COLORS[0], icon: "🌙" },
      { id: uid(), title: "Eat healthy", detail: "One proper meal at least", color: HABIT_COLORS[1], icon: "🥗" },
      { id: uid(), title: "Drink 2L water", detail: "Keep a bottle nearby", color: HABIT_COLORS[2], icon: "💧" },
      { id: uid(), title: "Workout", detail: "Even 20 minutes counts", color: HABIT_COLORS[5], icon: "🏋️" },
      { id: uid(), title: "Read or study", detail: "30 focused minutes", color: HABIT_COLORS[6], icon: "📖" },
      { id: uid(), title: "Plan tomorrow's tasks", detail: "Three priorities max", color: HABIT_COLORS[9], icon: "🗒️" },
    ],
    habitLogs: [], // [{ day: "YYYY-MM-DD", habitId }]
    journal: [],
    money: [],
    lists: [
      { id: uid(), title: "Books", color: LIST_COLORS[0], custom: false, items: [
        { id: uid(), text: "The book everyone keeps recommending", done: false },
        { id: uid(), text: "A short one for travel days", done: false },
      ] },
      { id: uid(), title: "Places", color: LIST_COLORS[1], custom: false, items: [
        { id: uid(), text: "A quiet town by the sea", done: false },
        { id: uid(), text: "Somewhere new in my own city", done: false },
      ] },
      { id: uid(), title: "Films", color: LIST_COLORS[2], custom: false, items: [
        { id: uid(), text: "A classic I keep putting off", done: false },
      ] },
      { id: uid(), title: "Gifts", color: LIST_COLORS[3], custom: false, items: [
        { id: uid(), text: "Something thoughtful for Mum", done: false },
        { id: uid(), text: "A useful gift for Dad", done: false },
      ] },
      { id: uid(), title: "To buy", color: LIST_COLORS[4], custom: false, items: [
        { id: uid(), text: "Running shoes", done: false },
        { id: uid(), text: "A good desk lamp", done: false },
      ] },
    ],
    review: [
      { id: uid(), kind: "keep", text: "The routine that actually worked" },
      { id: uid(), kind: "stop", text: "Saying yes to everything" },
      { id: uid(), kind: "start", text: "One small thing, every day" },
    ],
    reminders: [
      {
        id: uid(), title: "Plan your week", note: "Demo reminder — edit or delete me.",
        dueAt: tomorrow.getTime(), leadMinutes: 60, done: false, notifiedAt: null,
      },
    ],
    focusSessions: [], // [{ id, label, minutes, endedAt, day, kind }]
    counters: defaultCounters(), // [{ id, title, startDate: "YYYY-MM-DD", seedKey? }]
    countersSeeded: true, // default counters already added once
    profile: { name: "", avatar: "" }, // avatar: small data URL (<=~50KB)
  };
}

/* Fill in fields added in v2 (reminders, focus sessions, sync metadata)
   so old local data and older cloud copies keep working. */
function normalizeState(raw) {
  const base = seedState();
  if (!raw || typeof raw !== "object") return base;
  const next = Object.assign({}, base, raw);
  next.settings = Object.assign({}, base.settings, raw.settings || {});
  const validDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    toDayKey(parseDay(v)) === v ? v : "";
  delete next.settings.recovery;
  next.counters = (Array.isArray(raw.counters) ? raw.counters : [])
    .filter((c) => c && c.title && validDay(c.startDate))
    .map((c) => ({
      id: c.id || uid(),
      title: String(c.title).slice(0, 70),
      startDate: c.startDate,
      ...(DEFAULT_COUNTERS.some((d) => d.seedKey === c.seedKey)
        ? { seedKey: c.seedKey } : {}),
    }));
  /* Seed the default ACL counters once for existing users (including
     those whose counters list is still empty). The countersSeeded flag
     is saved with the state, so deleting a default counter sticks. */
  next.countersSeeded = Boolean(raw.countersSeeded);
  if (!next.countersSeeded) {
    DEFAULT_COUNTERS.forEach((d) => {
      const titles = [d.title, STRINGS.en[d.seedKey], STRINGS.ar[d.seedKey]];
      if (!next.counters.some((c) => c.seedKey === d.seedKey ||
          (c.startDate === d.startDate && titles.includes(c.title)))) {
        next.counters.push({ id: uid(), ...d });
      }
    });
    next.countersSeeded = true;
  }
  /* Migrate the short-lived fixed ACL recovery dates, if a user set
     them, into ordinary counters they can rename or delete. */
  const rawRecovery = (raw.settings && raw.settings.recovery &&
    typeof raw.settings.recovery === "object") ? raw.settings.recovery : {};
  [["ACL injury", rawRecovery.injuryDate], ["ACL surgery", rawRecovery.surgeryDate]]
    .forEach(([title, date]) => {
      if (validDay(date) && !next.counters.some((c) => c.startDate === date && c.title === title)) {
        next.counters.push({ id: uid(), title, startDate: date });
      }
    });
  ["goals", "habits", "habitLogs", "journal", "money", "lists", "review",
    "reminders", "focusSessions"].forEach((key) => {
    if (!Array.isArray(next[key])) next[key] = [];
  });
  /* v2 fields: an older saved copy has none — start empty, do not inject
     the demo reminder into an existing user's dashboard. */
  if (!Array.isArray(raw.reminders)) next.reminders = [];
  if (!Array.isArray(raw.focusSessions)) next.focusSessions = [];
  next.reminders = next.reminders.filter((r) => r && r.title && r.dueAt).map((r) => ({
    id: r.id || uid(),
    title: String(r.title),
    note: String(r.note || ""),
    dueAt: Number(r.dueAt) || Date.now(),
    leadMinutes: Math.max(0, Number(r.leadMinutes) || 0),
    done: Boolean(r.done),
    notifiedAt: r.notifiedAt ? Number(r.notifiedAt) : null,
  }));
  next.focusSessions = next.focusSessions.filter((s) => s && s.endedAt);
  const rawProfile = (raw.profile && typeof raw.profile === "object") ? raw.profile : {};
  next.profile = {
    name: String(rawProfile.name || "").slice(0, 60),
    avatar: typeof rawProfile.avatar === "string" &&
      (rawProfile.avatar.startsWith("data:image/") || rawProfile.avatar.startsWith("https://"))
      ? rawProfile.avatar : "",
  };
  next.updatedAt = Number(raw.updatedAt) || 0;
  next.localModified = Boolean(raw.localModified);
  next.version = 1;
  return next;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return seedState();
    return normalizeState(parsed);
  } catch (err) {
    return seedState();
  }
}

let state = loadState();
const ui = {
  tab: "year",
  subtab: "goals",
  categoryFilter: "All",
  selectedDay: toDayKey(new Date()),
  editHabits: false,
  editingGoalId: null,
  editingReminderId: null,
  editingCounterId: null,
  mood: 2,
  authMode: "signin",
};

/* Persist state. A normal save() is a user change: it stamps updatedAt,
   marks the local copy modified, and schedules a cloud push when signed
   in. save({ touch: false }) persists without claiming a user edit
   (seed, applying a cloud copy, marking a reminder notified). */
function save(options) {
  const opts = options || {};
  if (opts.touch !== false) {
    state.updatedAt = Date.now();
    state.localModified = true;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* storage full/blocked: keep the app usable in-memory */
  }
  if (opts.sync !== false && opts.touch !== false) scheduleSyncPush();
}

/* ---------- helpers ---------- */
function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function toDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function parseDay(key) {
  const parts = key.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDays(key, days) {
  const date = parseDay(key);
  date.setDate(date.getDate() + days);
  return toDayKey(date);
}

function fmtNumber(n) {
  return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function goalColor(category) {
  const key = String(category || "").trim().toLowerCase();
  if (GOAL_COLORS[key]) return GOAL_COLORS[key];
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  const palette = Object.values(GOAL_COLORS);
  return palette[hash % palette.length];
}

function ring(pct, size, color, label) {
  const value = Math.max(0, Math.min(100, Math.round(pct || 0)));
  const stroke = Math.max(5, Math.round(size / 11));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (value / 100) * c;
  const fontSize = Math.round(size * 0.24);
  return (
    '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"' +
    ' role="img" aria-label="' + esc(label || t("completePct", { value })) + '">' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="' + stroke + '"/>' +
    '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '"' +
    ' stroke-linecap="round" stroke-dasharray="' + filled.toFixed(1) + " " + c.toFixed(1) + '"' +
    ' transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>' +
    '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="' + fontSize + '">' + value + "%</text>" +
    "</svg>"
  );
}

function habitIcon(title) {
  const t = String(title || "").toLowerCase();
  if (/sleep|night|نوم/.test(t)) return "🌙";
  if (/water|drink|مية|ماء/.test(t)) return "💧";
  if (/eat|food|healthy|أكل/.test(t)) return "🥗";
  if (/workout|gym|run|sport|رياض/.test(t)) return "🏋️";
  if (/read|book|study|learn|قرا|مذاكر/.test(t)) return "📖";
  if (/plan|task|tomorrow|تخطيط/.test(t)) return "🗒️";
  if (/social|phone|screen|سوشيال/.test(t)) return "📵";
  if (/quiet|reflect|meditat|هدوء/.test(t)) return "☁️";
  if (/music|drum|guitar|موسيق/.test(t)) return "🎵";
  if (/code|project|work|كود|شغل/.test(t)) return "💻";
  if (/pray|quran|ذكر|صلاة/.test(t)) return "🤲";
  return "✨";
}

/* ---------- countdown + year line ---------- */
function renderCountdown() {
  const el = document.getElementById("countdown");
  const now = new Date();
  const start = new Date(2027, 0, 1);
  const end = new Date(2028, 0, 1);
  if (now < start) {
    const days = Math.ceil((start - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    el.textContent = days === 1 ? t("dayToGo") : t("daysToGo", { days });
  } else if (now < end) {
    const dayOfYear = Math.floor((now - start) / 86400000) + 1;
    const left = Math.ceil((end - now) / 86400000);
    el.textContent = t("dayOfYear", { day: dayOfYear, left });
  } else {
    el.textContent = t("yearComplete");
  }
}

function renderYearLine() {
  const input = document.getElementById("yearLine");
  if (document.activeElement !== input) input.value = state.settings.yearLine || "";
}

/* ---------- counters (free-form day counters) ----------
   Any user can add counters for anything: a title + start date.
   Stored in state.counters, so they sync with the account and stay
   local for guests. The two default ACL counters are Mohamed's and
   are shown to everyone at his request. */
function addMonthsClamped(date, months) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

function counterInfo(dateKey, today) {
  if (!dateKey) return null;
  const start = parseDay(dateKey);
  const now = today || parseDay(toDayKey(new Date()));
  const days = Math.round((now - start) / 86400000);
  if (days < 0) return { future: true, days, startDate: start };
  let months = (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (addMonthsClamped(start, months) > now) months -= 1;
  const lastMilestone = addMonthsClamped(start, months);
  const nextMilestone = addMonthsClamped(start, months + 1);
  const span = Math.max(1, Math.round((nextMilestone - lastMilestone) / 86400000));
  const intoMonth = Math.round((now - lastMilestone) / 86400000);
  return {
    future: false,
    days,
    months,
    restDays: intoMonth,
    isMilestone: months > 0 && intoMonth === 0,
    nextDate: nextMilestone,
    daysToNext: Math.round((nextMilestone - now) / 86400000),
    monthProgress: Math.min(100, Math.round((intoMonth / span) * 100)),
  };
}

function counterBodyHtml(info, dateKey) {
  if (!info) return "";
  if (info.future) {
    const when = info.startDate.toLocaleDateString(locale(),
      { day: "numeric", month: "long", year: "numeric" });
    return '<p class="muted counter-empty">' +
      esc(t("counterFuture", { days: Math.abs(info.days), date: when })) + "</p>";
  }
  const monthsText = info.months > 0
    ? (info.restDays > 0
      ? t("counterMonthsDays", { months: info.months, days: info.restDays })
      : t("counterMonthsOnly", { months: info.months }))
    : t("counterDaysOnly", { days: info.days });
  const since = parseDay(dateKey).toLocaleDateString(locale(),
    { day: "numeric", month: "long", year: "numeric" });
  const next = info.nextDate.toLocaleDateString(locale(),
    { day: "numeric", month: "long" });
  return (
    '<p class="counter-days">' + esc(t("counterDays", { days: info.days })) + "</p>" +
    '<p class="counter-months">' + esc(monthsText) + "</p>" +
    '<p class="muted counter-since">' + esc(t("counterSince", { date: since })) + "</p>" +
    '<div class="counter-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' +
      info.monthProgress + '"><span style="width:' + info.monthProgress + '%"></span></div>' +
    '<p class="muted counter-next">' +
      esc(t("counterNext", { days: info.daysToNext, date: next })) + "</p>"
  );
}

function renderCounters() {
  const grid = document.getElementById("counterGrid");
  if (!grid) return;
  const celebrations = [];
  if (!state.counters.length) {
    grid.innerHTML = '<div class="empty-note">' + esc(t("noCounters")) + "</div>";
  } else {
    grid.innerHTML = state.counters.map((counter) => {
      const info = counterInfo(counter.startDate);
      if (info && info.isMilestone) {
        celebrations.push(t("counterCelebration",
          { label: counterTitle(counter), months: info.months }));
      }
      return (
        '<section class="counter-tile' + (info && info.isMilestone ? " is-milestone" : "") + '">' +
        '<div class="counter-tile-head">' +
        '<h3 class="counter-title" dir="auto">' + esc(counterTitle(counter)) + "</h3>" +
        '<div class="counter-actions">' +
        '<button type="button" class="icon-btn" data-action="counter-edit" data-id="' + counter.id +
          '" aria-label="' + esc(t("editItem", { title: counterTitle(counter) })) + '">✎</button>' +
        '<button type="button" class="icon-btn" data-action="counter-delete" data-id="' + counter.id +
          '" aria-label="' + esc(t("deleteItem", { title: counterTitle(counter) })) + '">🗑</button>' +
        "</div></div>" +
        counterBodyHtml(info, counter.startDate) +
        "</section>"
      );
    }).join("");
  }
  const banner = document.getElementById("counterCelebration");
  if (banner) {
    banner.hidden = celebrations.length === 0;
    banner.textContent = celebrations.join(" ");
  }
}

function openCounterForm(counter) {
  const form = document.getElementById("counterForm");
  ui.editingCounterId = counter ? counter.id : null;
  document.getElementById("counterFormTitle").textContent =
    counter ? t("editCounter") : t("addCounterTitle");
  form.elements.title.value = counter ? counterTitle(counter) : "";
  form.elements.startDate.value = counter ? counter.startDate : toDayKey(new Date());
  form.hidden = false;
  form.elements.title.focus();
}

/* ---------- goals ---------- */
function renderGoals() {
  const grid = document.getElementById("goalGrid");
  const visible = state.goals.filter(
    (g) => ui.categoryFilter === "All" || g.category === ui.categoryFilter
  );
  if (!visible.length) {
    grid.innerHTML = '<div class="empty-note">' + esc(t("noGoals")) + '</div>';
  } else {
    grid.innerHTML = visible.map((goal) => {
      const color = goalColor(goal.category);
      const meta = goal.targetDate
        ? t("targetPrefix", { date: parseDay(goal.targetDate).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" }) })
        : "";
      return (
        '<article class="goal-card' + (goal.done ? " is-done" : "") + '">' +
        ring(goal.progress, 68, color, goal.title + ": " + goal.progress + "%") +
        '<div class="goal-body">' +
        '<div class="goal-title" dir="auto">' + esc(goal.title) + "</div>" +
        '<div class="goal-cat" dir="auto">' + esc(goal.category || t("general")) + "</div>" +
        (goal.note ? '<div class="goal-note" dir="auto">' + esc(goal.note) + "</div>" : "") +
        (meta ? '<div class="goal-meta">' + esc(meta) + "</div>" : "") +
        "</div>" +
        '<div class="goal-actions">' +
        '<button type="button" class="chip-btn" data-action="goal-plus" data-id="' + goal.id + '" aria-label="' + esc(t("add10", { title: goal.title })) + '">+10%</button>' +
        '<button type="button" class="icon-btn" data-action="goal-edit" data-id="' + goal.id + '" aria-label="' + esc(t("editItem", { title: goal.title })) + '">✎</button>' +
        '<button type="button" class="icon-btn" data-action="goal-delete" data-id="' + goal.id + '" aria-label="' + esc(t("deleteItem", { title: goal.title })) + '">🗑</button>' +
        "</div></article>"
      );
    }).join("");
  }

  const categories = ["All"].concat(
    Array.from(new Set(state.goals.map((g) => g.category).filter(Boolean)))
  );
  if (!categories.includes(ui.categoryFilter)) ui.categoryFilter = "All";
  document.getElementById("categoryFilters").innerHTML = categories.map((cat) =>
    '<button type="button" class="filter-pill' + (cat === ui.categoryFilter ? " is-active" : "") +
    '" data-action="goal-filter" data-cat="' + esc(cat) + '" dir="auto">' + esc(cat === "All" ? t("all") : cat) + "</button>"
  ).join("");
}

function openGoalForm(goal) {
  const form = document.getElementById("goalForm");
  ui.editingGoalId = goal ? goal.id : null;
  document.getElementById("goalFormTitle").textContent = goal ? t("editGoal") : t("addGoalTitle");
  form.elements.title.value = goal ? goal.title : "";
  form.elements.category.value = goal ? goal.category : "";
  form.elements.targetDate.value = goal ? goal.targetDate || "" : "";
  form.elements.note.value = goal ? goal.note || "" : "";
  form.elements.progress.value = goal ? goal.progress : 0;
  document.getElementById("goalProgressOut").textContent = (goal ? goal.progress : 0) + "%";
  form.hidden = false;
  form.elements.title.focus();
}

/* ---------- year map ---------- */
function renderYearMap() {
  const wrap = document.getElementById("yearMap");
  wrap.innerHTML = MONTHS.map((unused, index) => {
    const goals = state.goals.filter((g) => {
      if (!g.targetDate) return false;
      const d = parseDay(g.targetDate);
      return d.getFullYear() === 2027 && d.getMonth() === index;
    });
    return (
      '<article class="month-card' + (goals.length ? "" : " is-empty") + '">' +
      "<h3>" + esc(monthName(index)) + "</h3>" +
      (goals.length
        ? "<ul>" + goals.map((g) => '<li dir="auto">' + esc(g.title) + "</li>").join("") + "</ul>"
        : '<span class="muted">—</span>') +
      "</article>"
    );
  }).join("");
}

/* ---------- look back ---------- */
function moneyTotals() {
  const totals = { income: 0, expense: 0, savings: 0 };
  state.money.forEach((entry) => {
    if (totals[entry.kind] != null) totals[entry.kind] += Number(entry.amount) || 0;
  });
  return totals;
}

function renderLookback() {
  const weekAgo = addDays(toDayKey(new Date()), -6);
  const counts = {};
  state.habitLogs.forEach((log) => {
    if (log.day >= weekAgo) counts[log.habitId] = (counts[log.habitId] || 0) + 1;
  });
  let strongest = null;
  state.habits.forEach((habit) => {
    const count = counts[habit.id] || 0;
    if (count > 0 && (!strongest || count > strongest.count)) strongest = { habit, count };
  });
  const totals = moneyTotals();
  const doneGoals = state.goals.filter((g) => g.done || g.progress >= 100).length;

  const stats = [
    {
      value: strongest ? strongest.habit.title : "—",
      label: strongest ? t("strongestCount", { count: strongest.count }) : t("strongest"),
    },
    { value: fmtNumber(totals.savings), label: t("savedSoFar") },
    { value: doneGoals + " / " + state.goals.length, label: t("goalsCompleted") },
  ];
  document.getElementById("lookbackStats").innerHTML = stats.map((s) =>
    '<div class="stat-card"><div class="stat-value" dir="auto">' + esc(s.value) +
    '</div><div class="stat-label">' + esc(s.label) + "</div></div>"
  ).join("");

  const sections = [
    { kind: "keep", title: t("keep"), prompt: t("keepPrompt") },
    { kind: "stop", title: t("stop"), prompt: t("stopPrompt") },
    { kind: "start", title: t("startCard"), prompt: t("startPrompt") },
  ];
  document.getElementById("lookbackCards").innerHTML = sections.map((section) => {
    const items = state.review.filter((item) => item.kind === section.kind);
    return (
      '<article class="review-card review-card--' + section.kind + '">' +
      "<h3>" + section.title + "</h3>" +
      '<p class="review-prompt">' + section.prompt + "</p>" +
      '<ul class="review-items">' +
      items.map((item) =>
        '<li><span dir="auto">' + esc(item.text) + "</span>" +
        '<button type="button" class="icon-btn" data-action="review-delete" data-id="' + item.id +
        '" aria-label="' + esc(t("deleteItem", { title: item.text })) + '">×</button></li>'
      ).join("") +
      "</ul>" +
      '<form class="review-add" data-kind="' + section.kind + '">' +
      '<label class="sr-only" for="review-' + section.kind + '">' + esc(t("addTo", { title: section.title })) + "</label>" +
      '<input id="review-' + section.kind + '" name="text" dir="auto" maxlength="160" placeholder="' + esc(t("addTo", { title: section.title })) + '…">' +
      '<button type="submit">' + esc(t("add")) + '</button></form>' +
      "</article>"
    );
  }).join("");
}

/* ---------- habits ---------- */
function habitDoneOn(habitId, day) {
  return state.habitLogs.some((log) => log.habitId === habitId && log.day === day);
}

function dayCompletion(day) {
  if (!state.habits.length) return 0;
  const done = state.habits.filter((h) => habitDoneOn(h.id, day)).length;
  return Math.round((done / state.habits.length) * 100);
}

function renderWeekStrip() {
  const selected = parseDay(ui.selectedDay);
  const sunday = addDays(ui.selectedDay, -selected.getDay());
  const cells = [
    '<button type="button" class="day-cell" data-action="week-prev" aria-label="' + esc(t("prevWeek")) + '"><span aria-hidden="true">‹</span></button>',
  ];
  for (let i = 0; i < 7; i += 1) {
    const day = addDays(sunday, i);
    const date = parseDay(day);
    const entry = state.journal.find((j) => j.day === day);
    const mood = entry ? MOODS[entry.mood].face : "";
    cells.push(
      '<button type="button" class="day-cell' + (day === ui.selectedDay ? " is-selected" : "") +
      '" data-action="day-select" data-day="' + day + '" role="option" aria-selected="' +
      (day === ui.selectedDay) + '" aria-label="' +
      date.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" }) + '">' +
      "<span>" + date.toLocaleDateString(locale(), { weekday: "short" }) + " " + date.getDate() + "</span>" +
      ring(dayCompletion(day), 52, "#e9eefb", t("habitsDonePct", { value: dayCompletion(day) })) +
      '<span class="day-mood" aria-hidden="true">' + mood + "</span></button>"
    );
  }
  cells.push(
    '<button type="button" class="day-cell" data-action="week-next" aria-label="' + esc(t("nextWeek")) + '"><span aria-hidden="true">›</span></button>'
  );
  document.getElementById("weekStrip").innerHTML = cells.join("");
}

function renderHabits() {
  renderWeekStrip();
  const date = parseDay(ui.selectedDay);
  const today = toDayKey(new Date());
  document.getElementById("habitDayTitle").textContent =
    (ui.selectedDay === today ? t("today") + " · " : "") +
    date.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" });
  const doneCount = state.habits.filter((h) => habitDoneOn(h.id, ui.selectedDay)).length;
  document.getElementById("habitCount").textContent =
    t("ofCount", { done: doneCount, total: state.habits.length });
  document.getElementById("editHabitsBtn").textContent = ui.editHabits ? t("done") : t("editHabits");

  const tiles = state.habits.map((habit) => {
    const done = habitDoneOn(habit.id, ui.selectedDay);
    return (
      '<button type="button" class="habit-tile' + (done ? " is-done" : "") +
      '" style="background:linear-gradient(160deg,' + habit.color + "," + habit.color + 'cc)"' +
      ' data-action="habit-toggle" data-id="' + habit.id + '" aria-pressed="' + done + '">' +
      '<span class="habit-check" aria-hidden="true">' + (done ? "✓" : "") + "</span>" +
      (ui.editHabits
        ? '<span class="habit-delete" role="button" tabindex="0" data-action="habit-delete" data-id="' +
          habit.id + '" aria-label="' + esc(t("deleteItem", { title: habit.title })) + '">×</span>'
        : "") +
      '<span class="habit-icon" aria-hidden="true">' + esc(habit.icon || habitIcon(habit.title)) + "</span>" +
      '<span class="habit-title" dir="auto">' + esc(habit.title) + "</span>" +
      (habit.detail ? '<span class="habit-detail" dir="auto">' + esc(habit.detail) + "</span>" : "") +
      "</button>"
    );
  });
  tiles.push(
    '<button type="button" class="habit-tile habit-tile--add" data-action="habit-add">' + esc(t("addHabit")) + '</button>'
  );
  document.getElementById("habitGrid").innerHTML = tiles.join("");
}

/* ---------- journal ---------- */
function renderJournal() {
  document.getElementById("moodPicker").innerHTML = MOODS.map((mood, index) =>
    '<button type="button" class="mood-btn' + (index === ui.mood ? " is-selected" : "") +
    '" data-action="mood-select" data-mood="' + index + '" role="radio" aria-checked="' +
    (index === ui.mood) + '" aria-label="' + esc(moodLabel(index)) + '">' + mood.face + "</button>"
  ).join("");
  document.getElementById("journalMoodLabel").textContent = moodLabel(ui.mood);

  const entries = state.journal.slice().sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("journalList").innerHTML = entries.length
    ? entries.map((entry) =>
        '<article class="journal-entry">' +
        '<span class="mood" aria-hidden="true">' + MOODS[entry.mood].face + "</span>" +
        '<div class="body"><div class="when">' +
        parseDay(entry.day).toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short", year: "numeric" }) +
        " · " + esc(moodLabel(entry.mood)) + "</div>" +
        '<div dir="auto">' + esc(entry.text) + "</div></div>" +
        '<button type="button" class="icon-btn" data-action="journal-delete" data-id="' + entry.id +
        '" aria-label="' + esc(t("deleteJournal")) + '">🗑</button></article>'
      ).join("")
    : '<p class="muted">' + esc(t("noJournal")) + '</p>';
}

/* ---------- money ---------- */
function renderMoney() {
  const totals = moneyTotals();
  const target = Number(state.settings.savingsTarget) || 0;
  const pct = target > 0 ? Math.min(100, (totals.savings / target) * 100) : 0;
  document.getElementById("savingsRing").innerHTML =
    ring(pct, 104, "#51cf66", t("savingsProgress", { value: Math.round(pct) }));
  document.getElementById("savingsLabelOut").textContent =
    state.settings.savingsLabel || t("savingsGoal");
  document.getElementById("savingsSummary").textContent = target > 0
    ? t("savedOf", { saved: fmtNumber(totals.savings), target: fmtNumber(target) })
    : t("savedSetTarget", { saved: fmtNumber(totals.savings) });

  const form = document.getElementById("savingsForm");
  if (document.activeElement !== form.elements.label) {
    form.elements.label.value = state.settings.savingsLabel || "";
  }
  if (document.activeElement !== form.elements.target) {
    form.elements.target.value = target || "";
  }

  const cards = [
    { value: fmtNumber(totals.income), label: t("income") },
    { value: fmtNumber(totals.expense), label: t("expenses") },
    { value: fmtNumber(totals.income - totals.expense - totals.savings), label: t("leftOver") },
  ];
  document.getElementById("moneyTotals").innerHTML = cards.map((s) =>
    '<div class="stat-card"><div class="stat-value">' + esc(s.value) +
    '</div><div class="stat-label">' + esc(s.label) + "</div></div>"
  ).join("");

  const entries = state.money.slice().sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("moneyList").innerHTML = entries.length
    ? entries.map((entry) =>
        '<article class="money-entry">' +
        '<span class="money-kind money-kind--' + entry.kind + '">' + esc(t(entry.kind)) + "</span>" +
        '<div class="money-body" dir="auto">' + esc(entry.note || "—") +
        '<div class="muted">' +
        new Date(entry.createdAt).toLocaleDateString(locale(), { day: "numeric", month: "short", year: "numeric" }) +
        "</div></div>" +
        '<span class="money-amount">' + (entry.kind === "income" ? "+" : "−") +
        fmtNumber(entry.amount) + "</span>" +
        '<button type="button" class="icon-btn" data-action="money-delete" data-id="' + entry.id +
        '" aria-label="' + esc(t("deleteMoney")) + '">🗑</button></article>'
      ).join("")
    : '<div class="empty-note">' + esc(t("noMoney")) + '</div>';
}

/* ---------- lists ---------- */
function renderLists() {
  const cards = state.lists.map((list) => {
    const open = list.items.filter((item) => !item.done).length;
    return (
      '<article class="list-card">' +
      '<div class="list-head">' +
      '<span class="list-dot" style="background:' + list.color + '" aria-hidden="true"></span>' +
      '<h2 dir="auto">' + esc(list.title) + "</h2>" +
      '<span class="list-count" aria-label="' + esc(t("openItems", { count: open })) + '">' + open + "</span>" +
      (list.custom
        ? '<button type="button" class="icon-btn" data-action="list-delete" data-id="' + list.id +
          '" aria-label="' + esc(t("deleteList", { title: list.title })) + '">🗑</button>'
        : "") +
      "</div>" +
      '<ul class="list-items">' +
      list.items.map((item) =>
        '<li class="' + (item.done ? "is-done" : "") + '">' +
        '<button type="button" class="list-check" data-action="list-toggle" data-list="' + list.id +
        '" data-id="' + item.id + '" aria-pressed="' + item.done +
        '" aria-label="' + esc(t(item.done ? "markNotDone" : "markDone", { title: item.text })) + '">' +
        '<span class="box" aria-hidden="true">' + (item.done ? "✓" : "") + "</span></button>" +
        '<span class="item-text" dir="auto">' + esc(item.text) + "</span>" +
        '<button type="button" class="icon-btn" data-action="list-item-delete" data-list="' + list.id +
        '" data-id="' + item.id + '" aria-label="' + esc(t("deleteItem", { title: item.text })) + '">×</button>' +
        "</li>"
      ).join("") +
      "</ul>" +
      '<form class="list-add" data-list="' + list.id + '">' +
      '<label class="sr-only" for="add-' + list.id + '">' + esc(t("addTo", { title: list.title })) + "</label>" +
      '<input id="add-' + list.id + '" name="text" dir="auto" maxlength="140" placeholder="' + esc(t("addTo", { title: list.title })) + '">' +
      '<button type="submit">' + esc(t("add")) + '</button></form>' +
      "</article>"
    );
  });
  cards.push(
    '<article class="new-list-card"><h2>' + esc(t("newList")) + '</h2>' +
    '<form class="list-add" id="newListForm">' +
    '<label class="sr-only" for="newListTitle">' + esc(t("newList")) + '</label>' +
    '<input id="newListTitle" name="title" dir="auto" maxlength="50" placeholder="' + esc(t("listName")) + '">' +
    '<button type="submit">' + esc(t("create")) + '</button></form></article>'
  );
  document.getElementById("listsGrid").innerHTML = cards.join("");
}

function renderAll() {
  renderCountdown();
  renderYearLine();
  renderCounters();
  renderGoals();
  renderYearMap();
  renderLookback();
  renderHabits();
  renderJournal();
  renderMoney();
  renderLists();
  renderReminders();
  renderFocus();
  renderAccount();
}

/* ---------- tabs ---------- */
function switchTab(tab) {
  ui.tab = tab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  ["year", "habits", "money", "lists", "counters", "reminders", "focus"].forEach((name) => {
    document.getElementById("tab-" + name).classList.toggle("is-active", name === tab);
  });
}

function switchSubtab(subtab) {
  ui.subtab = subtab;
  document.querySelectorAll("[data-subtab]").forEach((btn) => {
    const active = btn.dataset.subtab === subtab;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  ["goals", "yearmap", "lookback"].forEach((name) => {
    document.getElementById("subtab-" + name).classList.toggle("is-active", name === subtab);
  });
}

/* ---------- actions ---------- */
function handleAction(action, el, event) {
  const id = el.dataset.id;
  switch (action) {
    case "goal-plus": {
      const goal = state.goals.find((g) => g.id === id);
      if (goal) {
        goal.progress = Math.min(100, goal.progress + 10);
        goal.done = goal.progress >= 100;
      }
      break;
    }
    case "goal-edit": {
      openGoalForm(state.goals.find((g) => g.id === id));
      return;
    }
    case "goal-delete": {
      const goal = state.goals.find((g) => g.id === id);
      if (goal && !window.confirm(t("deleteGoalConfirm", { title: goal.title }))) return;
      state.goals = state.goals.filter((g) => g.id !== id);
      break;
    }
    case "counter-edit": {
      openCounterForm(state.counters.find((c) => c.id === id));
      return;
    }
    case "counter-delete": {
      const counter = state.counters.find((c) => c.id === id);
      if (counter && !window.confirm(t("deleteCounterConfirm", { title: counterTitle(counter) }))) return;
      state.counters = state.counters.filter((c) => c.id !== id);
      break;
    }
    case "goal-filter":
      ui.categoryFilter = el.dataset.cat;
      renderGoals();
      return;
    case "review-delete":
      state.review = state.review.filter((item) => item.id !== id);
      break;
    case "day-select":
      ui.selectedDay = el.dataset.day;
      renderHabits();
      return;
    case "week-prev":
      ui.selectedDay = addDays(ui.selectedDay, -7);
      renderHabits();
      return;
    case "week-next":
      ui.selectedDay = addDays(ui.selectedDay, 7);
      renderHabits();
      return;
    case "habit-toggle": {
      if (ui.editHabits) return;
      const existing = state.habitLogs.findIndex(
        (log) => log.habitId === id && log.day === ui.selectedDay
      );
      if (existing >= 0) state.habitLogs.splice(existing, 1);
      else state.habitLogs.push({ day: ui.selectedDay, habitId: id });
      break;
    }
    case "habit-delete": {
      event.stopPropagation();
      const habit = state.habits.find((h) => h.id === id);
      if (habit && !window.confirm(t("deleteHabitConfirm", { title: habit.title }))) return;
      state.habits = state.habits.filter((h) => h.id !== id);
      state.habitLogs = state.habitLogs.filter((log) => log.habitId !== id);
      break;
    }
    case "habit-add": {
      const form = document.getElementById("habitForm");
      form.hidden = false;
      form.elements.title.focus();
      return;
    }
    case "mood-select":
      ui.mood = Number(el.dataset.mood);
      renderJournal();
      return;
    case "journal-delete":
      state.journal = state.journal.filter((entry) => entry.id !== id);
      break;
    case "money-delete":
      state.money = state.money.filter((entry) => entry.id !== id);
      break;
    case "list-toggle": {
      const list = state.lists.find((l) => l.id === el.dataset.list);
      const item = list && list.items.find((i) => i.id === id);
      if (item) item.done = !item.done;
      break;
    }
    case "list-item-delete": {
      const list = state.lists.find((l) => l.id === el.dataset.list);
      if (list) list.items = list.items.filter((i) => i.id !== id);
      break;
    }
    case "list-delete": {
      const list = state.lists.find((l) => l.id === id);
      if (list && !window.confirm(t("deleteListConfirm", { title: list.title }))) return;
      state.lists = state.lists.filter((l) => l.id !== id);
      break;
    }
    default:
      return;
  }
  save();
  renderAll();
}

/* ---------- wiring ---------- */
function init() {
  applyLanguage();
  document.querySelectorAll(".lang-toggle").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(lang === "ar" ? "en" : "ar"));
  });
  renderAll();
  save({ touch: false }); // persist the seed on first run (not a user edit)
  setupAccount();
  setupHelp();
  setupPasswordToggles();
  setupReminders();
  setupFocus();
  startReminderLoop();
  restoreSession();

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll("[data-subtab]").forEach((btn) => {
    btn.addEventListener("click", () => switchSubtab(btn.dataset.subtab));
  });

  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (el) handleAction(el.dataset.action, el, event);
  });
  document.addEventListener("keydown", (event) => {
    const el = event.target.closest && event.target.closest('[data-action="habit-delete"]');
    if (el && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleAction("habit-delete", el, event);
    }
  });

  const yearLine = document.getElementById("yearLine");
  yearLine.addEventListener("input", () => {
    state.settings.yearLine = yearLine.value;
    save();
  });

  document.getElementById("addCounterToggle").addEventListener("click", () => openCounterForm(null));
  document.getElementById("counterFormCancel").addEventListener("click", () => {
    document.getElementById("counterForm").hidden = true;
    ui.editingCounterId = null;
  });
  document.getElementById("counterForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const title = form.elements.title.value.trim();
    const startDate = form.elements.startDate.value;
    if (!title || !startDate) return;
    if (ui.editingCounterId) {
      const counter = state.counters.find((c) => c.id === ui.editingCounterId);
      if (counter) { counter.title = title; counter.startDate = startDate; delete counter.seedKey; }
    } else {
      state.counters.push({ id: uid(), title, startDate });
    }
    ui.editingCounterId = null;
    form.hidden = true;
    form.reset();
    save();
    renderCounters();
  });

  document.getElementById("addGoalToggle").addEventListener("click", () => openGoalForm(null));
  document.getElementById("goalFormCancel").addEventListener("click", () => {
    document.getElementById("goalForm").hidden = true;
    ui.editingGoalId = null;
  });
  const goalForm = document.getElementById("goalForm");
  goalForm.elements.progress.addEventListener("input", (event) => {
    document.getElementById("goalProgressOut").textContent = event.target.value + "%";
  });
  goalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = {
      title: goalForm.elements.title.value.trim(),
      category: goalForm.elements.category.value.trim() || "General",
      targetDate: goalForm.elements.targetDate.value || "",
      note: goalForm.elements.note.value.trim(),
      progress: Number(goalForm.elements.progress.value) || 0,
    };
    if (!data.title) return;
    data.done = data.progress >= 100;
    if (ui.editingGoalId) {
      const goal = state.goals.find((g) => g.id === ui.editingGoalId);
      if (goal) Object.assign(goal, data);
    } else {
      state.goals.push(Object.assign({ id: uid() }, data));
    }
    ui.editingGoalId = null;
    goalForm.hidden = true;
    goalForm.reset();
    save();
    renderAll();
  });

  document.getElementById("editHabitsBtn").addEventListener("click", () => {
    ui.editHabits = !ui.editHabits;
    renderHabits();
  });
  const habitForm = document.getElementById("habitForm");
  document.getElementById("habitFormCancel").addEventListener("click", () => {
    habitForm.hidden = true;
  });
  habitForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = habitForm.elements.title.value.trim();
    if (!title) return;
    state.habits.push({
      id: uid(),
      title,
      detail: habitForm.elements.detail.value.trim(),
      color: HABIT_COLORS[state.habits.length % HABIT_COLORS.length],
      icon: habitIcon(title),
    });
    habitForm.reset();
    habitForm.hidden = true;
    save();
    renderAll();
  });

  document.getElementById("journalSave").addEventListener("click", () => {
    const text = document.getElementById("journalText").value.trim();
    if (!text) {
      document.getElementById("journalText").focus();
      return;
    }
    state.journal.push({
      id: uid(), day: ui.selectedDay, mood: ui.mood, text, createdAt: Date.now(),
    });
    document.getElementById("journalText").value = "";
    save();
    renderAll();
  });

  document.getElementById("savingsForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    state.settings.savingsLabel = form.elements.label.value.trim() || t("savingsGoal");
    state.settings.savingsTarget = Math.max(0, Number(form.elements.target.value) || 0);
    save();
    renderAll();
  });

  const moneyForm = document.getElementById("moneyForm");
  moneyForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = Number(moneyForm.elements.amount.value);
    if (!amount || amount <= 0) return;
    state.money.push({
      id: uid(),
      kind: moneyForm.elements.kind.value,
      amount,
      note: moneyForm.elements.note.value.trim(),
      createdAt: Date.now(),
    });
    moneyForm.reset();
    save();
    renderAll();
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.classList.contains("review-add")) {
      event.preventDefault();
      const text = form.elements.text.value.trim();
      if (!text) return;
      state.review.push({ id: uid(), kind: form.dataset.kind, text });
      save();
      renderAll();
    } else if (form.classList.contains("list-add") && form.dataset.list) {
      event.preventDefault();
      const text = form.elements.text.value.trim();
      const list = state.lists.find((l) => l.id === form.dataset.list);
      if (!text || !list) return;
      list.items.push({ id: uid(), text, done: false });
      save();
      renderAll();
    } else if (form.id === "newListForm") {
      event.preventDefault();
      const title = form.elements.title.value.trim();
      if (!title) return;
      state.lists.push({
        id: uid(),
        title,
        color: LIST_COLORS[state.lists.length % LIST_COLORS.length],
        custom: true,
        items: [],
      });
      save();
      renderAll();
    }
  });

  setupInstall();
  registerServiceWorker();
}

/* ---------- PWA install ---------- */
function isStandaloneDisplay() {
  return Boolean(
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true
  );
}

/* iOS Safari has no install prompt: it needs Share -> Add to Home
   Screen instructions instead. Chrome/Firefox/Edge on iOS are not
   Safari and cannot install PWAs the same way. */
function isIosSafari(ua, maxTouchPoints) {
  const agent = String(ua || window.navigator.userAgent || "");
  const touch = typeof maxTouchPoints === "number"
    ? maxTouchPoints : (window.navigator.maxTouchPoints || 0);
  const iosDevice = /iPhone|iPad|iPod/i.test(agent) ||
    (/Macintosh/i.test(agent) && touch > 1);
  if (!iosDevice) return false;
  return /Safari/i.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(agent);
}

function shouldShowInstallUi(native, standalone) {
  return !native && !standalone;
}

function setupInstall() {
  const installBtn = document.getElementById("installBtn");
  const hint = document.getElementById("installHint");
  if (!installBtn || !hint) return;
  /* Never pitch installing inside the native app or an already
     installed PWA — the user is already in the app. */
  if (!shouldShowInstallUi(isNativeApp(), isStandaloneDisplay())) {
    installBtn.hidden = true;
    hint.hidden = true;
    return;
  }
  let deferredPrompt = null;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    installBtn.hidden = false;
    hint.hidden = true;
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installBtn.hidden = true;
    hint.hidden = true;
  });

  let hintDismissed = false;
  try { hintDismissed = Boolean(localStorage.getItem(HINT_KEY)); } catch (err) { /* ignore */ }
  if (!hintDismissed) {
    const hintText = document.getElementById("installHintText");
    if (hintText && isIosSafari()) hintText.textContent = t("iosInstallHint");
    hint.hidden = false;
  }
  document.getElementById("installHintClose").addEventListener("click", () => {
    hint.hidden = true;
    try { localStorage.setItem(HINT_KEY, "1"); } catch (err) { /* ignore */ }
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const secure = window.location.protocol === "https:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  if (!secure) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* offline support is progressive enhancement */
    });
  });
}

document.addEventListener("DOMContentLoaded", init);

/* ================================================================
   v2: accounts + cloud sync (Firebase), reminders, focus timer.
   ================================================================ */

/* ---------- toast ---------- */
function showToast(message) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  stack.appendChild(toast);
  window.setTimeout(() => toast.remove(), 6500);
}

/* ---------- accounts + sync (Firebase REST, no SDK) ----------
   Auth: Identity Toolkit REST (accounts:signUp / signInWithPassword /
   sendOobCode) + securetoken refresh. Sync: one Firestore document
   users/{uid} holding the whole dashboard as a JSON string field
   "data" plus "updatedAt" (integerValue, ms since epoch). Access is
   limited to the owner by firestore.rules (request.auth.uid == uid).
   The Firebase web apiKey in config.js is a public identifier, not a
   secret; safety comes from Auth + those rules. */
function firebaseConfig() {
  const cfg = (window.ME2027_CONFIG || {}).firebase || {};
  const apiKey = String(cfg.apiKey || "").trim();
  const authDomain = String(cfg.authDomain || "").trim();
  const projectId = String(cfg.projectId || "").trim();
  const googleClientId = String(cfg.googleClientId || "").trim();
  return { apiKey, authDomain, projectId, googleClientId, configured: Boolean(apiKey && projectId) };
}

let session = null; // { accessToken (Firebase idToken), refreshToken, expiresAt, user: { id, email } }
let syncStatus = "guest"; // guest | syncing | synced | queued | error
let syncTimer = null;
let syncInFlight = false;
let syncQueued = false;

function setSyncStatus(status) {
  syncStatus = status;
  renderAccount();
}

function persistSession() {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch (err) { /* ignore */ }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.accessToken || !parsed.user || !parsed.user.id) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

function sessionFromAuthResponse(data) {
  if (!data || !data.idToken || !data.localId) return null;
  return {
    accessToken: data.idToken,
    refreshToken: data.refreshToken || "",
    expiresAt: Date.now() + (Number(data.expiresIn) || 3600) * 1000,
    user: { id: data.localId, email: data.email || "" },
  };
}

/* Firebase error codes arrive like "EMAIL_EXISTS" or
   "WEAK_PASSWORD : Password should be at least 6 characters". */
function friendlyAuthError(rawMessage) {
  const code = String(rawMessage || "").split(":")[0].trim().toUpperCase();
  const key = "err_" + code;
  return STRINGS.en[key] ? t(key) : t("somethingWrong");
}

async function authRequest(action, body) {
  const cfg = firebaseConfig();
  const url = "https://identitytoolkit.googleapis.com/v1/accounts:" +
    action + "?key=" + encodeURIComponent(cfg.apiKey);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.assign({ returnSecureToken: true }, body)),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const raw = (data.error && data.error.message) || "";
    throw new Error(friendlyAuthError(raw));
  }
  return data;
}

async function refreshSession() {
  if (!session || !session.refreshToken) return false;
  const cfg = firebaseConfig();
  try {
    const response = await fetch(
      "https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(cfg.apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: session.refreshToken,
        }).toString(),
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.id_token) return false;
    session = {
      accessToken: data.id_token,
      refreshToken: data.refresh_token || session.refreshToken,
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: { id: data.user_id || session.user.id, email: session.user.email },
    };
    persistSession();
    return true;
  } catch (err) {
    return false;
  }
}

async function ensureFreshSession() {
  if (!session) return false;
  if (session.expiresAt - Date.now() > 60000) return true;
  return refreshSession();
}

function firestoreDocUrl() {
  const cfg = firebaseConfig();
  return "https://firestore.googleapis.com/v1/projects/" +
    encodeURIComponent(cfg.projectId) +
    "/databases/(default)/documents/users/" +
    encodeURIComponent(session.user.id);
}

function firestoreHeaders() {
  return {
    Authorization: "Bearer " + session.accessToken,
    "Content-Type": "application/json",
  };
}

/* The exact Firestore document body pushed on sync (kept pure for
   testing): dashboard JSON in a string field, updatedAt in ms. */
function buildSyncPayload(dashboardState) {
  return {
    fields: {
      data: { stringValue: JSON.stringify(dashboardState) },
      updatedAt: { integerValue: String(dashboardState.updatedAt || Date.now()) },
    },
  };
}

async function fetchRemoteState() {
  const response = await fetch(firestoreDocUrl(), { headers: firestoreHeaders() });
  if (response.status === 404) return null; // no cloud copy yet
  if (!response.ok) {
    const err = new Error("Could not load your saved data (" + response.status + ")");
    err.status = response.status;
    throw err;
  }
  const doc = await response.json();
  const fields = (doc && doc.fields) || {};
  let data = null;
  try {
    data = JSON.parse((fields.data && fields.data.stringValue) || "null");
  } catch (err) { data = null; }
  if (!data) return null;
  return {
    data,
    updatedAt: Number(fields.updatedAt && fields.updatedAt.integerValue) || 0,
  };
}

async function pushRemoteState() {
  const url = firestoreDocUrl() +
    "?updateMask.fieldPaths=data&updateMask.fieldPaths=updatedAt";
  const response = await fetch(url, {
    method: "PATCH",
    headers: firestoreHeaders(),
    body: JSON.stringify(buildSyncPayload(state)),
  });
  if (!response.ok) {
    const err = new Error("Sync failed (" + response.status + ")");
    err.status = response.status;
    throw err;
  }
}

function scheduleSyncPush() {
  if (!session || !firebaseConfig().configured) return;
  window.clearTimeout(syncTimer);
  syncTimer = window.setTimeout(() => { syncNow(); }, 1200);
}

async function syncNow() {
  if (!session || !firebaseConfig().configured) return;
  if (syncInFlight) { syncQueued = true; return; }
  syncInFlight = true;
  setSyncStatus("syncing");
  try {
    if (!(await ensureFreshSession())) throw new Error("Session expired");
    try {
      await pushRemoteState();
    } catch (err) {
      /* Expired/rejected idToken: refresh once and retry. */
      if (err.status === 401 && (await refreshSession())) await pushRemoteState();
      else throw err;
    }
    state.localModified = false;
    save({ touch: false, sync: false });
    setSyncStatus("synced");
  } catch (err) {
    /* Offline or server error: keep local data, retry on next change/online. */
    setSyncStatus(navigator.onLine === false ? "queued" : "error");
  } finally {
    syncInFlight = false;
    if (syncQueued) {
      syncQueued = false;
      scheduleSyncPush();
    }
  }
}

/* Merge rule on sign-in (also documented in README):
   - No cloud copy yet  -> upload this device's data.
   - Cloud copy exists and this device has no unsynced edits
     (fresh install / demo seed) -> use the cloud copy. This is what
     makes data come back after reinstalling.
   - Both changed -> the copy with the newer updatedAt wins. */
async function pullAndMerge() {
  setSyncStatus("syncing");
  const remote = await fetchRemoteState();
  if (!remote) {
    await pushRemoteState();
    state.localModified = false;
    save({ touch: false, sync: false });
    setSyncStatus("synced");
    return "uploaded";
  }
  const remoteUpdatedAt = remote.updatedAt || 0;
  const localIsNewer = state.localModified && (state.updatedAt || 0) > remoteUpdatedAt;
  if (localIsNewer) {
    await pushRemoteState();
    state.localModified = false;
    save({ touch: false, sync: false });
    setSyncStatus("synced");
    return "uploaded-newer-local";
  }
  state = normalizeState(remote.data);
  state.updatedAt = remoteUpdatedAt;
  state.localModified = false;
  save({ touch: false, sync: false });
  renderAll();
  rescheduleNativeReminders();
  setSyncStatus("synced");
  return "downloaded";
}

async function afterSignIn() {
  persistSession();
  renderAccount();
  try {
    if (!(await ensureFreshSession())) throw new Error("Session expired");
    const result = await pullAndMerge();
    showToast(result === "downloaded" ? t("welcomeBack") : t("signedInSaved"));
  } catch (err) {
    setSyncStatus("error");
    showToast(t("syncProblemToast"));
  }
}

async function restoreSession() {
  if (!firebaseConfig().configured) {
    setSyncStatus("guest");
    return;
  }
  session = loadSession();
  if (!session) {
    setSyncStatus("guest");
    return;
  }
  renderAccount();
  try {
    if (!(await ensureFreshSession())) {
      session = null;
      persistSession();
      setSyncStatus("guest");
      showToast(t("sessionExpired"));
      return;
    }
    await pullAndMerge();
  } catch (err) {
    setSyncStatus(navigator.onLine === false ? "queued" : "error");
  }
}

window.addEventListener("online", () => {
  if (session && (syncStatus === "queued" || syncStatus === "error")) syncNow();
});

function syncStatusLabel() {
  if (!session) return t("guest");
  if (syncStatus === "syncing") return t("syncing");
  if (syncStatus === "synced") return t("synced");
  if (syncStatus === "queued") return t("offline");
  if (syncStatus === "error") return t("syncProblem");
  return t("signedIn");
}

/* ---------- avatar + profile ---------- */
const PERSON_SVG =
  '<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" aria-hidden="true">' +
  '<circle cx="12" cy="8" r="4" fill="currentColor"/>' +
  '<path d="M4 20c1.2-3.4 4.2-5 8-5s6.8 1.6 8 5" fill="currentColor"/></svg>';

function avatarInitial() {
  const name = (state.profile && state.profile.name || "").trim();
  if (name) return name.charAt(0).toUpperCase();
  const email = session && session.user.email || "";
  return email ? email.charAt(0).toUpperCase() : "";
}

/* Paint an avatar element: uploaded picture > initials > person icon. */
function paintAvatar(el) {
  if (!el) return;
  const picture = state.profile && state.profile.avatar;
  if (picture) {
    el.innerHTML = "";
    const img = document.createElement("img");
    img.src = picture;
    img.alt = "";
    el.appendChild(img);
    el.classList.add("has-picture");
    return;
  }
  el.classList.remove("has-picture");
  const initial = avatarInitial();
  el.innerHTML = initial ? esc(initial) : PERSON_SVG;
}

function renderAccount() {
  const btn = document.getElementById("accountBtn");
  const pill = document.getElementById("syncStatus");
  if (!btn || !pill) return;
  paintAvatar(document.getElementById("accountAvatar"));
  btn.setAttribute("aria-label", t("account"));
  pill.textContent = syncStatusLabel();
  pill.dataset.state = session ? syncStatus : "guest";

  const who = document.getElementById("accountWho");
  const signedOut = document.getElementById("accountSignedOut");
  const signedIn = document.getElementById("accountSignedIn");
  const configNote = document.getElementById("accountConfigNote");
  const syncLine = document.getElementById("accountSyncLine");
  if (!who) return;
  const configured = firebaseConfig().configured;
  configNote.hidden = configured || Boolean(session);
  signedOut.hidden = Boolean(session);
  signedIn.hidden = !session;
  const displayName = (state.profile && state.profile.name || "").trim();
  who.textContent = session
    ? (displayName ? displayName + " · " : "") +
      t("signedInAs", { email: session.user.email || t("account") })
    : t("guestUsing");
  if (syncLine) {
    syncLine.textContent = t("statusLine", { status: syncStatusLabel() });
  }
  document.querySelectorAll(".auth-form").forEach((form) => {
    form.querySelectorAll("input, button").forEach((el) => { el.disabled = !configured; });
  });
  const welcomeNote = document.querySelector(".welcome-config-note");
  if (welcomeNote) welcomeNote.hidden = configured;
  /* Profile editor mirrors saved state (without clobbering typing). */
  paintAvatar(document.getElementById("profileAvatar"));
  const nameInput = document.getElementById("profileNameInput");
  if (nameInput && document.activeElement !== nameInput) {
    nameInput.value = state.profile.name || "";
  }
  const removeBtn = document.getElementById("profileRemoveBtn");
  if (removeBtn) removeBtn.hidden = !(state.profile && state.profile.avatar);
  const uploadLabel = document.getElementById("profileUploadLabel");
  if (uploadLabel) {
    uploadLabel.textContent = state.profile && state.profile.avatar
      ? t("changePhoto") : t("uploadPhoto");
  }
}

function setAccountMsg(message, isError) {
  document.querySelectorAll("#accountMsg, .welcome-msg").forEach((el) => {
    el.textContent = message || "";
    el.classList.toggle("is-error", Boolean(isError));
  });
}

function setProfileMsg(message, isError) {
  const el = document.getElementById("profileMsg");
  if (!el) return;
  el.textContent = message || "";
  el.classList.toggle("is-error", Boolean(isError));
}

/* Profile picture: shrink client-side to <=256px JPEG so the data URL
   stays small enough (~<=50KB) to live inside the synced dashboard
   document (Firestore documents cap at 1MB). Nothing is uploaded to
   any storage service; the picture rides inside dashboard state. */
const PROFILE_MAX_BYTES = 50 * 1024;
const PROFILE_MAX_DIM = 256;

function dataUrlBytes(dataUrl) {
  const base64 = String(dataUrl).split(",")[1] || "";
  return Math.floor(base64.length * 3 / 4);
}

/* Draw the image into a canvas at decreasing sizes/qualities until the
   JPEG fits the budget. Returns a data URL or null when still too big.
   Canvas/image creation are injectable for testing. */
function compressImageToDataUrl(img, makeCanvas) {
  const create = makeCanvas || (() => document.createElement("canvas"));
  let dim = PROFILE_MAX_DIM;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const scale = Math.min(1, dim / Math.max(img.width, img.height));
    const canvas = create();
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5]) {
      const url = canvas.toDataURL("image/jpeg", quality);
      if (dataUrlBytes(url) <= PROFILE_MAX_BYTES) return url;
    }
    dim = Math.round(dim * 0.7);
  }
  return null;
}

function processProfileFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || "").startsWith("image/")) {
      reject(new Error(t("photoInvalid")));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error(t("photoTooLarge")));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(t("photoInvalid")));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(t("photoInvalid")));
      img.onload = () => {
        const url = compressImageToDataUrl(img);
        if (!url) reject(new Error(t("photoTooLarge")));
        else resolve(url);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- Sign in with Google (GIS on web, native plugin in APK) ---------- */
function isNativeApp() {
  const cap = window.Capacitor;
  return Boolean(cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform());
}

let gisPromise = null;
function loadGoogleIdentity() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve(window.google);
  }
  if (gisPromise) return gisPromise;
  gisPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.accounts) resolve(window.google);
      else reject(new Error("GIS unavailable"));
    };
    script.onerror = () => { gisPromise = null; reject(new Error("GIS load failed")); };
    document.head.appendChild(script);
  });
  return gisPromise;
}

/* Pure request body for accounts:signInWithIdp (kept testable). */
function buildGoogleSignInBody(idToken, requestUri) {
  return {
    postBody: "id_token=" + encodeURIComponent(idToken) + "&providerId=google.com",
    requestUri,
    returnIdpCredential: true,
  };
}

/* Shared exchange: a Google ID token (from GIS on web, or from the
   native Capacitor plugin in the APK) becomes a Firebase session via
   Identity Toolkit, then the exact same merge/sync flow as email. */
async function exchangeGoogleIdToken(idToken, googleUser) {
  setAccountMsg(t("signingIn"));
  try {
    const data = await authRequest("signInWithIdp", buildGoogleSignInBody(
      idToken, window.location.origin + window.location.pathname
    ));
    const next = sessionFromAuthResponse(data);
    if (!next) {
      setAccountMsg(t("somethingWrong"), true);
      return;
    }
    session = next;
    /* Google name/photo become the profile default only when the user
       has not set their own; never overwrite a user-set picture/name. */
    const displayName = data.displayName || (googleUser && googleUser.displayName);
    const photoUrl = data.photoUrl || (googleUser && googleUser.photoUrl);
    let profileChanged = false;
    if (!state.profile.name && displayName) {
      state.profile.name = String(displayName).slice(0, 60);
      profileChanged = true;
    }
    if (!state.profile.avatar && photoUrl) {
      state.profile.avatar = String(photoUrl);
      profileChanged = true;
    }
    if (profileChanged) save();
    setAccountMsg("");
    closeAccountSurfaces();
    await afterSignIn();
    enterApp();
  } catch (err) {
    setAccountMsg(err.message || t("somethingWrong"), true);
  }
}

async function onGoogleCredential(response) {
  const credential = response && response.credential;
  if (!credential) {
    setAccountMsg(t("err_INVALID_IDP_RESPONSE"), true);
    return;
  }
  await exchangeGoogleIdToken(credential, null);
}

/* Native Google sign-in inside the Android APK via
   @capacitor-firebase/authentication (skipNativeAuth: the plugin only
   runs the native Google account picker and returns an ID token; the
   Firebase session itself is created by exchangeGoogleIdToken above,
   exactly like the web flow). Accessed through the Capacitor bridge
   because this static app has no bundler/imports. */
function nativeGooglePlugin() {
  if (!isNativeApp()) return null;
  const cap = window.Capacitor;
  const plugin = cap && cap.Plugins && cap.Plugins.FirebaseAuthentication;
  return plugin && typeof plugin.signInWithGoogle === "function" ? plugin : null;
}

function isGoogleCancel(err) {
  const text = String((err && (err.code || err.message)) || err || "").toLowerCase();
  return text.includes("cancel") || text.includes("12501") || text.includes("popup_closed");
}

async function signInWithGoogleNative() {
  const plugin = nativeGooglePlugin();
  if (!plugin) {
    setAccountMsg(t("googleNoteNative"), true);
    return;
  }
  setAccountMsg(t("signingIn"));
  try {
    const result = await plugin.signInWithGoogle();
    const idToken = result && result.credential && result.credential.idToken;
    if (!idToken) {
      setAccountMsg(t("err_INVALID_IDP_RESPONSE"), true);
      return;
    }
    await exchangeGoogleIdToken(idToken, result.user || null);
  } catch (err) {
    if (isGoogleCancel(err)) {
      setAccountMsg(""); // user backed out of the picker: stay quiet
      return;
    }
    setAccountMsg(t("googleNoteFail"), true);
  }
}

function renderGoogleButtons() {
  const slots = document.querySelectorAll(".google-slot");
  const notes = document.querySelectorAll(".google-note");
  if (!slots.length) return;
  const showNote = (key) => {
    slots.forEach((slot) => { slot.innerHTML = ""; slot.hidden = true; });
    notes.forEach((note) => { note.textContent = t(key); note.hidden = false; });
  };
  if (isNativeApp()) {
    if (!nativeGooglePlugin()) { showNote("googleNoteNative"); return; }
    notes.forEach((note) => { note.hidden = true; });
    slots.forEach((slot) => {
      slot.hidden = false;
      slot.innerHTML =
        '<button type="button" class="btn google-native-btn">' +
        '<span class="google-g" aria-hidden="true">G</span>' +
        "<span>" + esc(t("signInWithGoogle")) + "</span></button>";
      slot.querySelector(".google-native-btn")
        .addEventListener("click", signInWithGoogleNative);
    });
    return;
  }
  const clientId = firebaseConfig().googleClientId;
  if (!clientId) { showNote("googleNoteEmpty"); return; }
  notes.forEach((note) => { note.hidden = true; });
  slots.forEach((slot) => { slot.hidden = false; });
  loadGoogleIdentity().then((google) => {
    google.accounts.id.initialize({
      client_id: clientId,
      callback: onGoogleCredential,
    });
    slots.forEach((slot) => {
      slot.innerHTML = "";
      google.accounts.id.renderButton(slot, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        locale: lang === "ar" ? "ar" : "en",
        width: Math.min(360, Math.max(240, slot.clientWidth || 320)),
      });
    });
  }).catch(() => showNote("googleNoteFail"));
}

/* ---------- password visibility ---------- */
function resetPasswordVisibility() {
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    const wrap = btn.closest(".password-wrap");
    const input = wrap && wrap.querySelector('input[name="password"]');
    if (input) input.type = "password";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", t("showPassword"));
    btn.classList.remove("is-visible");
  });
}

function setupPasswordToggles() {
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".password-wrap");
      const input = wrap && wrap.querySelector('input[name="password"]');
      if (!input) return;
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      btn.setAttribute("aria-pressed", String(visible));
      btn.setAttribute("aria-label", t(visible ? "hidePassword" : "showPassword"));
      btn.classList.toggle("is-visible", visible);
      input.focus();
    });
  });
}

/* ---------- settings & help ---------- */
function setupHelp() {
  const modal = document.getElementById("helpModal");
  const openBtn = document.getElementById("helpBtn");
  if (!modal || !openBtn) return;
  const open = () => {
    /* Install instructions only make sense in a regular browser. */
    const installSection = document.getElementById("helpInstallSection");
    if (installSection) {
      installSection.hidden = !shouldShowInstallUi(isNativeApp(), isStandaloneDisplay());
    }
    refreshNotificationPermission();
    modal.hidden = false;
  };
  const close = () => { modal.hidden = true; };
  openBtn.addEventListener("click", open);
  document.getElementById("helpClose").addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) close();
  });
}

/* ---------- welcome gate + account modal ---------- */
function guestChosen() {
  try { return localStorage.getItem(GUEST_KEY) === "1"; } catch (err) { return false; }
}
function rememberGuestChoice() {
  try { localStorage.setItem(GUEST_KEY, "1"); } catch (err) { /* ignore */ }
}
function shouldShowWelcome() {
  return !loadSession() && !guestChosen();
}
function hideWelcome() {
  const gate = document.getElementById("welcomeGate");
  if (gate) gate.hidden = true;
}
function closeAccountSurfaces() {
  const modal = document.getElementById("accountModal");
  if (modal) modal.hidden = true;
  hideWelcome();
  setAccountMsg("");
  resetPasswordVisibility();
}

function setupAccount() {
  const modal = document.getElementById("accountModal");
  const gate = document.getElementById("welcomeGate");
  const open = () => { modal.hidden = false; renderAccount(); renderGoogleButtons(); };
  const close = () => {
    modal.hidden = true;
    setAccountMsg("");
    resetPasswordVisibility();
  };
  document.getElementById("accountBtn").addEventListener("click", open);
  document.getElementById("accountClose").addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) close();
  });

  const chooseGuest = () => {
    rememberGuestChoice();
    closeAccountSurfaces();
    showToast(t("continuingGuest"));
    enterApp();
  };
  document.getElementById("guestBtn").addEventListener("click", chooseGuest);
  const welcomeGuest = document.querySelector(".welcome-guest-btn");
  if (welcomeGuest) welcomeGuest.addEventListener("click", chooseGuest);

  if (gate && shouldShowWelcome()) {
    gate.hidden = false;
  } else {
    armNotificationRequestOnFirstGesture();
  }
  refreshNotificationPermission();
  renderGoogleButtons();

  /* Sign in / create account mode, shared by welcome + modal. */
  document.querySelectorAll("[data-authmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.authMode = btn.dataset.authmode;
      document.querySelectorAll("[data-authmode]").forEach((b) =>
        b.classList.toggle("is-active", b.dataset.authmode === ui.authMode));
      document.querySelectorAll(".auth-submit").forEach((submit) => {
        submit.textContent = ui.authMode === "signup" ? t("createAccount") : t("signIn");
      });
      document.querySelectorAll('.auth-form [name="password"]').forEach((input) => {
        input.autocomplete = ui.authMode === "signup" ? "new-password" : "current-password";
      });
      resetPasswordVisibility();
      setAccountMsg("");
    });
  });

  document.querySelectorAll(".auth-form").forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!firebaseConfig().configured) {
        setAccountMsg(t("configNot"), true);
        return;
      }
      const email = form.elements.email.value.trim();
      const password = form.elements.password.value;
      const submitBtn = form.querySelector(".auth-submit");
      submitBtn.disabled = true;
      setAccountMsg(ui.authMode === "signup" ? t("creatingAccount") : t("signingIn"));
      try {
        const data = ui.authMode === "signup"
          ? await authRequest("signUp", { email, password })
          : await authRequest("signInWithPassword", { email, password });
        form.elements.password.value = "";
        const next = sessionFromAuthResponse(data);
        if (!next) {
          setAccountMsg(t("somethingWrong"), true);
          return;
        }
        session = next;
        setAccountMsg("");
        closeAccountSurfaces();
        await afterSignIn();
        enterApp();
      } catch (err) {
        setAccountMsg(err.message || t("somethingWrong"), true);
      } finally {
        submitBtn.disabled = false;
      }
    });
  });

  document.querySelectorAll(".forgot-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!firebaseConfig().configured) {
        setAccountMsg(t("configNot"), true);
        return;
      }
      const form = btn.closest("form");
      const email = form.elements.email.value.trim();
      if (!email) {
        setAccountMsg(t("resetTypeEmail"), true);
        return;
      }
      try {
        await authRequest("sendOobCode", { requestType: "PASSWORD_RESET", email });
        setAccountMsg(t("resetSent"));
      } catch (err) {
        setAccountMsg(err.message || t("resetFail"), true);
      }
    });
  });

  document.getElementById("syncNowBtn").addEventListener("click", async () => {
    try {
      if (!(await ensureFreshSession())) throw new Error("Session expired");
      await pullAndMerge();
      showToast(t("syncedToast"));
    } catch (err) {
      setSyncStatus("error");
      showToast(t("syncRetry"));
    }
  });

  document.getElementById("signOutBtn").addEventListener("click", () => {
    /* Firebase sign-out is local: drop the stored session/tokens.
       Remember the guest choice so the welcome gate does not nag. */
    session = null;
    persistSession();
    rememberGuestChoice();
    setSyncStatus("guest");
    renderAccount();
    close();
    showToast(t("signedOutToast"));
  });

  /* Profile picture + display name (guest local, signed-in syncs). */
  const photoInput = document.getElementById("profilePhotoInput");
  if (photoInput) {
    photoInput.addEventListener("change", async () => {
      const file = photoInput.files && photoInput.files[0];
      photoInput.value = "";
      if (!file) return;
      try {
        const dataUrl = await processProfileFile(file);
        state.profile.avatar = dataUrl;
        save();
        renderAccount();
        setProfileMsg(t("photoSaved"));
      } catch (err) {
        setProfileMsg(err.message || t("photoInvalid"), true);
      }
    });
  }
  const removeBtn = document.getElementById("profileRemoveBtn");
  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      state.profile.avatar = "";
      save();
      renderAccount();
      setProfileMsg(t("photoSaved"));
    });
  }
  const saveProfileBtn = document.getElementById("profileSaveBtn");
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener("click", () => {
      const nameInput = document.getElementById("profileNameInput");
      state.profile.name = nameInput.value.trim().slice(0, 60);
      save();
      renderAccount();
      setProfileMsg(t("photoSaved"));
    });
  }
}

/* ---------- reminders + notifications ---------- */
function reminderNotifyAt(reminder) {
  return reminder.dueAt - (reminder.leadMinutes || 0) * 60000;
}

function isReminderDue(reminder, now) {
  return !reminder.done && !reminder.notifiedAt && reminderNotifyAt(reminder) <= now;
}

function leadLabel(minutes) {
  if (!minutes) return t("leadAt");
  if (minutes === 1440) return t("leadDay");
  if (minutes === 60) return t("leadHour");
  if (minutes % 60 === 0) return t("leadHours", { count: minutes / 60 });
  return t("leadMin", { count: minutes });
}

function relativeLabel(timestamp, now) {
  const diff = timestamp - now;
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  let text;
  if (mins < 1) text = "now";
  else if (mins < 60) text = mins + " min";
  else if (mins < 1440) text = Math.round(mins / 60) + " h";
  else text = Math.round(mins / 1440) + " d";
  if (text === "now") return t("dueNow");
  return diff > 0 ? t("inTime", { text }) : t("timeAgo", { text });
}

function fmtDateTime(timestamp) {
  return new Date(timestamp).toLocaleString(locale(), {
    weekday: "short", day: "numeric", month: "short",
    hour: "numeric", minute: "2-digit",
  });
}

function nativeNotifications() {
  const cap = window.Capacitor;
  if (!cap) return null;
  const plugin = cap.Plugins && cap.Plugins.LocalNotifications;
  if (!plugin) return null;
  if (typeof cap.isNativePlatform === "function" && !cap.isNativePlatform()) return null;
  return plugin;
}

function nativeReminderId(reminderId) {
  let hash = 0;
  const text = String(reminderId);
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 2000000000 || 1;
}

/* In the Android app, schedule true local notifications (fire even when
   the app is closed). In the browser this is a no-op. */
async function rescheduleNativeReminders() {
  const plugin = nativeNotifications();
  if (!plugin) return;
  try {
    const pending = await plugin.getPending();
    if (pending && pending.notifications && pending.notifications.length) {
      await plugin.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
    const now = Date.now();
    const upcoming = state.reminders.filter(
      (r) => !r.done && !r.notifiedAt && reminderNotifyAt(r) > now
    );
    if (upcoming.length) {
      await plugin.schedule({
        notifications: upcoming.map((r) => ({
          id: nativeReminderId(r.id),
          title: "⏰ " + r.title,
          body: r.note || t("duePrefix", { when: fmtDateTime(r.dueAt) }),
          schedule: { at: new Date(reminderNotifyAt(r)) },
        })),
      });
    }
  } catch (err) { /* native scheduling is best-effort */ }
}

async function fireNotification(title, body, tag) {
  showToast(title + (body ? " — " + body : ""));
  if (nativeNotifications()) return; // native schedule already covers it
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const options = { body: body || "", tag: tag || "me2027", icon: "./icon-192.png" };
  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.showNotification) {
        await registration.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch (err) { /* toast already shown */ }
}

function checkDueReminders() {
  const now = Date.now();
  let changed = false;
  state.reminders.forEach((reminder) => {
    if (isReminderDue(reminder, now)) {
      reminder.notifiedAt = now;
      changed = true;
      fireNotification(
        "⏰ " + reminder.title,
        (reminder.note ? reminder.note + " · " : "") + t("duePrefix", { when: fmtDateTime(reminder.dueAt) }),
        "reminder-" + reminder.id
      );
    }
  });
  if (changed) {
    save(); // notified flag syncs too, so other devices don't repeat it
    renderReminders();
  }
}

let reminderLoopStarted = false;
function startReminderLoop() {
  if (reminderLoopStarted) return;
  reminderLoopStarted = true;
  checkDueReminders();
  rescheduleNativeReminders();
  window.setInterval(checkDueReminders, 20000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkDueReminders();
  });
}

/* Notification permission: asked once when the user first enters the
   app (after the welcome choice, so the tap counts as a gesture on
   web). Once granted, the Allow banner disappears for good; if denied,
   only a small note in Settings & help explains how to enable it —
   the Reminders tab itself stays clean either way. */
const NOTIF_ASKED_KEY = "me2027.notifAsked.v1";
let notifPermission = "unknown"; // granted | denied | default | unsupported

async function refreshNotificationPermission() {
  const plugin = nativeNotifications();
  if (plugin && plugin.checkPermissions) {
    try {
      const result = await plugin.checkPermissions();
      notifPermission = result && result.display === "granted" ? "granted"
        : result && result.display === "denied" ? "denied" : "default";
    } catch (err) { notifPermission = "default"; }
  } else if ("Notification" in window) {
    notifPermission = Notification.permission;
  } else {
    notifPermission = "unsupported";
  }
  renderNotifyStatus();
  return notifPermission;
}

async function requestNotificationPermission() {
  const plugin = nativeNotifications();
  try {
    if (plugin && plugin.requestPermissions) {
      const result = await plugin.requestPermissions();
      notifPermission = result && result.display === "granted" ? "granted" : "denied";
      if (notifPermission === "granted") rescheduleNativeReminders();
    } else if ("Notification" in window) {
      notifPermission = await Notification.requestPermission();
    } else {
      notifPermission = "unsupported";
    }
  } catch (err) {
    /* Permission prompts can throw in some webviews; help note covers it. */
  }
  renderNotifyStatus();
  return notifPermission;
}

let notifRequestArmed = false;
async function requestNotificationsOnce() {
  let asked = false;
  try { asked = localStorage.getItem(NOTIF_ASKED_KEY) === "1"; } catch (err) { /* ignore */ }
  if (asked) { refreshNotificationPermission(); return; }
  try { localStorage.setItem(NOTIF_ASKED_KEY, "1"); } catch (err) { /* ignore */ }
  await refreshNotificationPermission();
  if (notifPermission === "default") await requestNotificationPermission();
}

/* Returning users never see the welcome gate, so there is no entry
   tap: ask on their first interaction instead (web needs a gesture). */
function armNotificationRequestOnFirstGesture() {
  if (notifRequestArmed) return;
  notifRequestArmed = true;
  const ask = () => {
    document.removeEventListener("pointerdown", ask);
    document.removeEventListener("keydown", ask);
    requestNotificationsOnce();
  };
  document.addEventListener("pointerdown", ask);
  document.addEventListener("keydown", ask);
}

/* Called whenever the user enters the app: guest choice, sign-in,
   Google sign-in. First entry triggers the one-time permission ask. */
function enterApp() {
  requestNotificationsOnce();
}

function renderNotifyStatus() {
  const card = document.getElementById("notifyCard");
  const status = document.getElementById("notifyStatus");
  const btn = document.getElementById("notifyPermBtn");
  const helpDenied = document.getElementById("helpNotifDenied");
  const helpBtn = document.getElementById("helpNotifyBtn");
  if (helpDenied) helpDenied.hidden = notifPermission !== "denied";
  if (helpBtn) helpBtn.hidden = notifPermission !== "default";
  if (!card || !status || !btn) return;
  if (notifPermission === "granted" || notifPermission === "denied" ||
      notifPermission === "unsupported") {
    card.hidden = true; // clean Reminders tab; help carries the note
    return;
  }
  card.hidden = false;
  status.textContent = t(nativeNotifications() ? "notifyNative" : "notifyDefault");
  btn.textContent = t("allowNotifications");
  btn.hidden = false;
}

function reminderCard(reminder, now) {
  const overdue = !reminder.done && reminder.dueAt < now;
  return (
    '<article class="reminder-card' + (reminder.done ? " is-done" : "") +
    (overdue ? " is-overdue" : "") + '">' +
    '<button type="button" class="list-check" data-action="reminder-toggle" data-id="' + reminder.id +
    '" aria-pressed="' + reminder.done + '" aria-label="' +
    esc(t(reminder.done ? "markNotDone" : "markDone", { title: reminder.title })) + '">' +
    '<span class="box" aria-hidden="true">' + (reminder.done ? "✓" : "") + "</span></button>" +
    '<div class="reminder-body">' +
    '<div class="reminder-title" dir="auto">' + esc(reminder.title) + "</div>" +
    (reminder.note ? '<div class="muted" dir="auto">' + esc(reminder.note) + "</div>" : "") +
    '<div class="reminder-meta">🗓️ ' + esc(fmtDateTime(reminder.dueAt)) +
    " · " + esc(relativeLabel(reminder.dueAt, now)) +
    " · 🔔 " + esc(leadLabel(reminder.leadMinutes)) + "</div>" +
    "</div>" +
    '<div class="goal-actions">' +
    '<button type="button" class="icon-btn" data-action="reminder-edit" data-id="' + reminder.id +
    '" aria-label="' + esc(t("editItem", { title: reminder.title })) + '">✎</button>' +
    '<button type="button" class="icon-btn" data-action="reminder-delete" data-id="' + reminder.id +
    '" aria-label="' + esc(t("deleteItem", { title: reminder.title })) + '">🗑</button>' +
    "</div></article>"
  );
}

function renderReminders() {
  const upcomingEl = document.getElementById("reminderUpcoming");
  if (!upcomingEl) return;
  renderNotifyStatus();
  const now = Date.now();
  const upcoming = state.reminders
    .filter((r) => !r.done && r.dueAt >= now - 60000)
    .sort((a, b) => a.dueAt - b.dueAt);
  const past = state.reminders
    .filter((r) => r.done || r.dueAt < now - 60000)
    .sort((a, b) => b.dueAt - a.dueAt);
  document.getElementById("reminderCount").textContent =
    upcoming.length ? t("comingUp", { count: upcoming.length }) : "";
  upcomingEl.innerHTML = upcoming.length
    ? upcoming.map((r) => reminderCard(r, now)).join("")
    : '<div class="empty-note">' + esc(t("noUpcoming")) + '</div>';
  document.getElementById("reminderPast").innerHTML = past.length
    ? past.map((r) => reminderCard(r, now)).join("")
    : '<div class="empty-note">' + esc(t("noPast")) + '</div>';
}

function toLocalInputValue(timestamp) {
  const d = new Date(timestamp);
  const pad = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
    "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function setupReminders() {
  const form = document.getElementById("reminderForm");
  const leadSelect = form.elements.lead;
  const customWrap = document.getElementById("reminderCustomLeadWrap");
  leadSelect.addEventListener("change", () => {
    customWrap.hidden = leadSelect.value !== "custom";
  });

  const resetForm = () => {
    ui.editingReminderId = null;
    form.reset();
    leadSelect.value = "15";
    customWrap.hidden = true;
    document.getElementById("reminderFormTitle").textContent = t("addReminder");
    document.getElementById("reminderSubmitBtn").textContent = t("saveReminder");
    document.getElementById("reminderCancelBtn").hidden = true;
  };
  document.getElementById("reminderCancelBtn").addEventListener("click", resetForm);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    const dueAt = new Date(form.elements.dueAt.value).getTime();
    if (!title || !dueAt) return;
    let leadMinutes = leadSelect.value === "custom"
      ? Math.max(0, Number(form.elements.leadCustom.value) || 0)
      : Number(leadSelect.value) || 0;
    leadMinutes = Math.min(leadMinutes, 10080);
    const data = {
      title,
      note: form.elements.note.value.trim(),
      dueAt,
      leadMinutes,
    };
    if (ui.editingReminderId) {
      const reminder = state.reminders.find((r) => r.id === ui.editingReminderId);
      if (reminder) {
        Object.assign(reminder, data);
        reminder.notifiedAt = null; // re-arm after an edit
        reminder.done = false;
      }
    } else {
      state.reminders.push(Object.assign(
        { id: uid(), done: false, notifiedAt: null }, data
      ));
    }
    resetForm();
    save();
    renderReminders();
    rescheduleNativeReminders();
    checkDueReminders();
    showToast(t("reminderSaved"));
  });

  const askNotifications = async () => {
    try { localStorage.setItem(NOTIF_ASKED_KEY, "1"); } catch (err) { /* ignore */ }
    const result = await requestNotificationPermission();
    showToast(result === "granted" ? t("notifOn") : t("notifNotAllowed"));
  };
  document.getElementById("notifyPermBtn").addEventListener("click", askNotifications);
  const helpNotifyBtn = document.getElementById("helpNotifyBtn");
  if (helpNotifyBtn) helpNotifyBtn.addEventListener("click", askNotifications);

  /* Dynamic reminder actions (toggle / edit / delete). */
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    if (!action.startsWith("reminder-")) return;
    const reminder = state.reminders.find((r) => r.id === el.dataset.id);
    if (!reminder) return;
    if (action === "reminder-toggle") {
      reminder.done = !reminder.done;
      if (reminder.done) reminder.notifiedAt = reminder.notifiedAt || Date.now();
    } else if (action === "reminder-delete") {
      if (!window.confirm(t("deleteReminderConfirm", { title: reminder.title }))) return;
      state.reminders = state.reminders.filter((r) => r.id !== reminder.id);
    } else if (action === "reminder-edit") {
      ui.editingReminderId = reminder.id;
      form.elements.title.value = reminder.title;
      form.elements.dueAt.value = toLocalInputValue(reminder.dueAt);
      form.elements.note.value = reminder.note || "";
      const presets = ["0", "5", "15", "30", "60", "1440"];
      if (presets.includes(String(reminder.leadMinutes))) {
        leadSelect.value = String(reminder.leadMinutes);
        customWrap.hidden = true;
      } else {
        leadSelect.value = "custom";
        form.elements.leadCustom.value = reminder.leadMinutes;
        customWrap.hidden = false;
      }
      document.getElementById("reminderFormTitle").textContent = t("editReminder");
      document.getElementById("reminderSubmitBtn").textContent = t("saveChanges");
      document.getElementById("reminderCancelBtn").hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      form.elements.title.focus();
      return;
    } else {
      return;
    }
    save();
    renderReminders();
    rescheduleNativeReminders();
  });
}

/* ---------- focus timer + stopwatch ---------- */
const timer = {
  durationMs: 25 * 60000,
  remainingMs: 25 * 60000,
  endsAt: null,
  running: false,
  intervalId: null,
  label: "",
};
const stopwatch = {
  elapsedBeforeMs: 0,
  startedAt: null,
  running: false,
  intervalId: null,
  laps: [],
};
let audioCtx = null;

function fmtClock(ms, withTenths) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  let text = hours > 0
    ? hours + ":" + pad(minutes) + ":" + pad(seconds)
    : pad(minutes) + ":" + pad(seconds);
  if (withTenths) text += "." + Math.floor((ms % 1000) / 100);
  return text;
}

function timerRemaining(now) {
  if (timer.running && timer.endsAt) return Math.max(0, timer.endsAt - now);
  return timer.remainingMs;
}

function persistFocusTimer() {
  try {
    localStorage.setItem(FOCUS_KEY, JSON.stringify({
      label: timer.label,
      durationMs: timer.durationMs,
      remainingMs: timerRemaining(Date.now()),
      endsAt: timer.running ? timer.endsAt : null,
      running: timer.running,
    }));
  } catch (err) { /* ignore */ }
}

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    [0, 0.35, 0.7].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + offset + 0.3);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + offset);
      osc.stop(audioCtx.currentTime + offset + 0.32);
    });
  } catch (err) { /* sound is best-effort */ }
}

function logFocusSession(label, minutes, kind) {
  const rounded = Math.round(minutes * 10) / 10;
  if (rounded <= 0) return;
  state.focusSessions.push({
    id: uid(),
    label: label || t("focusDefault"),
    minutes: rounded,
    endedAt: Date.now(),
    day: toDayKey(new Date()),
    kind: kind || "timer",
  });
  save();
  renderFocus();
}

function renderTimer() {
  const timeEl = document.getElementById("timerTime");
  if (!timeEl) return;
  const remaining = timerRemaining(Date.now());
  timeEl.textContent = fmtClock(remaining);
  const pct = timer.durationMs > 0 ? (remaining / timer.durationMs) * 100 : 0;
  document.getElementById("timerRing").innerHTML =
    ring(pct, 104, "#ffd43b", t("focusLeftPct", { value: Math.round(pct) }));
  document.getElementById("timerState").textContent = timer.running
    ? t("focusing") + (timer.label ? " · " + timer.label : "") + "…"
    : (remaining < timer.durationMs && remaining > 0 ? t("paused") : t("ready"));
  document.getElementById("timerStartBtn").hidden = timer.running;
  document.getElementById("timerStartBtn").textContent =
    remaining < timer.durationMs && remaining > 0 ? t("resume") : t("start");
  document.getElementById("timerPauseBtn").hidden = !timer.running;
  const labelInput = document.getElementById("focusLabel");
  if (document.activeElement !== labelInput && labelInput.value !== timer.label) {
    labelInput.value = timer.label;
  }
}

function stopTimerInterval() {
  if (timer.intervalId) window.clearInterval(timer.intervalId);
  timer.intervalId = null;
}

function finishTimer() {
  timer.running = false;
  timer.endsAt = null;
  timer.remainingMs = timer.durationMs;
  stopTimerInterval();
  persistFocusTimer();
  beep();
  const label = timer.label || t("focusDefault");
  fireNotification(t("timesUp", { label }),
    t("focusedFor", { minutes: Math.round(timer.durationMs / 60000) }),
    "focus-timer");
  logFocusSession(label, timer.durationMs / 60000, "timer");
  renderTimer();
}

function tickTimer() {
  if (timerRemaining(Date.now()) <= 0) {
    finishTimer();
    return;
  }
  renderTimer();
}

function startTimer() {
  const labelInput = document.getElementById("focusLabel");
  timer.label = labelInput.value.trim();
  if (timer.remainingMs <= 0) timer.remainingMs = timer.durationMs;
  timer.endsAt = Date.now() + timer.remainingMs;
  timer.running = true;
  stopTimerInterval();
  timer.intervalId = window.setInterval(tickTimer, 250);
  /* Create/resume audio inside the user gesture so the finish beep can play. */
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !audioCtx) audioCtx = new Ctx();
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  } catch (err) { /* ignore */ }
  persistFocusTimer();
  renderTimer();
}

function pauseTimer() {
  timer.remainingMs = timerRemaining(Date.now());
  timer.running = false;
  timer.endsAt = null;
  stopTimerInterval();
  persistFocusTimer();
  renderTimer();
}

function resetTimer() {
  timer.running = false;
  timer.endsAt = null;
  timer.remainingMs = timer.durationMs;
  stopTimerInterval();
  persistFocusTimer();
  renderTimer();
}

function setTimerMinutes(minutes) {
  const clamped = Math.max(1, Math.min(600, Math.round(minutes) || 25));
  timer.durationMs = clamped * 60000;
  resetTimer();
  document.querySelectorAll("[data-action='timer-preset']").forEach((btn) =>
    btn.classList.toggle("is-active", Number(btn.dataset.minutes) === clamped));
}

function stopwatchElapsed(now) {
  return stopwatch.elapsedBeforeMs +
    (stopwatch.running && stopwatch.startedAt ? now - stopwatch.startedAt : 0);
}

function renderStopwatch() {
  const el = document.getElementById("stopwatchTime");
  if (!el) return;
  el.textContent = fmtClock(stopwatchElapsed(Date.now()), true);
  document.getElementById("swStartBtn").hidden = stopwatch.running;
  document.getElementById("swStartBtn").textContent =
    stopwatch.elapsedBeforeMs > 0 ? t("resume") : t("start");
  document.getElementById("swPauseBtn").hidden = !stopwatch.running;
  document.getElementById("swLapBtn").hidden = !stopwatch.running;
  document.getElementById("swLaps").innerHTML = stopwatch.laps.map((lap, index) => {
    const previous = index > 0 ? stopwatch.laps[index - 1] : 0;
    return "<li>" + esc(t("lapLabel", { count: index + 1 })) + " — " + fmtClock(lap, true) +
      ' <span class="muted">(+' + fmtClock(lap - previous, true) + ")</span></li>";
  }).join("");
}

function renderFocus() {
  renderTimer();
  renderStopwatch();
  const summary = document.getElementById("focusSummary");
  if (!summary) return;
  const today = toDayKey(new Date());
  const todayMinutes = state.focusSessions
    .filter((s) => s.day === today)
    .reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  const totalMinutes = state.focusSessions
    .reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  const cards = [
    { value: fmtNumber(Math.round(todayMinutes * 10) / 10) + " " + t("minUnit"), label: t("focusedToday") },
    { value: fmtNumber(Math.round(totalMinutes * 10) / 10) + " " + t("minUnit"), label: t("focusedTotal") },
    { value: String(state.focusSessions.length), label: t("sessionsDone") },
  ];
  summary.innerHTML = cards.map((s) =>
    '<div class="stat-card"><div class="stat-value">' + esc(s.value) +
    '</div><div class="stat-label">' + esc(s.label) + "</div></div>"
  ).join("");
  const sessions = state.focusSessions.slice().sort((a, b) => b.endedAt - a.endedAt);
  document.getElementById("focusList").innerHTML = sessions.length
    ? sessions.slice(0, 20).map((s) =>
        '<article class="reminder-card"><div class="reminder-body">' +
        '<div class="reminder-title" dir="auto">' + esc(s.label) + "</div>" +
        '<div class="reminder-meta">' + esc(fmtNumber(s.minutes)) + " " + esc(t("minUnit")) + " · " +
        esc(fmtDateTime(s.endedAt)) + " · " + esc(t(s.kind === "stopwatch" ? "stopwatchKind" : "timerKind")) + "</div>" +
        "</div></article>"
      ).join("")
    : '<div class="empty-note">' + esc(t("noFocus")) + '</div>';
}

function restoreFocusTimer() {
  try {
    const raw = localStorage.getItem(FOCUS_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !saved.durationMs) return;
    timer.label = saved.label || "";
    timer.durationMs = saved.durationMs;
    if (saved.running && saved.endsAt) {
      if (saved.endsAt > Date.now()) {
        timer.endsAt = saved.endsAt;
        timer.remainingMs = saved.endsAt - Date.now();
        timer.running = true;
        timer.intervalId = window.setInterval(tickTimer, 250);
      } else {
        /* It finished while the app was closed: log it once, no beep. */
        timer.remainingMs = timer.durationMs;
        logFocusSession(timer.label || t("focusDefault"), timer.durationMs / 60000, "timer");
        showToast(t("timerAway"));
        persistFocusTimer();
      }
    } else {
      timer.remainingMs = saved.remainingMs || saved.durationMs;
    }
  } catch (err) { /* ignore */ }
}

function setupFocus() {
  restoreFocusTimer();
  document.querySelectorAll("[data-action='timer-preset']").forEach((btn) => {
    btn.addEventListener("click", () => setTimerMinutes(Number(btn.dataset.minutes)));
  });
  document.getElementById("timerCustomForm").addEventListener("submit", (event) => {
    event.preventDefault();
    setTimerMinutes(Number(event.target.elements.minutes.value));
    event.target.reset();
  });
  document.getElementById("focusLabel").addEventListener("input", (event) => {
    timer.label = event.target.value.trim();
    persistFocusTimer();
  });
  document.getElementById("timerStartBtn").addEventListener("click", startTimer);
  document.getElementById("timerPauseBtn").addEventListener("click", pauseTimer);
  document.getElementById("timerResetBtn").addEventListener("click", resetTimer);

  document.getElementById("swStartBtn").addEventListener("click", () => {
    stopwatch.startedAt = Date.now();
    stopwatch.running = true;
    if (stopwatch.intervalId) window.clearInterval(stopwatch.intervalId);
    stopwatch.intervalId = window.setInterval(renderStopwatch, 100);
    renderStopwatch();
  });
  document.getElementById("swPauseBtn").addEventListener("click", () => {
    stopwatch.elapsedBeforeMs = stopwatchElapsed(Date.now());
    stopwatch.running = false;
    stopwatch.startedAt = null;
    if (stopwatch.intervalId) window.clearInterval(stopwatch.intervalId);
    renderStopwatch();
  });
  document.getElementById("swLapBtn").addEventListener("click", () => {
    stopwatch.laps.push(stopwatchElapsed(Date.now()));
    renderStopwatch();
  });
  document.getElementById("swResetBtn").addEventListener("click", () => {
    const elapsed = stopwatchElapsed(Date.now());
    if (elapsed >= 60000) {
      logFocusSession(timer.label || t("stopwatchSession"), elapsed / 60000, "stopwatch");
      showToast(t("sessionSaved"));
    }
    stopwatch.elapsedBeforeMs = 0;
    stopwatch.startedAt = null;
    stopwatch.running = false;
    stopwatch.laps = [];
    if (stopwatch.intervalId) window.clearInterval(stopwatch.intervalId);
    renderStopwatch();
  });
  renderFocus();
}
