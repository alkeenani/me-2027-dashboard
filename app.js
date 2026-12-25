"use strict";
/* Me 2027 — personal planning dashboard.
   Vibe coded with Muse AI (Meta AI): idea, direction and feedback by
   Mohamed Ebrahim; the code was not hand-written by him.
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
  { face: "😖", label: "Rough" },
  { face: "🙁", label: "Not great" },
  { face: "😐", label: "Okay" },
  { face: "🙂", label: "Good" },
  { face: "😄", label: "Great" },
];
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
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
  };
}

/* Fill in fields added in v2 (reminders, focus sessions, sync metadata)
   so old local data and older cloud copies keep working. */
function normalizeState(raw) {
  const base = seedState();
  if (!raw || typeof raw !== "object") return base;
  const next = Object.assign({}, base, raw);
  next.settings = Object.assign({}, base.settings, raw.settings || {});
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
    ' role="img" aria-label="' + esc(label || value + "% complete") + '">' +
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
    el.textContent = days + (days === 1 ? " day to go" : " days to go");
  } else if (now < end) {
    const dayOfYear = Math.floor((now - start) / 86400000) + 1;
    const left = Math.ceil((end - now) / 86400000);
    el.textContent = "Day " + dayOfYear + " of 2027 · " + left + " days left";
  } else {
    el.textContent = "2027 complete — time to look back";
  }
}

function renderYearLine() {
  const input = document.getElementById("yearLine");
  if (document.activeElement !== input) input.value = state.settings.yearLine || "";
}

