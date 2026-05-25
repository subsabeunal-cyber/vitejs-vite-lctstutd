import { useState, useEffect, useRef } from "react";

// ── helpers ───────────────────────────────────────────────────────────────────
const toKey = (d) => d.toISOString().slice(0, 10);
const today = () => toKey(new Date());
const pad2 = (n) => String(n).padStart(2, "0");
const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const currency = (n) => "$" + Number(n || 0).toFixed(2);
const fmtMin = (m) => { const h = Math.floor(m / 60); const mn = m % 60; return h > 0 ? `${h}h ${mn}m` : `${mn}m`; };
const getWeekDates = (dateStr) => {
  const d = new Date(dateStr + "T00:00:00");
  return Array.from({ length: 7 }, (_, i) => { const dd = new Date(d); dd.setDate(d.getDate() - d.getDay() + i); return toKey(dd); });
};

function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
let _id = 0;
const uid = () => `${Date.now()}-${++_id}`;

// ── translations ──────────────────────────────────────────────────────────────
const TR = {
  en: {
    setup_title: "Welcome! Let's set up your app.",
    setup_name: "Your name or nickname",
    setup_appname: "App name",
    setup_theme: "Color theme",
    setup_lang: "Language (you can change this later)",
    setup_tabs: "Which tabs do you want?",
    setup_income_sources: "Income sources",
    setup_expense_cats: "Expense categories",
    setup_goals: "Your goals",
    setup_goal_minutes: "Minimum minutes per session?",
    setup_goal_days: "Days per week target",
    setup_add_goal: "+ Add custom goal",
    setup_add_category: "+ Add custom category",
    setup_finish: "Save and start",
    settings: "Settings",
    settings_saved: "Settings saved!",
    tab_goals: "Goals", tab_calendar: "Calendar", tab_journal: "Journal",
    tab_income: "Income", tab_expenses: "Expenses",
    today: "Today", this_week: "This Week",
    income: "Income", expenses: "Expenses", net: "Net", goals: "Goals",
    log_income: "Log Income", log_expense: "Log Expense",
    daily_entry: "Daily Entry", recent_entries: "Recent Entries",
    add_entry: "+ Add Entry", add_expense: "+ Add Expense",
    amount: "Amount ($)", source: "Source", note: "Note (optional)",
    category: "Category", business_expense: "Business expense?",
    yes_tax: "Yes - tax deductible", personal: "Personal", for_which_work: "For which work?",
    no_income: "No income logged for this day", no_expenses: "No expenses logged for this day",
    no_journal: "No entries yet", words: "words", word: "word",
    all_time: "All Time", this_week_total: "total this week",
    tax_summary: "Tax Summary", business_expenses: "business expenses",
    import_ics: "Import ICS", import_calendar: "Import Calendar",
    no_events: "No events on this day", events_loaded: "events loaded",
    mark_done: "Mark done", done: "Done", linked_to: "Linked to",
    recurring: "recurring", week_rhythm: "This Week",
    streak: "day streak", over_limit: "over limit",
    target_every_day: "Target: every day", limit: "Limit",
    days_per_week: "x/week", per_session: "per session",
    export_all: "Full Backup (JSON)", export_income: "Income Report (CSV)",
    export_tax: "Tax Expenses (CSV)", export_expenses: "All Expenses (CSV)",
    export_goals: "Goals History (CSV)", restore: "Restore from Backup",
    choose_file: "Choose file", import_success: "Import successful!",
    import_fail: "Could not parse file.", download: "Download",
    back: "Back", save: "Save", cancel: "Cancel",
    goal_check: "Check off (yes/no)", goal_timed: "Log time", goal_screen: "Screen time limit",
    daily_goals: "Daily Goals", weekly_progress: "Weekly Progress",
    goal_settings: "Goal Settings", adjust_targets: "adjust targets",
    no_calendar: "No calendar loaded yet", goal_linked: "Goal-linked events",
    import_desc: "Export from Google Calendar as .ics, then upload here.",
    currently_loaded: "Currently loaded",
    journal_placeholder: "What's on your mind today?...",
    month: "Month", day_view: "Day View",
    tax_deductible: "Tax deductible business expenses",
  },
  tr: {
    setup_title: "Hoş geldiniz! Uygulamanızı ayarlayalım.",
    setup_name: "Adınız veya takma adınız",
    setup_appname: "Uygulama adı",
    setup_theme: "Renk teması",
    setup_lang: "Dil (daha sonra değiştirebilirsiniz)",
    setup_tabs: "Hangi sekmeleri istiyorsunuz?",
    setup_income_sources: "Gelir kaynakları",
    setup_expense_cats: "Gider kategorileri",
    setup_goals: "Hedefleriniz",
    setup_goal_minutes: "Oturum başına minimum dakika?",
    setup_goal_days: "Haftada hedef gün sayısı",
    setup_add_goal: "+ Özel hedef ekle",
    setup_add_category: "+ Özel kategori ekle",
    setup_finish: "Kaydet ve başla",
    settings: "Ayarlar",
    settings_saved: "Ayarlar kaydedildi!",
    tab_goals: "Hedefler", tab_calendar: "Takvim", tab_journal: "Günlük",
    tab_income: "Gelir", tab_expenses: "Giderler",
    today: "Bugün", this_week: "Bu Hafta",
    income: "Gelir", expenses: "Gider", net: "Net", goals: "Hedefler",
    log_income: "Gelir Ekle", log_expense: "Gider Ekle",
    daily_entry: "Günlük Yazı", recent_entries: "Son Yazılar",
    add_entry: "+ Ekle", add_expense: "+ Gider Ekle",
    amount: "Tutar ($)", source: "Kaynak", note: "Not (isteğe bağlı)",
    category: "Kategori", business_expense: "İş gideri mi?",
    yes_tax: "Evet - vergi indirimi", personal: "Kişisel", for_which_work: "Hangi iş için?",
    no_income: "Bu gün için gelir girilmedi", no_expenses: "Bu gün için gider girilmedi",
    no_journal: "Henüz yazı yok", words: "kelime", word: "kelime",
    all_time: "Tüm Zamanlar", this_week_total: "bu hafta toplam",
    tax_summary: "Vergi Özeti", business_expenses: "iş giderleri",
    import_ics: "ICS İçe Aktar", import_calendar: "Takvim İçe Aktar",
    no_events: "Bu günde etkinlik yok", events_loaded: "etkinlik yüklendi",
    mark_done: "Tamamlandı işaretle", done: "Tamam", linked_to: "Bağlantılı",
    recurring: "tekrarlayan", week_rhythm: "Bu Hafta",
    streak: "gün serisi", over_limit: "limiti aştı",
    target_every_day: "Hedef: her gün", limit: "Limit",
    days_per_week: "x/hafta", per_session: "oturum başına",
    export_all: "Tam Yedek (JSON)", export_income: "Gelir Raporu (CSV)",
    export_tax: "Vergi Giderleri (CSV)", export_expenses: "Tüm Giderler (CSV)",
    export_goals: "Hedef Geçmişi (CSV)", restore: "Yedekten Geri Yükle",
    choose_file: "Dosya seç", import_success: "İçe aktarma başarılı!",
    import_fail: "Dosya okunamadı.", download: "İndir",
    back: "Geri", save: "Kaydet", cancel: "İptal",
    goal_check: "Tamamlandı (evet/hayır)", goal_timed: "Süre kaydet", goal_screen: "Ekran süresi limiti",
    daily_goals: "Günlük Hedefler", weekly_progress: "Haftalık İlerleme",
    goal_settings: "Hedef Ayarları", adjust_targets: "hedefleri ayarla",
    no_calendar: "Henüz takvim yüklenmedi", goal_linked: "Hedefe bağlı etkinlikler",
    import_desc: "Google Takvim'den .ics olarak dışa aktarın, buraya yükleyin.",
    currently_loaded: "Şu anda yüklü",
    journal_placeholder: "Bugün aklınızda ne var?...",
    month: "Ay", day_view: "Gün Görünümü",
    tax_deductible: "Vergi indirilebilir iş giderleri",
  }
};
const t = (cfg, key) => (TR[cfg?.lang || "en"] || TR.en)[key] || TR.en[key] || key;

// ── French translations final ──────────────────────────────────────────────────────
TR.fr = {
    setup_title: "Bienvenue ! Configurons votre application.",
    setup_name: "Votre nom ou surnom",
    setup_appname: "Nom de l'application",
    setup_theme: "Thème de couleur",
    setup_lang: "Langue (modifiable plus tard)",
    setup_tabs: "Quels onglets voulez-vous ?",
    setup_income_sources: "Sources de revenus",
    setup_expense_cats: "Catégories de dépenses",
    setup_goals: "Vos objectifs",
    setup_goal_minutes: "Minutes minimum par session ?",
    setup_goal_days: "Jours cibles par semaine",
    setup_add_goal: "+ Ajouter un objectif",
    setup_add_category: "+ Ajouter une catégorie",
    setup_finish: "Enregistrer et commencer",
    settings: "Paramètres",
    settings_saved: "Paramètres enregistrés !",
    tab_goals: "Objectifs", tab_calendar: "Calendrier", tab_journal: "Journal",
    tab_income: "Revenus", tab_expenses: "Dépenses",
    today: "Aujourd'hui", this_week: "Cette semaine",
    income: "Revenus", expenses: "Dépenses", net: "Net", goals: "Objectifs",
    log_income: "Ajouter un revenu", log_expense: "Ajouter une dépense",
    daily_entry: "Entrée du jour", recent_entries: "Entrées récentes",
    add_entry: "+ Ajouter", add_expense: "+ Ajouter une dépense",
    amount: "Montant ($)", source: "Source", note: "Note (optionnel)",
    category: "Catégorie", business_expense: "Dépense professionnelle ?",
    yes_tax: "Oui - déductible", personal: "Personnel", for_which_work: "Pour quel travail ?",
    no_income: "Aucun revenu pour ce jour", no_expenses: "Aucune dépense pour ce jour",
    no_journal: "Pas encore d'entrées", words: "mots", word: "mot",
    all_time: "Tout le temps", this_week_total: "total cette semaine",
    tax_summary: "Résumé fiscal", business_expenses: "dépenses professionnelles",
    import_ics: "Importer ICS", import_calendar: "Importer le calendrier",
    no_events: "Aucun événement ce jour", events_loaded: "événements chargés",
    mark_done: "Marquer fait", done: "Fait", linked_to: "Lié à",
    recurring: "récurrent", week_rhythm: "Cette semaine",
    streak: "jours consécutifs", over_limit: "limite dépassée",
    target_every_day: "Cible : chaque jour", limit: "Limite",
    days_per_week: "x/semaine", per_session: "par session",
    export_all: "Sauvegarde complète (JSON)", export_income: "Rapport de revenus (CSV)",
    export_tax: "Dépenses fiscales (CSV)", export_expenses: "Toutes les dépenses (CSV)",
    export_goals: "Historique des objectifs (CSV)", restore: "Restaurer depuis une sauvegarde",
    choose_file: "Choisir un fichier", import_success: "Importation réussie !",
    import_fail: "Impossible de lire le fichier.", download: "Télécharger",
    back: "Retour", save: "Enregistrer", cancel: "Annuler",
    goal_check: "Cocher (oui/non)", goal_timed: "Enregistrer le temps", goal_screen: "Limite de temps d'écran",
    daily_goals: "Objectifs du jour", weekly_progress: "Progrès hebdomadaire",
    goal_settings: "Paramètres des objectifs", adjust_targets: "ajuster les cibles",
    no_calendar: "Aucun calendrier chargé", goal_linked: "Événements liés aux objectifs",
    import_desc: "Exportez depuis Google Agenda en .ics, puis uploadez ici.",
    currently_loaded: "Actuellement chargé",
    journal_placeholder: "Qu'avez-vous en tête aujourd'hui ?...",
    month: "Mois", day_view: "Vue du jour",
    tax_deductible: "Dépenses professionnelles déductibles",
};

// ── themes ────────────────────────────────────────────────────────────────────
const THEMES = {
  gold:   { name: "Gold",   accent: "#c9a84c", accentDim: "#c9a84c22", bg: "#0a0a0a", surface: "#111", border: "#1e1e1e" },
  blue:   { name: "Blue",   accent: "#4a9eff", accentDim: "#4a9eff22", bg: "#080c12", surface: "#0f1520", border: "#1a2535" },
  green:  { name: "Green",  accent: "#4ade80", accentDim: "#4ade8022", bg: "#080c09", surface: "#0f1510", border: "#1a251a" },
  purple: { name: "Purple", accent: "#b57bee", accentDim: "#b57bee22", bg: "#09080c", surface: "#120f18", border: "#201a2a" },
  red:    { name: "Red",    accent: "#f87171", accentDim: "#f8717122", bg: "#0c0808", surface: "#180f0f", border: "#2a1a1a" },
};

// ── suggested config options ──────────────────────────────────────────────────
const SUGGESTED_INCOME = ["Salary", "Bonus", "Rideshare (Uber/Lyft)", "Freelance", "Rental Income", "Other"];
const SUGGESTED_EXPENSES = [
  "Rent / Mortgage", "Groceries", "Utilities", "Internet", "Phone",
  "Transportation", "Gas", "Car Payment", "Car Insurance", "Health Insurance",
  "Medical", "Therapy", "Clothing", "Dining Out", "Entertainment",
  "Subscriptions", "Pet Care", "Childcare", "Education", "Savings",
  "Credit Card Payment", "Travel", "Home Repair", "Personal Care",
];
const SUGGESTED_GOALS = [
  { id: "reading",    label: "Reading",              emoji: "📚", type: "timed",  targetDays: 5, targetMin: 30 },
  { id: "prodev",     label: "Professional Dev",     emoji: "🧠", type: "timed",  targetDays: 4, targetMin: 45 },
  { id: "exercise",   label: "Exercise",             emoji: "🏋️", type: "timed",  targetDays: 5, targetMin: 45 },
  { id: "meditation", label: "Meditation",           emoji: "🧘", type: "timed",  targetDays: 5, targetMin: 15 },
  { id: "cleaning",   label: "Clean the House",      emoji: "🧹", type: "check",  targetDays: 7, targetMin: 0  },
  { id: "screentime", label: "Limit Screen Time",    emoji: "📵", type: "screen", targetDays: 7, targetMin: 120},
  { id: "sleep",      label: "Sleep 8 hours",        emoji: "😴", type: "check",  targetDays: 7, targetMin: 0  },
  { id: "water",      label: "Drink enough water",   emoji: "💧", type: "check",  targetDays: 7, targetMin: 0  },
  { id: "cooking",    label: "Cook at home",         emoji: "🍳", type: "check",  targetDays: 5, targetMin: 0  },
  { id: "journaling", label: "Journaling",           emoji: "✍️", type: "check",  targetDays: 5, targetMin: 0  },
  { id: "walk",       label: "Daily Walk",           emoji: "🚶", type: "timed",  targetDays: 7, targetMin: 30 },
  { id: "family",     label: "Family Time",          emoji: "👨‍👩‍👧", type: "timed",  targetDays: 5, targetMin: 60 },
];
const ALL_TABS = ["goals", "calendar", "journal", "income", "expenses"];

// ── ICS helpers ───────────────────────────────────────────────────────────────
const GOAL_MAP_KEYWORDS = [
  { keywords: ["workout","weights","exercise","gym"], goalId: "exercise" },
  { keywords: ["reading","read"], goalId: "reading" },
  { keywords: ["coding","python","class","study","professional"], goalId: "prodev" },
  { keywords: ["clean","laundry"], goalId: "cleaning" },
  { keywords: ["walk","jog","run"], goalId: "walk" },
  { keywords: ["meditat"], goalId: "meditation" },
];
function parseICS(text) {
  text = text.split("\r\n").join("\n").split("\r").join("\n");
  const lines = [];
  for (const line of text.split("\n")) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && lines.length > 0) lines[lines.length-1] += line.slice(1);
    else lines.push(line);
  }
  const norm = lines.join("\n");
  const events = [];
  for (const block of norm.split("BEGIN:VEVENT")) {
    const endIdx = block.indexOf("END:VEVENT");
    if (endIdx === -1) continue;
    const b = block.slice(0, endIdx);
    const bLines = b.split("\n");
    const getField = (field) => {
      for (const l of bLines) {
        if (l === field+":" || l.startsWith(field+":") || l.startsWith(field+";")) {
          const ci = l.indexOf(":"); return ci >= 0 ? l.slice(ci+1).trim() : "";
        }
      }
      return "";
    };
    const rawSummary = getField("SUMMARY");
    if (!rawSummary) continue;
    const summary = rawSummary.replace(/\\,/g,",").replace(/\\n/g," ").trim();
    const dtstart = getField("DTSTART"), dtend = getField("DTEND"), rrule = getField("RRULE");
    const cleanStart = dtstart.replace(/T.*/,"");
    if (!cleanStart || cleanStart.length < 8) continue;
    const startDate = cleanStart.slice(0,4)+"-"+cleanStart.slice(4,6)+"-"+cleanStart.slice(6,8);
    const tIdx = dtstart.indexOf("T");
    const startTime = tIdx >= 0 ? dtstart.slice(tIdx+1,tIdx+3)+":"+dtstart.slice(tIdx+3,tIdx+5) : "";
    const tIdxE = dtend.indexOf("T");
    const endTime = tIdxE >= 0 ? dtend.slice(tIdxE+1,tIdxE+3)+":"+dtend.slice(tIdxE+3,tIdxE+5) : "";
    const lc = summary.toLowerCase();
    let linkedGoal = null;
    for (const { keywords, goalId } of GOAL_MAP_KEYWORDS) {
      if (keywords.some((k) => lc.includes(k))) { linkedGoal = goalId; break; }
    }
    events.push({ uid: getField("UID"), summary, startDate, startTime, endTime, rrule, linkedGoal });
  }
  return events;
}
function expandForMonth(events, year, month) {
  const result = [], daysInMonth = new Date(year, month, 0).getDate(), ms = pad2(month);
  for (const ev of events) {
    if (!ev.rrule) {
      const [ey,em] = ev.startDate.split("-").map(Number);
      if (ey===year&&em===month) result.push({...ev,date:ev.startDate,isRecurring:false});
      continue;
    }
    const rr = {};
    ev.rrule.split(";").forEach((p)=>{ const ei=p.indexOf("="); if(ei>=0) rr[p.slice(0,ei)]=p.slice(ei+1); });
    if (rr.UNTIL) { const u=rr.UNTIL.slice(0,8); if(u.slice(0,4)+"-"+u.slice(4,6)+"-"+u.slice(6,8)<`${year}-${ms}-01`) continue; }
    const dayMap = {SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6};
    for (let d=1; d<=daysInMonth; d++) {
      const date=`${year}-${ms}-${pad2(d)}`; if(date<ev.startDate) continue;
      if (rr.FREQ==="DAILY") result.push({...ev,date,isRecurring:true});
      else if (rr.FREQ==="WEEKLY"&&rr.BYDAY) {
        const tgt=rr.BYDAY.split(",").map((x)=>dayMap[x.trim()]).filter((x)=>x!==undefined);
        if (tgt.includes(new Date(date+"T12:00:00").getDay())) result.push({...ev,date,isRecurring:true});
      }
    }
  }
  return result.sort((a,b)=>(a.date+a.startTime).localeCompare(b.date+b.startTime));
}
function evColor(ev) {
  const lc = ev.summary.toLowerCase();
  if (lc.includes("workout")||lc.includes("gym")||lc.includes("exercise")) return "#e85d04";
  if (lc.includes("reading")) return "#2d6a4f";
  if (lc.includes("coding")||lc.includes("python")||lc.includes("podcast")) return "#1a3a4a";
  if (lc.includes("clean")||lc.includes("laundry")) return "#4a3a1a";
  if (lc.includes("budget")||lc.includes("planning")) return "#c9a84c";
  if (["fajr","zuhr","asr","maghrib","isha"].some((p)=>lc.includes(p))) return "#1a2a3a";
  return "#2a2a2a";
}