/* ---------- goals ---------- */
function renderGoals() {
  const grid = document.getElementById("goalGrid");
  const visible = state.goals.filter(
    (g) => ui.categoryFilter === "All" || g.category === ui.categoryFilter
  );
  if (!visible.length) {
    grid.innerHTML = '<div class="empty-note">No goals here yet. Add your first one below.</div>';
  } else {
    grid.innerHTML = visible.map((goal) => {
      const color = goalColor(goal.category);
      const meta = goal.targetDate
        ? "Target " + parseDay(goal.targetDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
        : "";
      return (
        '<article class="goal-card' + (goal.done ? " is-done" : "") + '">' +
        ring(goal.progress, 68, color, goal.title + ": " + goal.progress + "%") +
        '<div class="goal-body">' +
        '<div class="goal-title" dir="auto">' + esc(goal.title) + "</div>" +
        '<div class="goal-cat" dir="auto">' + esc(goal.category || "General") + "</div>" +
        (goal.note ? '<div class="goal-note" dir="auto">' + esc(goal.note) + "</div>" : "") +
        (meta ? '<div class="goal-meta">' + esc(meta) + "</div>" : "") +
        "</div>" +
        '<div class="goal-actions">' +
        '<button type="button" class="chip-btn" data-action="goal-plus" data-id="' + goal.id + '" aria-label="Add 10 percent to ' + esc(goal.title) + '">+10%</button>' +
        '<button type="button" class="icon-btn" data-action="goal-edit" data-id="' + goal.id + '" aria-label="Edit ' + esc(goal.title) + '">✎</button>' +
        '<button type="button" class="icon-btn" data-action="goal-delete" data-id="' + goal.id + '" aria-label="Delete ' + esc(goal.title) + '">🗑</button>' +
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
    '" data-action="goal-filter" data-cat="' + esc(cat) + '" dir="auto">' + esc(cat) + "</button>"
  ).join("");
}

function openGoalForm(goal) {
  const form = document.getElementById("goalForm");
  ui.editingGoalId = goal ? goal.id : null;
  document.getElementById("goalFormTitle").textContent = goal ? "Edit goal" : "Add a goal";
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
  wrap.innerHTML = MONTHS.map((name, index) => {
    const goals = state.goals.filter((g) => {
      if (!g.targetDate) return false;
      const d = parseDay(g.targetDate);
      return d.getFullYear() === 2027 && d.getMonth() === index;
    });
    return (
      '<article class="month-card' + (goals.length ? "" : " is-empty") + '">' +
      "<h3>" + name + "</h3>" +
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
      label: strongest ? "Strongest habit this week (" + strongest.count + "×)" : "Strongest habit this week",
    },
    { value: fmtNumber(totals.savings), label: "Saved so far" },
    { value: doneGoals + " / " + state.goals.length, label: "Goals completed" },
  ];
  document.getElementById("lookbackStats").innerHTML = stats.map((s) =>
    '<div class="stat-card"><div class="stat-value" dir="auto">' + esc(s.value) +
    '</div><div class="stat-label">' + esc(s.label) + "</div></div>"
  ).join("");

  const sections = [
    { kind: "keep", title: "Keep", prompt: "What worked this year?" },
    { kind: "stop", title: "Stop", prompt: "What drained you?" },
    { kind: "start", title: "Start", prompt: "What do you want more of?" },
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
        '" aria-label="Delete ' + esc(item.text) + '">×</button></li>'
      ).join("") +
      "</ul>" +
      '<form class="review-add" data-kind="' + section.kind + '">' +
      '<label class="sr-only" for="review-' + section.kind + '">Add to ' + section.title + "</label>" +
      '<input id="review-' + section.kind + '" name="text" dir="auto" maxlength="160" placeholder="Add to ' + section.title + '…">' +
      '<button type="submit">Add</button></form>' +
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
    '<button type="button" class="day-cell" data-action="week-prev" aria-label="Previous week"><span aria-hidden="true">‹</span></button>',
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
      date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + '">' +
      "<span>" + date.toLocaleDateString("en-GB", { weekday: "short" }) + " " + date.getDate() + "</span>" +
      ring(dayCompletion(day), 52, "#e9eefb", dayCompletion(day) + "% of habits done") +
      '<span class="day-mood" aria-hidden="true">' + mood + "</span></button>"
    );
  }
  cells.push(
    '<button type="button" class="day-cell" data-action="week-next" aria-label="Next week"><span aria-hidden="true">›</span></button>'
  );
  document.getElementById("weekStrip").innerHTML = cells.join("");
}

function renderHabits() {
  renderWeekStrip();
  const date = parseDay(ui.selectedDay);
  const today = toDayKey(new Date());
  document.getElementById("habitDayTitle").textContent =
    (ui.selectedDay === today ? "Today · " : "") +
    date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const doneCount = state.habits.filter((h) => habitDoneOn(h.id, ui.selectedDay)).length;
  document.getElementById("habitCount").textContent =
    doneCount + " of " + state.habits.length;
  document.getElementById("editHabitsBtn").textContent = ui.editHabits ? "Done" : "Edit habits";

  const tiles = state.habits.map((habit) => {
    const done = habitDoneOn(habit.id, ui.selectedDay);
    return (
      '<button type="button" class="habit-tile' + (done ? " is-done" : "") +
      '" style="background:linear-gradient(160deg,' + habit.color + "," + habit.color + 'cc)"' +
      ' data-action="habit-toggle" data-id="' + habit.id + '" aria-pressed="' + done + '">' +
      '<span class="habit-check" aria-hidden="true">' + (done ? "✓" : "") + "</span>" +
      (ui.editHabits
        ? '<span class="habit-delete" role="button" tabindex="0" data-action="habit-delete" data-id="' +
          habit.id + '" aria-label="Delete ' + esc(habit.title) + '">×</span>'
        : "") +
      '<span class="habit-icon" aria-hidden="true">' + esc(habit.icon || habitIcon(habit.title)) + "</span>" +
      '<span class="habit-title" dir="auto">' + esc(habit.title) + "</span>" +
      (habit.detail ? '<span class="habit-detail" dir="auto">' + esc(habit.detail) + "</span>" : "") +
      "</button>"
    );
  });
  tiles.push(
    '<button type="button" class="habit-tile habit-tile--add" data-action="habit-add">+ Add habit</button>'
  );
  document.getElementById("habitGrid").innerHTML = tiles.join("");
}

/* ---------- journal ---------- */
function renderJournal() {
  document.getElementById("moodPicker").innerHTML = MOODS.map((mood, index) =>
    '<button type="button" class="mood-btn' + (index === ui.mood ? " is-selected" : "") +
    '" data-action="mood-select" data-mood="' + index + '" role="radio" aria-checked="' +
    (index === ui.mood) + '" aria-label="' + mood.label + '">' + mood.face + "</button>"
  ).join("");
  document.getElementById("journalMoodLabel").textContent = MOODS[ui.mood].label;

  const entries = state.journal.slice().sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("journalList").innerHTML = entries.length
    ? entries.map((entry) =>
        '<article class="journal-entry">' +
        '<span class="mood" aria-hidden="true">' + MOODS[entry.mood].face + "</span>" +
        '<div class="body"><div class="when">' +
        parseDay(entry.day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) +
        " · " + MOODS[entry.mood].label + "</div>" +
        '<div dir="auto">' + esc(entry.text) + "</div></div>" +
        '<button type="button" class="icon-btn" data-action="journal-delete" data-id="' + entry.id +
        '" aria-label="Delete journal entry">🗑</button></article>'
      ).join("")
    : '<p class="muted">No entries yet. Pick a mood, write a line, save it.</p>';
}

/* ---------- money ---------- */
function renderMoney() {
  const totals = moneyTotals();
  const target = Number(state.settings.savingsTarget) || 0;
  const pct = target > 0 ? Math.min(100, (totals.savings / target) * 100) : 0;
  document.getElementById("savingsRing").innerHTML =
    ring(pct, 104, "#51cf66", "Savings progress " + Math.round(pct) + "%");
  document.getElementById("savingsLabelOut").textContent =
    state.settings.savingsLabel || "Savings goal";
  document.getElementById("savingsSummary").textContent = target > 0
    ? fmtNumber(totals.savings) + " of " + fmtNumber(target) + " saved"
    : fmtNumber(totals.savings) + " saved — set a target below";

  const form = document.getElementById("savingsForm");
  if (document.activeElement !== form.elements.label) {
    form.elements.label.value = state.settings.savingsLabel || "";
  }
  if (document.activeElement !== form.elements.target) {
    form.elements.target.value = target || "";
  }

  const cards = [
    { value: fmtNumber(totals.income), label: "Income" },
    { value: fmtNumber(totals.expense), label: "Expenses" },
    { value: fmtNumber(totals.income - totals.expense - totals.savings), label: "Left over" },
  ];
  document.getElementById("moneyTotals").innerHTML = cards.map((s) =>
    '<div class="stat-card"><div class="stat-value">' + esc(s.value) +
    '</div><div class="stat-label">' + esc(s.label) + "</div></div>"
  ).join("");

  const entries = state.money.slice().sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("moneyList").innerHTML = entries.length
    ? entries.map((entry) =>
        '<article class="money-entry">' +
        '<span class="money-kind money-kind--' + entry.kind + '">' + entry.kind + "</span>" +
        '<div class="money-body" dir="auto">' + esc(entry.note || "—") +
        '<div class="muted">' +
        new Date(entry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
        "</div></div>" +
        '<span class="money-amount">' + (entry.kind === "income" ? "+" : "−") +
        fmtNumber(entry.amount) + "</span>" +
        '<button type="button" class="icon-btn" data-action="money-delete" data-id="' + entry.id +
        '" aria-label="Delete money entry">🗑</button></article>'
      ).join("")
    : '<div class="empty-note">No money entries yet. Add your first one above.</div>';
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
      '<span class="list-count" aria-label="' + open + ' open items">' + open + "</span>" +
      (list.custom
        ? '<button type="button" class="icon-btn" data-action="list-delete" data-id="' + list.id +
          '" aria-label="Delete list ' + esc(list.title) + '">🗑</button>'
        : "") +
      "</div>" +
      '<ul class="list-items">' +
      list.items.map((item) =>
        '<li class="' + (item.done ? "is-done" : "") + '">' +
        '<button type="button" class="list-check" data-action="list-toggle" data-list="' + list.id +
        '" data-id="' + item.id + '" aria-pressed="' + item.done +
        '" aria-label="Mark ' + esc(item.text) + (item.done ? " not done" : " done") + '">' +
        '<span class="box" aria-hidden="true">' + (item.done ? "✓" : "") + "</span></button>" +
        '<span class="item-text" dir="auto">' + esc(item.text) + "</span>" +
        '<button type="button" class="icon-btn" data-action="list-item-delete" data-list="' + list.id +
        '" data-id="' + item.id + '" aria-label="Delete ' + esc(item.text) + '">×</button>' +
        "</li>"
      ).join("") +
      "</ul>" +
      '<form class="list-add" data-list="' + list.id + '">' +
      '<label class="sr-only" for="add-' + list.id + '">Add to ' + esc(list.title) + "</label>" +
      '<input id="add-' + list.id + '" name="text" dir="auto" maxlength="140" placeholder="Add to ' + esc(list.title) + '">' +
      '<button type="submit">Add</button></form>' +
      "</article>"
    );
  });
  cards.push(
    '<article class="new-list-card"><h2>New list</h2>' +
    '<form class="list-add" id="newListForm">' +
    '<label class="sr-only" for="newListTitle">New list name</label>' +
    '<input id="newListTitle" name="title" dir="auto" maxlength="50" placeholder="List name">' +
    '<button type="submit">Create</button></form></article>'
  );
  document.getElementById("listsGrid").innerHTML = cards.join("");
}

function renderAll() {
  renderCountdown();
  renderYearLine();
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
  ["year", "habits", "money", "lists", "reminders", "focus"].forEach((name) => {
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
      if (goal && !window.confirm('Delete goal "' + goal.title + '"?')) return;
      state.goals = state.goals.filter((g) => g.id !== id);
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
      if (habit && !window.confirm('Delete habit "' + habit.title + '" and its check-ins?')) return;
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
      if (list && !window.confirm('Delete list "' + list.title + '"?')) return;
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
  renderAll();
  save({ touch: false }); // persist the seed on first run (not a user edit)
  setupAccount();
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
    state.settings.savingsLabel = form.elements.label.value.trim() || "Savings goal";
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
function setupInstall() {
  const installBtn = document.getElementById("installBtn");
  const hint = document.getElementById("installHint");
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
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

  if (!standalone && !localStorage.getItem(HINT_KEY)) {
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
   Vibe coded with Muse AI — see README disclosure.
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
  return { apiKey, authDomain, projectId, configured: Boolean(apiKey && projectId) };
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
  const messages = {
    EMAIL_EXISTS: "This email already has an account. Try signing in instead.",
    INVALID_LOGIN_CREDENTIALS: "Email or password is wrong. Check them and try again.",
    EMAIL_NOT_FOUND: "No account with this email. Create an account first.",
    INVALID_PASSWORD: "Email or password is wrong. Check them and try again.",
    WEAK_PASSWORD: "Password is too weak — use at least 6 characters.",
    INVALID_EMAIL: "That email address does not look right.",
    TOO_MANY_ATTEMPTS_TRY_LATER: "Too many tries. Wait a little, then try again.",
    OPERATION_NOT_ALLOWED: "Email/password sign-in is not enabled yet for this app.",
    USER_DISABLED: "This account has been disabled.",
  };
  return messages[code] || "Something went wrong. Please try again.";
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
    showToast(result === "downloaded"
      ? "Welcome back — your saved dashboard is loaded."
      : "Signed in — your dashboard is saved to your account.");
  } catch (err) {
    setSyncStatus("error");
    showToast("Signed in, but sync hit a problem. Your data is safe on this device; tap Sync now to retry.");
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
      showToast("Your sign-in expired. Please sign in again — your data is still on this device.");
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
  if (!session) return "Guest";
  if (syncStatus === "syncing") return "Syncing…";
  if (syncStatus === "synced") return "Synced ✓";
  if (syncStatus === "queued") return "Offline — will sync";
  if (syncStatus === "error") return "Sync problem";
  return "Signed in";
}

function renderAccount() {
  const btn = document.getElementById("accountBtn");
  const pill = document.getElementById("syncStatus");
  if (!btn || !pill) return;
  btn.textContent = session ? "👤 " + (session.user.email || "Account") : "👤 Guest";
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
  who.textContent = session
    ? "Signed in as " + (session.user.email || "your account")
    : "You are using Me 2027 as a guest.";
  if (syncLine) {
    syncLine.textContent = "Status: " + syncStatusLabel() +
      ". Changes save automatically while you are signed in.";
  }
  const form = document.getElementById("authForm");
  if (form) {
    form.querySelectorAll("input, button").forEach((el) => { el.disabled = !configured; });
  }
}

function setAccountMsg(message, isError) {
  const el = document.getElementById("accountMsg");
  if (!el) return;
  el.textContent = message || "";
  el.classList.toggle("is-error", Boolean(isError));
}

function setupAccount() {
  const modal = document.getElementById("accountModal");
  const open = () => { modal.hidden = false; renderAccount(); };
  const close = () => { modal.hidden = true; setAccountMsg(""); };
  document.getElementById("accountBtn").addEventListener("click", open);
  document.getElementById("accountClose").addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) close();
  });
  document.getElementById("guestBtn").addEventListener("click", () => {
    close();
    showToast("Continuing as guest — data stays on this device.");
  });

  document.querySelectorAll("[data-authmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.authMode = btn.dataset.authmode;
      document.querySelectorAll("[data-authmode]").forEach((b) =>
        b.classList.toggle("is-active", b === btn));
      document.getElementById("authSubmitBtn").textContent =
        ui.authMode === "signup" ? "Create account" : "Sign in";
      document.querySelector('#authForm [name="password"]').autocomplete =
        ui.authMode === "signup" ? "new-password" : "current-password";
      setAccountMsg("");
    });
  });

  document.getElementById("authForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!firebaseConfig().configured) {
      setAccountMsg("Cloud sync is not configured yet on this copy of the app.", true);
      return;
    }
    const form = event.target;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const submitBtn = document.getElementById("authSubmitBtn");
    submitBtn.disabled = true;
    setAccountMsg(ui.authMode === "signup" ? "Creating your account…" : "Signing in…");
    try {
      const data = ui.authMode === "signup"
        ? await authRequest("signUp", { email, password })
        : await authRequest("signInWithPassword", { email, password });
      form.elements.password.value = "";
      const next = sessionFromAuthResponse(data);
      if (!next) {
        setAccountMsg("Something went wrong. Please try again.", true);
        return;
      }
      session = next;
      setAccountMsg("");
      close();
      await afterSignIn();
    } catch (err) {
      setAccountMsg(err.message || "Something went wrong. Please try again.", true);
    } finally {
      submitBtn.disabled = false;
    }
  });

  document.getElementById("syncNowBtn").addEventListener("click", async () => {
    try {
      if (!(await ensureFreshSession())) throw new Error("Session expired");
      await pullAndMerge();
      showToast("Synced ✓");
    } catch (err) {
      setSyncStatus("error");
      showToast("Sync problem — check your connection and try again.");
    }
  });

  document.getElementById("forgotPasswordBtn").addEventListener("click", async () => {
    if (!firebaseConfig().configured) {
      setAccountMsg("Cloud sync is not configured yet on this copy of the app.", true);
      return;
    }
    const email = document.querySelector('#authForm [name="email"]').value.trim();
    if (!email) {
      setAccountMsg("Type your email above first, then tap Forgot password.", true);
      return;
    }
    try {
      await authRequest("sendOobCode", { requestType: "PASSWORD_RESET", email });
      setAccountMsg("Password reset email sent. Check your inbox, then sign in with the new password.");
    } catch (err) {
      setAccountMsg(err.message || "Could not send the reset email. Please try again.", true);
    }
  });

  document.getElementById("signOutBtn").addEventListener("click", () => {
    /* Firebase sign-out is local: drop the stored session/tokens. */
    session = null;
    persistSession();
    setSyncStatus("guest");
    renderAccount();
    close();
    showToast("Signed out. Your data stays on this device as a guest, and online in your account.");
  });
}