// ══════════════════════════════════════════════════════════════════════════════
// SETUP WIZARD
// ══════════════════════════════════════════════════════════════════════════════
function SetupWizard({ onComplete }) {
  // steps: 0=language, 1=iphone guide, 2=identity, 3=tabs, 4=income, 5=expenses, 6=goals
  const [step, setStep] = useState(0);
  const [cfg, setCfg] = useState({
    userName: "", appName: "Life OS", lang: "en", theme: "gold",
    tabs: ["goals","journal","income","expenses"],
    incomeSources: ["Salary","Rideshare (Uber/Lyft)","Other"],
    customIncome: [],
    expenseCats: ["Rent / Mortgage","Groceries","Utilities","Transportation","Dining Out","Entertainment"],
    customExpenses: [],
    goals: SUGGESTED_GOALS.filter((g)=>["reading","exercise","cleaning","screentime"].includes(g.id)).map((g)=>({...g,enabled:true})),
  });
  const [newIncome, setNewIncome] = useState("");
  const [newExpense, setNewExpense] = useState("");
  const [newGoalLabel, setNewGoalLabel] = useState("");
  const theme = THEMES[cfg.theme] || THEMES.gold;
  const T = (k) => t(cfg, k);
  const updateCfg = (key, val) => setCfg((c) => ({...c, [key]: val}));
  const toggleArr = (key, val) => { const arr = cfg[key]; updateCfg(key, arr.includes(val) ? arr.filter((x)=>x!==val) : [...arr, val]); };
  const toggleGoalEnabled = (id) => updateCfg("goals", cfg.goals.map((g)=>g.id===id?{...g,enabled:!g.enabled}:g));
  const updateGoal = (id, field, val) => updateCfg("goals", cfg.goals.map((g)=>g.id===id?{...g,[field]:val}:g));
  const addCustomIncome = () => { if(!newIncome.trim()) return; updateCfg("customIncome",[...cfg.customIncome,newIncome.trim()]); updateCfg("incomeSources",[...cfg.incomeSources,newIncome.trim()]); setNewIncome(""); };
  const addCustomExpense = () => { if(!newExpense.trim()) return; updateCfg("customExpenses",[...cfg.customExpenses,newExpense.trim()]); updateCfg("expenseCats",[...cfg.expenseCats,newExpense.trim()]); setNewExpense(""); };
  const addCustomGoal = () => { if(!newGoalLabel.trim()) return; updateCfg("goals",[...cfg.goals,{id:"custom_"+uid(),label:newGoalLabel.trim(),emoji:"⭐",type:"check",targetDays:7,targetMin:0,enabled:true}]); setNewGoalLabel(""); };

  const TOTAL_STEPS = 7;
  const configSteps = [2,3,4,5,6]; // steps that are part of main config
  const finish = () => onComplete({...cfg, goals:cfg.goals.filter((g)=>g.enabled), setupDone:true});
  const SS = makeStyles(theme);

  // iPhone guide content by language
  const iphoneGuide = {
    en: {
      title: "Add this app to your iPhone home screen",
      subtitle: "Follow these 3 steps — it takes less than a minute",
      steps: [
        { num: "1", instruction: "Open this page in Safari (not Chrome)", detail: "The 'Add to Home Screen' option only appears in Safari." },
        { num: "2", instruction: "Tap the Share button at the bottom", detail: "It looks like a box with an arrow pointing up." },
        { num: "3", instruction: "Scroll down and tap 'Add to Home Screen'", detail: "Then tap 'Add' in the top right corner. Done!" },
      ],
      skip: "Skip — I'll do this later",
      next: "Done, let's continue →",
    },
    tr: {
      title: "Bu uygulamayı iPhone ana ekranına ekle",
      subtitle: "3 adımı takip et — bir dakikadan az sürer",
      steps: [
        { num: "1", instruction: "Bu sayfayı Safari'de aç (Chrome değil)", detail: "'Ana Ekrana Ekle' seçeneği yalnızca Safari'de görünür." },
        { num: "2", instruction: "Alttaki Paylaş düğmesine dokun", detail: "Yukarı bakan oklu kutu gibi görünür." },
        { num: "3", instruction: "'Ana Ekrana Ekle'ye dokun", detail: "Sonra sağ üst köşedeki 'Ekle'ye dokun. Bitti!" },
      ],
      skip: "Atla — bunu daha sonra yapacağım",
      next: "Tamam, devam edelim →",
    },
    fr: {
      title: "Ajouter cette app sur l'écran d'accueil iPhone",
      subtitle: "Suivez ces 3 étapes — moins d'une minute",
      steps: [
        { num: "1", instruction: "Ouvrez cette page dans Safari (pas Chrome)", detail: "L'option 'Sur l'écran d'accueil' n'apparaît que dans Safari." },
        { num: "2", instruction: "Appuyez sur le bouton Partager en bas", detail: "Il ressemble à un carré avec une flèche vers le haut." },
        { num: "3", instruction: "Faites défiler et appuyez sur 'Sur l'écran d'accueil'", detail: "Puis appuyez sur 'Ajouter' en haut à droite. Terminé !" },
      ],
      skip: "Ignorer — je le ferai plus tard",
      next: "C'est fait, continuons →",
    },
  };
  const guide = iphoneGuide[cfg.lang] || iphoneGuide.en;

  return (
    <div style={{minHeight:"100vh", background:theme.bg, color:"#e8e2d8", fontFamily:"Georgia,serif", display:"flex", alignItems:"center", justifyContent:"center", padding:16}}>
      <div style={{maxWidth:560, width:"100%"}}>

        {/* progress bar — only show from step 2 onward */}
        {step >= 2 && (
          <div style={{display:"flex", gap:6, justifyContent:"center", marginBottom:32}}>
            {configSteps.map((s)=>(
              <div key={s} style={{width:s===step?24:8, height:8, borderRadius:4, background:s===step?theme.accent:s<step?"#2d6a4f":"#2a2a2a", transition:"all 0.3s"}} />
            ))}
          </div>
        )}

        {/* ── STEP 0: Language selection ── */}
        {step===0 && (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:40, marginBottom:16}}>🌍</div>
            <h2 style={{color:theme.accent, fontSize:22, letterSpacing:3, fontStyle:"italic", marginBottom:8}}>
              Welcome · Hoş geldiniz · Bienvenue
            </h2>
            <p style={{color:"#666", fontSize:13, marginBottom:36}}>Choose your language to get started</p>
            <div style={{display:"flex", flexDirection:"column", gap:12, maxWidth:280, margin:"0 auto"}}>
              {[["en","🇬🇧  English"],["tr","🇹🇷  Türkçe"],["fr","🇫🇷  Français"]].map(([code,label])=>(
                <button key={code} onClick={()=>{ updateCfg("lang",code); setStep(1); }}
                  style={{padding:"16px 24px", borderRadius:12, background:theme.accentDim, border:"2px solid "+theme.accent, color:theme.accent, fontSize:16, cursor:"pointer", fontFamily:"inherit", letterSpacing:1, transition:"all 0.2s"}}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 1: iPhone install guide ── */}
        {step===1 && (
          <div>
            <div style={{textAlign:"center", marginBottom:28}}>
              <div style={{fontSize:32, marginBottom:10}}>📱</div>
              <h2 style={{color:theme.accent, fontSize:18, letterSpacing:2, marginBottom:6}}>{guide.title}</h2>
              <p style={{color:"#666", fontSize:12}}>{guide.subtitle}</p>
            </div>

            <div style={{display:"flex", flexDirection:"column", gap:12, marginBottom:28}}>
              {guide.steps.map((s, idx)=>(
                <div key={idx} style={{display:"flex", gap:16, alignItems:"flex-start", background:theme.surface, border:"1px solid "+theme.border, borderRadius:12, padding:"16px"}}>
                  {/* iPhone illustration for each step */}
                  <div style={{flexShrink:0}}>
                    {idx===0 && (
                      <svg width="56" height="90" viewBox="0 0 56 90">
                        <rect x="4" y="2" width="48" height="86" rx="8" fill="#1a1a1a" stroke="#444" strokeWidth="1.5"/>
                        <rect x="8" y="10" width="40" height="68" rx="3" fill="#0a84ff" opacity="0.15"/>
                        <rect x="8" y="10" width="40" height="68" rx="3" fill="none" stroke="#0a84ff" strokeWidth="1"/>
                        <circle cx="28" cy="82" r="3" fill="#333"/>
                        <rect x="20" y="4" width="16" height="3" rx="1.5" fill="#333"/>
                        {/* Safari compass icon */}
                        <circle cx="28" cy="44" r="12" fill="none" stroke="#0a84ff" strokeWidth="1.5"/>
                        <polygon points="28,36 31,42 28,41 25,42" fill="#ff3b30"/>
                        <polygon points="28,52 25,46 28,47 31,46" fill="#8e8e93"/>
                        <text x="28" y="67" textAnchor="middle" fill="#0a84ff" fontSize="6">Safari</text>
                      </svg>
                    )}
                    {idx===1 && (
                      <svg width="56" height="90" viewBox="0 0 56 90">
                        <rect x="4" y="2" width="48" height="86" rx="8" fill="#1a1a1a" stroke="#444" strokeWidth="1.5"/>
                        <rect x="8" y="10" width="40" height="60" rx="3" fill="#111"/>
                        <circle cx="28" cy="82" r="3" fill="#333"/>
                        <rect x="20" y="4" width="16" height="3" rx="1.5" fill="#333"/>
                        {/* Bottom toolbar with share button highlighted */}
                        <rect x="8" y="72" width="40" height="8" rx="2" fill="#1c1c1e"/>
                        {/* Share icon - highlighted */}
                        <rect x="24" y="73" width="8" height="6" rx="1" fill={theme.accent} opacity="0.3"/>
                        <rect x="25" y="74" width="6" height="4" rx="1" fill="none" stroke={theme.accent} strokeWidth="1"/>
                        <line x1="28" y1="72" x2="28" y2="75" stroke={theme.accent} strokeWidth="1.2"/>
                        <polyline points="26,73.5 28,72 30,73.5" fill="none" stroke={theme.accent} strokeWidth="1.2"/>
                        {/* arrow pointing to share */}
                        <line x1="28" y1="69" x2="28" y2="71.5" stroke={theme.accent} strokeWidth="1.2" strokeDasharray="1,1"/>
                        <text x="28" y="67" textAnchor="middle" fill={theme.accent} fontSize="5">tap</text>
                      </svg>
                    )}
                    {idx===2 && (
                      <svg width="56" height="90" viewBox="0 0 56 90">
                        <rect x="4" y="2" width="48" height="86" rx="8" fill="#1a1a1a" stroke="#444" strokeWidth="1.5"/>
                        <rect x="8" y="10" width="40" height="68" rx="3" fill="#1c1c1e"/>
                        <circle cx="28" cy="82" r="3" fill="#333"/>
                        <rect x="20" y="4" width="16" height="3" rx="1.5" fill="#333"/>
                        {/* Share sheet items */}
                        <rect x="10" y="30" width="36" height="7" rx="2" fill="#2c2c2e"/>
                        <rect x="10" y="39" width="36" height="7" rx="2" fill="#2c2c2e"/>
                        {/* Add to home screen highlighted */}
                        <rect x="10" y="48" width="36" height="7" rx="2" fill={theme.accent} opacity="0.25"/>
                        <rect x="10" y="48" width="36" height="7" rx="2" fill="none" stroke={theme.accent} strokeWidth="1"/>
                        <text x="28" y="53.5" textAnchor="middle" fill={theme.accent} fontSize="4.5">+ Add to Home Screen</text>
                        <rect x="10" y="57" width="36" height="7" rx="2" fill="#2c2c2e"/>
                        {/* arrow */}
                        <line x1="46" y1="51.5" x2="50" y2="51.5" stroke={theme.accent} strokeWidth="1.2"/>
                        <polyline points="48.5,50 50,51.5 48.5,53" fill="none" stroke={theme.accent} strokeWidth="1.2"/>
                      </svg>
                    )}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:6}}>
                      <div style={{width:22, height:22, borderRadius:"50%", background:theme.accent, color:"#000", fontSize:12, fontWeight:"bold", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0}}>{s.num}</div>
                      <div style={{fontSize:13, color:"#e8e2d8", fontWeight:"bold"}}>{s.instruction}</div>
                    </div>
                    <div style={{fontSize:11, color:"#666", lineHeight:1.5, paddingLeft:30}}>{s.detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{display:"flex", flexDirection:"column", gap:8}}>
              <button onClick={()=>setStep(2)} style={{...SS.addBtn, background:theme.accent, color:"#000", fontWeight:"bold", fontSize:14}}>{guide.next}</button>
              <button onClick={()=>setStep(2)} style={{background:"transparent", border:"none", color:"#555", fontSize:12, cursor:"pointer", fontFamily:"inherit", padding:"8px"}}>{guide.skip}</button>
            </div>
          </div>
        )}

        {/* ── STEP 2: Identity ── */}
        {step===2 && (
          <div>
            <h2 style={{color:theme.accent, fontSize:22, letterSpacing:3, fontStyle:"italic", marginBottom:6}}>{T("setup_title")}</h2>
            <p style={{color:"#666", fontSize:13, marginBottom:28}}>
              {cfg.lang==="tr"?"Yaklaşık 2 dakika sürer.":cfg.lang==="fr"?"Cela prend environ 2 minutes.":"This takes about 2 minutes."}
            </p>
            <SetupField label={T("setup_name")}><input value={cfg.userName} onChange={(e)=>updateCfg("userName",e.target.value)} placeholder={cfg.lang==="tr"?"örn. Abdullah":cfg.lang==="fr"?"ex. Jean":"e.g. Abdullah"} style={SS.input} /></SetupField>
            <SetupField label={T("setup_appname")}><input value={cfg.appName} onChange={(e)=>updateCfg("appName",e.target.value)} style={SS.input} /></SetupField>
            <SetupField label={T("setup_theme")}>
              <div style={{display:"flex", gap:8}}>
                {Object.entries(THEMES).map(([key,th])=>(
                  <button key={key} onClick={()=>updateCfg("theme",key)} style={{width:32,height:32,borderRadius:"50%",background:th.accent,border:cfg.theme===key?"3px solid #fff":"3px solid transparent",cursor:"pointer"}} title={th.name} />
                ))}
              </div>
            </SetupField>
          </div>
        )}

        {/* ── STEP 3: Tabs ── */}
        {step===3 && (
          <div>
            <h2 style={{color:theme.accent, fontSize:18, letterSpacing:2, marginBottom:6}}>{T("setup_tabs")}</h2>
            <p style={{color:"#666", fontSize:12, marginBottom:20}}>{cfg.lang==="tr"?"Bunu daha sonra Ayarlar'dan değiştirebilirsiniz.":cfg.lang==="fr"?"Vous pouvez modifier cela plus tard dans les paramètres.":"You can change this later in Settings."}</p>
            {ALL_TABS.map((tab)=>(
              <label key={tab} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",background:cfg.tabs.includes(tab)?theme.accentDim:SS.card.background,border:"1px solid "+(cfg.tabs.includes(tab)?theme.accent:theme.border),borderRadius:10,marginBottom:8,cursor:"pointer"}}>
                <input type="checkbox" checked={cfg.tabs.includes(tab)} onChange={()=>toggleArr("tabs",tab)} style={{accentColor:theme.accent,width:16,height:16}} />
                <span style={{fontSize:14}}>{T("tab_"+tab)}</span>
              </label>
            ))}
          </div>
        )}

        {/* ── STEP 4: Income ── */}
        {step===4 && (
          <div>
            {cfg.tabs.includes("income") ? (
              <>
                <h2 style={{color:theme.accent,fontSize:18,letterSpacing:2,marginBottom:6}}>{T("setup_income_sources")}</h2>
                <p style={{color:"#666",fontSize:12,marginBottom:20}}>{cfg.lang==="tr"?"Uygulanabilenleri seçin.":cfg.lang==="fr"?"Sélectionnez tout ce qui s'applique.":"Select all that apply."}</p>
                {[...SUGGESTED_INCOME,...cfg.customIncome].map((src)=>(
                  <label key={src} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:cfg.incomeSources.includes(src)?theme.accentDim:SS.card.background,border:"1px solid "+(cfg.incomeSources.includes(src)?theme.accent:theme.border),borderRadius:8,marginBottom:6,cursor:"pointer"}}>
                    <input type="checkbox" checked={cfg.incomeSources.includes(src)} onChange={()=>toggleArr("incomeSources",src)} style={{accentColor:theme.accent}} />
                    <span style={{fontSize:13}}>{src}</span>
                  </label>
                ))}
                <div style={{display:"flex",gap:8,marginTop:12}}>
                  <input value={newIncome} onChange={(e)=>setNewIncome(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&addCustomIncome()} placeholder={T("setup_add_category")+"..."} style={{...SS.input,flex:1,marginBottom:0}} />
                  <button onClick={addCustomIncome} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
                </div>
              </>
            ) : (
              <div style={{textAlign:"center",padding:"40px 0",color:"#555"}}>{cfg.lang==="tr"?"Gelir sekmesi seçilmedi — atlanıyor.":cfg.lang==="fr"?"Onglet revenus non sélectionné — ignoré.":"Income tab not selected — skipping."}</div>
            )}
          </div>
        )}

        {/* ── STEP 5: Expenses ── */}
        {step===5 && (
          <div>
            {cfg.tabs.includes("expenses") ? (
              <>
                <h2 style={{color:theme.accent,fontSize:18,letterSpacing:2,marginBottom:6}}>{T("setup_expense_cats")}</h2>
                <p style={{color:"#666",fontSize:12,marginBottom:16}}>{cfg.lang==="tr"?"Uygulanabilenleri seçin.":cfg.lang==="fr"?"Sélectionnez tout ce qui s'applique.":"Select all that apply."}</p>
                <div style={{maxHeight:320,overflowY:"auto",paddingRight:4}}>
                  {[...SUGGESTED_EXPENSES,...cfg.customExpenses].map((cat)=>(
                    <label key={cat} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",background:cfg.expenseCats.includes(cat)?theme.accentDim:SS.card.background,border:"1px solid "+(cfg.expenseCats.includes(cat)?theme.accent:theme.border),borderRadius:8,marginBottom:5,cursor:"pointer"}}>
                      <input type="checkbox" checked={cfg.expenseCats.includes(cat)} onChange={()=>toggleArr("expenseCats",cat)} style={{accentColor:theme.accent}} />
                      <span style={{fontSize:13}}>{cat}</span>
                    </label>
                  ))}
                </div>
                <div style={{display:"flex",gap:8,marginTop:12}}>
                  <input value={newExpense} onChange={(e)=>setNewExpense(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&addCustomExpense()} placeholder={T("setup_add_category")+"..."} style={{...SS.input,flex:1,marginBottom:0}} />
                  <button onClick={addCustomExpense} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
                </div>
              </>
            ) : (
              <div style={{textAlign:"center",padding:"40px 0",color:"#555"}}>{cfg.lang==="tr"?"Gider sekmesi seçilmedi — atlanıyor.":cfg.lang==="fr"?"Onglet dépenses non sélectionné — ignoré.":"Expenses tab not selected — skipping."}</div>
            )}
          </div>
        )}

        {/* ── STEP 6: Goals ── */}
        {step===6 && (
          <div>
            {cfg.tabs.includes("goals") ? (
              <>
                <h2 style={{color:theme.accent,fontSize:18,letterSpacing:2,marginBottom:6}}>{T("setup_goals")}</h2>
                <p style={{color:"#666",fontSize:12,marginBottom:16}}>{cfg.lang==="tr"?"Hedeflerinizi seçin ve yapılandırın.":cfg.lang==="fr"?"Sélectionnez et configurez vos objectifs.":"Select and configure your goals."}</p>
                <div style={{maxHeight:380,overflowY:"auto",paddingRight:4}}>
                  {cfg.goals.map((goal)=>(
                    <div key={goal.id} style={{background:goal.enabled?theme.accentDim:SS.card.background,border:"1px solid "+(goal.enabled?theme.accent:theme.border),borderRadius:10,padding:"12px 14px",marginBottom:8}}>
                      <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",marginBottom:goal.enabled&&goal.type!=="check"?10:0}}>
                        <input type="checkbox" checked={goal.enabled} onChange={()=>toggleGoalEnabled(goal.id)} style={{accentColor:theme.accent}} />
                        <span style={{fontSize:14}}>{goal.emoji} {goal.label}</span>
                      </label>
                      {goal.enabled && goal.type!=="check" && (
                        <div style={{paddingLeft:26,display:"flex",flexDirection:"column",gap:8}}>
                          <div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:"#888"}}>
                            <span>{goal.type==="screen"?T("limit"):T("setup_goal_minutes")}</span>
                            <input type="number" min="0" value={goal.targetMin} onChange={(e)=>updateGoal(goal.id,"targetMin",Number(e.target.value))} style={{...SS.input,width:60,padding:"4px 8px",marginBottom:0,fontSize:12}} />
                            <span>min</span>
                          </div>
                          {goal.type!=="screen" && (
                            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#888"}}>
                              <span>{T("setup_goal_days")}:</span>
                              <div style={{display:"flex",gap:3}}>
                                {[1,2,3,4,5,6,7].map((n)=>(
                                  <button key={n} onClick={()=>updateGoal(goal.id,"targetDays",n)} style={{width:24,height:24,borderRadius:4,background:goal.targetDays===n?theme.accent:"#1a1a1a",border:"none",color:goal.targetDays===n?"#000":"#666",fontSize:11,cursor:"pointer"}}>{n}</button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",gap:8,marginTop:10}}>
                  <input value={newGoalLabel} onChange={(e)=>setNewGoalLabel(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&addCustomGoal()} placeholder={T("setup_add_goal")+"..."} style={{...SS.input,flex:1,marginBottom:0}} />
                  <button onClick={addCustomGoal} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
                </div>
              </>
            ) : (
              <div style={{textAlign:"center",padding:"40px 0",color:"#555"}}>{cfg.lang==="tr"?"Hedefler sekmesi seçilmedi — atlanıyor.":cfg.lang==="fr"?"Onglet objectifs non sélectionné — ignoré.":"Goals tab not selected — skipping."}</div>
            )}
          </div>
        )}

        {/* nav buttons — skip for step 0 (handled inline) and step 1 (handled inline) */}
        {step >= 2 && (
          <div style={{display:"flex",gap:10,marginTop:28}}>
            <button onClick={()=>setStep(step-1)} style={{...SS.addBtn,background:"#1a1a1a",color:"#888",border:"1px solid #2a2a2a",flex:"0 0 auto",width:80}}>{T("back")}</button>
            {step < 6 ? (
              <button onClick={()=>setStep(step+1)} style={{...SS.addBtn,flex:1}}>
                {cfg.lang==="tr"?"İleri →":cfg.lang==="fr"?"Suivant →":"Next →"}
              </button>
            ) : (
              <button onClick={finish} style={{...SS.addBtn,background:theme.accent,color:"#000",fontWeight:"bold",flex:1}}>{T("setup_finish")}</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SetupField({ label, children }) {
  return (
    <div style={{marginBottom:20}}>
      <label style={{display:"block", fontSize:11, color:"#888", letterSpacing:2, textTransform:"uppercase", marginBottom:8}}>{label}</label>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SETTINGS PAGE (accessible from header)
// ══════════════════════════════════════════════════════════════════════════════
function SettingsPage({ cfg, setCfg, data, setData, onClose }) {
  const [localCfg, setLocalCfg] = useState({...cfg});
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  const [newIncome, setNewIncome] = useState("");
  const [newExpense, setNewExpense] = useState("");
  const [newGoalLabel, setNewGoalLabel] = useState("");
  const [importStatus, setImportStatus] = useState(null);
  const fileRef = useRef();
  const theme = THEMES[localCfg.theme] || THEMES.gold;
  const T = (k) => t(localCfg, k);
  const SS = makeStyles(theme);

  const updateL = (key, val) => setLocalCfg((c)=>({...c,[key]:val}));
  const toggleArr = (key, val) => {
    const arr = localCfg[key];
    updateL(key, arr.includes(val)?arr.filter((x)=>x!==val):[...arr,val]);
  };

  const saveSettings = () => {
    save("los_cfg", localCfg);
    setCfg(localCfg);
    setSaved(true);
    setTimeout(()=>setSaved(false), 2000);
  };

  // export/import helpers
  const dlFile = (content, filename, mime) => {
    const encoded = "data:"+mime+";charset=utf-8,"+encodeURIComponent(content);
    const a = document.createElement("a"); a.href=encoded; a.download=filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  const dlCSV = (rows, filename) => dlFile(rows.map((r)=>r.map((c)=>'"'+c+'"').join(",")).join("\n"), filename, "text/csv");

  const handleImport = (e) => {
    const file = e.target.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const p = JSON.parse(ev.target.result);
        const restored = { journal:p.journal||{}, income:p.income||{}, expenses:p.expenses||{}, goals:p.goals||{}, calEvents:p.calEvents||[] };
        setData((prev)=>({...prev,...restored}));
        Object.entries(restored).forEach(([k,v])=>save("los_"+k,v));
        if (p.cfg) { save("los_cfg",p.cfg); setCfg(p.cfg); setLocalCfg(p.cfg); }
        setImportStatus(T("import_success"));
      } catch { setImportStatus(T("import_fail")); }
    };
    reader.readAsText(file);
  };

  const sections = ["profile","tabs","income","expenses","goals","data"];

  return (
    <div style={{minHeight:"100vh", background:theme.bg, color:"#e8e2d8", fontFamily:"Georgia,serif"}}>
      <div style={{background:theme.surface, borderBottom:"1px solid "+theme.border, padding:"16px 20px", display:"flex", alignItems:"center", gap:16, position:"sticky", top:0, zIndex:100}}>
        <button onClick={onClose} style={{background:"transparent", border:"none", color:theme.accent, fontSize:14, cursor:"pointer", fontFamily:"inherit"}}>{"← "+T("back")}</button>
        <div style={{flex:1, fontSize:16, letterSpacing:2, color:theme.accent, fontStyle:"italic"}}>{T("settings")}</div>
        <button onClick={saveSettings} style={{...SS.addBtn, width:"auto", padding:"6px 20px", marginTop:0, fontSize:12}}>{saved?"✓ "+T("settings_saved"):T("save")}</button>
      </div>

      <div style={{display:"flex", maxWidth:800, margin:"0 auto"}}>
        {/* sidebar */}
        <div style={{width:140, padding:"16px 8px", borderRight:"1px solid "+theme.border, flexShrink:0}}>
          {sections.map((s)=>(
            <button key={s} onClick={()=>setActiveSection(s)} style={{display:"block", width:"100%", textAlign:"left", padding:"9px 12px", borderRadius:6, background:activeSection===s?theme.accentDim:"transparent", border:"none", color:activeSection===s?theme.accent:"#555", fontSize:12, cursor:"pointer", fontFamily:"inherit", marginBottom:2, letterSpacing:1}}>
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>

        {/* content */}
        <div style={{flex:1, padding:"20px 24px", maxHeight:"calc(100vh - 60px)", overflowY:"auto"}}>

          {activeSection==="profile" && (
            <div>
              <SH title="Profile" />
              <SetupField label={T("setup_name")}><input value={localCfg.userName} onChange={(e)=>updateL("userName",e.target.value)} style={SS.input} /></SetupField>
              <SetupField label={T("setup_appname")}><input value={localCfg.appName} onChange={(e)=>updateL("appName",e.target.value)} style={SS.input} /></SetupField>
              <SetupField label={T("setup_lang")}>
                <div style={SS.segmented}>
                  {[["en","English"],["tr","Türkçe"]].map(([code,name])=>(
                    <button key={code} onClick={()=>updateL("lang",code)} style={{...SS.seg,...(localCfg.lang===code?{borderColor:theme.accent,color:theme.accent,background:theme.accentDim}:{})}}>{name}</button>
                  ))}
                </div>
              </SetupField>
              <SetupField label={T("setup_theme")}>
                <div style={{display:"flex", gap:8}}>
                  {Object.entries(THEMES).map(([key,th])=>(
                    <button key={key} onClick={()=>updateL("theme",key)} style={{width:32,height:32,borderRadius:"50%",background:th.accent,border:localCfg.theme===key?"3px solid #fff":"3px solid transparent",cursor:"pointer"}} title={th.name} />
                  ))}
                </div>
              </SetupField>
            </div>
          )}

          {activeSection==="tabs" && (
            <div>
              <SH title={T("setup_tabs")} />
              {ALL_TABS.map((tab)=>(
                <label key={tab} style={{display:"flex", alignItems:"center", gap:12, padding:"12px 16px", background:localCfg.tabs.includes(tab)?theme.accentDim:SS.card.background, border:"1px solid "+(localCfg.tabs.includes(tab)?theme.accent:theme.border), borderRadius:10, marginBottom:8, cursor:"pointer"}}>
                  <input type="checkbox" checked={localCfg.tabs.includes(tab)} onChange={()=>toggleArr("tabs",tab)} style={{accentColor:theme.accent, width:16,height:16}} />
                  <span style={{fontSize:14}}>{T("tab_"+tab)}</span>
                </label>
              ))}
            </div>
          )}

          {activeSection==="income" && (
            <div>
              <SH title={T("setup_income_sources")} />
              {[...SUGGESTED_INCOME,...(localCfg.customIncome||[])].map((src)=>(
                <label key={src} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 12px",background:localCfg.incomeSources.includes(src)?theme.accentDim:SS.card.background,border:"1px solid "+(localCfg.incomeSources.includes(src)?theme.accent:theme.border),borderRadius:8,marginBottom:5,cursor:"pointer"}}>
                  <input type="checkbox" checked={localCfg.incomeSources.includes(src)} onChange={()=>toggleArr("incomeSources",src)} style={{accentColor:theme.accent}} />
                  <span style={{fontSize:13}}>{src}</span>
                </label>
              ))}
              <div style={{display:"flex",gap:8,marginTop:10}}>
                <input value={newIncome} onChange={(e)=>setNewIncome(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"&&newIncome.trim()){updateL("customIncome",[...(localCfg.customIncome||[]),newIncome.trim()]);updateL("incomeSources",[...localCfg.incomeSources,newIncome.trim()]);setNewIncome("");}}} placeholder="Add custom..." style={{...SS.input,flex:1,marginBottom:0}} />
                <button onClick={()=>{if(newIncome.trim()){updateL("customIncome",[...(localCfg.customIncome||[]),newIncome.trim()]);updateL("incomeSources",[...localCfg.incomeSources,newIncome.trim()]);setNewIncome("");}}} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
              </div>
            </div>
          )}

          {activeSection==="expenses" && (
            <div>
              <SH title={T("setup_expense_cats")} />
              <div style={{maxHeight:380,overflowY:"auto",paddingRight:4}}>
                {[...SUGGESTED_EXPENSES,...(localCfg.customExpenses||[])].map((cat)=>(
                  <label key={cat} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 12px",background:localCfg.expenseCats.includes(cat)?theme.accentDim:SS.card.background,border:"1px solid "+(localCfg.expenseCats.includes(cat)?theme.accent:theme.border),borderRadius:8,marginBottom:5,cursor:"pointer"}}>
                    <input type="checkbox" checked={localCfg.expenseCats.includes(cat)} onChange={()=>toggleArr("expenseCats",cat)} style={{accentColor:theme.accent}} />
                    <span style={{fontSize:13}}>{cat}</span>
                  </label>
                ))}
              </div>
              <div style={{display:"flex",gap:8,marginTop:10}}>
                <input value={newExpense} onChange={(e)=>setNewExpense(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"&&newExpense.trim()){updateL("customExpenses",[...(localCfg.customExpenses||[]),newExpense.trim()]);updateL("expenseCats",[...localCfg.expenseCats,newExpense.trim()]);setNewExpense("");}}} placeholder="Add custom..." style={{...SS.input,flex:1,marginBottom:0}} />
                <button onClick={()=>{if(newExpense.trim()){updateL("customExpenses",[...(localCfg.customExpenses||[]),newExpense.trim()]);updateL("expenseCats",[...localCfg.expenseCats,newExpense.trim()]);setNewExpense("");}}} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
              </div>
            </div>
          )}

          {activeSection==="goals" && (
            <div>
              <SH title={T("setup_goals")} />
              {(localCfg.goals||[]).map((goal)=>(
                <div key={goal.id} style={{background:SS.card.background,border:"1px solid "+theme.border,borderRadius:10,padding:"12px 14px",marginBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:goal.type!=="check"?10:0}}>
                    <span style={{fontSize:14}}>{goal.emoji} {goal.label}</span>
                    <button onClick={()=>updateL("goals",(localCfg.goals||[]).filter((g)=>g.id!==goal.id))} style={{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontSize:16}}>x</button>
                  </div>
                  {goal.type!=="check" && (
                    <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#888"}}>
                        <span>{goal.type==="screen"?T("limit"):T("setup_goal_minutes")}</span>
                        <input type="number" min="0" value={goal.targetMin} onChange={(e)=>updateL("goals",(localCfg.goals||[]).map((g)=>g.id===goal.id?{...g,targetMin:Number(e.target.value)}:g))} style={{...SS.input,width:60,padding:"3px 8px",marginBottom:0,fontSize:12}} />
                        <span>min</span>
                      </div>
                      {goal.type!=="screen" && (
                        <div style={{display:"flex",alignItems:"center",gap:4,fontSize:12,color:"#888"}}>
                          <span>{T("setup_goal_days")}:</span>
                          {[1,2,3,4,5,6,7].map((n)=>(
                            <button key={n} onClick={()=>updateL("goals",(localCfg.goals||[]).map((g)=>g.id===goal.id?{...g,targetDays:n}:g))} style={{width:22,height:22,borderRadius:4,background:goal.targetDays===n?theme.accent:"#1a1a1a",border:"none",color:goal.targetDays===n?"#000":"#666",fontSize:10,cursor:"pointer"}}>{n}</button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <div style={{display:"flex",gap:8,marginTop:8}}>
                <input value={newGoalLabel} onChange={(e)=>setNewGoalLabel(e.target.value)} onKeyDown={(e)=>{if(e.key==="Enter"&&newGoalLabel.trim()){updateL("goals",[...(localCfg.goals||[]),{id:"custom_"+uid(),label:newGoalLabel.trim(),emoji:"⭐",type:"check",targetDays:7,targetMin:0}]);setNewGoalLabel("");}}} placeholder={T("setup_add_goal")+"..."} style={{...SS.input,flex:1,marginBottom:0}} />
                <button onClick={()=>{if(newGoalLabel.trim()){updateL("goals",[...(localCfg.goals||[]),{id:"custom_"+uid(),label:newGoalLabel.trim(),emoji:"⭐",type:"check",targetDays:7,targetMin:0}]);setNewGoalLabel("");}}} style={{...SS.addBtn,width:"auto",padding:"0 16px",marginTop:0}}>+</button>
              </div>
            </div>
          )}

          {activeSection==="data" && (
            <div>
              <SH title="Data" />
              {[
                {title:T("export_all"), fn:()=>dlFile(JSON.stringify({exportDate:today(),exportVersion:3,cfg,...data},null,2),`life-os-backup-${today()}.json`,"application/json"), color:"#1e2a1e"},
                {title:T("export_income"), fn:()=>{ const rows=[["Date","Source","Amount","Note"]]; Object.entries(data.income||{}).sort().forEach(([d,es])=>es.forEach((r)=>rows.push([d,r.source,Number(r.amount).toFixed(2),r.note||""]))); dlCSV(rows,`income-${today()}.csv`); }, color:"#1a3a2a"},
                {title:T("export_tax"), fn:()=>{ const rows=[["Date","Category","For","Amount","Note"]]; Object.entries(data.expenses||{}).sort().forEach(([d,es])=>es.filter((r)=>r.business).forEach((r)=>rows.push([d,r.category,r.bizType,Number(r.amount).toFixed(2),r.note||""]))); dlCSV(rows,`tax-expenses-${today()}.csv`); }, color:"#3a1a1a"},
                {title:T("export_expenses"), fn:()=>{ const rows=[["Date","Note","Vendor","Category","Amount","Business"]]; Object.entries(data.expenses||{}).sort().forEach(([d,es])=>es.forEach((r)=>rows.push([d,r.note||"",r.business?r.bizType:"",r.category,Number(r.amount).toFixed(2),r.business?"YES":""]))); dlCSV(rows,`expenses-${today()}.csv`); }, color:"#2a1a3a"},
                {title:T("export_goals"), fn:()=>{ const rows=[["Date","Goal","Done","Minutes"]]; Object.entries(data.goals||{}).sort().forEach(([d,gs])=>Object.entries(gs).forEach(([gid,v])=>rows.push([d,gid,v.done?"yes":"no",v.minutes||0]))); dlCSV(rows,`goals-${today()}.csv`); }, color:"#1a1a3a"},
              ].map(({title,fn,color})=>(
                <div key={title} style={{...SS.card,marginBottom:10}}>
                  <div style={{fontSize:13,color:"#e8e2d8",marginBottom:8}}>{title}</div>
                  <button onClick={fn} style={{...SS.addBtn,background:color,marginTop:0}}>{T("download")}</button>
                </div>
              ))}
              <div style={{...SS.card,marginTop:16}}>
                <div style={{fontSize:13,color:"#e8e2d8",marginBottom:8}}>{T("restore")}</div>
                <input ref={fileRef} type="file" accept=".json" onChange={handleImport} style={{display:"none"}} />
                <button onClick={()=>fileRef.current.click()} style={{...SS.addBtn,background:"#2a1a2a",marginTop:0}}>{T("choose_file")}</button>
                {importStatus && <div style={{marginTop:8,fontSize:12,color:importStatus.includes("success")||importStatus.includes("başarı")?"#4ade80":"#f87171"}}>{importStatus}</div>}
              </div>
              <div style={{...SS.card,marginTop:10,borderColor:"#3a1a1a"}}>
                <div style={{fontSize:13,color:"#f87171",marginBottom:4}}>Reset all data</div>
                <div style={{fontSize:11,color:"#555",marginBottom:10}}>Clears all journal, income, expenses and goals. Keeps your settings.</div>
                <button onClick={()=>{ if(window.confirm("Delete ALL data? This cannot be undone.")){["journal","income","expenses","goals","calEvents"].forEach((k)=>{save("los_"+k,k==="calEvents"?[]:{});});setData({journal:{},income:{},expenses:{},goals:{},calEvents:[]});}}} style={{...SS.addBtn,background:"#3a1a1a",color:"#f87171",border:"1px solid #5a2a2a",marginTop:0}}>Reset all data</button>
              </div>
              <div style={{...SS.card,marginTop:10,borderColor:"#5a1a1a"}}>
                <div style={{fontSize:13,color:"#f87171",marginBottom:4}}>Start over completely</div>
                <div style={{fontSize:11,color:"#555",marginBottom:10}}>Wipes everything — data AND settings. The setup wizard will appear on next load. Cannot be undone.</div>
                <button onClick={()=>{ if(window.confirm("This will delete EVERYTHING including your settings and restart the setup wizard. Are you sure?")){ localStorage.clear(); window.location.reload(); }}} style={{...SS.addBtn,background:"#4a0a0a",color:"#f87171",border:"1px solid #7a2a2a",marginTop:0}}>Start over from scratch</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
export default function LifeOS() {
  const [cfg, setCfg] = useState(() => load("los_cfg", null));
  const [data, setData] = useState(() => ({
    journal:   load("los_journal", {}),
    income:    load("los_income", {}),
    expenses:  load("los_expenses", {}),
    goals:     load("los_goals", {}),
    calEvents: load("los_calEvents", []),
  }));
  const [tab, setTab] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [date, setDate] = useState(today());

  useEffect(() => { save("los_journal",   data.journal);   }, [data.journal]);
  useEffect(() => { save("los_income",    data.income);    }, [data.income]);
  useEffect(() => { save("los_expenses",  data.expenses);  }, [data.expenses]);
  useEffect(() => { save("los_goals",     data.goals);     }, [data.goals]);
  useEffect(() => { save("los_calEvents", data.calEvents); }, [data.calEvents]);

  useEffect(() => {
    if (cfg && !tab) setTab(cfg.tabs?.[0] || "goals");
  }, [cfg]);

  const patch = (section, fn) => setData((prev) => ({...prev, [section]: fn(prev[section])}));

  const handleSetupComplete = (newCfg) => {
    save("los_cfg", newCfg);
    setCfg(newCfg);
    setTab(newCfg.tabs?.[0] || "goals");
  };

  if (!cfg || !cfg.setupDone) return <SetupWizard onComplete={handleSetupComplete} />;
  if (showSettings) return <SettingsPage cfg={cfg} setCfg={setCfg} data={data} setData={setData} onClose={()=>setShowSettings(false)} />;

  const theme = THEMES[cfg.theme] || THEMES.gold;
  const T = (k) => t(cfg, k);
  const SS = makeStyles(theme);
  const activeTabs = (cfg.tabs || ["goals"]);

  const TAB_LABELS = { goals: T("tab_goals"), calendar: T("tab_calendar"), journal: T("tab_journal"), income: T("tab_income"), expenses: T("tab_expenses") };

  const dayIncome   = (data.income[date]   || []).reduce((s, r) => s + Number(r.amount || 0), 0);
  const dayExpenses = (data.expenses[date] || []).reduce((s, r) => s + Number(r.amount || 0), 0);
  const dayNet = dayIncome - dayExpenses;
  const todayGoals = data.goals[date] || {};
  const goalsDone = (cfg.goals||[]).filter((g) => todayGoals[g.id]?.done).length;

  return (
    <div style={SS.shell}>
      <header style={SS.topbar}>
        <div style={SS.topbarInner}>
          <div>
            <div style={SS.appTitle}>{cfg.appName || "LIFE OS"}</div>
            <div style={SS.appSub}>{cfg.userName || ""}</div>
          </div>
          <div style={{display:"flex", alignItems:"center", gap:10}}>
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} style={SS.datePicker} />
            <button onClick={()=>setShowSettings(true)} style={{background:"transparent", border:"1px solid "+theme.border, color:"#666", borderRadius:6, padding:"6px 10px", cursor:"pointer", fontSize:12, fontFamily:"inherit"}}>⚙</button>
          </div>
        </div>
        <div style={SS.summaryStrip}>
          {activeTabs.includes("goals") && <Pill label={T("goals")} value={`${goalsDone}/${(cfg.goals||[]).length}`} color={theme.accent} />}
          {activeTabs.includes("income") && <Pill label={T("income")} value={currency(dayIncome)} color="#4ade80" />}
          {activeTabs.includes("expenses") && <Pill label={T("expenses")} value={currency(dayExpenses)} color="#f87171" />}
          {(activeTabs.includes("income")||activeTabs.includes("expenses")) && <Pill label={T("net")} value={currency(dayNet)} color={dayNet>=0?"#4ade80":"#f87171"} />}
          <div style={SS.dateLabel}>{fmt(date)}</div>
        </div>
      </header>

      <nav style={SS.nav}>
        {activeTabs.map((t2) => (
          <button key={t2} onClick={()=>setTab(t2)} style={{...SS.navBtn,...(tab===t2?SS.navBtnActive:{})}}>
            {TAB_LABELS[t2]}
          </button>
        ))}
      </nav>

      <main style={SS.main}>
        {tab==="goals"    && <GoalsTab    date={date} data={data} patch={patch} cfg={cfg} theme={theme} SS={SS} T={T} />}
        {tab==="calendar" && <CalendarTab date={date} setDate={setDate} data={data} patch={patch} cfg={cfg} theme={theme} SS={SS} T={T} />}
        {tab==="journal"  && <JournalTab  date={date} data={data} patch={patch} theme={theme} SS={SS} T={T} />}
        {tab==="income"   && <IncomeTab   date={date} data={data} patch={patch} cfg={cfg} theme={theme} SS={SS} T={T} />}
        {tab==="expenses" && <ExpensesTab date={date} data={data} patch={patch} cfg={cfg} theme={theme} SS={SS} T={T} />}
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function GoalsTab({ date, data, patch, cfg, theme, SS, T }) {
  const [view, setView] = useState("today");
  const weekDates = getWeekDates(date);
  const goals = cfg.goals || [];

  const setGoalDay = (goalId, field, value) =>
    patch("goals", (g) => ({...g, [date]: {...(g[date]||{}), [goalId]: {...(g[date]?.[goalId]||{}), [field]: value}}}));
  const toggleDone = (goalId) => setGoalDay(goalId, "done", !(data.goals[date]?.[goalId]?.done||false));
  const setMinutes = (goalId, val) => setGoalDay(goalId, "minutes", Number(val));

  const getStreak = (goalId) => {
    let s = 0; const d = new Date(date+"T00:00:00");
    for (let i=0; i<365; i++) { const k=toKey(new Date(d.getTime()-i*86400000)); if(data.goals[k]?.[goalId]?.done) s++; else if(i>0) break; }
    return s;
  };

  return (
    <div>
      <div style={SS.subNav}>
        {["today","week"].map((v)=>(
          <button key={v} onClick={()=>setView(v)} style={{...SS.subNavBtn,...(view===v?SS.subNavActive:{})}}>{v==="today"?T("today"):T("this_week")}</button>
        ))}
      </div>
      {view==="today" && (
        <div>
          <SH title={T("daily_goals")} sub={fmt(date)} theme={theme} />
          {goals.length===0 && <div style={{color:"#555",fontSize:13,padding:"24px 0"}}>No goals configured. Go to Settings to add some.</div>}
          {goals.map((goal)=>{
            const entry = data.goals[date]?.[goal.id]||{};
            const done = !!entry.done, mins = entry.minutes||"";
            const streak = getStreak(goal.id);
            const isScreen = goal.type==="screen";
            const overLimit = isScreen&&mins&&Number(mins)>goal.targetMin;
            return (
              <div key={goal.id} style={{...SS.goalCard,...(done&&!overLimit?{background:"#111f11",border:"1px solid #1e3a1e"}:{}),...(overLimit?{background:"#1f1111",border:"1px solid #3a1e1e"}:{})}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                  <button onClick={()=>toggleDone(goal.id)} style={{...SS.checkBtn,...(done?{background:"#2d6a4f",border:"1px solid #2d6a4f",color:"#fff"}:{})}}>{done?"✓":""}</button>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,color:"#e8e2d8",display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                      {goal.emoji} {goal.label}
                      {streak>1&&<span style={{fontSize:11,color:theme.accent,background:theme.accentDim,borderRadius:10,padding:"2px 8px"}}>🔥 {streak} {T("streak")}</span>}
                      {overLimit&&<span style={{fontSize:11,color:"#f87171",background:"#f8717122",borderRadius:10,padding:"2px 8px"}}>{T("over_limit")}</span>}
                    </div>
                    <div style={{fontSize:11,color:"#555",marginTop:3}}>
                      {goal.type==="check"?T("target_every_day"):isScreen?`${T("limit")}: ${fmtMin(goal.targetMin)}`:`${goal.targetDays}${T("days_per_week")} · ${fmtMin(goal.targetMin)} ${T("per_session")}`}
                    </div>
                  </div>
                  {goal.type!=="check"&&(
                    <div style={{display:"flex",alignItems:"center",gap:4,flexShrink:0}}>
                      <input type="number" min="0" placeholder="min" value={mins} onChange={(e)=>setMinutes(goal.id,e.target.value)} style={{...SS.minField,...(overLimit?{borderColor:"#f87171",color:"#f87171"}:{})}} />
                      <span style={{fontSize:11,color:"#444"}}>min</span>
                    </div>
                  )}
                </div>
                {isScreen&&goal.targetMin>0&&(
                  <div style={{marginTop:8}}>
                    <div style={{height:4,background:"#1a1a1a",borderRadius:2}}>
                      <div style={{height:"100%",borderRadius:2,width:`${Math.min(100,(Number(mins||0)/goal.targetMin)*100)}%`,background:overLimit?"#f87171":theme.accent}} />
                    </div>
                    <div style={{fontSize:10,color:"#444",marginTop:4}}>{mins||0}/{goal.targetMin} min</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {view==="week" && (
        <div>
          <SH title={T("weekly_progress")} sub={`${T("this_week")}: ${fmt(weekDates[0])}`} theme={theme} />
          {goals.map((goal)=>{
            const done=weekDates.filter((d)=>data.goals[d]?.[goal.id]?.done).length;
            const mins=weekDates.reduce((s,d)=>s+Number(data.goals[d]?.[goal.id]?.minutes||0),0);
            const target=goal.type==="check"?7:goal.targetDays;
            const pct=Math.round((done/target)*100);
            return (
              <div key={goal.id} style={{background:SS.card.background,border:"1px solid "+theme.border,borderRadius:12,padding:"14px 16px",marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <span style={{fontSize:14}}>{goal.emoji} {goal.label}</span>
                  <span style={{fontSize:12,color:done>=target?"#4ade80":theme.accent}}>{done}/{target}{goal.type!=="check"&&mins>0?` · ${fmtMin(mins)}`:""}</span>
                </div>
                <div style={{height:4,background:"#1a1a1a",borderRadius:2,marginBottom:8}}>
                  <div style={{height:"100%",borderRadius:2,width:`${Math.min(100,pct)}%`,background:done>=target?"#4ade80":theme.accent}} />
                </div>
                <div style={{display:"flex",gap:6}}>
                  {weekDates.map((d,i)=>(
                    <div key={d} style={{textAlign:"center"}}>
                      <div style={{width:10,height:10,borderRadius:"50%",background:data.goals[d]?.[goal.id]?.done?"#4ade80":"#222"}} />
                      <div style={{fontSize:9,color:"#444",marginTop:2}}>{["Su","Mo","Tu","We","Th","Fr","Sa"][i]}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CalendarTab({ date, setDate, data, patch, cfg, theme, SS, T }) {
  const [view, setView] = useState("month");
  const [importStatus, setImportStatus] = useState(null);
  const fileRef = useRef();
  const d0 = new Date(date+"T00:00:00");
  const viewYear=d0.getFullYear(), viewMonth=d0.getMonth()+1;
  const events=data.calEvents||[];
  const monthEvents=expandForMonth(events,viewYear,viewMonth);
  const dayEvents=monthEvents.filter((e)=>e.date===date);
  const firstDow=new Date(`${viewYear}-${pad2(viewMonth)}-01T12:00:00`).getDay();
  const daysInMonth=new Date(viewYear,viewMonth,0).getDate();
  const goalLabels=Object.fromEntries((cfg.goals||[]).map((g)=>[g.id,g.label]));
  const monthName=new Date(viewYear,viewMonth-1,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
  const prevMonth=()=>{ const d=new Date(viewYear,viewMonth-2,1); setDate(`${d.getFullYear()}-${pad2(d.getMonth()+1)}-01`); };
  const nextMonth=()=>{ const d=new Date(viewYear,viewMonth,1); setDate(`${d.getFullYear()}-${pad2(d.getMonth()+1)}-01`); };
  const handleImport=(e)=>{
    const file=e.target.files[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=(ev)=>{ try { patch("calEvents",()=>parseICS(ev.target.result)); setImportStatus(T("import_success")); } catch(err){ setImportStatus(T("import_fail")); } };
    reader.readAsText(file);
  };
  const autoFill=(ev)=>{ if(!ev.linkedGoal) return; patch("goals",(g)=>({...g,[date]:{...(g[date]||{}),[ev.linkedGoal]:{...(g[date]?.[ev.linkedGoal]||{}),done:true}}})); };

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:20,justifyContent:"space-between",flexWrap:"wrap"}}>
        <div style={{display:"flex",gap:8}}>
          {["month","day","import"].map((v)=>(
            <button key={v} onClick={()=>setView(v)} style={{...SS.subNavBtn,...(view===v?SS.subNavActive:{})}}>{v==="month"?T("month"):v==="day"?T("day_view"):T("import_ics")}</button>
          ))}
        </div>
        {events.length>0&&<div style={{fontSize:11,color:"#555",alignSelf:"center"}}>{events.length} {T("events_loaded")}</div>}
      </div>

      {view==="month"&&(
        <div>
          {events.length===0&&<div style={{...SS.card,textAlign:"center",padding:"24px 16px"}}><div style={{fontSize:14,color:"#555",marginBottom:12}}>{T("no_calendar")}</div><button onClick={()=>setView("import")} style={{...SS.addBtn,maxWidth:240,margin:"0 auto"}}>{T("import_ics")}</button></div>}
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
            <button onClick={prevMonth} style={SS.navArrow}>{"<"}</button>
            <div style={{flex:1,textAlign:"center",fontSize:15,color:"#e8e2d8",letterSpacing:1}}>{monthName}</div>
            <button onClick={nextMonth} style={SS.navArrow}>{">"}</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
            {["Su","Mo","Tu","We","Th","Fr","Sa"].map((d)=><div key={d} style={{fontSize:10,color:"#444",textAlign:"center",padding:"4px 0"}}>{d}</div>)}
            {Array.from({length:firstDow},(_,i)=><div key={"b"+i} />)}
            {Array.from({length:daysInMonth},(_,i)=>{
              const day=i+1, ds=`${viewYear}-${pad2(viewMonth)}-${pad2(day)}`;
              const isSel=ds===date, isT=ds===today();
              const dayEvs=monthEvents.filter((e)=>e.date===ds);
              return (
                <div key={day} onClick={()=>{setDate(ds);setView("day");}} style={{minHeight:60,background:isSel?theme.accent:SS.card.background,border:"1px solid "+(isSel?theme.accent:isT?theme.accent+"66":theme.border),borderRadius:6,padding:"4px 5px",cursor:"pointer",overflow:"hidden"}}>
                  <div style={{fontSize:11,color:isSel?"#000":isT?theme.accent:"#888",fontWeight:isT||isSel?"bold":"normal",marginBottom:2}}>{day}</div>
                  {dayEvs.slice(0,2).map((ev,idx)=><div key={idx} style={{fontSize:8,color:"#ccc",borderRadius:3,padding:"1px 4px",marginBottom:1,overflow:"hidden",whiteSpace:"nowrap",background:evColor(ev)}}>{ev.summary.slice(0,9)}{ev.summary.length>9?"…":""}</div>)}
                  {dayEvs.length>2&&<div style={{fontSize:8,color:"#555"}}>+{dayEvs.length-2}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view==="day"&&(
        <div>
          <SH title={T("day_view")} sub={fmt(date)} theme={theme} />
          {dayEvents.length===0&&<div style={{color:"#333",fontSize:13,padding:"24px 0",textAlign:"center"}}>{T("no_events")}</div>}
          {dayEvents.map((ev,i)=>(
            <div key={i} style={{background:SS.card.background,borderLeft:"3px solid "+evColor(ev),borderTop:"1px solid "+theme.border,borderRight:"1px solid "+theme.border,borderBottom:"1px solid "+theme.border,borderRadius:"0 10px 10px 0",padding:"12px 14px",marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,color:"#e8e2d8"}}>{ev.summary}</div>
                  {(ev.startTime||ev.endTime)&&<div style={{fontSize:11,color:"#666",marginTop:3}}>{ev.startTime}{ev.endTime?" to "+ev.endTime:""}{ev.isRecurring&&<span style={{marginLeft:8,color:"#444"}}>{T("recurring")}</span>}</div>}
                  {ev.linkedGoal&&<div style={{fontSize:11,color:theme.accent,marginTop:4}}>{T("linked_to")}: {goalLabels[ev.linkedGoal]||ev.linkedGoal}</div>}
                </div>
                {ev.linkedGoal&&<button onClick={()=>autoFill(ev)} style={{background:"#1e2a1e",border:"1px solid #2a3a2a",color:"#4ade80",borderRadius:6,padding:"5px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>{data.goals[date]?.[ev.linkedGoal]?.done?T("done"):T("mark_done")}</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {view==="import"&&(
        <div style={{maxWidth:520}}>
          <SH title={T("import_calendar")} theme={theme} />
          <div style={SS.card}>
            <div style={{fontSize:12,color:"#555",lineHeight:1.7,marginBottom:16}}>{T("import_desc")}</div>
            <input ref={fileRef} type="file" accept=".ics" onChange={handleImport} style={{display:"none"}} />
            <button onClick={()=>fileRef.current.click()} style={SS.addBtn}>{T("choose_file")}</button>
            {importStatus&&<div style={{marginTop:10,fontSize:12,color:importStatus.includes("success")||importStatus.includes("başarı")?"#4ade80":"#f87171"}}>{importStatus}</div>}
          </div>
          {events.length>0&&(
            <div style={SS.card}>
              <div style={{fontSize:13,color:"#e8e2d8",marginBottom:8}}>{T("currently_loaded")}: {events.length}</div>
              <div style={{fontSize:11,color:"#888",letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>{T("goal_linked")}</div>
              {events.filter((e)=>e.linkedGoal).map((ev,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid "+theme.border,fontSize:12}}>
                  <span style={{color:"#e8e2d8"}}>{ev.summary}</span>
                  <span style={{color:theme.accent}}>{goalLabels[ev.linkedGoal]||ev.linkedGoal}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function JournalTab({ date, data, patch, theme, SS, T }) {
  const text=data.journal[date]||"";
  const wc=text.trim()?text.trim().split(/\s+/).length:0;
  const recent=Object.keys(data.journal).filter((d)=>data.journal[d]?.trim()).sort((a,b)=>b.localeCompare(a)).slice(0,7);
  return (
    <div style={{display:"flex",gap:24,alignItems:"flex-start",flexWrap:"wrap"}}>
      <div style={{flex:1}}>
        <SH title={T("daily_entry")} sub={fmt(date)} theme={theme} />
        <textarea value={text} onChange={(e)=>patch("journal",(j)=>({...j,[date]:e.target.value}))} placeholder={T("journal_placeholder")} style={{width:"100%",minHeight:300,background:SS.card.background,border:"1px solid "+theme.border,borderRadius:10,padding:16,color:"#e8e2d8",fontSize:15,fontFamily:"Georgia,serif",lineHeight:1.8,resize:"vertical",boxSizing:"border-box",outline:"none"}} />
        <div style={{fontSize:10,color:"#333",textAlign:"right",marginTop:6}}>{wc} {wc===1?T("word"):T("words")}</div>
      </div>
      <div style={{width:200,flexShrink:0}}>
        <SH title={T("recent_entries")} theme={theme} />
        {recent.length===0&&<div style={{color:"#2a2a2a",fontSize:13,padding:"16px 0",textAlign:"center"}}>{T("no_journal")}</div>}
        {recent.map((d)=>(
          <div key={d} style={{background:SS.card.background,border:"1px solid "+theme.border,borderRadius:8,padding:"10px 12px",marginBottom:8}}>
            <div style={{fontSize:10,color:theme.accent,letterSpacing:1,marginBottom:4}}>{fmt(d)}</div>
            <div style={{fontSize:12,color:"#555",lineHeight:1.5}}>{data.journal[d].slice(0,80)}{data.journal[d].length>80?"…":""}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IncomeTab({ date, data, patch, cfg, theme, SS, T }) {
  const blank=()=>({id:uid(),source:(cfg.incomeSources||["Other"])[0]||"Other",amount:"",note:""});
  const [form,setForm]=useState(blank());
  const entries=data.income[date]||[];
  const add=()=>{ if(!form.amount) return; patch("income",(inc)=>({...inc,[date]:[...(inc[date]||[]),{...form}]})); setForm(blank()); };
  const remove=(id)=>patch("income",(inc)=>({...inc,[date]:inc[date].filter((r)=>r.id!==id)}));
  const weekTotal=getWeekDates(date).reduce((s,k)=>s+(data.income[k]||[]).reduce((a,r)=>a+Number(r.amount||0),0),0);
  const sources=cfg.incomeSources||["Other"];

  return (
    <div style={{display:"flex",gap:24,alignItems:"flex-start",flexWrap:"wrap"}}>
      <div style={{flex:1}}>
        <SH title={T("log_income")} sub={fmt(date)} theme={theme} />
        <div style={SS.card}>
          <div style={SS.formRow}>
            <label style={SS.label}>{T("source")}</label>
            <div style={SS.segmented}>{sources.map((s)=>(<button key={s} onClick={()=>setForm((f)=>({...f,source:s}))} style={{...SS.seg,...(form.source===s?SS.segActive:{})}}>{s}</button>))}</div>
          </div>
          <div style={SS.formRow}><label style={SS.label}>{T("amount")}</label><input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={(e)=>setForm((f)=>({...f,amount:e.target.value}))} style={SS.input} /></div>
          <div style={SS.formRow}><label style={SS.label}>{T("note")}</label><input type="text" value={form.note} onChange={(e)=>setForm((f)=>({...f,note:e.target.value}))} style={SS.input} /></div>
          <button onClick={add} style={SS.addBtn}>{T("add_entry")}</button>
        </div>
        {entries.length===0&&<div style={{color:"#2a2a2a",fontSize:13,padding:"24px 0",textAlign:"center"}}>{T("no_income")}</div>}
        {entries.map((r)=>(
          <div key={r.id} style={{display:"flex",alignItems:"flex-start",gap:10,background:SS.card.background,border:"1px solid "+theme.border,borderRadius:10,padding:"12px 14px",marginBottom:8}}>
            <div style={{borderRadius:6,padding:"4px 8px",fontSize:11,color:"#888",background:"#1a2a1a",flexShrink:0}}>{r.source}</div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:"bold",color:"#4ade80"}}>{currency(r.amount)}</div>{r.note&&<div style={{fontSize:12,color:"#444",marginTop:2}}>{r.note}</div>}</div>
            <button onClick={()=>remove(r.id)} style={{background:"transparent",border:"none",color:"#2a2a2a",fontSize:14,cursor:"pointer"}}>x</button>
          </div>
        ))}
      </div>
      <div style={{width:200,flexShrink:0}}>
        <SH title={T("this_week")} theme={theme} />
        <div style={{fontSize:28,fontWeight:"bold",color:"#4ade80",fontStyle:"italic"}}>{currency(weekTotal)}</div>
        <div style={{fontSize:10,color:"#444",letterSpacing:2,textTransform:"uppercase",marginTop:4}}>{T("this_week_total")}</div>
        <div style={{marginTop:16}}>
          {sources.map((s)=>{ const tot=Object.values(data.income).flat().filter((r)=>r.source===s).reduce((a,r)=>a+Number(r.amount||0),0); return <div key={s} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid "+theme.border}}><span style={{fontSize:12,color:"#555"}}>{s}</span><span style={{fontSize:12,color:"#4ade80"}}>{currency(tot)}</span></div>; })}
          <div style={{display:"flex",justifyContent:"space-between",padding:"5px 0",marginTop:4}}><span style={{fontSize:12,color:"#888"}}>{T("all_time")}</span><span style={{fontSize:12,color:"#4ade80",fontWeight:"bold"}}>{currency(Object.values(data.income).flat().reduce((a,r)=>a+Number(r.amount||0),0))}</span></div>
        </div>
      </div>
    </div>
  );
}

function ExpensesTab({ date, data, patch, cfg, theme, SS, T }) {
  const cats=cfg.expenseCats||["Other"];
  const blank=()=>({id:uid(),amount:"",category:cats[0]||"Other",business:false,bizType:"General",note:""});
  const [form,setForm]=useState(blank());
  const entries=data.expenses[date]||[];
  const add=()=>{ if(!form.amount) return; patch("expenses",(ex)=>({...ex,[date]:[...(ex[date]||[]),{...form}]})); setForm(blank()); };
  const remove=(id)=>patch("expenses",(ex)=>({...ex,[date]:ex[date].filter((r)=>r.id!==id)}));
  const bizTotal=Object.values(data.expenses).flat().filter((r)=>r.business).reduce((a,r)=>a+Number(r.amount||0),0);
  const allTotal=Object.values(data.expenses).flat().reduce((a,r)=>a+Number(r.amount||0),0);

  return (
    <div style={{display:"flex",gap:24,alignItems:"flex-start",flexWrap:"wrap"}}>
      <div style={{flex:1}}>
        <SH title={T("log_expense")} sub={fmt(date)} theme={theme} />
        <div style={SS.card}>
          <div style={SS.formRow}><label style={SS.label}>{T("amount")}</label><input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={(e)=>setForm((f)=>({...f,amount:e.target.value}))} style={SS.input} /></div>
          <div style={SS.formRow}><label style={SS.label}>{T("category")}</label><select value={form.category} onChange={(e)=>setForm((f)=>({...f,category:e.target.value}))} style={SS.select}>{cats.map((c)=><option key={c}>{c}</option>)}</select></div>
          <div style={SS.formRow}>
            <label style={SS.label}>{T("business_expense")}</label>
            <div style={SS.segmented}>
              <button onClick={()=>setForm((f)=>({...f,business:true}))} style={{...SS.seg,...(form.business?SS.segActive:{})}}>{T("yes_tax")}</button>
              <button onClick={()=>setForm((f)=>({...f,business:false}))} style={{...SS.seg,...(!form.business?SS.segActive:{})}}>{T("personal")}</button>
            </div>
          </div>
          {form.business&&(
            <div style={SS.formRow}>
              <label style={SS.label}>{T("for_which_work")}</label>
              <div style={SS.segmented}>{["Uber","Thumbtack","Both","General"].map((b)=>(<button key={b} onClick={()=>setForm((f)=>({...f,bizType:b}))} style={{...SS.seg,...(form.bizType===b?SS.segActive:{})}}>{b}</button>))}</div>
            </div>
          )}
          <div style={SS.formRow}><label style={SS.label}>{T("note")}</label><input type="text" value={form.note} onChange={(e)=>setForm((f)=>({...f,note:e.target.value}))} style={SS.input} /></div>
          <button onClick={add} style={SS.addBtn}>{T("add_expense")}</button>
        </div>
        {entries.length===0&&<div style={{color:"#2a2a2a",fontSize:13,padding:"24px 0",textAlign:"center"}}>{T("no_expenses")}</div>}
        {entries.map((r)=>(
          <div key={r.id} style={{display:"flex",alignItems:"flex-start",gap:10,background:SS.card.background,border:"1px solid "+theme.border,borderRadius:10,padding:"12px 14px",marginBottom:8}}>
            <div style={{borderRadius:6,padding:"4px 8px",fontSize:11,color:"#888",background:r.business?"#2a1a1a":"#1e1e1e",flexShrink:0}}>{r.category}{r.business&&<span style={{marginLeft:6,fontSize:10,color:"#f87171"}}>{r.bizType}</span>}</div>
            <div style={{flex:1}}><div style={{fontSize:15,fontWeight:"bold",color:"#f87171"}}>{currency(r.amount)}</div>{r.note&&<div style={{fontSize:12,color:"#444",marginTop:2}}>{r.note}</div>}</div>
            <button onClick={()=>remove(r.id)} style={{background:"transparent",border:"none",color:"#2a2a2a",fontSize:14,cursor:"pointer"}}>x</button>
          </div>
        ))}
      </div>
      <div style={{width:200,flexShrink:0}}>
        <SH title={T("tax_summary")} sub={T("all_time")} theme={theme} />
        <div style={{fontSize:26,fontWeight:"bold",color:"#f87171",fontStyle:"italic"}}>{currency(bizTotal)}</div>
        <div style={{fontSize:10,color:"#444",letterSpacing:2,textTransform:"uppercase",marginTop:4}}>{T("business_expenses")}</div>
        <div style={{fontSize:11,color:"#555",marginTop:4}}>{T("all_time")}: {currency(allTotal)}</div>
        <div style={{marginTop:16}}>
          {cats.map((c)=>{ const tot=Object.values(data.expenses).flat().filter((r)=>r.category===c).reduce((a,r)=>a+Number(r.amount||0),0); if(!tot) return null; return <div key={c} style={{display:"flex",justifyContent:"space-between",padding:"4px 0",borderBottom:"1px solid "+theme.border}}><span style={{fontSize:11,color:"#555"}}>{c}</span><span style={{fontSize:11,color:"#f87171"}}>{currency(tot)}</span></div>; })}
        </div>
      </div>
    </div>
  );
}

// ── small helpers ─────────────────────────────────────────────────────────────
function SH({ title, sub, theme }) {
  return <div style={{marginBottom:16}}><div style={{fontSize:15,letterSpacing:1,color:"#e8e2d8"}}>{title}</div>{sub&&<div style={{fontSize:11,color:"#444",marginTop:2}}>{sub}</div>}</div>;
}
function Pill({ label, value, color }) {
  return <div style={{display:"flex",gap:6,alignItems:"center"}}><span style={{fontSize:10,color:"#444",letterSpacing:2,textTransform:"uppercase"}}>{label}</span><span style={{fontSize:13,fontWeight:"bold",color}}>{value}</span></div>;
}

// ── dynamic styles ────────────────────────────────────────────────────────────
function makeStyles(theme) {
  return {
    shell:       { minHeight:"100vh", background:theme.bg, color:"#e8e2d8", fontFamily:"Georgia,serif" },
    topbar:      { background:theme.surface, borderBottom:"1px solid "+theme.border, padding:"16px 20px 0", position:"sticky", top:0, zIndex:100 },
    topbarInner: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", maxWidth:900, margin:"0 auto" },
    appTitle:    { fontSize:18, letterSpacing:4, fontStyle:"italic", color:theme.accent },
    appSub:      { fontSize:10, color:"#444", letterSpacing:2, textTransform:"uppercase", marginTop:2 },
    datePicker:  { background:theme.surface, border:"1px solid "+theme.border, color:"#e8e2d8", borderRadius:6, padding:"6px 10px", fontSize:13, fontFamily:"inherit", cursor:"pointer" },
    summaryStrip:{ display:"flex", gap:16, alignItems:"center", maxWidth:900, margin:"12px auto 0", paddingBottom:12, flexWrap:"wrap" },
    dateLabel:   { marginLeft:"auto", fontSize:11, color:"#333" },
    nav:         { display:"flex", borderBottom:"1px solid "+theme.border, background:theme.bg, overflowX:"auto" },
    navBtn:      { flex:"0 0 auto", padding:"12px 18px", background:"transparent", border:"none", color:"#444", fontSize:12, cursor:"pointer", fontFamily:"inherit", borderBottom:"2px solid transparent", whiteSpace:"nowrap" },
    navBtnActive:{ color:theme.accent, borderBottomColor:theme.accent },
    main:        { maxWidth:900, margin:"0 auto", padding:"24px 16px" },
    subNav:      { display:"flex", gap:8, marginBottom:20 },
    subNavBtn:   { padding:"7px 16px", borderRadius:20, background:theme.surface, border:"1px solid "+theme.border, color:"#555", fontSize:12, cursor:"pointer", fontFamily:"inherit" },
    subNavActive:{ background:theme.accentDim, border:"1px solid "+theme.accent, color:theme.accent },
    goalCard:    { display:"flex", flexDirection:"column", background:theme.surface, border:"1px solid "+theme.border, borderRadius:12, padding:"14px 16px", marginBottom:10 },
    checkBtn:    { width:24, height:24, borderRadius:6, background:"#1a1a1a", border:"1px solid #2a2a2a", color:"transparent", fontSize:13, cursor:"pointer", flexShrink:0, marginTop:2, display:"flex", alignItems:"center", justifyContent:"center" },
    minField:    { width:60, background:"#0d0d0d", border:"1px solid #2a2a2a", borderRadius:6, padding:"5px 8px", color:"#e8e2d8", fontSize:13, fontFamily:"inherit", textAlign:"center", outline:"none" },
    card:        { background:theme.surface, border:"1px solid "+theme.border, borderRadius:12, padding:16, marginBottom:16 },
    formRow:     { marginBottom:12 },
    label:       { display:"block", fontSize:10, color:"#555", letterSpacing:2, textTransform:"uppercase", marginBottom:6 },
    input:       { width:"100%", background:"#0d0d0d", border:"1px solid #222", borderRadius:6, padding:"8px 12px", color:"#e8e2d8", fontSize:14, fontFamily:"inherit", boxSizing:"border-box", outline:"none", marginBottom:0 },
    select:      { width:"100%", background:"#0d0d0d", border:"1px solid #222", borderRadius:6, padding:"8px 12px", color:"#e8e2d8", fontSize:14, fontFamily:"inherit", boxSizing:"border-box", outline:"none" },
    segmented:   { display:"flex", gap:4, flexWrap:"wrap" },
    seg:         { padding:"6px 12px", borderRadius:6, background:"#1a1a1a", border:"1px solid #222", color:"#555", fontSize:12, cursor:"pointer", fontFamily:"inherit" },
    segActive:   { background:theme.accentDim, border:"1px solid "+theme.accent, color:theme.accent },
    addBtn:      { width:"100%", padding:"10px 0", background:"#1e2a1e", border:"1px solid #2a3a2a", borderRadius:8, color:"#4ade80", fontSize:13, cursor:"pointer", fontFamily:"inherit", letterSpacing:1, marginTop:4 },
    navArrow:    { background:theme.surface, border:"1px solid "+theme.border, color:"#888", borderRadius:6, width:32, height:32, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" },
  };
}