/* ---------- reminders + notifications ---------- */
function reminderNotifyAt(reminder) {
  return reminder.dueAt - (reminder.leadMinutes || 0) * 60000;
}

function isReminderDue(reminder, now) {
  return !reminder.done && !reminder.notifiedAt && reminderNotifyAt(reminder) <= now;
}

function leadLabel(minutes) {
  if (!minutes) return "at the time";
  if (minutes === 1440) return "1 day before";
  if (minutes % 60 === 0) return (minutes / 60) + (minutes === 60 ? " hour before" : " hours before");
  return minutes + " min before";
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
  if (text === "now") return "due now";
  return diff > 0 ? "in " + text : text + " ago";
}

function fmtDateTime(timestamp) {
  return new Date(timestamp).toLocaleString("en-GB", {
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
          body: r.note || ("Due " + fmtDateTime(r.dueAt)),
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
        (reminder.note ? reminder.note + " · " : "") + "Due " + fmtDateTime(reminder.dueAt),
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

function renderNotifyStatus() {
  const status = document.getElementById("notifyStatus");
  const btn = document.getElementById("notifyPermBtn");
  if (!status || !btn) return;
  if (nativeNotifications()) {
    status.textContent = "Android app: reminders are scheduled on your phone and fire even when the app is closed.";
    btn.textContent = "Allow notifications";
    btn.hidden = false;
    return;
  }
  if (!("Notification" in window)) {
    status.textContent = "This browser does not support notifications. Reminders will still show inside the app.";
    btn.hidden = true;
    return;
  }
  if (Notification.permission === "granted") {
    status.textContent = "Notifications are on ✓ — you will be reminded before things are due.";
    btn.hidden = true;
  } else if (Notification.permission === "denied") {
    status.textContent = "Notifications are blocked in your browser settings. Allow them there, or reminders will only show inside the app.";
    btn.hidden = true;
  } else {
    status.textContent = "Allow notifications so Me 2027 can remind you before something is due.";
    btn.hidden = false;
  }
}

function reminderCard(reminder, now) {
  const overdue = !reminder.done && reminder.dueAt < now;
  return (
    '<article class="reminder-card' + (reminder.done ? " is-done" : "") +
    (overdue ? " is-overdue" : "") + '">' +
    '<button type="button" class="list-check" data-action="reminder-toggle" data-id="' + reminder.id +
    '" aria-pressed="' + reminder.done + '" aria-label="Mark ' + esc(reminder.title) +
    (reminder.done ? " not done" : " done") + '">' +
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
    '" aria-label="Edit ' + esc(reminder.title) + '">✎</button>' +
    '<button type="button" class="icon-btn" data-action="reminder-delete" data-id="' + reminder.id +
    '" aria-label="Delete ' + esc(reminder.title) + '">🗑</button>' +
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
    upcoming.length ? upcoming.length + " coming up" : "";
  upcomingEl.innerHTML = upcoming.length
    ? upcoming.map((r) => reminderCard(r, now)).join("")
    : '<div class="empty-note">Nothing coming up. Add a reminder above and Me 2027 will nudge you before it is due.</div>';
  document.getElementById("reminderPast").innerHTML = past.length
    ? past.map((r) => reminderCard(r, now)).join("")
    : '<div class="empty-note">No past reminders yet.</div>';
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
    document.getElementById("reminderFormTitle").textContent = "Add a reminder";
    document.getElementById("reminderSubmitBtn").textContent = "Save reminder";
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
    showToast("Reminder saved 🔔");
  });

  document.getElementById("notifyPermBtn").addEventListener("click", async () => {
    const plugin = nativeNotifications();
    try {
      if (plugin && plugin.requestPermissions) {
        await plugin.requestPermissions();
        rescheduleNativeReminders();
        showToast("Notifications allowed ✓");
      } else if ("Notification" in window) {
        const result = await Notification.requestPermission();
        showToast(result === "granted"
          ? "Notifications are on ✓"
          : "Notifications not allowed — reminders will show inside the app.");
      }
    } catch (err) {
      showToast("Could not enable notifications here — reminders will show inside the app.");
    }
    renderNotifyStatus();
  });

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
      if (!window.confirm('Delete reminder "' + reminder.title + '"?')) return;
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
      document.getElementById("reminderFormTitle").textContent = "Edit reminder";
      document.getElementById("reminderSubmitBtn").textContent = "Save changes";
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
    label: label || "Focus",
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
    ring(pct, 104, "#ffd43b", Math.round(pct) + "% of focus time left");
  document.getElementById("timerState").textContent = timer.running
    ? "Focusing" + (timer.label ? " · " + timer.label : "") + "…"
    : (remaining < timer.durationMs && remaining > 0 ? "Paused" : "Ready");
  document.getElementById("timerStartBtn").hidden = timer.running;
  document.getElementById("timerStartBtn").textContent =
    remaining < timer.durationMs && remaining > 0 ? "Resume" : "Start";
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
  const label = timer.label || "Focus";
  fireNotification("⏱️ Time's up: " + label,
    "You focused for " + Math.round(timer.durationMs / 60000) + " minutes. Nice work!",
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
    stopwatch.elapsedBeforeMs > 0 ? "Resume" : "Start";
  document.getElementById("swPauseBtn").hidden = !stopwatch.running;
  document.getElementById("swLapBtn").hidden = !stopwatch.running;
  document.getElementById("swLaps").innerHTML = stopwatch.laps.map((lap, index) => {
    const previous = index > 0 ? stopwatch.laps[index - 1] : 0;
    return "<li>Lap " + (index + 1) + " — " + fmtClock(lap, true) +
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
    { value: fmtNumber(Math.round(todayMinutes * 10) / 10) + " min", label: "Focused today" },
    { value: fmtNumber(Math.round(totalMinutes * 10) / 10) + " min", label: "Focused in total" },
    { value: String(state.focusSessions.length), label: "Sessions done" },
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
        '<div class="reminder-meta">' + esc(fmtNumber(s.minutes)) + " min · " +
        esc(fmtDateTime(s.endedAt)) + " · " + esc(s.kind || "timer") + "</div>" +
        "</div></article>"
      ).join("")
    : '<div class="empty-note">No focus sessions yet. Set a timer, study, and it will be logged here.</div>';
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
        logFocusSession(timer.label || "Focus", timer.durationMs / 60000, "timer");
        showToast("⏱️ Your focus timer finished while you were away.");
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
      logFocusSession(timer.label || "Stopwatch session", elapsed / 60000, "stopwatch");
      showToast("Session saved to your focus history ✓");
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
