// Système Décodé — le bureau (front/index.html).
// Quatre onglets, un seul but chacun :
//   Publier     le film du jour : tout copier, tout télécharger, cocher « publié », en quelques touches
//   Calendrier  ce qui sort quel jour (sorti, prévu, jours vides) ; on change une date d'un geste
//   Chiffres    les trois comptes en direct (lus par le PC) et ce que font les films
//   Films       tous les dossiers, cherchables, triables, avec leurs vues
// Toucher un film, où qu'il soit, ouvre sa fiche en feuille par-dessus l'onglet : on ne perd jamais sa place.
// Plusieurs formats sortent le même soir (le dossier de 20 h, l'« On l'ouvre » de 22 h…) : chacun est une ligne de
// FORMATS, qui dit son nom, son heure, ses jours et ce qu'on lui rappelle au moment de poster. Un format de plus =
// une ligne ici (et son nom public dans kit/series.json).
// Le PC dit ce qui est sur le disque (/api/dossiers) et ce que disent les comptes (/api/comptes) ; une
// case cochée (/api/publication/<dossier>) ou une date fixée (/api/calendrier/<dossier>) repart vers lui,
// pour que l'iPhone et le PC disent la même chose.
(() => {
  "use strict";

  const SP = " ";
  const PLATFORMS = [
    { id: "tiktok", name: "TikTok", short: "TT" },
    { id: "instagram", name: "Instagram", short: "IG" },
    { id: "youtube", name: "YouTube", short: "YT" },
  ];
  const TABS = ["publier", "calendrier", "chiffres", "films"];
  const TAB_TITLES = { publier: "Publier", calendrier: "Calendrier", chiffres: "Chiffres", films: "Films" };
  const HOUR = 20; // l'heure fixe de sortie (docs/plan-scale-novembre.md)
  const LONG_DAYS = [2, 4, 6]; // mardi, jeudi, samedi : les longs (docs/plan-rush-youtube.md)
  const CR_DAYS = [3, 0]; // mercredi, dimanche : les Comptes à rebours, en plus du court (règle du 05/11)
  const EARLIEST = 19; // avant 19 h, médiane 2,1 k vues contre 18 k après (diagnostic du 18/11)
  const LATEST = 23; // les films qui ont percé sont sortis entre 19 h et 23 h
  // le second créneau du soir, deux heures après le court (docs/scale/1M-30j/plan.md, 18/11 : rien avant 19 h, jamais deux
  // sorties TikTok à moins de deux heures) : un Compte à rebours le mercredi et le dimanche, sinon un « On l'ouvre » (18/12)
  const LATE_HOUR = 22;

  // Les formats, dans l'ordre où le bureau les reconnaît (CR avant C). `slot` dit comment le calendrier les place :
  //   short   un par jour à 20 h (le dossier, le film boutique)
  //   late    le second créneau, 22 h : un par soir, le Compte à rebours d'abord ses jours, sinon l'« On l'ouvre »
  //   long    YouTube, mardi, jeudi, samedi
  //   promo   le jour de son long
  // `daily` : un film par jour attendu, le calendrier compte son stock et ses jours vides.
  // `tiktok`, `instagram`, `youtube` : ce qu'on rappelle au moment de poster sur cette plateforme.
  const FORMATS = [
    {
      id: "eclate",
      label: "On l'ouvre",
      plural: "On l'ouvre",
      fromSeries: true, // son nom public n'existe qu'à un endroit : kit/series.json → eclate.tag (le PC le donne)
      test: (id) => /^E\d/.test(id),
      slot: "late",
      hour: LATE_HOUR,
      daily: true,
      tiktok: ["Couverture", "Son tendance très bas", "Contenu généré par l'IA", "Importer en HD", "Playlist « {nom} »"],
      instagram: ["Même couverture que TikTok. Un son tendance ", { b: "très bas" }, " : la voix et les déclics du film restent devant."],
      youtube: ["Playlist « {nom} »"],
    },
    { id: "compte-a-rebours", label: "Compte à rebours", plural: "Comptes à rebours", test: (id) => /^CR\d/.test(id), slot: "late", hour: LATE_HOUR, days: CR_DAYS },
    { id: "hors-serie", label: "Hors-série", plural: "Hors-séries", test: (id) => /^HS\d/.test(id), slot: "promo", hour: HOUR },
    { id: "boutique", label: "Boutique", plural: "Boutique", test: (id) => /^B\d/.test(id), slot: "short", hour: HOUR },
    { id: "compilation", label: "Compilation", plural: "Compilations", test: (id) => /^C\d/.test(id), slot: "long", hour: HOUR },
    { id: "long", label: "Vidéo longue", plural: "Longs", test: (id, d) => Boolean(d && d.long), slot: "long", hour: HOUR },
    { id: "dossier", label: "Dossier", plural: "Dossiers", test: () => true, slot: "short", hour: HOUR, daily: true },
  ];
  const FORMAT_BY_ID = Object.fromEntries(FORMATS.map((f) => [f.id, f]));
  const DEFAULT_STEPS = {
    tiktok: ["Couverture", "Contenu généré par l'IA", "Importer en HD"],
    instagram: ["Même couverture que TikTok. Pense à la story ", { b: "« ce soir sur TikTok »" }, "."],
  };
  /** Le format d'un film : celui que le PC lit dans son dossier, sinon celui que dit son identifiant. */
  function formatOf(d) {
    if (!d) return FORMAT_BY_ID.dossier;
    if (d._format) return d._format;
    const said = d.serie && FORMAT_BY_ID[d.serie];
    const f = said || FORMATS.find((x) => x.test(String(d.id || ""), d)) || FORMAT_BY_ID.dossier;
    Object.defineProperty(d, "_format", { value: f, enumerable: false });
    return f;
  }
  const isEssaiId = (d) => /^[A-Z]+9\d\b/.test(d.id); // CR90, E90… : un essai, il n'a de jour que si on lui en donne un
  /** L'heure d'un film : celle fixée au calendrier pour lui seul (« 2026-12-27T22:00 »), sinon celle de son format. */
  const hourOf = (d) => d.plannedHour || formatOf(d).hour || HOUR;

  // Deux versions d'un même film (décision du 23/12, docs/etude-copieur-2026-12-23.md) : à partir du dossier 081, la
  // courte (renders/<ep>-tiktok.mp4) va sur TikTok et YouTube Shorts, la longue (renders/<ep>.mp4) sur Instagram et Facebook.
  // Tout le reste (080 et avant, « On l'ouvre », longs, Comptes à rebours, hors-séries) garde un seul fichier.
  const CUTS_FROM = 81;
  const CUT_OF = { tiktok: "short", youtube: "short", instagram: "long" };
  const CUT_NAME = { short: "Version courte", long: "Version longue" };
  // le test : les courtes contre les derniers films sortis en entier, sur TikTok
  const CUT_TEST = { before: [71, 80], first: [81, 83], day: "2026-12-27" };
  const SHORT_MAX = 50; // s : au-delà, ce qui est en ligne n'est pas la courte
  const MEM_KEY = "sd.bureau.v2";
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const WIDE = window.matchMedia("(min-width: 900px)");
  const DESK = window.matchMedia("(min-width: 1024px)"); // l'application de bureau : barre latérale, maître-détail

  const $ = (s, root = document) => root.querySelector(s);

  /* ---------------------------------------------------------------- petits outils */

  /** h("a", { class, href, onclick }, enfant…) — le texte est toujours posé comme texte, jamais lu comme HTML. */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === "class") el.className = value;
      else if (key === "text") el.textContent = value;
      else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
    return el;
  }

  // Les icônes : des traits, de la couleur du texte (constantes écrites ici, jamais venues du disque).
  const PATHS = {
    send: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    chart: '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    play: '<path d="M7 4.5l13 7.5-13 7.5z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    image: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M20.5 16l-5-5-9 9"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7.5a2 2 0 002 2h2.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4.5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 18.5v-11A1.5 1.5 0 015.5 6H10"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 11-2.2-5.3"/><path d="M20 4.5v4.5h-4.5"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.3"/>',
    share: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M6 11v8.5h12V11"/>',
    doc: '<path d="M14 3.5H7A1.5 1.5 0 005.5 5v14A1.5 1.5 0 007 20.5h10a1.5 1.5 0 001.5-1.5V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrowdown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  };
  function icon(name) {
    const tpl = document.createElement("template");
    tpl.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name] || ""}</svg>`;
    return tpl.content.firstChild;
  }
  for (const el of document.querySelectorAll("[data-ico]")) el.append(icon(el.dataset.ico));
  for (const el of document.querySelectorAll("[data-close], [data-close-sheet]")) el.append(icon("x"));

  const mem = (() => {
    let data = {};
    try {
      data = JSON.parse(localStorage.getItem(MEM_KEY)) || {};
    } catch {
      data = {};
    }
    return {
      get: (k, fallback) => (k in data ? data[k] : fallback),
      set(k, v) {
        data[k] = v;
        try {
          localStorage.setItem(MEM_KEY, JSON.stringify(data));
        } catch {
          // navigation privée : gardé pour cette visite
        }
      },
    };
  })();

  const full = new Intl.NumberFormat("fr-FR");
  const compact = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });
  const fmt = (n) => (n == null || !Number.isFinite(n) ? "–" : Math.abs(n) >= 10000 ? compact.format(n) : full.format(n));
  const oneDecimal = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  function size(bytes) {
    if (bytes >= 1e9) return `${oneDecimal.format(bytes / 1e9)}${SP}Go`;
    if (bytes >= 1e6) return `${Math.round(bytes / 1e6)}${SP}Mo`;
    return `${Math.max(1, Math.round(bytes / 1e3))}${SP}Ko`;
  }

  const DAYS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  const DAYS_LONG = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const MONTHS_LONG = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const two = (n) => String(n).padStart(2, "0");
  const key = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const parseDay = (k) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const addDays = (k, n) => {
    const d = parseDay(k);
    d.setDate(d.getDate() + n);
    return key(d);
  };
  const today = () => key(new Date());
  const mondayOf = (k) => addDays(k, -((parseDay(k).getDay() + 6) % 7));
  const dayLabel = (k) => {
    const d = parseDay(k);
    return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  };
  const hhmm = (d) => `${two(d.getHours())}:${two(d.getMinutes())}`;
  const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
  /** "5 nov. à 18:25" d'une date gardée par le PC ("2026-11-05T18:25"). */
  function stamp(value, { time = true } = {}) {
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(typeof value === "string" ? value : "");
    if (!m) return "";
    return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${time && m[4] ? ` à ${m[4]}:${m[5]}` : ""}`;
  }
  /** "aujourd'hui", "demain", "samedi", "mar. 18 nov.". */
  const relDay = (k) => {
    const diff = Math.round((parseDay(k) - parseDay(today())) / 86400000);
    if (diff === 0) return "aujourd'hui";
    if (diff === 1) return "demain";
    if (diff === -1) return "hier";
    if (diff > 1 && diff < 7) return DAYS_LONG[parseDay(k).getDay()];
    return dayLabel(k);
  };
  /** Le temps qui reste avant l'heure de sortie aujourd'hui (20 h, 22 h pour un Compte à rebours), ou null s'il est passé. */
  function untilTonight(hour = HOUR) {
    const now = new Date();
    const at = new Date(now);
    at.setHours(hour, 0, 0, 0);
    const min = Math.round((at - now) / 60000);
    if (min <= 0) return null;
    return min < 60 ? `${min}${SP}min` : `${Math.floor(min / 60)}${SP}h${SP}${two(min % 60)}`;
  }
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const fresh = (file) => `${file.url}?v=${file.mtime}`;
  const plural = (n, one, many = `${one}s`) => `${n}${SP}${n > 1 ? many : one}`;

  /* ---------------------------------------------------------------- copier, prévenir */

  const toast = $("#toast");
  const toastT = $("#toast-t");
  const toastAct = $("#toast-act");
  function say(message, { ok = true, action = null, run = null, ms } = {}) {
    clearTimeout(toast.timer);
    toastT.textContent = message;
    toast.classList.toggle("is-failed", !ok);
    toast.classList.toggle("has-act", Boolean(action));
    toastAct.hidden = !action;
    toastAct.textContent = action || "";
    toastAct.onclick = action
      ? () => {
          toast.hidden = true;
          run();
        }
      : null;
    toast.hidden = false;
    toast.style.animation = "none"; // relancer l'animation d'entrée
    void toast.offsetWidth;
    toast.style.animation = "";
    toast.timer = setTimeout(() => (toast.hidden = true), ms || (action ? 6000 : ok ? 2400 : 5200));
  }

  // Ouverte en http://192.168.x.x, la page n'est pas un « contexte sûr » : pas de navigator.clipboard
  // sur l'iPhone. Une zone de texte en lecture seule, sélectionnée dans le geste même, fait l'affaire.
  function copyFallback(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:-999em;width:2em;height:2em;opacity:0;font-size:16px;";
    document.body.append(area);
    let done = false;
    try {
      area.focus({ preventScroll: true });
      area.select();
      area.setSelectionRange(0, area.value.length);
      done = document.execCommand("copy");
    } catch {
      done = false;
    }
    area.remove();
    return done;
  }
  async function copyText(text) {
    if (window.isSecureContext && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // refusé : l'ancienne façon peut encore marcher
      }
    }
    return copyFallback(text);
  }

  /**
   * Un texte à copier, montré en entier ou replié : le toucher le copie. Rend [champ, « Tout lire »?].
   * Ce qui part dans le presse-papiers est le texte et ses hashtags, d'un coup.
   */
  function field(label, text, { tags = "", title = false } = {}) {
    const all = tags ? (text ? `${text}\n\n${tags}` : tags) : text;
    const act = h("span", { class: "field__act" }, icon("copy"), h("span", { text: "Copier" }));
    const body = h("span", { class: "field__text" }, text, tags ? h("span", { class: "tags", text: `${text ? "\n\n" : ""}${tags}` }) : null);
    const el = h("button", { type: "button", class: `field${title ? " field--title" : ""}`, "aria-label": `${label} : toucher pour copier` }, h("span", { class: "field__top" }, h("span", { class: "field__label", text: label }), act), body);
    el.addEventListener("click", async () => {
      const ok = await copyText(all);
      clearTimeout(el.timer);
      el.classList.toggle("is-copied", ok);
      act.replaceChildren(icon(ok ? "check" : "alert"), h("span", { text: ok ? "Copié" : "Refusé" }));
      if (!ok) {
        getSelection().selectAllChildren(body);
        say("Copie refusée : le texte est sélectionné, copie-le à la main.", { ok: false });
      }
      el.timer = setTimeout(() => {
        el.classList.remove("is-copied");
        act.replaceChildren(icon("copy"), h("span", { text: "Copier" }));
      }, 1800);
    });
    if (title || (text + tags).length <= 220) return [el];
    el.classList.add("is-clamped");
    const more = h("button", { type: "button", class: "more", text: "Tout lire" });
    more.addEventListener("click", () => {
      const clamped = el.classList.toggle("is-clamped");
      more.textContent = clamped ? "Tout lire" : "Replier";
    });
    return [h("div", { class: "fieldwrap" }, el, more)];
  }

  /* ---------------------------------------------------------------- l'état */

  const state = {
    raw: "",
    data: null,
    accounts: null,
    accountsFailed: false,
    accountsBusy: false,
    tab: "publier",
    sheet: null, // le dossier ouvert en feuille
    pick: null, // sur le PC : le film choisi dans la file de « Publier »
    open: new Set(), // plateformes publiées qu'on a rouvertes : "dir:platform"
    filter: mem.get("filter", "all") === "long" ? "all" : mem.get("filter", "all"), // « Longs » est passé dans les formats
    format: mem.get("filter", "all") === "long" ? "long" : mem.get("format", "all"),
    query: "",
    sort: mem.get("sort2", { key: "auto", dir: 1 }),
    month: null,
    week: null,
    past: false,
    cal: null,
    synced: null, // la dernière lecture réussie du PC
    offline: false,
    essaiPick: null, // le réel d'essai ouvert depuis le calendrier (son jour)
  };

  const all = () => (state.data ? state.data.dossiers : []);

  // Les réels d'essai Instagram (metrics/reels-essai.json, docs/reels-essai-2026-12.md) : un par soir à 21 h,
  // montrés aux seuls non-abonnés, hors de la grille. Ils ne sont pas des dossiers : ni file, ni cases par plateforme.
  const essais = () => (state.data && state.data.essais && Array.isArray(state.data.essais.reels) ? state.data.essais.reels : []);
  const essaisOn = (day) => essais().filter((r) => r.day === day);
  /** Celui qu'on montre dans Publier : celui qu'on a choisi, sinon le premier pas encore posté (dans l'ordre de la liste). */
  function essaiNow() {
    const list = essais();
    const picked = state.essaiPick && list.find((r) => r.day === state.essaiPick);
    return picked || list.find((r) => !r.posted) || null;
  }
  const find =(dir) => all().find((d) => d.dir === dir) || null;
  const platformsOf = (d) => PLATFORMS.filter((p) => (d.platforms || ["tiktok", "instagram", "youtube"]).includes(p.id));
  const postedOn = (d) => d.posted || {};
  const isOn = (d, p) => Boolean(postedOn(d)[p]);
  const waiting = (d) => platformsOf(d).filter((p) => !isOn(d, p.id));
  const onlineSomewhere = (d) => platformsOf(d).some((p) => isOn(d, p.id));
  const fullyOnline = (d) => waiting(d).length === 0;
  // « Programmé » : une plateforme dont la date de sortie est encore à venir. Le PC garde l'heure qu'on a programmée
  // sur TikTok Studio, Instagram ou YouTube Studio ; passée, elle se lit « en ligne ». isOn dit « fait » (en ligne ou programmé).
  /** Maintenant, comme le PC écrit ses dates : heure locale, à la minute ("2026-12-19T20:00"). */
  const nowStamp = () => `${key(new Date())}T${hhmm(new Date())}`;
  const schedAt = (d, p) => {
    const v = postedOn(d)[p];
    return typeof v === "string" && v.length > 10 && v > nowStamp() ? v : null;
  };
  const isLive = (d, p) => isOn(d, p) && !schedAt(d, p);
  const liveSomewhere = (d) => platformsOf(d).some((p) => isLive(d, p.id));
  const schedSomewhere = (d) => platformsOf(d).some((p) => schedAt(d, p.id));
  const firstSched = (d) => platformsOf(d).map((p) => schedAt(d, p.id)).filter(Boolean).sort()[0] || null;
  /** « vendredi à 20:00 » d'une heure programmée. */
  const schedLabel = (at) => `${relDay(at.slice(0, 10))} à ${at.slice(11, 16)}`;
  /** « 19/12/2026 · 20:00 » : comme on la tape dans TikTok Studio, Instagram ou YouTube Studio. */
  const schedTyped = (at) => `${at.slice(8, 10)}/${at.slice(5, 7)}/${at.slice(0, 4)} · ${at.slice(11, 16)}`;
  /** Le PC sait garder un « programmé » (un ancien serveur prendrait l'heure pour celle d'une mise en ligne). */
  const canSchedule = () => Boolean(state.data && state.data.caps && state.data.caps.schedule);
  // Jusqu'où chaque plateforme programme d'avance : TikTok Studio 10 jours, Instagram 75 ; YouTube, pas de limite connue.
  const AHEAD = { tiktok: 10, instagram: 75 };
  const HOW_TO = {
    tiktok: ["sur le PC, dans ", { b: "TikTok Studio" }],
    instagram: ["dans l'appli, ", { b: "Paramètres avancés" }],
    youtube: ["dans ", { b: "YouTube Studio" }, ", Visibilité"],
  };
  /** L'heure où programmer un film : son jour au calendrier, à l'heure de son format ; rien si elle est passée ou à moins de 15 min (le minimum de TikTok). */
  function slotAt(d) {
    const day = state.cal && state.cal.dayOf.get(d.dir);
    if (!day || !d.ready) return null;
    const at = `${day}T${two(hourOf(d))}:00`;
    const soon = new Date(Date.now() + 15 * 60000);
    return at > `${key(soon)}T${hhmm(soon)}` ? at : null;
  }
  /** Le premier jour où une plateforme accepte de programmer cette heure-là (null : dès maintenant). */
  function schedFrom(p, at) {
    const days = AHEAD[p];
    if (!days) return null;
    const from = addDays(at.slice(0, 10), -days);
    return from > today() ? from : null;
  }
  /** « Dossiers », « On l'ouvre », « Longs » (avec les compilations) : le nom d'un format dans une liste. */
  const pluralOf = (f) => (f.id === "long" ? "Longs" : f.plural === f.label ? labelOf(f) : f.plural);
  /** Le nom d'un format tel que le public le lit : kit/series.json quand le PC le donne (« On l'ouvre »), sinon le nôtre. */
  function labelOf(f) {
    const named = f.fromSeries && state.data && state.data.series && state.data.series[f.id];
    return named && named.tag ? named.tag : f.label;
  }
  const kindOf = (d) => labelOf(formatOf(d));
  /** « 22 h · On l'ouvre E01 » : ce qui sort, à quelle heure, sous quel nom. */
  const slotLine = (d) => `${hourOf(d)}${SP}h · ${kindOf(d)} ${d.id}`;
  /** Une phrase avec ses morceaux en gras ({ b: "…" }) et le nom du format ({nom}). */
  const rich = (parts, f) => parts.map((p) => (typeof p === "string" ? p.replace("{nom}", labelOf(f)) : h("b", { text: p.b.replace("{nom}", labelOf(f)) })));
  const thumbOf = (d) => d.files.thumb || d.files.cover || null;
  const wipWhy = (d) => (d.voiced ? (d.files.draft ? "brouillon seulement" : "rendu manquant") : "voix pas enregistrée");
  function firstPosted(d) {
    const dates = platformsOf(d)
      .map((p) => postedOn(d)[p.id])
      .filter((v) => typeof v === "string")
      .sort();
    return dates.length ? dates[0].slice(0, 10) : null;
  }

  /* ---------------------------------------------------------------- le calendrier, calculé */

  // Un court par jour à 20 h ; à 22 h, un Compte à rebours le mercredi et le dimanche, sinon un « On l'ouvre »
  // (jamais deux sorties TikTok à moins de deux heures, jamais plus de deux par soir) ; les longs (L, compilations)
  // le mardi, le jeudi, le samedi ; une promo (HS) le jour de son long. Un numéro de 90 à 99 (CR90, E90…) est un
  // essai : il n'a de jour que si on lui en donne un.
  // Un dossier fixé à 22 h prend le second créneau ce soir-là : pas d'« On l'ouvre » à côté de lui.
  // Le 090 (l'éolien en mer, pour un partenaire) est hors grille : le bureau ne lui propose pas de soir.
  const OFF_GRID = new Set(["090"]);
  const slotOf = (d) => (isEssaiId(d) || (OFF_GRID.has(d.id) && !d.planned) ? "essai" : formatOf(d).slot === "short" && hourOf(d) >= LATE_HOUR ? "late" : formatOf(d).slot);
  const onTikTokSlot = (d) => ["short", "late", "promo"].includes(slotOf(d)) && (d.platforms || ["tiktok"]).includes("tiktok");
  /** Les formats dont on attend un film par jour et qui existent : ceux dont le calendrier compte le stock. */
  const dailyFormats = () => FORMATS.filter((f) => f.daily && all().some((d) => formatOf(d) === f && !isEssaiId(d))).sort((a, b) => a.hour - b.hour); // dans l'ordre de la soirée

  function computeCalendar() {
    const t = today();
    const events = []; // { day, d, status: done|ready|wip, how: posted|fixed|proposed }
    const taken = { short: new Set(), long: new Set(), late: new Set() };
    const dayOf = new Map();
    const howOf = new Map();
    const push = (day, d, how) => {
      const status = how === "posted" || how === "scheduled" ? "done" : d.ready ? "ready" : "wip";
      events.push({ day, d, status, how });
      dayOf.set(d.dir, day);
      howOf.set(d.dir, how);
      const slot = slotOf(d);
      if (taken[slot]) taken[slot].add(day);
    };
    const unplaced = [];
    for (const d of all()) {
      const first = firstPosted(d);
      if (first) push(first, d, liveSomewhere(d) ? "posted" : "scheduled");
      else if (onlineSomewhere(d)) continue; // en ligne, jour inconnu (les premiers films)
      else if (d.planned) push(d.planned, d, "fixed");
    }
    const rest = all()
      .filter((d) => !dayOf.has(d.dir) && !onlineSomewhere(d))
      .sort((a, b) => Number(b.ready) - Number(a.ready) || a.id.localeCompare(b.id, "fr", { numeric: true }));
    const firstFree = (d) => {
      const slot = slotOf(d);
      const days = formatOf(d).days || (slot === "long" ? LONG_DAYS : null);
      for (let i = 0, day = t; i < 180; i++, day = addDays(day, 1)) {
        if (days && !days.includes(parseDay(day).getDay())) continue;
        if (!taken[slot].has(day)) return day;
      }
      return null;
    };
    // les courts d'abord, puis les longs, puis le créneau de 22 h : le Compte à rebours prend ses jours, l'« On l'ouvre » les autres
    const order = (d) => ({ short: 0, long: 1, late: formatOf(d).days ? 2 : 3 })[slotOf(d)];
    for (const d of rest.filter((x) => taken[slotOf(x)]).sort((a, b) => order(a) - order(b))) {
      const day = firstFree(d);
      if (day) push(day, d, "proposed");
      else unplaced.push(d);
    }
    for (const d of rest.filter((x) => slotOf(x) === "promo")) {
      const long = all().find((x) => x.id === `L${d.id.slice(2)}`);
      const day = long && dayOf.get(long.dir);
      if (day && day >= t) push(day, d, "proposed");
      else unplaced.push(d);
    }
    for (const d of rest.filter((x) => slotOf(x) === "essai")) unplaced.push(d);

    const byDay = new Map();
    for (const e of events) {
      if (!byDay.has(e.day)) byDay.set(e.day, []);
      byDay.get(e.day).push(e);
    }
    // dans l'ordre de la soirée : le court à 20 h, puis le créneau de 22 h (Compte à rebours ou « On l'ouvre ») ; les essais à la fin
    const rank = (e) => (slotOf(e.d) === "essai" ? 999 : hourOf(e.d) * 10 + ({ short: 0, promo: 1, long: 2, late: 3 })[slotOf(e.d)]);
    for (const list of byDay.values()) list.sort((a, b) => rank(a) - rank(b));
    // les jours à venir sans court prêt : ce qu'il ne faut pas découvrir le soir même
    // un créneau tenu par un film prêt de son créneau : un soir de Compte à rebours n'attend pas d'« On l'ouvre »
    const covered = (day, f) => (byDay.get(day) || []).some((e) => e.status !== "wip" && slotOf(e.d) === f.slot);
    const gapsOf = (f) => {
      const out = [];
      for (let i = 0, day = t; i < 35; i++, day = addDays(day, 1)) if (!covered(day, f)) out.push(day);
      return out;
    };
    const gaps = gapsOf(FORMAT_BY_ID.dossier);
    // le stock de chaque format attendu chaque jour : combien sont prêts, et jusqu'à quel soir ça tient
    const stock = dailyFormats().map((f) => {
      const holes = f === FORMAT_BY_ID.dossier ? gaps : gapsOf(f);
      let until = null;
      for (let day = t; !holes.includes(day) && day < addDays(t, 35); day = addDays(day, 1)) until = day;
      const ready = all().filter((d) => formatOf(d) === f && d.ready && !onlineSomewhere(d) && !isEssaiId(d)).length;
      // tenu sans rien faire : en ligne ou programmé, soir après soir depuis ce soir
      let held = null;
      let sched = 0;
      for (let day = t; day < addDays(t, 76); day = addDays(day, 1)) {
        const ev = (byDay.get(day) || []).find((e) => e.status === "done" && slotOf(e.d) === f.slot);
        if (!ev) break;
        held = day;
        if (ev.how === "scheduled") sched++;
      }
      return { f, ready, until, holes, held: sched ? held : null };
    });
    return { events, byDay, dayOf, howOf, unplaced, gaps, stock, covered };
  }

  /** La file : ce qui a commencé à sortir d'abord, puis les prêts dans l'ordre du calendrier. */
  function queue() {
    const cal = state.cal;
    const started = all()
      .filter((d) => d.ready && liveSomewhere(d) && !fullyOnline(d))
      .sort((a, b) => (firstPosted(a) || "").localeCompare(firstPosted(b) || ""));
    const next = all()
      .filter((d) => d.ready && !liveSomewhere(d) && !fullyOnline(d))
      .sort((a, b) => (cal.dayOf.get(a.dir) || "9999").localeCompare(cal.dayOf.get(b.dir) || "9999") || hourOf(a) - hourOf(b) || a.id.localeCompare(b.id, "fr", { numeric: true }));
    return [...started, ...next];
  }

  /* ---------------------------------------------------------------- le PC */

  const sync = $("#sync");
  const syncT = $("#sync-t");
  function paintSync() {
    sync.classList.toggle("is-on", !state.offline && Boolean(state.synced));
    sync.classList.toggle("is-off", state.offline);
    syncT.textContent = state.offline ? "Hors ligne" : state.synced ? `À jour · ${hhmm(state.synced)}` : "Connexion…";
    const banner = $("#banner");
    if (state.offline && state.data) {
      banner.hidden = false;
      banner.replaceChildren(h("b", { text: "Le PC ne répond plus. " }), `Ce que tu vois date de ${hhmm(state.synced)} ; une case cochée maintenant ne serait pas gardée. Vérifie que publier.cmd tourne et que cet appareil est sur le même Wi-Fi.`);
    } else if (state.data && !state.data.accounts) {
      banner.hidden = false;
      banner.replaceChildren("Le bureau du PC date d'avant cette page : ferme sa fenêtre et relance ", h("code", { text: "publier.cmd" }), " pour les chiffres en direct et le calendrier.");
    } else banner.hidden = true;
  }

  async function load() {
    sync.classList.add("is-busy");
    try {
      const res = await fetch("/api/dossiers", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      take(await res.text());
    } catch {
      state.offline = true;
      if (!state.data) drawUnreachable();
    } finally {
      sync.classList.remove("is-busy");
      paintSync();
    }
  }
  sync.addEventListener("click", () => {
    load();
    if (state.tab === "chiffres") loadAccounts(true);
  });

  function take(raw) {
    state.synced = new Date();
    state.offline = false;
    if (raw === state.raw) return paintSync();
    state.raw = raw;
    state.data = JSON.parse(raw);
    for (const d of state.data.dossiers) {
      // « 2026-12-27T22:00 » : un jour, et une heure à lui
      const m = /^(\d{4}-\d\d-\d\d)T(\d\d)/.exec(d.planned || "");
      d.plannedRaw = d.planned || null;
      if (m) [d.planned, d.plannedHour] = [m[1], Number(m[2])];
    }
    if (state.data.profile && state.data.profile.name) $("#brand").textContent = state.data.profile.name;
    paintSync();
    render();
  }

  async function loadAccounts(force = false) {
    if (state.accountsBusy) return;
    state.accountsBusy = true;
    if (state.data) drawChiffres();
    try {
      const res = await fetch(`/api/comptes${force ? "?force=1" : ""}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      state.accounts = await res.json();
      state.accountsFailed = false;
    } catch {
      state.accountsFailed = true;
    }
    state.accountsBusy = false;
    if (state.data) {
      drawChiffres();
      drawFilmsList();
    }
  }

  async function post(path, body) {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error((await res.text()).trim() || "le PC n'a pas répondu");
    take(await res.text());
  }

  /** Cocher, décocher ou programmer ({ at }) une plateforme. Montré tout de suite, confirmé par le PC, repris s'il refuse. */
  async function setPosted(d, platform, on, { quiet = false } = {}) {
    const before = d.posted;
    const wasFull = fullyOnline(d);
    const at = on && typeof on === "object" ? on.at : null;
    const wasSched = schedAt(d, platform);
    d.posted = { ...before, [platform]: at || (on ? nowStamp() : false) };
    if (on) state.open.delete(`${d.dir}:${platform}`);
    state.raw = "";
    render();
    const name = PLATFORMS.find((p) => p.id === platform).name;
    try {
      await post(`/api/publication/${encodeURIComponent(d.dir)}`, { [platform]: at ? { at } : on ? "now" : false });
      if (quiet) return;
      const now = find(d.dir);
      if (!on) return say(wasSched ? `${name} déprogrammé` : `${name} décoché`);
      const undo = () => setPosted(find(d.dir), platform, false, { quiet: true }).then(() => say(`${name} décoché`));
      if (at && !(now && fullyOnline(now) && !wasFull)) return say(`${name} programmé ${schedLabel(at)}`, { action: "Annuler", run: undo });
      if (now && fullyOnline(now) && !wasFull) {
        say(schedSomewhere(now) ? `${now.id} est programmé partout · ${schedLabel(firstSched(now))}` : `${now.id} est en ligne partout`, { action: "Annuler", run: undo });
        if (state.tab === "publier" && !state.sheet) window.scrollTo({ top: 0, behavior: "smooth" });
      } else say(`${name} coché · reste ${waiting(now).map((p) => p.name).join(", ")}`, { action: "Annuler", run: undo });
    } catch (err) {
      const now = find(d.dir);
      if (now) now.posted = before;
      state.raw = "";
      render();
      say(`Pas enregistré : ${err.message}`, { ok: false });
    }
  }

  /** Programmé sur toutes ses plateformes à la même heure : une seule case après la séance de programmation. */
  async function fileAsScheduled(d, at) {
    const before = d.posted;
    const set = platformsOf(d).filter((p) => !isOn(d, p.id)).map((p) => p.id);
    d.posted = { ...before, ...Object.fromEntries(set.map((p) => [p, at])) };
    state.raw = "";
    render();
    try {
      await post(`/api/publication/${encodeURIComponent(d.dir)}`, Object.fromEntries(set.map((p) => [p, { at }])));
      say(`${d.id} programmé partout · ${schedLabel(at)}`, {
        action: "Annuler",
        run: () => post(`/api/publication/${encodeURIComponent(d.dir)}`, Object.fromEntries(set.map((p) => [p, false]))).then(() => say(`${d.id} déprogrammé`)),
      });
    } catch (err) {
      const now = find(d.dir);
      if (now) now.posted = before;
      state.raw = "";
      render();
      say(`Pas enregistré : ${err.message}`, { ok: false });
    }
  }

  /** Un dossier déjà en ligne partout, sans date connue (l'ancien « Tout cocher »). */
  async function fileAsOnline(d) {
    try {
      await post(`/api/publication/${encodeURIComponent(d.dir)}`, Object.fromEntries(platformsOf(d).map((p) => [p.id, true])));
      say(`${d.id} rangé : en ligne partout`);
    } catch (err) {
      say(`Pas enregistré : ${err.message}`, { ok: false });
    }
  }

  async function setPlanned(d, date, { quiet = false } = {}) {
    let before = d.plannedRaw || null;
    // un ancien serveur ne prend que le jour
    if (before && !(state.data.caps && state.data.caps.hours)) before = before.slice(0, 10);
    try {
      await post(`/api/calendrier/${encodeURIComponent(d.dir)}`, { date });
      if (quiet) return;
      say(date ? `${d.id} : sortie ${relDay(date.slice(0, 10))} à ${hourOf(find(d.dir) || d)}${SP}h` : `${d.id} : date proposée par le bureau`, {
        action: "Annuler",
        run: () => setPlanned(find(d.dir), before, { quiet: true }).then(() => say("Date remise")),
      });
    } catch (err) {
      say(`Pas enregistré : ${err.message}`, { ok: false });
    }
  }

  /* ---------------------------------------------------------------- lecture plein écran */

  const viewer = $("#viewer");
  const stage = $("#viewer-stage");
  viewer.addEventListener("click", (e) => {
    if (e.target === viewer || e.target.closest("[data-close]")) viewer.close();
  });
  viewer.addEventListener("close", () => {
    for (const v of stage.querySelectorAll("video")) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
    stage.replaceChildren();
  });
  /** Ce que la page lit : une copie légère quand c'est le même rendu, sinon le fichier lui-même. */
  function filmOf(d) {
    const { video, phone, preview, mute, draft } = d.files;
    if (video) {
      const light = [phone, preview].find((f) => f && f.mtime >= video.mtime);
      return light ? { file: light, note: "Copie allégée pour la lecture : le fichier à poster, c'est « Télécharger la vidéo »." } : { file: video, note: "" };
    }
    if (draft) return { file: draft, note: "Brouillon : le film final n'est pas encore rendu.", draft: true };
    return mute ? { file: mute, note: "Aperçu muet : la voix n'est pas encore posée.", mute: true } : null;
  }
  function playFilm(d, cut = null) {
    const both = hasCuts(d) && d.ready ? ["short", "long"].filter((c) => cutOf(d, c).state === "ok") : [];
    if (!both.includes(cut)) cut = both[0] || null;
    const film = cut === "short" ? { file: cutOf(d, "short").light || cutOf(d, "short").file, note: "" } : filmOf(d);
    if (!film || typeof viewer.showModal !== "function") return;
    const v = h("video", { controls: true, playsinline: true, src: fresh(film.file), poster: d.files.cover ? fresh(d.files.cover) : null });
    stage.replaceChildren(v);
    $("#viewer-tag").textContent = `${kindOf(d)} ${d.id} · ${d.title}`;
    const where = cut === "short" ? "TikTok et YouTube Shorts" : "Instagram et Facebook";
    $("#viewer-hint").replaceChildren(
      ...(cut
        ? [
            h("span", { class: "cuts", role: "group", "aria-label": "Version" }, both.map((c) => h("button", { type: "button", class: "seg", "aria-pressed": String(c === cut), onclick: () => c !== cut && playFilm(d, c) }, `${CUT_NAME[c]} · `, secondsOf(cutOf(d, c).file)))),
            h("span", { class: "cuts__where", text: `Pour ${where}` }),
          ]
        : [film.note]),
    );
    if (!viewer.open) viewer.showModal();
    v.play().catch(() => {});
  }

  /* ---------------------------------------------------------------- la version courte et la longue */

  const PHONE = IOS || /Android/.test(navigator.userAgent);
  const hasCuts = (d) => !d.long && formatOf(d).id === "dossier" && /^\d{3}$/.test(d.id) && Number(d.id) >= CUTS_FROM;
  /**
   * Une version d'un film : { state, file, light }. ok : prête ; missing : pas faite ; stale : la courte date d'avant le
   * dernier rendu du film, elle est à refaire et ne se donne plus. light : la copie sous 30 Mio de ce fichier-là, ou null.
   */
  function cutOf(d, cut) {
    const { video, phone, tiktok, tiktokPhone } = d.files;
    const file = cut === "short" ? tiktok : video;
    if (!file || !video) return { state: "missing", file: null, light: null };
    if (cut === "short" && file.mtime < video.mtime) return { state: "stale", file: null, light: null };
    const small = cut === "short" ? tiktokPhone : phone;
    return { state: "ok", file, light: small && small.mtime >= file.mtime ? small : null };
  }
  /** Ce qui cloche avec la courte tant que TikTok ou YouTube l'attend : « Courte à faire », « Courte à refaire », ou null. */
  function cutAlert(d) {
    if (!hasCuts(d) || !d.ready || (isOn(d, "tiktok") && isOn(d, "youtube"))) return null;
    return { missing: "Courte à faire", stale: "Courte à refaire", ok: null }[cutOf(d, "short").state];
  }

  /** La durée d'un MP4 (en s), lue dans son en-tête : pour un serveur qui ne la donne pas encore. */
  async function readSeconds(file) {
    for (let pos = 0, i = 0; i < 12 && pos + 8 < file.bytes; i++) {
      const res = await fetch(fresh(file), { headers: { Range: `bytes=${pos}-${Math.min(pos + 63, file.bytes - 1)}` } });
      if (res.status !== 206) return null;
      const b = new DataView(await res.arrayBuffer());
      if (b.byteLength < 16) return null;
      const type = String.fromCharCode(b.getUint8(4), b.getUint8(5), b.getUint8(6), b.getUint8(7));
      if (type === "moov") {
        // moov (8) › mvhd (8) › version et drapeaux (4) › deux dates › échelle, durée
        const v1 = b.getUint8(16) === 1;
        const scale = b.getUint32(v1 ? 36 : 28);
        const n = v1 ? Number(b.getBigUint64(40)) : b.getUint32(32);
        return scale ? n / scale : null;
      }
      const size = b.getUint32(0) === 1 ? Number(b.getBigUint64(8)) : b.getUint32(0);
      if (size < 8) return null;
      pos += size;
    }
    return null;
  }
  const lengths = new Map(); // fichier → sa durée, ou la lecture en cours
  /** « 36 s » : posé tout de suite si le PC la donne, sinon dès qu'elle est lue. */
  function secondsOf(file) {
    const el = h("span", { class: "secs" });
    const show = (s) => (el.textContent = Number.isFinite(s) ? `${Math.round(s)}${SP}s` : "durée inconnue");
    if (Number.isFinite(file.seconds)) return show(file.seconds), el;
    const k = fresh(file);
    if (!lengths.has(k)) lengths.set(k, readSeconds(file).catch(() => null).then((s) => (lengths.set(k, { s }), s)));
    const got = lengths.get(k);
    if (got instanceof Promise) {
      el.textContent = "…";
      got.then(show);
    } else show(got.s);
    return el;
  }

  /** Télécharger une version : sur un téléphone, sa copie sous 30 Mio quand elle existe. */
  function cutRow(d, cut, { second = false } = {}) {
    const c = cutOf(d, cut);
    const f = (PHONE && c.light) || c.file;
    const light = f === c.light;
    return h(
      "a",
      { class: `row${second ? " row--second" : ""}`, "data-cut": cut, href: `${f.url}?dl=1`, download: decodeURIComponent(f.url.split("/").pop()) },
      h("span", { class: `row__ico${second ? "" : " row__ico--go"}` }, icon("download")),
      h(
        "span",
        { class: "row__t" },
        second ? "Prendre la longue quand même" : "Télécharger",
        h("small", { class: "row__cut" }, `${CUT_NAME[cut]} · `, secondsOf(c.file), light ? " · copie légère" : ""),
        cut === "long" && !second ? h("small", { text: "La même pour Facebook" }) : null,
        IOS ? h("small", { text: "Puis dans Fichiers : Partager › Enregistrer la vidéo" }) : null,
      ),
      h("span", { class: "row__v" }, h("b", { text: size(f.bytes) })),
    );
  }

  /** La vidéo d'une plateforme, une seule : la bonne. Si la courte manque, on le dit, et la longue n'est qu'un second choix. */
  function cutBlock(d, platform) {
    const cut = CUT_OF[platform];
    const c = cutOf(d, cut);
    if (!d.ready) return h("p", { class: "hint cutwait" }, h("b", { text: `${CUT_NAME[cut]}.` }), " Le film n'est pas encore rendu.");
    if (c.state === "ok") return h("div", { class: "group cutgroup" }, cutRow(d, cut), canShareVideo ? shareRow(d, (PHONE && c.light) || c.file) : null);
    const stale = c.state === "stale";
    return h(
      "div",
      { class: "cutmiss", role: "status" },
      h("p", { class: "cutmiss__t" }, icon("alert"), h("b", { text: stale ? "La version courte est à refaire" : "La version courte n'est pas prête" })),
      h("p", { class: "hint" }, stale ? "Le film a changé après elle : elle ne correspond plus. Demande-la de nouveau dans la conversation." : "Demande-la dans la conversation."),
      h("div", { class: "group" }, cutRow(d, "long", { second: true })),
    );
  }

  const canShareVideo = (() => {
    if (!window.isSecureContext || typeof navigator.canShare !== "function") return false;
    try {
      return navigator.canShare({ files: [new File([""], "v.mp4", { type: "video/mp4" })] });
    } catch {
      return false;
    }
  })();

  /* ---------------------------------------------------------------- navigation */

  function go(tab, { top = true } = {}) {
    if (!TABS.includes(tab)) tab = "publier";
    state.tab = tab;
    mem.set("tab", tab);
    document.body.dataset.tab = tab;
    for (const a of document.querySelectorAll(".tabs [data-tab-link]")) {
      const on = a.dataset.tabLink === tab;
      a.classList.toggle("is-on", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    document.title = `${TAB_TITLES[tab]} · Bureau`;
    if (!state.sheet && location.hash !== `#${tab}`) history.replaceState(null, "", `#${tab}`);
    if (tab === "chiffres" && !state.accounts) loadAccounts();
    if (top) window.scrollTo(0, 0);
  }
  for (const a of document.querySelectorAll("[data-tab-link]")) {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (state.sheet) closeSheet();
      if (a.dataset.tabLink === state.tab) return window.scrollTo({ top: 0, behavior: "smooth" });
      go(a.dataset.tabLink);
    });
  }

  /* ---------------------------------------------------------------- la feuille d'un film */

  const sheet = $("#sheet");
  const sheetPanel = $("#sheet-panel");
  const sheetBody = $("#sheet-body");

  function openSheet(dir, { push = true } = {}) {
    const d = find(dir);
    if (!d || typeof sheet.showModal !== "function") return;
    state.sheet = dir;
    fillSheet(true);
    if (!sheet.open) {
      sheet.classList.remove("is-closing");
      sheetPanel.style.transform = "";
      sheet.showModal();
      document.body.classList.add("is-locked");
    }
    if (push) history.pushState({ sheet: dir }, "", `#film/${encodeURIComponent(dir)}`);
    else if (!location.hash.startsWith("#film/")) history.replaceState(null, "", `#film/${encodeURIComponent(dir)}`);
  }
  function fillSheet(reset = false) {
    const d = state.sheet && find(state.sheet);
    if (!d) return;
    const y = sheetBody.scrollTop;
    $("#sheet-kicker").textContent = `${kindOf(d)} ${d.id}`;
    $("#sheet-title").textContent = d.title;
    sheetBody.replaceChildren(filmView(d, { inSheet: true }));
    sheetBody.scrollTop = reset ? 0 : y;
  }
  let closing = false;
  function closeSheet({ fromHistory = false } = {}) {
    if (!sheet.open || closing) return;
    closing = true;
    sheet.classList.add("is-closing");
    setTimeout(() => {
      sheet.close();
      sheet.classList.remove("is-closing");
      sheetPanel.style.transform = "";
      document.body.classList.remove("is-locked");
      state.sheet = null;
      closing = false;
      if (!fromHistory && history.state && history.state.sheet) history.back();
      else if (location.hash.startsWith("#film/")) history.replaceState(null, "", `#${state.tab}`);
    }, 230);
  }
  sheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeSheet();
  });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-close-sheet]")) closeSheet();
  });
  window.addEventListener("popstate", () => {
    const m = /^#film\/(.+)$/.exec(location.hash);
    if (m) openSheet(decodeURIComponent(m[1]), { push: false });
    else if (sheet.open) closeSheet({ fromHistory: true });
    else {
      const tab = location.hash.slice(1);
      if (TABS.includes(tab) && tab !== state.tab) go(tab);
    }
  });
  // glisser la feuille vers le bas pour la fermer (iPhone)
  (() => {
    let y0 = null;
    let dy = 0;
    let t0 = 0;
    const start = (e) => {
      if (WIDE.matches || e.target.closest("button, a")) return;
      y0 = e.clientY;
      dy = 0;
      t0 = performance.now();
      sheetPanel.style.transition = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.clientY - y0);
      sheetPanel.style.transform = `translateY(${dy}px)`;
    };
    const end = () => {
      if (y0 == null) return;
      const fast = dy / Math.max(1, performance.now() - t0) > 0.6;
      y0 = null;
      sheetPanel.style.transition = "transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)";
      if (dy > 120 || (fast && dy > 30)) {
        sheetPanel.style.transform = "translateY(100%)";
        setTimeout(() => {
          sheetPanel.style.transition = "";
          closeSheet();
        }, 200);
      } else {
        sheetPanel.style.transform = "";
        setTimeout(() => (sheetPanel.style.transition = ""), 260);
      }
    };
    for (const el of [$("#sheet-grab"), $(".sheet__head")]) {
      el.addEventListener("pointerdown", start);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
    }
  })();

  /* ---------------------------------------------------------------- dessiner */

  function render() {
    if (!state.data) return;
    state.cal = computeCalendar();
    const q = queue();
    for (const b of document.querySelectorAll('[data-count="publier"]')) b.textContent = q.length ? String(q.length) : "";
    const soon = state.cal.gaps.filter((day) => day <= addDays(today(), 6)).length;
    for (const b of document.querySelectorAll('[data-count="calendrier"]')) {
      b.textContent = soon ? String(soon) : "";
      b.classList.toggle("is-alert", soon > 0);
      b.title = soon ? `${plural(soon, "jour")} sans court prêt cette semaine` : "";
    }
    drawPublier();
    drawCalendrier();
    drawChiffres();
    drawFilms();
    if (state.sheet) fillSheet();
  }

  function drawUnreachable() {
    $("#publier").replaceChildren(
      vhead("Publier", "Le PC ne répond pas.", [], "publier"),
      h(
        "div",
        { class: "empty" },
        h("b", { text: "PC injoignable" }),
        "Le bureau ne tourne pas, ou cet appareil n'est pas sur le même Wi-Fi que le PC. Lance publier.cmd sur le PC, puis réessaie.",
        h("br"),
        h("button", { type: "button", class: "btn btn--primary", onclick: () => load() }, icon("refresh"), "Réessayer"),
      ),
    );
  }

  function vhead(title, sub, acts = [], id = state.tab) {
    return h("header", { class: "vhead" }, h("div", {}, h("h1", { id: `h-${id}`, text: title }), sub ? h("p", {}, sub) : null), acts.length ? h("div", { class: "vhead__acts" }, acts) : null);
  }
  function sh(title, small) {
    return h("div", { class: "sh" }, h("h2", { text: title }), small ? h("small", {}, small) : null);
  }
  function thumb(d) {
    const t = thumbOf(d);
    return h("span", { class: `thumb${d.long ? " thumb--wide" : ""}` }, t ? h("img", { src: fresh(t), alt: "", loading: "lazy", decoding: "async" }) : d.id);
  }
  function dots(d) {
    const on = (p) => (schedAt(d, p.id) ? "is-sched" : isOn(d, p.id) ? "is-on" : "");
    return h("span", { class: "dots", "aria-label": platformsOf(d).map((p) => `${p.name} ${schedAt(d, p.id) ? "programmé" : isOn(d, p.id) ? "publié" : "à publier"}`).join(", ") }, platformsOf(d).map((p) => h("i", { class: on(p) })));
  }
  /** Une ligne de film : la toucher ouvre sa fiche. */
  function item(d, kicker, end, { onclick = null, current = false } = {}) {
    return h(
      "button",
      { type: "button", class: `item${current ? " is-current" : ""}`, "aria-current": current ? "true" : null, onclick: onclick || (() => openSheet(d.dir)) },
      thumb(d),
      h("span", { class: "item__body" }, h("span", { class: "kicker" }, kicker), h("span", { class: "item__t", text: d.title })),
      h("span", { class: "item__end" }, end, icon("chev")),
    );
  }

  /* ---------------------------------------------------------------- la fiche d'un film (onglet ou feuille) */

  function when(d) {
    if (!liveSomewhere(d) && schedSomewhere(d)) return { label: `Programmé ${schedLabel(firstSched(d))}`, editable: false };
    const posted = firstPosted(d);
    if (posted) return { label: relDay(posted) === dayLabel(posted) ? `Sorti le ${dayLabel(posted)}` : `Sorti ${relDay(posted)}`, editable: false };
    const day = state.cal.dayOf.get(d.dir);
    if (!day) return { label: "Choisir un jour", sub: "pas de date", editable: true };
    return { label: `${cap(relDay(day))} · ${hourOf(d)}${SP}h`, sub: state.cal.howOf.get(d.dir) === "fixed" ? "date fixée" : "date proposée", editable: true, day };
  }

  function filmView(d, { inSheet = false } = {}) {
    const film = filmOf(d);
    const cover = d.files.cover || thumbOf(d);
    const media = h(
      film ? "button" : "div",
      { class: `cover${d.long ? " cover--wide" : ""}`, type: film ? "button" : null, "aria-label": film ? `Lire ${d.title}` : null, onclick: film ? () => playFilm(d) : null },
      cover ? h("img", { src: fresh(cover), alt: "" }) : h("span", { class: "cover__none", text: d.id }),
      film ? h("span", { class: "cover__play" }, h("span", {}, icon("play"))) : null,
    );
    const state_ = !d.ready
      ? h("span", { class: "pill pill--warn" }, `Pas prêt · ${wipWhy(d)}`)
      : fullyOnline(d)
        ? h("span", { class: "pill pill--ok" }, schedSomewhere(d) ? `Programmé · ${schedLabel(firstSched(d))}` : "En ligne partout")
        : null;
    const loop = Number.isFinite(d.seconds) && formatOf(d).id === "eclate" ? h("span", { class: "pill" }, `Boucle de ${oneDecimal.format(d.seconds)}${SP}s`) : null;
    const alert_ = cutAlert(d);
    const cutPill = alert_ ? h("span", { class: "pill pill--warn", text: alert_ }) : null;
    const hold = holdOf(d);
    const holdPill = hold ? h("span", { class: `pill${hold.s3 >= HOLD_GOAL ? " pill--ok" : ""}`, text: `${hold.s3} % à 3 s` }) : null;
    const status = state_ || loop || cutPill || holdPill ? h("span", { class: "pills" }, state_, loop, cutPill, holdPill) : null;
    const card = h(
      "div",
      { class: `film__card${d.long ? " film__card--wide" : ""}` },
      media,
      h(
        "div",
        {},
        inSheet ? null : h("p", { class: "kicker", text: `${kindOf(d)} ${d.id}` }),
        inSheet ? null : h("h2", { class: "film__title", text: d.title }),
        h("div", { class: "progress" }, platformsOf(d).map((p) => h("span", { class: `pp${schedAt(d, p.id) ? " is-sched" : isOn(d, p.id) ? " is-on" : ""}` }, h("i", {}, icon(schedAt(d, p.id) ? "clock" : "check")), p.name))),
        status ? h("div", { style: "margin-top:10px" }, status) : null,
      ),
    );

    // ce qu'on fait du fichier
    const rows = [];
    const v = d.files.video;
    const cuts = hasCuts(d) && d.ready; // chaque version se télécharge dans la carte de sa plateforme, nulle part ailleurs
    if (cuts)
      for (const c of ["short", "long"].filter((x) => cutOf(d, x).state === "ok"))
        rows.push(h("button", { type: "button", class: "row", onclick: () => playFilm(d, c) }, h("span", { class: "row__ico" }, icon("play")), h("span", { class: "row__t", text: c === "short" ? "Regarder la courte" : "Regarder la longue" }), h("span", { class: "row__v" }, h("b", {}, secondsOf(cutOf(d, c).file)), icon("chev"))));
    else if (film) rows.push(h("button", { type: "button", class: "row", onclick: () => playFilm(d) }, h("span", { class: "row__ico" }, icon("play")), h("span", { class: "row__t", text: film.mute ? "Voir l'aperçu muet" : film.draft ? "Voir le brouillon" : "Regarder le film" }), h("span", { class: "row__v" }, icon("chev"))));
    const tk = cuts ? null : tiktokFile(d);
    if (v && !cuts) rows.push(h("a", { class: "row", href: `${v.url}?dl=1`, download: `${d.dir}.mp4` }, h("span", { class: "row__ico row__ico--go" }, icon("download")), h("span", { class: "row__t" }, tk ? "Télécharger la vidéo complète" : "Télécharger la vidéo", tk ? h("small", { text: "Instagram, Facebook, YouTube" }) : IOS ? h("small", { text: "Puis dans Fichiers : Partager › Enregistrer la vidéo" }) : null), h("span", { class: "row__v" }, h("b", { text: size(v.bytes) }))));
    if (tk) rows.push(tiktokRow(d, tk));
    if (d.files.cover && !d.long) rows.push(h("a", { class: "row", href: `${d.files.cover.url}?dl=1`, download: `${d.dir}-couverture.png` }, h("span", { class: "row__ico" }, icon("image")), h("span", { class: "row__t" }, "Couverture", cuts ? h("small", { text: "La même partout" }) : null), h("span", { class: "row__v" }, "PNG", icon("download"))));
    if (canShareVideo && v && !cuts) rows.push(shareRow(d));
    const w = when(d);
    if (w.editable) {
      rows.push(h("label", { class: "row is-tap" }, h("span", { class: "row__ico" }, icon("calendar")), h("span", { class: "row__t" }, "Sortie", h("small", { text: w.sub })), h("span", { class: "row__v" }, h("b", { text: w.label }), icon("chev")), dateInput(d, w.day)));
      if (d.planned) rows.push(h("button", { type: "button", class: "row", onclick: () => setPlanned(d, null) }, h("span", { class: "row__ico" }, icon("refresh")), h("span", { class: "row__t", text: "Revenir à la date proposée" }), h("span", { class: "row__v" })));
    } else rows.push(h("div", { class: "row" }, h("span", { class: "row__ico" }, icon("calendar")), h("span", { class: "row__t", text: "Sortie" }), h("span", { class: "row__v" }, h("b", { text: w.label }))));
    if (d.booth && !onlineSomewhere(d)) rows.push(h("a", { class: "row", href: `/voix.html?ep=${encodeURIComponent(d.dir)}` }, h("span", { class: "row__ico" }, icon("mic")), h("span", { class: "row__t" }, "Cabine voix", h("small", { text: "Écouter et choisir les prises" })), h("span", { class: "row__v" }, icon("chev"))));
    // le même objet dans un autre format (l'« On l'ouvre » E01 et le dossier 079) : on passe de l'un à l'autre
    for (const x of twinsOf(d)) rows.push(h("button", { type: "button", class: "row", onclick: () => openSheet(x.dir) }, h("span", { class: "row__ico" }, icon("grid")), h("span", { class: "row__t" }, "Même objet", h("small", { text: x.title })), h("span", { class: "row__v" }, h("b", { text: `${kindOf(x)} ${x.id}` }), icon("chev"))));

    const side = h("div", { class: `film__side${d.long ? " is-wide" : ""}` }, card, h("div", { class: "group" }, rows));
    const done = platformsOf(d).filter((p) => isOn(d, p.id)).length;
    const main = h(
      "div",
      { class: "film__main" },
      sh("Publier", `${done}${SP}/${SP}${platformsOf(d).length}`),
      h("div", { class: `plats${platformsOf(d).length === 1 ? " is-single" : ""}` }, platformsOf(d).map((p) => platCard(d, p))),
      schedAllBlock(d),
      d.ready && !onlineSomewhere(d) ? h("div", { style: "margin-top:14px;text-align:center" }, h("button", { type: "button", class: "btn btn--quiet", onclick: () => fileAsOnline(d) }, "Déjà en ligne partout ? Le ranger sans date")) : null,
    );
    return h("div", { class: "film" }, side, main);
  }

  /** Programmé sur les trois d'un coup, à l'heure de son créneau : la case unique d'une séance de programmation. */
  function schedAllBlock(d) {
    const at = canSchedule() && !liveSomewhere(d) && !fullyOnline(d) ? slotAt(d) : null;
    if (!at || platformsOf(d).length < 2) return null;
    const tooFar = platformsOf(d).map((p) => p.id).filter((p) => schedFrom(p, at));
    if (tooFar.length) return null; // TikTok ne le prend pas encore : une plateforme à la fois
    return h(
      "div",
      { class: "schedall" },
      h("p", { class: "hint" }, "Programmé sur ", platformsOf(d).map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " et $1"), " pour ", h("b", { text: schedLabel(at) }), " ?"),
      h("button", { type: "button", class: "btn", onclick: () => fileAsScheduled(d, at) }, icon("clock"), "Programmé partout"),
    );
  }

  /** Les films d'un autre format sur le même objet (même slug) : l'« On l'ouvre » qui donne envie, le dossier qui raconte. */
  function twinsOf(d) {
    if (!d.slug) return [];
    return all().filter((x) => x !== d && x.slug === d.slug && formatOf(x) !== formatOf(d) && !isEssaiId(x) && (formatOf(d).id === "eclate" || formatOf(x).id === "eclate"));
  }

  function dateInput(d, value) {
    const input = h("input", { type: "date", value: value || "", min: today(), "aria-label": `Jour de sortie de ${d.id}` });
    input.addEventListener("change", () => /^\d{4}-\d\d-\d\d$/.test(input.value) && setPlanned(d, input.value));
    input.addEventListener("click", () => {
      try {
        if (typeof input.showPicker === "function") input.showPicker();
      } catch {
        // le navigateur ouvre son propre sélecteur
      }
    });
    return input;
  }

  function shareRow(d, video = d.files.video) {
    const label = h("span", { class: "row__t", text: "Partager la vidéo" });
    let file = null;
    return h(
      "button",
      {
        type: "button",
        class: "row",
        onclick: async () => {
          try {
            if (!file) {
              label.textContent = "Préparation…";
              const res = await fetch(video.url);
              file = new File([await res.blob()], decodeURIComponent(video.url.split("/").pop()), { type: "video/mp4" });
            }
            label.textContent = "Partager la vidéo";
            await navigator.share({ files: [file], title: d.title });
          } catch (err) {
            label.textContent = err && err.name === "NotAllowedError" ? "Vidéo prête : touche encore" : "Partager la vidéo";
          }
        },
      },
      h("span", { class: "row__ico" }, icon("share")),
      label,
      h("span", { class: "row__v" }, icon("chev")),
    );
  }

  /** Une carte par plateforme : ce qu'il faut copier, et « Publié ». */
  // la version TikTok (npm run coupe, pilote du 26/11) : le film arrêté sur la question du commentaire.
  // Seulement si elle est plus récente que le film : un film rendu de nouveau sans nouvelle coupe ne la propose plus.
  function tiktokFile(d) {
    const t = d.files && d.files.tiktok;
    const v = d.files && d.files.video;
    return t && v && t.mtime >= v.mtime ? t : null;
  }

  function tiktokRow(d, t) {
    return h(
      "a",
      { class: "row", href: `${t.url}?dl=1`, download: `${d.dir}-tiktok.mp4` },
      h("span", { class: "row__ico row__ico--go" }, icon("download")),
      h("span", { class: "row__t" }, "Télécharger la version TikTok", h("small", { text: "S'arrête sur la question du commentaire" })),
      h("span", { class: "row__v" }, h("b", { text: size(t.bytes) })),
    );
  }

  function platCard(d, p) {
    const done = isOn(d, p.id);
    const sched = schedAt(d, p.id);
    const k = `${d.dir}:${p.id}`;
    const open = state.open.has(k);
    const posted = postedOn(d)[p.id];
    const card = h("section", { class: `plat${done ? " is-done" : ""}${sched ? " is-sched" : ""}${open ? " is-open" : ""}`, "aria-label": p.name });
    const said = sched ? `Programmé ${schedLabel(sched)}` : done ? (typeof posted === "string" ? `Publié le ${stamp(posted)}` : "Publié") : "À publier";
    const kids = [h("span", { class: "plat__check" }, icon(sched ? "clock" : "check")), h("h3", { class: "plat__name", text: p.name }), h("span", { class: "plat__state", text: said }), h("span", { class: "plat__chev" }, icon("down"))];
    let head;
    if (done) {
      head = h("button", { type: "button", class: "plat__head", "aria-expanded": String(open) }, kids);
      head.addEventListener("click", () => {
        if (state.open.has(k)) state.open.delete(k);
        else state.open.add(k);
        const now = card.classList.toggle("is-open");
        head.setAttribute("aria-expanded", String(now));
      });
    } else head = h("div", { class: "plat__head" }, kids);
    const words = platWords(d, p.id);
    if (hasCuts(d)) words.unshift(cutBlock(d, p.id));
    const last = words[words.length - 1];
    const tail = last && last.classList && last.classList.contains("steps") ? words.pop() : null;
    const body = h("div", { class: "plat__body" }, words);
    body.append(
      done ? null : schedRow(d, p),
      h(
        "div",
        { class: "plat__foot" },
        tail,
        done
          ? h("button", { type: "button", class: "btn btn--quiet", onclick: () => setPosted(d, p.id, false) }, sched ? `Pas programmé sur ${p.name} : décocher` : `Pas encore sur ${p.name} : décocher`)
          : h("button", { type: "button", class: "btn btn--go btn--full", "aria-disabled": d.ready ? null : "true", onclick: () => setPosted(d, p.id, true) }, icon("check"), `Publié sur ${p.name}`),
      ),
    );
    card.append(head, body);
    return card;
  }

  /** Programmer plutôt que publier à l'heure : où le faire, l'heure à taper, et la case. */
  function schedRow(d, p) {
    const at = canSchedule() ? slotAt(d) : null;
    if (!at) return null;
    const from = schedFrom(p.id, at);
    const how = rich(HOW_TO[p.id] || [], formatOf(d));
    if (from) return h("div", { class: "sched is-later" }, icon("clock"), h("p", {}, `${p.name} programme ${AHEAD[p.id]} jours d'avance : à partir de `, h("b", { text: relDay(from) }), "."));
    return h(
      "div",
      { class: "sched" },
      icon("clock"),
      h("p", {}, "Ou programme-le pour ", h("b", { class: "sched__at", text: schedTyped(at) }), " : ", how, "."),
      h("button", { type: "button", class: "btn", "aria-label": `Programmé sur ${p.name} ${schedLabel(at)}`, onclick: () => setPosted(d, p.id, { at }) }, "Programmé"),
    );
  }

  const missing = (what) => h("p", { class: "hint" }, `${what} pas encore écrit. Sur le PC : `, h("b", { text: "node scripts/posts.mjs" }), ".");
  const steps = (lead, items, after) => h("div", { class: "steps" }, lead, items.map((x) => h("span", { class: "pill", text: x })), after);

  function platWords(d, platform) {
    const post = d.post || {};
    const f = formatOf(d);
    const out = [];
    if (platform === "tiktok") {
      const tk = hasCuts(d) ? null : tiktokFile(d);
      if (tk) out.push(h("div", { class: "group", style: "margin-bottom:12px" }, tiktokRow(d, tk)));
      const tags = (post.hashtags || []).join(" ");
      if (post.caption || tags) out.push(field("Légende + hashtags", post.caption || "", { tags }));
      else out.push(missing("La légende TikTok"));
      if (post.pinned) out.push(field("Commentaire à épingler", post.pinned));
      out.push(steps("Avant de publier :", rich(f.tiktok || DEFAULT_STEPS.tiktok, f), post.pinned ? " puis épingle le commentaire." : null));
      return out;
    }
    if (platform === "instagram") {
      const ig = post.instagram || {};
      if (!ig.caption) return [missing("La légende Instagram")];
      return [field("Légende + hashtags", ig.caption, { tags: (ig.hashtags || []).join(" ") }), h("p", { class: "hint" }, rich(f.instagram || DEFAULT_STEPS.instagram, f))];
    }
    const yt = post.youtube || {};
    if (!yt.title) return [missing("Le titre YouTube")];
    const tags = (yt.hashtags || []).join(" ");
    out.push(field(`Titre · ${yt.title.length}/100`, yt.title, { title: true }));
    if (d.long) for (const [i, alt] of (yt.titleAlts || []).entries()) out.push(field(`Titre de test ${i + 2}`, alt, { title: true }));
    if (yt.description || tags) out.push(field("Description", yt.description || "", { tags }));
    if (d.long) {
      const th = d.files.thumbnails || [];
      if (th.length)
        out.push(
          h(
            "div",
            {},
            h("p", { class: "field__label", style: "margin:4px 0 8px", text: "Miniatures · Tester et comparer" }),
            h("div", { class: "thumbs" }, th.map((t) => h("a", { href: `${t.url}?dl=1`, download: t.url.split("/").pop(), title: t.title || "" }, h("img", { src: fresh(t), alt: t.title || `Miniature ${t.n}`, loading: "lazy" }), `Miniature ${t.n} ↓`))),
          ),
        );
      if (d.files.srt) out.push(h("a", { class: "btn btn--full", href: `${d.files.srt.url}?dl=1`, download: `${d.dir}.srt` }, icon("doc"), "Sous-titres .srt"));
      if (yt.pinned) out.push(field("Commentaire à épingler", yt.pinned));
      if (yt.endScreen) out.push(h("p", { class: "hint" }, h("b", { text: "Écran de fin : " }), yt.endScreen));
      out.push(steps("Dans Studio :", ["3 miniatures en test", "Sous-titres", "Écran de fin"], yt.pinned ? " puis épingle le commentaire." : null));
    } else {
      out.push(relatedBlock(d));
      if (f.youtube) out.push(steps("Dans Studio :", rich(f.youtube, f), null));
    }
    return out;
  }

  /* ---------------------------------------------------------------- la « vidéo associée » d'un Short */

  // Le seul lien cliquable d'un Short est sa « vidéo associée » (YouTube Studio). Un Short n'est relié qu'à un
  // long qui prolonge vraiment son sujet, avec la raison, vérifiée dans le script du long (Merwan, 05/11 :
  // « expliquer pourquoi elles sont reliées, et pas les relier pour rien »). Sans long qui le prolonge : rien.
  // Un nouveau court se relie en ajoutant sa ligne ici, ou post.youtube.related ("L04") + postRelatedWhy.
  const RELATED = {
    "002": ["C01", "Le long remet l'airbag dans l'accident entier : les six systèmes qui se relaient, de l'ESP à la ceinture."],
    "011": ["C01", "Le long reprend le fusible pyro parmi les six systèmes qui se relaient pendant un accident de voiture."],
    "013": ["C01", "Le long finit sur le Halo, après les cinq systèmes de ta propre voiture."],
    "014": ["C01", "Le long montre l'ABS dans l'accident entier, entre l'ESP qui te rattrape et la ceinture qui te retient."],
    "019": ["C01", "Le long montre le prétensionneur dans l'accident entier, avec les cinq autres systèmes qui se relaient."],
    "025": ["C01", "Le long commence par l'ESP, puis déroule la suite de l'accident : ABS, ceinture, airbag."],
    "004": ["L02", "Même danger, en plus grand : le courant qui passe par ton corps. Le long montre les cinq gestes pour toucher une ligne à 400 000 volts et rentrer chez soi."],
    "016": ["L02", "Le long ouvre le disjoncteur d'un poste à 400 000 volts : la même coupure, à une autre échelle."],
    "030": ["L02", "Le long montre la terre à 400 000 volts : le maillage enterré sous le poste, et l'apprenti tué par une pince de terre défaite dans le mauvais ordre."],
    "007": ["L04", "Le long met le Rafale sur le Charles de Gaulle : catapulté de 0 à 240 km/h en 75 mètres."],
    "015": ["L04", "Le brin arrête le Rafale à l'appontage ; le long montre l'autre moitié : la catapulte qui le lance."],
    "033": ["L03", "Le long montre ces portes le jour où elles servent : un avion en feu, cinq portes sur huit fermées, 379 personnes à sortir."],
    "023": ["L05", "Le long raconte un vrai jour où les deux moteurs d'un Airbus se sont tus : la panne pour laquelle cette éolienne existe."],
    "034": ["L05", "Le long reconstitue le vol de l'Hudson à la seconde près, d'après l'enquête qui a lu ses enregistreurs."],
    "036": ["L06", "En 2006, pendant le blackout européen, des milliers de mégawatts d'éoliennes se sont coupés en quelques secondes : c'est le long."],
  };
  const onYouTube = (d) => d && isOn(d, "youtube");
  const longById = (id) => all().find((x) => x.id === id) || null;

  /** Le long qui prolonge ce Short : { long, id, why, online } ou null s'il n'y en a pas. */
  function relatedLong(d) {
    if (d.long) return null;
    const yt = (d.post && d.post.youtube) || {};
    let pair = null;
    if (yt.related) pair = [yt.related, yt.relatedWhy || "Choisi dans le dossier."];
    else if (formatOf(d).id === "hors-serie") pair = [`L${d.id.slice(2)}`, "C'est la promo de ce long : le Short donne l'envie, le long la réponse."];
    else pair = RELATED[d.id] || null;
    if (!pair) return null;
    const long = longById(pair[0]);
    return { long, id: pair[0], why: pair[1], online: onYouTube(long) };
  }

  function relatedBlock(d) {
    const rel = relatedLong(d);
    if (!rel) return h("p", { class: "hint" }, h("b", { text: "Vidéo associée : aucune." }), " Aucun long ne prolonge ce sujet : laisse vide plutôt qu'un lien sans rapport.");
    const title = rel.long ? (rel.long.post && rel.long.post.youtube && rel.long.post.youtube.title) || rel.long.title : rel.id;
    if (!rel.online) return h("div", { class: "related is-later" }, h("p", { class: "field__label", text: `Vidéo associée · ${rel.id} · pas encore sur YouTube` }), h("p", { class: "related__why", text: rel.why }), h("p", { class: "hint" }, `Laisse vide pour l'instant : relie-le quand ${rel.id}${rel.long ? ` « ${rel.long.title} »` : ""} sera en ligne.`));
    const live = ytLatestFor(rel.long);
    const id = (live && live.id) || (rel.long.views && rel.long.views.youtubeId) || null;
    return h(
      "div",
      { class: "related" },
      h("p", { class: "related__why" }, h("b", { text: "Pourquoi : " }), rel.why),
      field(`Vidéo associée · ${rel.id}`, title, { title: true }),
      h("p", { class: "hint" }, "Dans YouTube Studio : ", h("b", { text: "Vidéo associée" }), ", colle ce titre dans la recherche.", id ? [" ", h("a", { href: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`, target: "_blank", rel: "noopener", style: "text-decoration:underline", text: "Voir le long" })] : null),
    );
  }

  /* ---------------------------------------------------------------- Publier */

  /** Un film qui a manqué son heure : le prochain créneau TikTok libre, jamais avant 19 h ni après 23 h, à 20 h ou à 22 h
   *  (deux heures entre deux sorties). Il ne prend jamais la place d'un autre film : s'il y a déjà un court à 20 h, c'est 22 h. */
  function catchUp(d) {
    const now = new Date();
    const onTikTok = (e) => e.d !== d && onTikTokSlot(e.d);
    // un « On l'ouvre » à la date proposée cède sa place : il suit la file et sort le soir d'après
    const movable = (e) => e.how === "proposed" && formatOf(e.d).id === "eclate";
    const hours = hourOf(d) === LATE_HOUR ? [LATE_HOUR, HOUR] : [HOUR, LATE_HOUR];
    for (let i = 0; i < 14; i++) {
      const day = addDays(today(), i);
      if (i === 0 && now.getHours() >= LATEST) continue;
      const there = (state.cal.byDay.get(day) || []).filter(onTikTok);
      const taken = [...new Set(there.filter((e) => !movable(e)).map((e) => hourOf(e.d)))];
      const hour = hours.find((x) => !taken.includes(x));
      if (hour == null) continue;
      const nowOk = i === 0 && now.getHours() >= Math.max(hour, EARLIEST);
      // posté maintenant, il peut tomber à moins de deux heures d'une sortie de ce soir : elle attend
      const mins = now.getHours() * 60 + now.getMinutes();
      const clash = nowOk && there.some((e) => hourOf(e.d) * 60 >= mins && hourOf(e.d) * 60 - mins < 120);
      return { day, hour, now: nowOk, clash };
    }
    return null;
  }
  function catchUpLine(d) {
    const slot = catchUp(d);
    const rule = `Pas avant ${EARLIEST}${SP}h`;
    if (!slot) return [`${rule}, jamais deux sorties TikTok à moins de deux heures.`];
    if (slot.now) return [h("b", { text: "Poste-le maintenant" }), `, avant ${LATEST}${SP}h.`, slot.clash ? " Ce qui sort ensuite ce soir attend deux heures." : ""];
    const when = `${slot.day === today() ? "ce soir" : relDay(slot.day)} à ${slot.hour}${SP}h`;
    return [`${rule} : `, h("b", { text: when }), slot.hour === LATE_HOUR && hourOf(d) !== LATE_HOUR ? ", deux heures après le court." : "."];
  }

  /** Le titre de l'onglet : où en est le film du jour. */
  function publierHead(d) {
    const day = state.cal.dayOf.get(d.dir);
    if (!d.ready) return ["En fabrication", [`${d.id} : ${wipWhy(d)}`, day ? [" · prévu ", h("b", { text: relDay(day) })] : null, "."]];
    if (fullyOnline(d) && schedSomewhere(d)) return ["Programmé", [`${d.id} part `, h("b", { text: schedLabel(firstSched(d)) }), "."]];
    if (fullyOnline(d)) return ["En ligne", [`${d.id} est en ligne partout.`]];
    if (!liveSomewhere(d) && schedSomewhere(d)) return ["Programmé en partie", ["Reste ", h("b", { text: waiting(d).map((p) => p.name).join(", ") }), ` pour ${d.id}.`]];
    if (onlineSomewhere(d)) return ["En cours", ["Reste ", h("b", { text: waiting(d).map((p) => p.name).join(", ") }), ` pour ${d.id}.`]];
    if (day === today()) {
      const left = untilTonight(hourOf(d));
      if (left) return [hourOf(d) < HOUR ? "Aujourd'hui" : "Ce soir", [h("b", { text: `${hourOf(d)}${SP}h` }), ` · dans ${left}`]];
      return [`${hourOf(d)}${SP}h passée`, catchUpLine(d)];
    }
    if (day && day < today()) return ["En retard", [`Prévu ${relDay(day)}, `, h("span", { class: "warn", text: "pas encore publié" }), ". ", ...catchUpLine(d)]];
    if (day) return ["Prochain", ["Prévu ", h("b", { text: `${relDay(day)} à ${hourOf(d)}${SP}h` }), "."]];
    return ["À publier", null];
  }

  /** Cocher le réel d'essai d'un soir : gardé par le PC (metrics/reels-essai.json). */
  async function setEssai(r, on) {
    if (on) state.essaiPick = null; // posté : la carte passe au suivant
    try {
      await post(`/api/essai/${encodeURIComponent(r.day)}`, { posted: on ? "now" : false });
      if (on) say(`Réel d'essai ${r.id} posté`, { action: "Annuler", run: () => setEssai(r, false) });
      else say(`Réel d'essai ${r.id} décoché`);
    } catch (err) {
      say(`Pas enregistré : ${err.message}`, { ok: false });
    }
  }

  /** La carte du réel d'essai du soir : la vidéo, la légende à copier, la case. */
  function essaiCard() {
    const r = essaiNow();
    if (!r) return null;
    const t = today();
    const done = Boolean(r.posted);
    const k = `essai:${r.day}`;
    const open = state.open.has(k);
    const whenTxt = r.day === t ? `Ce soir · ${r.hour}${SP}h` : r.day < t ? `En retard · ${relDay(r.day)}` : `${cap(relDay(r.day))} · ${r.hour}${SP}h`;
    const card = h("section", { class: `plat essai${done ? " is-done" : ""}${open ? " is-open" : ""}`, "aria-label": "Réel d'essai Instagram" });
    const kids = [
      h("span", { class: "plat__check" }, icon("check")),
      h("span", { class: "essai__name" }, h("h3", { class: "plat__name", text: "Réel d'essai" }), h("small", { text: `Instagram · ${r.id} ${r.title}` })),
      h("span", { class: "plat__state", text: done ? `Posté le ${stamp(r.posted)}` : whenTxt }),
      done ? h("span", { class: "plat__chev" }, icon("down")) : null,
    ];
    let head;
    if (done) {
      head = h("button", { type: "button", class: "plat__head", "aria-expanded": String(open) }, kids);
      head.addEventListener("click", () => {
        if (state.open.has(k)) state.open.delete(k);
        else state.open.add(k);
        head.setAttribute("aria-expanded", String(card.classList.toggle("is-open")));
      });
    } else head = h("div", { class: "plat__head" }, kids);
    const bio = state.data.essais.bio;
    const firstOne = !essais().some((x) => x.posted);
    const bioFold = bio ? h("details", { class: "fold essai__bio", open: firstOne ? true : null }, h("summary", {}, firstOne ? "D'abord, la nouvelle bio du profil (une fois)" : "La bio du profil", icon("down")), field("Bio Instagram", bio)) : null;
    // choisir un autre réel d'essai : toute la liste, le posté coché, l'ouvert en surbrillance
    const picker = h(
      "div",
      { class: "essai__pick", role: "group", "aria-label": "Choisir un réel d'essai" },
      essais().map((x) =>
        h(
          "button",
          {
            type: "button",
            class: `chip${x.day === r.day ? " is-on" : ""}${x.posted ? " is-done" : ""}`,
            title: `${x.id} · ${x.title}${x.posted ? " · posté" : ` · prévu ${relDay(x.day)}`}`,
            "aria-pressed": String(x.day === r.day),
            onclick: () => {
              state.essaiPick = x.day;
              if (x.posted) state.open.add(`essai:${x.day}`);
              drawPublier();
            },
          },
          x.posted ? icon("check") : null,
          x.id,
        ),
      ),
    );
    const body = h(
      "div",
      { class: "plat__body" },
      r.why ? h("p", { class: "hint" }, h("b", { text: "Pourquoi lui : " }), r.why) : null,
      r.file
        ? h(
            "div",
            { class: "group" },
            h("a", { class: "row", href: `${r.file.url}?dl=1`, download: r.file.name }, h("span", { class: "row__ico row__ico--go" }, icon("download")), h("span", { class: "row__t" }, "Télécharger la vidéo", h("small", { text: r.file.name })), h("span", { class: "row__v" }, h("b", { text: size(r.file.size) }))),
          )
        : h("p", { class: "hint" }, h("span", { class: "warn", text: "Vidéo introuvable" }), " dans renders/."),
      field("Légende", r.caption, { tags: r.hashtags }),
      h("p", { class: "hint" }, "Dans l'appli : nouveau réel › ", h("b", { text: "Réel d'essai" }), ". Ne coche pas le partage automatique aux abonnés : la grille ne bouge pas."),
      bioFold,
      h(
        "div",
        { class: "plat__foot" },
        done
          ? h("button", { type: "button", class: "btn btn--quiet", onclick: () => setEssai(r, false) }, "Pas encore posté : décocher")
          : h("button", { type: "button", class: "btn btn--go btn--full", onclick: () => setEssai(r, true) }, icon("check"), "Posté en réel d'essai"),
      ),
    );
    card.append(head, body, picker);
    return card;
  }

  /** Le film montré dans Publier : celui qu'on a touché (dans la file, ou en fabrication sur le PC), sinon le premier de la file. */
  function picked(q, pool = q) {
    return (state.pick && pool.find((x) => x.dir === state.pick)) || q[0] || null;
  }
  const pickFilm = (x) => () => {
    state.pick = x.dir;
    drawPublier();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /** Où en est un film de la file, en un mot : le titre de son groupe. */
  function groupOf(x) {
    if (liveSomewhere(x)) return "En cours";
    const day = state.cal.dayOf.get(x.dir);
    if (!day) return "Sans date";
    if (day < today()) return "En retard";
    return cap(relDay(day));
  }
  /** La file, jour par jour : « Aujourd'hui » (20 h le dossier, 22 h l'« On l'ouvre »), « Demain »… */
  function groupedList(films, { current = null, end = dots, onpick = null } = {}) {
    const groups = [];
    for (const x of films) {
      const label = groupOf(x);
      let g = groups.find((y) => y.label === label);
      if (!g) groups.push((g = { label, films: [] }));
      g.films.push(x);
    }
    return groups.map((g) =>
      h(
        "div",
        { class: "dgroup" },
        h("p", { class: `dgroup__h${g.label === "En retard" ? " is-late" : ""}`, text: g.label }),
        h("div", { class: "list" }, g.films.map((x) => item(x, [state.cal.dayOf.get(x.dir) ? slotLine(x) : `${kindOf(x)} ${x.id}`, cutAlert(x) ? h("span", { class: "warn cutline", text: cutAlert(x) }) : null], end(x), { onclick: onpick ? onpick(x) : null, current: current === x.dir }))),
      ),
    );
  }

  /** Sur l'iPhone, en tête de Publier : ce qui sort ce soir (et ce qui est en retard), heure par heure ; le toucher l'ouvre ici. */
  function tonightStrip(q, d) {
    const t = today();
    const due = q.filter((x) => liveSomewhere(x) || (state.cal.dayOf.get(x.dir) || "9999") <= t);
    const done = (state.cal.byDay.get(t) || []).filter((e) => e.status === "done" && !due.includes(e.d)).map((e) => e.d);
    const reel = essaisOn(t)[0] || null;
    if (due.length + done.length + (reel ? 1 : 0) < 2) return null; // un seul film ce soir : le titre de l'onglet suffit
    // dans l'ordre de la soirée : ce qui est en retard d'abord, puis heure par heure (20 h, le réel d'essai à 21 h, 22 h)
    const chips = [...due, ...done].map((x) => {
      const late = !onlineSomewhere(x) && (state.cal.dayOf.get(x.dir) || t) < t;
      const el = h(
        "button",
        { type: "button", class: `tn${x === d ? " is-current" : ""}${fullyOnline(x) && !schedSomewhere(x) ? " is-done" : ""}`, "aria-current": x === d ? "true" : null, onclick: fullyOnline(x) ? () => openSheet(x.dir) : pickFilm(x) },
        h("span", { class: `tn__h${late ? " is-late" : ""}`, text: late ? "Retard" : `${hourOf(x)}${SP}h` }),
        h("span", { class: "tn__k", text: `${kindOf(x)} ${x.id}` }),
        h("span", { class: "tn__t", text: x.title }),
        dots(x),
      );
      return { at: late ? -1 : hourOf(x), el };
    });
    if (reel)
      chips.push({
        at: reel.hour,
        el: h(
          "button",
          { type: "button", class: `tn tn--essai${reel.posted ? " is-done" : ""}`, onclick: () => ((state.essaiPick = reel.day), drawPublier()) },
          h("span", { class: "tn__h", text: `${reel.hour}${SP}h` }),
          h("span", { class: "tn__k", text: `Réel d'essai IG ${reel.id}` }),
          h("span", { class: "tn__t", text: reel.title }),
          h("span", { class: "dots" }, h("i", { class: reel.posted ? "is-on" : "" })),
        ),
      });
    chips.sort((a, b) => a.at - b.at);
    return h("div", { class: "tonight", role: "group", "aria-label": "Ce soir" }, h("p", { class: "tonight__h", text: "Au programme" }), h("div", { class: "tonight__row" }, chips.map((c) => c.el)));
  }

  function drawPublier() {
    const root = $("#publier");
    const q = queue();
    const d = picked(q);
    if (!d) {
      const next = state.cal.events.filter((e) => e.day >= today() && e.status === "wip").sort((a, b) => a.day.localeCompare(b.day))[0];
      const sch = schedFilms();
      root.replaceChildren(
        vhead("Publier", sch.length ? "Tout ce qui est prêt est programmé ou en ligne." : "Tout ce qui est prêt est en ligne.", [], "publier"),
        progLine(q),
        curveLine(),
        essaiCard(),
        h("div", { class: "empty" }, h("b", { text: "Rien à publier" }), next ? `Le prochain, ${kindOf(next.d)} ${next.d.id} ${next.d.title}, est prévu ${relDay(next.day)} : ${wipWhy(next.d)}.` : "Aucun film en attente."),
        schedFold(sch),
        wipBlock(),
      );
      return;
    }
    if (DESK.matches) return drawPublierDesk(root, q);
    const [title, sub] = publierHead(d);
    const others = q.filter((x) => x !== d);
    const aside = h(
      "aside",
      { class: "pub__aside" },
      sh("Ensuite", others.length ? plural(others.length, "film prêt", "films prêts") : "rien d'autre de prêt"),
      others.length
        ? groupedList(others)
        : h("p", { class: "hint", style: "padding:0 4px" }, "Le film suivant n'est pas encore rendu. ", h("a", { href: "#calendrier", style: "text-decoration:underline", onclick: (e) => (e.preventDefault(), go("calendrier")) }, "Voir le calendrier")),
      schedFold(schedFilms()),
      wipBlock(),
    );
    root.replaceChildren(vhead(title, sub, [], "publier"), progLine(q), tonightStrip(q, d), curveLine(), h("div", { class: "pub" }, h("div", {}, essaiCard(), filmView(d)), aside));
  }

  /** Sur le PC : la file à gauche, jour par jour (à publier, puis en fabrication), le film choisi en grand à droite. */
  function drawPublierDesk(root, q) {
    const wip = wipFilms();
    const sch = schedFilms();
    const d = picked(q, [...q, ...sch, ...wip]);
    const list = h(
      "aside",
      { class: "pubdesk__list", "aria-label": "La file" },
      progLine(q),
      curveLine(),
      sh("À publier", plural(q.length, "film")),
      groupedList(q, { current: d.dir, onpick: pickFilm }),
      schedFold(sch, { current: d.dir, onpick: pickFilm }),
      wip.length ? wipFold(wipItems(wip, { current: d.dir, onpick: pickFilm }), !d.ready) : null,
    );
    root.replaceChildren(deskHead(d), h("div", { class: "pubdesk" }, list, h("div", { class: "pubdesk__main" }, essaiCard(), filmView(d))));
  }

  const wipFilms = () =>
    all()
      .filter((x) => !x.ready)
      .sort((a, b) => (state.cal.dayOf.get(a.dir) || "9999").localeCompare(state.cal.dayOf.get(b.dir) || "9999") || hourOf(a) - hourOf(b) || a.id.localeCompare(b.id, "fr", { numeric: true }));
  /** Les films en fabrication : leur format, leur jour, ce qui leur manque. */
  function wipItems(films, { current = null, onpick = null } = {}) {
    return films.map((x) => {
      const day = state.cal.dayOf.get(x.dir);
      return item(x, [`${kindOf(x)} ${x.id}`, day ? ` · ${relDay(day)}` : ""], h("span", { class: "pill pill--warn", text: !x.voiced ? "voix" : x.files.draft ? "brouillon" : "rendu" }), { onclick: onpick ? onpick(x) : null, current: current === x.dir });
    });
  }

  /** Sur le PC, le titre est celui de l’onglet ; l’état du film choisi passe dessous. */
  function deskHead(d) {
    const [title, sub] = publierHead(d);
    return vhead("Publier", [h("b", { text: title }), sub ? [" · ", sub] : null], [], "publier");
  }

  /** Le compte à rebours du titre (« dans 2 h 14 ») avance sans redessiner la fiche. */
  function tickPublierHead() {
    const q = state.data ? queue() : [];
    const d = state.data && ((DESK.matches && state.pick && find(state.pick)) || picked(q));
    const old = $("#publier > .vhead");
    if (!d || !old) return;
    if (DESK.matches) return old.replaceWith(deskHead(d));
    const [title, sub] = publierHead(d);
    old.replaceWith(vhead(title, sub, [], "publier"));
  }

  function wipBlock() {
    const wip = wipFilms();
    if (!wip.length) return null;
    return wipFold(wipItems(wip));
  }

  /** Les films programmés partout, dans l'ordre où ils partent : on les retrouve (et on les déprogramme) ici. */
  const schedFilms = () =>
    all()
      .filter((x) => fullyOnline(x) && schedSomewhere(x))
      .sort((a, b) => firstSched(a).localeCompare(firstSched(b)));
  function schedFold(films, { current = null, onpick = null } = {}) {
    if (!films.length) return null;
    const fold = h(
      "details",
      { class: "fold", open: mem.get("schedOpen", false) ? true : null },
      h("summary", {}, `Programmés · ${films.length}`, icon("down")),
      h("div", { class: "list" }, films.map((x) => item(x, [`${schedLabel(firstSched(x))} · `, `${kindOf(x)} ${x.id}`], dots(x), { onclick: onpick ? onpick(x) : null, current: current === x.dir }))),
    );
    fold.addEventListener("toggle", () => mem.set("schedOpen", fold.open));
    return fold;
  }
  /** Le premier soir dont le dossier n'est ni en ligne ni programmé. */
  function firstOpen() {
    const t = today();
    let day = t;
    while (day < addDays(t, 76) && (state.cal.byDay.get(day) || []).some((e) => e.status === "done" && slotOf(e.d) === "short")) day = addDays(day, 1);
    return day;
  }
  /** Jusqu'où les soirs tiennent sans toi : ce qui est programmé, et ce qui peut l'être tout de suite. */
  function progLine(q) {
    if (!canSchedule()) return null;
    const st = state.cal.stock.find((x) => x.f === FORMAT_BY_ID.dossier);
    const held = st && st.held;
    const now = q.filter((x) => !onlineSomewhere(x) && slotAt(x));
    const onTikTok = now.filter((x) => !schedFrom("tiktok", slotAt(x)));
    const sch = schedFilms();
    if (!held && !now.length && !sch.length) return null;
    const can = now.length
      ? [
          " ",
          h("b", { text: plural(now.length, "film prêt", "films prêts") }),
          now.length > 1 ? " peuvent l'être maintenant" : " peut l'être maintenant",
          onTikTok.length < now.length ? ` (TikTok : ${onTikTok.length}, il programme 10 jours d'avance)` : "",
          ".",
        ]
      : null;
    const head = held
      ? ["Dossiers programmés jusqu'à ", h("b", { text: relDay(held) }), "."]
      : sch.length
        ? [h("b", { text: plural(sch.length, "film programmé", "films programmés") }), ` (le premier ${schedLabel(firstSched(sch[0]))}), mais ${firstOpen() === today() ? "ce soir" : relDay(firstOpen())} reste à publier.`]
        : [h("b", { text: "Rien de programmé." })];
    return h("div", { class: `prog${held ? " is-ok" : ""}` }, icon("clock"), h("p", {}, head, can));
  }

  /** Les films en fabrication, repliés par défaut : on ouvre quand on en a besoin. */
  function wipFold(items, force = false) {
    const fold = h(
      "details",
      { class: "fold", open: force || mem.get("wipOpen", false) ? true : null },
      h("summary", {}, `En fabrication · ${items.length}`, icon("down")),
      h("div", { class: "list" }, items),
    );
    fold.addEventListener("toggle", () => force || mem.set("wipOpen", fold.open));
    return fold;
  }

  /* ---------------------------------------------------------------- Calendrier */

  function evButton(e, { drag = false } = {}) {
    const d = e.d;
    const what =
      e.how === "scheduled"
        ? `Programmé · ${firstSched(d) ? firstSched(d).slice(11, 16) : `${hourOf(d)}${SP}h`}`
        : e.status === "done"
        ? `En ligne · ${platformsOf(d).filter((p) => isOn(d, p.id)).map((p) => p.short).join(" ")}`
        : e.status === "wip"
          ? `Pas prêt · ${wipWhy(d)}`
          : `Prêt · ${hourOf(d)}${SP}h${e.how === "proposed" ? " · proposé" : ""}`;
    const k = e.how === "scheduled" ? "k-sched" : e.status === "done" ? "k-done" : e.status === "wip" ? "k-wip" : e.how === "proposed" ? "k-prop" : "k-ready";
    const kind = kindOf(d);
    const b = h(
      "button",
      { type: "button", class: `ev ev--${e.status}${e.how === "proposed" ? " ev--prop" : ""}${e.how === "scheduled" ? " ev--sched" : ""}`, title: `${d.id} · ${d.title}`, onclick: () => openSheet(d.dir) },
      thumb(d),
      h("span", { class: "ev__body" }, h("span", { class: "ev__t", text: `${d.id} · ${d.title}` }), h("span", { class: "ev__m", text: `${kind === "Dossier" ? "" : `${kind} · `}${what}` })),
      h("i", { class: `k ${k}` }),
    );
    if (drag && e.status !== "done") {
      b.draggable = true;
      b.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", d.dir);
        ev.dataTransfer.effectAllowed = "move";
        b.classList.add("is-dragging");
      });
      b.addEventListener("dragend", () => b.classList.remove("is-dragging"));
    }
    return b;
  }

  /** Un réel d'essai dans le calendrier : le toucher l'ouvre dans Publier. */
  function essaiChip(r) {
    const d = find(r.dir);
    return h(
      "button",
      {
        type: "button",
        class: `ev ev--essai${r.posted ? " ev--done" : ""}`,
        title: `Réel d'essai Instagram · ${r.id} · ${r.title}`,
        onclick: () => {
          state.essaiPick = r.day;
          drawPublier();
          go("publier");
        },
      },
      d ? thumb(d) : h("span", { class: "thumb", text: r.id }),
      h("span", { class: "ev__body" }, h("span", { class: "ev__t", text: `${r.id} · ${r.title}` }), h("span", { class: "ev__m", text: r.posted ? "Réel d'essai IG · posté" : `Réel d'essai IG · ${r.hour}${SP}h` })),
      h("i", { class: "k k-essai" }),
    );
  }

  function legend() {
    return h(
      "div",
      { class: "legend" },
      h("span", {}, h("i", { class: "k k-done" }), "Sorti"),
      canSchedule() ? h("span", {}, h("i", { class: "k k-sched" }), "Programmé") : null,
      h("span", {}, h("i", { class: "k k-ready" }), "Prêt, date fixée"),
      h("span", {}, h("i", { class: "k k-prop" }), "Prêt, date proposée"),
      h("span", {}, h("i", { class: "k k-wip" }), "Pas encore prêt"),
      essais().length ? h("span", {}, h("i", { class: "k k-essai" }), "Réel d'essai IG") : null,
      h("span", {}, h("i", { class: "k k-none" }), "Aucun court"),
    );
  }

  /** La couleur d'un jour dans la barre de la semaine : ce que dit son court. */
  function dayTone(day) {
    const list = state.cal.byDay.get(day) || [];
    const e = list.find((x) => slotOf(x.d) === "short") || list[0];
    if (!e) return day >= today() ? "var(--signal)" : "transparent";
    if (e.status === "done") return "var(--ink-4)";
    if (e.status === "wip") return "var(--signal)";
    return "var(--veille)";
  }

  function scrollToDay(day) {
    const el = document.getElementById(`day-${day}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("is-hit");
    void el.offsetWidth;
    el.classList.add("is-hit");
  }

  function drawCalendrier() {
    const root = $("#calendrier");
    const t = today();
    const gaps7 = state.cal.gaps.filter((day) => day <= addDays(t, 6));
    let lastGood = t;
    while (!state.cal.gaps.includes(lastGood) && lastGood < addDays(t, 34)) lastGood = addDays(lastGood, 1);
    lastGood = addDays(lastGood, -1);
    const sub = gaps7.length
      ? [h("span", { class: "warn", text: plural(gaps7.length, "jour") }), " sans court prêt dans les 7 prochains jours."]
      : [h("span", { class: "ok", text: "Un court prêt chaque jour" }), ` jusqu'à ${relDay(lastGood)}.`];
    // les formats d'un film par jour, à part le court : leur jour sans film se signale sans alarme
    const soft = state.cal.stock.filter((s) => s.f !== FORMAT_BY_ID.dossier);
    const softMiss = (day) => day >= t && day <= addDays(t, 6) && soft.filter((s) => s.holes.includes(day)).map((s) => labelOf(s.f));

    // iPhone : la barre de la semaine, puis l'agenda jour par jour
    if (!state.week) state.week = mondayOf(t);
    const from = state.past ? addDays(t, -21) : t;
    const to = addDays(t, 34);
    const jump = (day) => {
      if (day < from) {
        state.past = true;
        drawCalendrier();
      }
      scrollToDay(day < addDays(t, -21) ? addDays(t, -21) : day);
    };
    const weekbar = h(
      "div",
      { class: "weekbar", role: "group", "aria-label": "Semaine" },
      h("button", { type: "button", class: "iconbtn", "aria-label": "Semaine précédente", onclick: () => ((state.week = addDays(state.week, -7)), drawCalendrier(), jump(state.week)) }, icon("left")),
      Array.from({ length: 7 }, (_, i) => {
        const day = addDays(state.week, i);
        const dd = parseDay(day);
        return h(
          "button",
          { type: "button", class: `wd${day === t ? " is-today" : ""}${day < t ? " is-past" : ""}`, "aria-label": dayLabel(day), onclick: () => jump(day) },
          h("span", { text: DAYS[dd.getDay()].replace(".", "") }),
          h("b", { text: String(dd.getDate()) }),
          h("i", { style: `background:${dayTone(day)}` }),
        );
      }),
      h("button", { type: "button", class: "iconbtn", "aria-label": "Semaine suivante", onclick: () => ((state.week = addDays(state.week, 7)), drawCalendrier(), jump(state.week < t ? t : state.week)) }, icon("right")),
    );
    const agenda = h("div", { class: "agenda" });
    let wk = null;
    for (let day = from; day <= to; day = addDays(day, 1)) {
      const m = mondayOf(day);
      if (m !== wk) {
        wk = m;
        const label = m === mondayOf(t) ? "Cette semaine" : m === addDays(mondayOf(t), 7) ? "La semaine prochaine" : m === addDays(mondayOf(t), -7) ? "La semaine dernière" : `Semaine du ${parseDay(m).getDate()} ${MONTHS[parseDay(m).getMonth()]}`;
        agenda.append(h("p", { class: "wk", text: label }));
      }
      const list = state.cal.byDay.get(day) || [];
      const dd = parseDay(day);
      const hasShort = list.some((e) => slotOf(e.d) === "short");
      agenda.append(
        h(
          "div",
          { class: `day${day === t ? " is-today" : ""}${day < t ? " is-past" : ""}`, id: `day-${day}` },
          h("div", { class: "day__d" }, h("span", { text: day === t ? "auj." : DAYS[dd.getDay()] }), h("b", { text: String(dd.getDate()) })),
          h(
            "div",
            { class: "day__evs" },
            list.map((e) => evButton(e)),
            essaisOn(day).map(essaiChip),
            !hasShort && day >= t && day <= addDays(t, 13) ? h("div", { class: "day__none" }, icon("alert"), "Aucun court prévu ce jour-là") : null,
            (softMiss(day) || []).map((name) => h("p", { class: "day__soft", text: `Pas d'${name} prêt à ${LATE_HOUR}${SP}h` })),
            !list.length && !essaisOn(day).length && day < t ? h("p", { class: "day__quiet", text: "Rien de sorti" }) : null,
            !list.length && !essaisOn(day).length && day > addDays(t, 13) ? h("p", { class: "day__quiet", text: "Rien de prévu" }) : null,
          ),
        ),
      );
    }
    const agendaWrap = h(
      "div",
      { class: "agenda-wrap" },
      weekbar,
      legend(),
      h("div", { class: "agenda-tools" }, h("button", { type: "button", class: "btn btn--quiet", onclick: () => ((state.past = !state.past), drawCalendrier()) }, state.past ? "Masquer les jours passés" : "Voir les 3 semaines passées")),
      agenda,
    );

    // PC : le mois, où l'on glisse un film sur un autre jour
    if (!state.month) state.month = t.slice(0, 7);
    const [y, m] = state.month.split("-").map(Number);
    const start = mondayOf(key(new Date(y, m - 1, 1)));
    const grid = h("div", { class: "grid7" }, ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."].map((x) => h("div", { class: "grid7__h", text: x })));
    for (let i = 0, day = start; i < 42; i++, day = addDays(day, 1)) {
      const dd = parseDay(day);
      if (i === 35 && dd.getMonth() !== m - 1) break;
      const list = state.cal.byDay.get(day) || [];
      const gap = day >= t && day <= addDays(t, 13) && state.cal.gaps.includes(day);
      const cell = h(
        "div",
        { class: `cell7${dd.getMonth() !== m - 1 ? " is-out" : ""}${day === t ? " is-today" : ""}${gap ? " is-gap" : ""}` },
        h("div", { class: "cell7__n" }, h("span", { text: String(dd.getDate()) }), gap ? h("small", { text: "Aucun court" }) : null),
        list.map((e) => evButton(e, { drag: true })),
        essaisOn(day).map(essaiChip),
        (softMiss(day) || []).map((name) => h("p", { class: "cell7__miss", text: `${LATE_HOUR}${SP}h · pas d'${name}` })),
      );
      if (day >= t) {
        cell.addEventListener("dragover", (ev) => {
          ev.preventDefault();
          ev.dataTransfer.dropEffect = "move";
          cell.classList.add("is-drop");
        });
        cell.addEventListener("dragleave", (ev) => !cell.contains(ev.relatedTarget) && cell.classList.remove("is-drop"));
        cell.addEventListener("drop", (ev) => {
          ev.preventDefault();
          cell.classList.remove("is-drop");
          const d = find(ev.dataTransfer.getData("text/plain"));
          if (d && state.cal.dayOf.get(d.dir) !== day) setPlanned(d, day);
        });
      }
      grid.append(cell);
    }
    const shift = (n) => {
      const d = new Date(y, m - 1 + n, 1);
      state.month = `${d.getFullYear()}-${two(d.getMonth() + 1)}`;
      drawCalendrier();
    };
    const month = h(
      "div",
      { class: "month" },
      h(
        "div",
        { class: "month__nav" },
        h("h2", { text: `${MONTHS_LONG[m - 1]} ${y}` }),
        h("span", { class: "month__hint", text: "Glisse un film sur un autre jour pour changer sa date." }),
        h("button", { type: "button", class: "iconbtn", "aria-label": "Mois précédent", onclick: () => shift(-1) }, icon("left")),
        h("button", { type: "button", class: "btn btn--small", onclick: () => ((state.month = null), drawCalendrier()) }, "Aujourd'hui"),
        h("button", { type: "button", class: "iconbtn", "aria-label": "Mois suivant", onclick: () => shift(1) }, icon("right")),
      ),
      grid,
      legend(),
    );

    const unplaced = state.cal.unplaced;
    root.replaceChildren(
      vhead("Calendrier", sub, [], "calendrier"),
      stockBar(),
      agendaWrap,
      month,
      unplaced.length
        ? h(
            "section",
            {},
            sh("Sans date", "à placer toi-même"),
            h(
              "div",
              { class: "group" },
              unplaced.map((d) => h("label", { class: "row is-tap" }, h("span", { class: "row__ico" }, icon("calendar")), h("span", { class: "row__t" }, `${d.id} · ${d.title}`, h("small", { text: `${kindOf(d)}${d.ready ? " · prêt" : ` · ${wipWhy(d)}`}` })), h("span", { class: "row__v" }, h("b", { text: "Choisir un jour" }), icon("chev")), dateInput(d, null))),
            ),
          )
        : null,
      h("p", { class: "note" }, `La règle : un court par jour à ${HOUR}${SP}h ; à ${LATE_HOUR}${SP}h, un ${labelOf(FORMAT_BY_ID.eclate)} chaque soir, sauf le mercredi et le dimanche s'il y a un Compte à rebours (deux sorties TikTok par soir au plus) ; les longs et les compilations le mardi, le jeudi et le samedi ; une promo le jour de son long. Rien sur TikTok avant ${EARLIEST}${SP}h, jamais deux sorties à moins de deux heures : un film qui a manqué son soir prend le prochain créneau libre, il ne sort pas le lendemain midi. Une date proposée suit la file toute seule ; une date que tu fixes ne bouge plus.`),
    );
  }

  /** Le stock, format par format : combien de films prêts, et jusqu'à quel soir ça tient. Toucher un format ouvre ses films. */
  function stockBar() {
    const t = today();
    const stock = state.cal.stock;
    if (stock.length < 2) return null; // un seul format quotidien : l'en-tête le dit déjà
    return h(
      "div",
      { class: "stock", role: "list", "aria-label": "Le stock" },
      stock.map((s) => {
        const days = s.until ? Math.round((parseDay(s.until) - parseDay(t)) / 86400000) + 1 : 0;
        const tone = days >= 3 ? "is-ok" : days >= 1 ? "is-low" : "is-out";
        return h(
          "button",
          {
            type: "button",
            role: "listitem",
            class: `stk ${tone}`,
            title: `Voir les ${s.f.plural}`,
            onclick: () => {
              state.format = s.f.id;
              state.filter = "all";
              mem.set("format", s.f.id);
              mem.set("filter", "all");
              drawFilmsList();
              go("films");
            },
          },
          h("span", { class: "stk__k", text: `${labelOf(s.f)} · ${s.f.hour}${SP}h` }),
          h("span", { class: "stk__n" }, h("b", { text: String(days) }), days > 1 ? " soirs" : " soir"),
          h("span", { class: "stk__m", text: s.until ? `couvert jusqu'à ${relDay(s.until)} · ${plural(s.ready, "prêt")}` : s.ready ? `${plural(s.ready, "prêt")}, aucun ce soir` : "aucun de prêt" }),
          s.held ? h("span", { class: "stk__p" }, icon("clock"), `programmé jusqu'à ${relDay(s.held)}`) : null,
        );
      }),
    );
  }

  /* ---------------------------------------------------------------- Chiffres */

  function historyOf(platform) {
    const hist = (state.accounts && state.accounts.history) || {};
    return Object.keys(hist)
      .sort()
      .map((day) => ({ day, n: hist[day] && hist[day][platform] && hist[day][platform].abonnes, approx: Boolean(hist[day] && hist[day][platform] && hist[day][platform].approx) }))
      .filter((x) => Number.isFinite(x.n));
  }
  function nowOf(platform) {
    const live = state.accounts && state.accounts.accounts && state.accounts.accounts[platform];
    if (live && !live.error && Number.isFinite(live.followers)) return { n: live.followers, approx: Boolean(live.approx), live };
    const hist = historyOf(platform);
    const last = hist[hist.length - 1];
    return last ? { n: last.n, approx: last.approx, live, stale: last.day } : { n: null, approx: false, live };
  }
  function delta(platform, now) {
    const list = historyOf(platform).filter((x) => x.day < today());
    if (!list.length || !Number.isFinite(now)) return null;
    const weekAgo = addDays(today(), -7);
    const base = [...list].reverse().find((x) => x.day <= weekAgo) || list[0];
    const label = base.day <= weekAgo && base.day >= addDays(today(), -9) ? "en 7 jours" : `depuis le ${stamp(base.day, { time: false })}`;
    return { diff: now - base.n, label };
  }
  function deltaPill(dl) {
    if (!dl) return null;
    const sign = dl.diff > 0 ? "+" : dl.diff < 0 ? "−" : "±";
    return h("span", { class: `delta${dl.diff > 0 ? " is-up" : dl.diff < 0 ? " is-down" : ""}` }, `${sign}${fmt(Math.abs(dl.diff))} ${dl.label}`);
  }
  function spark(platform, now) {
    const pts = historyOf(platform).map((p) => ({ ...p }));
    if (Number.isFinite(now) && (!pts.length || pts[pts.length - 1].day !== today())) pts.push({ day: today(), n: now });
    if (pts.length < 2) return null;
    const t0 = parseDay(pts[0].day).getTime();
    const t1 = parseDay(pts[pts.length - 1].day).getTime();
    const lo = Math.min(...pts.map((p) => p.n));
    const hi = Math.max(...pts.map((p) => p.n));
    const X = (p) => (((parseDay(p.day).getTime() - t0) / (t1 - t0 || 1)) * 100).toFixed(2);
    const Y = (p) => (42 - ((p.n - lo) / (hi - lo || 1)) * 36).toFixed(2);
    const line = pts.map((p) => `${X(p)},${Y(p)}`).join(" ");
    const tpl = document.createElement("template");
    tpl.innerHTML = `<svg class="spark" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><polygon class="area" points="0,46 ${line} 100,46"/><polyline class="line" points="${line}"/></svg>`;
    return tpl.content.firstChild;
  }

  function accountCard(p) {
    const known = (state.data.profile.accounts || {})[p.id] || {};
    const now = nowOf(p.id);
    const live = now.live;
    const facts = [];
    if (live && Number.isFinite(live.likes)) facts.push([h("b", { text: fmt(live.likes) }), " j'aime"]);
    if (live && Number.isFinite(live.videos)) facts.push([h("b", { text: String(live.videos) }), p.id === "instagram" ? " publications" : " vidéos"]);
    return h(
      "article",
      { class: "acct" },
      h(
        "div",
        { class: "acct__top" },
        h("span", { class: "acct__name", text: p.name }),
        h("span", { class: "acct__handle", text: known.handle ? (known.handle.startsWith("@") ? known.handle : `@${known.handle}`) : "" }),
        known.url ? h("a", { class: "iconbtn", href: known.url, target: "_blank", rel: "noopener", "aria-label": `Ouvrir ${p.name}`, title: `Ouvrir ${p.name}` }, icon("ext")) : null,
      ),
      h("div", { class: "acct__row" }, h("span", { class: "acct__n" }, now.n == null ? "–" : `${now.approx ? "≈ " : ""}${fmt(now.n)}`, h("small", { text: "abonnés" })), deltaPill(delta(p.id, now.n)) || (Number.isFinite(now.n) ? h("span", { class: "delta", text: "suivi depuis aujourd'hui" }) : null)),
      spark(p.id, now.n),
      facts.length ? h("p", { class: "acct__facts" }, facts.map((f) => h("span", {}, f))) : null,
      live && live.error ? h("p", { class: "acct__err", text: `Page muette (${live.error})${now.stale ? ` · chiffre du ${stamp(now.stale, { time: false })}` : ""}` }) : null,
      !state.accounts && !state.accountsFailed ? h("p", { class: "acct__wait", text: "Lecture du compte…" }) : null,
    );
  }

  function rank(items) {
    const top = Math.max(1, ...items.map((x) => x.n || 0));
    return h(
      "div",
      { class: "rank" },
      items.map((x) =>
        h(
          x.onclick ? "button" : "a",
          { class: "rk", type: x.onclick ? "button" : null, onclick: x.onclick || null, href: x.href || null, target: x.href ? "_blank" : null, rel: x.href ? "noopener" : null },
          h("span", { class: `rk__img${x.tall ? " rk__img--tall" : ""}` }, x.img ? h("img", { src: x.img, alt: "", loading: "lazy", decoding: "async" }) : null),
          h("span", { class: "rk__t" }, x.tag ? h("span", { class: "kicker", text: x.tag }) : null, x.title),
          h("span", { class: `rk__n${x.good ? " is-good" : ""}`, text: x.text || fmt(x.n) }),
          h("span", { class: "rk__bar" }, h("i", { class: x.good ? "is-good" : null, style: `width:${Math.max(2, (100 * (x.n || 0)) / top).toFixed(1)}%` })),
          x.meta ? h("span", { class: "rk__m", text: x.meta }) : null,
        ),
      ),
    );
  }

  function ytLatestFor(d) {
    const latest = (state.accounts && state.accounts.accounts && state.accounts.accounts.youtube && state.accounts.accounts.youtube.latest) || [];
    const t = norm(d.post && d.post.youtube && d.post.youtube.title);
    return latest.find((v) => (d.views && d.views.youtubeId === v.id) || (t && norm(v.title) === t)) || null;
  }
  function viewsOf(d, platform) {
    if (platform === "youtube") {
      const live = ytLatestFor(d);
      if (live && Number.isFinite(live.views)) return { vues: live.views, date: "direct" };
    }
    return (d.views && d.views[platform]) || null;
  }

  /**
   * Chaque format court sur TikTok : combien sont en ligne, la médiane de ses 7 dernières sorties relevées, son meilleur.
   * Puis le pari de l'« On l'ouvre » (metrics/iterations.md) : chacun contre le dossier de 20 h du même soir.
   */
  function formatsBlock() {
    const views = (d) => (d.views && d.views.tiktok) || null;
    const rows = MENU.map((id) => FORMAT_BY_ID[id])
      .filter((f) => f.slot !== "long")
      .map((f) => {
        const films = all().filter((d) => formatOf(d) === f && !isEssaiId(d));
        const seen = films.filter((d) => firstPosted(d) && views(d)).sort((a, b) => firstPosted(b).localeCompare(firstPosted(a)));
        const last = seen.slice(0, 7).map((d) => views(d).vues).sort((a, b) => a - b);
        const best = [...seen].sort((a, b) => views(b).vues - views(a).vues)[0] || null;
        return { f, n: films.length, online: films.filter(liveSomewhere).length, median: last.length ? last[Math.floor((last.length - 1) / 2)] : null, measured: last.length, best };
      })
      .filter((r) => r.n > 0);
    if (rows.length < 2) return null;
    const table = h(
      "div",
      { class: "fmts" },
      rows.map((r) =>
        h(
          "button",
          {
            type: "button",
            class: "fmt",
            onclick: () => {
              state.format = r.f.id === "compilation" ? "long" : r.f.id;
              state.filter = "all";
              drawFilmsList();
              go("films");
            },
          },
          h("span", { class: "fmt__name" }, pluralOf(r.f), h("small", { text: `${plural(r.online, "en ligne", "en ligne")} · ${r.n}${SP}au total` })),
          h("span", { class: "fmt__n" }, r.median == null ? h("span", { class: "dash", text: "–" }) : fmt(r.median), h("small", { text: r.measured ? `médiane TikTok · ${plural(r.measured, "film")}` : "pas encore relevé" })),
          h("span", { class: "fmt__best" }, r.best ? [h("span", { class: "kicker", text: `Meilleur · ${r.best.id}` }), h("span", { class: "fmt__bt", text: `${r.best.title} · ${fmt(views(r.best).vues)}` })] : null),
        ),
      ),
    );
    // le pari de l'« On l'ouvre » : contre le dossier sorti le même soir
    const E = FORMAT_BY_ID.eclate;
    const eclates = all().filter((d) => formatOf(d) === E && !isEssaiId(d));
    let pari = null;
    if (eclates.length) {
      const pairs = eclates
        .filter((d) => liveSomewhere(d) && firstPosted(d))
        .sort((a, b) => firstPosted(b).localeCompare(firstPosted(a)))
        .map((d) => ({ d, day: firstPosted(d), twin: all().find((x) => formatOf(x).slot === "short" && firstPosted(x) === firstPosted(d)) || null }));
      pari = h(
        "div",
        { class: "pari" },
        h("p", { class: "pari__h" }, h("b", { text: `Le pari ${labelOf(E)}` }), ` : chacun contre le dossier de ${HOUR}${SP}h du même soir. Vues, partages, revisionnage, abonnés pour 1${SP}000 vues : relevés 3 jours après.`),
        pairs.length
          ? h(
              "div",
              { class: "list" },
              pairs.map(({ d, day, twin }) => {
                const a = views(d);
                const b = twin && views(twin);
                const due = addDays(day, 3);
                const ratio = a && b ? oneDecimal.format(a.vues >= b.vues ? a.vues / Math.max(1, b.vues) : b.vues / Math.max(1, a.vues)) : null;
                const verdict = ratio ? `${ratio}${SP}× ${a.vues >= b.vues ? "plus" : "moins"}` : due > today() ? `relevé ${relDay(due)}` : "à relever";
                return h(
                  "button",
                  { type: "button", class: "item pair", onclick: () => openSheet(d.dir) },
                  thumb(d),
                  h("span", { class: "item__body" }, h("span", { class: "kicker", text: `${d.id} · ${stamp(day, { time: false })}${twin ? ` · contre ${twin.id}` : " · pas de dossier ce soir-là"}` }), h("span", { class: "item__t", text: d.title })),
                  h("span", { class: "item__end" }, h("span", { class: "pair__n" }, a ? fmt(a.vues) : "–", h("small", { text: b ? `contre ${fmt(b.vues)}` : "" })), h("span", { class: `pill${a && b ? (a.vues >= b.vues ? " pill--ok" : " pill--warn") : ""}`, text: verdict })),
                );
              }),
            )
          : h("p", { class: "hint", style: "padding:0 4px" }, `Aucun ${labelOf(E)} en ligne pour l'instant : le premier relevé tombe 3 jours après sa sortie.`),
      );
    }
    return h("section", { class: "fmtsec" }, sh("Par format", "TikTok, d'après les relevés"), table, pari);
  }

  /** Le film est-il sorti en version courte sur TikTok ? La durée relevée tranche ; sans relevé, c'est la règle. */
  function wentShort(d) {
    if (!hasCuts(d) || !isLive(d, "tiktok")) return false;
    const s = d.views && d.views.tiktok && d.views.tiktok.seconds;
    return Number.isFinite(s) ? s < SHORT_MAX : true;
  }

  /** Le test des deux versions : les courtes sorties sur TikTok contre les dix films d'avant, sortis en entier. */
  function cutTestBlock() {
    const num = (d) => (formatOf(d).id === "dossier" && /^\d{3}$/.test(d.id) ? Number(d.id) : 0);
    const v = (d) => (d.views && d.views.tiktok && Number.isFinite(d.views.tiktok.vues) ? d.views.tiktok : null);
    const mid = (list) => {
      const n = list.map((d) => v(d).vues).sort((a, b) => a - b);
      const i = n.length / 2;
      return n.length ? Math.round((n[Math.ceil(i) - 1] + n[Math.floor(i)]) / 2) : null;
    };
    const before = all().filter((d) => num(d) >= CUT_TEST.before[0] && num(d) <= CUT_TEST.before[1] && v(d));
    const films = all()
      .filter((d) => (num(d) >= CUT_TEST.first[0] && num(d) <= CUT_TEST.first[1]) || wentShort(d))
      .sort((a, b) => num(a) - num(b));
    if (!films.length) return null;
    const after = films.filter((d) => wentShort(d) && v(d));
    const id3 = (n) => String(n).padStart(3, "0");
    const [b, a] = [mid(before), mid(after)];
    const box = (label, n, small) => h("div", { class: "cutstat" }, h("span", { class: "kicker", text: label }), h("b", { text: n == null ? "–" : fmt(n) }), h("small", { text: small }));
    const blind = !(state.data.caps && state.data.caps.releves);
    return h(
      "section",
      { class: "fmtsec cuttest" },
      sh("Version courte", "test en cours"),
      h("p", { class: "pari__h" }, h("b", { text: today() <= CUT_TEST.day ? `Relevé ${relDay(CUT_TEST.day) === dayLabel(CUT_TEST.day) ? `le ${dayLabel(CUT_TEST.day)}` : relDay(CUT_TEST.day)} (${CUT_TEST.day.slice(8)}/${CUT_TEST.day.slice(5, 7)}).` : `Relevé prévu le ${CUT_TEST.day.slice(8)}/${CUT_TEST.day.slice(5, 7)}.` }), " Vues TikTok : la moitié des films fait plus que ce chiffre, l'autre moitié moins. Les films d'avant sont en ligne depuis plus longtemps : c'est une tendance, pas une preuve."),
      h(
        "div",
        { class: "cutstats" },
        box("En version courte", a, after.length ? `${plural(after.length, "film relevé", "films relevés")}` : "rien de relevé encore"),
        box(`Avant · ${id3(CUT_TEST.before[0])} à ${id3(CUT_TEST.before[1])}`, b, before.length ? plural(before.length, "film relevé", "films relevés") : "pas de relevé"),
      ),
      blind ? h("p", { class: "hint", style: "padding:10px 4px 0" }, "Pour voir les vues ici, ferme la fenêtre du bureau sur le PC et relance ", h("b", { text: "publier.cmd" }), ".") : null,
      h(
        "div",
        { class: "list", style: "margin-top:12px" },
        films.map((d) => {
          const day = state.cal.dayOf.get(d.dir);
          const live = isLive(d, "tiktok");
          const x = v(d);
          const where = !live ? (day ? `prévu ${relDay(day)}` : "sans date") : wentShort(d) ? "sorti en courte" : "sorti en longue, hors du test";
          return item(d, `${d.id} · ${where}${live && holdOf(d) ? ` · ${holdOf(d).s3} % à 3 s` : ""}`, h("span", { class: "pair__n" }, x ? fmt(x.vues) : "–", h("small", { text: x ? `relevé du ${stamp(x.date, { time: false })}` : live ? "à relever" : "" })));
        }),
      ),
    );
  }

  /* L'accroche : la part des gens encore là à 3 s sur TikTok, recopiée des captures de TikTok Studio (metrics/exports). */
  const HOLD_GOAL = 65; // % à 3 s : la médiane des films à 10 k vues et plus (npm run accroches, 23/12)
  const holdOf = (d) => (d.hold && Number.isFinite(d.hold.s3) ? d.hold : null);
  /** Les films sortis sur TikTok depuis un à dix jours dont la courbe n'est pas relevée, le plus récent d'abord. */
  function missingCurves(days = 10) {
    if (!(state.data.caps && state.data.caps.hold)) return [];
    const at = (d) => postedOn(d).tiktok;
    return all()
      .filter((d) => !d.long && isLive(d, "tiktok") && typeof at(d) === "string" && !holdOf(d))
      .filter((d) => at(d).slice(0, 10) < today() && at(d).slice(0, 10) >= addDays(today(), -days))
      .sort((a, b) => at(b).localeCompare(at(a)));
  }
  function curveLine(days = 3) {
    const list = missingCurves(days);
    if (!list.length) return null;
    const rest = list.slice(1).map((d) => d.id);
    return h("div", { class: "prog curve" }, icon("chart"), h("p", {}, "Capture à envoyer dans la conversation : la courbe de rétention du ", h("b", { text: `${list[0].id} ${list[0].title}` }), ", dans TikTok Studio.", rest.length ? ` Il manque aussi : ${rest.join(", ")}.` : ""));
  }
  function holdBlock() {
    const known = all().filter(holdOf);
    if (!known.length) return null;
    const views = (d) => (d.views && d.views.tiktok && d.views.tiktok.vues) || 0;
    const row = (d) => {
      const x = holdOf(d);
      const t = thumbOf(d);
      const meta = [Number.isFinite(x.s10) ? `${x.s10} % à 10 s` : "", views(d) ? `${fmt(views(d))} vues` : ""].filter(Boolean).join(" · ");
      return { title: d.title, tag: d.id, n: x.s3, text: `${x.s3}${SP}%`, good: x.s3 >= HOLD_GOAL, img: t ? fresh(t) : null, tall: true, meta, onclick: () => openSheet(d.dir) };
    };
    const recent = [...known].sort((a, b) => (firstPosted(b) || "").localeCompare(firstPosted(a) || "")).slice(0, 5);
    const ranked = [...known].sort((a, b) => holdOf(b).s3 - holdOf(a).s3 || views(b) - views(a));
    const fold = h("details", { class: "fold", open: mem.get("holdOpen", false) ? true : null }, h("summary", {}, `Tous, du meilleur au moins bon · ${known.length}`, icon("down")), h("div", { class: "holds" }, rank(ranked.map(row))));
    fold.addEventListener("toggle", () => mem.set("holdOpen", fold.open));
    return h(
      "section",
      { class: "fmtsec" },
      sh("L'accroche", "encore là à 3 s, TikTok"),
      h("p", { class: "pari__h" }, "À viser : ", h("b", { text: `${HOLD_GOAL}${SP}% ou plus` }), ", le niveau de nos films à 10 k vues et plus. Les cinq derniers relevés :"),
      h("div", { class: "holds" }, rank(recent.map(row))),
      curveLine(10),
      fold,
    );
  }

  function drawChiffres() {
    const root = $("#chiffres");
    if (!state.data) return;
    const acc = state.accounts;
    let total = 0;
    let approx = false;
    let some = 0;
    for (const p of PLATFORMS) {
      const now = nowOf(p.id);
      if (Number.isFinite(now.n)) {
        total += now.n;
        some++;
        approx = approx || now.approx;
      }
    }
    const refresh = h("button", { type: "button", class: `iconbtn${state.accountsBusy ? " is-spin" : ""}`, "aria-label": "Relire les comptes", title: "Relire les comptes", onclick: () => loadAccounts(true) }, icon("refresh"));
    const read = acc && acc.at ? new Date(acc.at) : null;
    const sub = state.accountsFailed ? [h("span", { class: "warn", text: "Comptes injoignables" }), " pour l'instant."] : read ? `Comptes lus à ${hhmm(read)}.` : "Lecture des comptes…";

    const shorts = all().filter((d) => !d.long);
    const tt = shorts.filter((d) => d.views && d.views.tiktok).map((d) => ({ d, v: d.views.tiktok }));
    const ttDate = tt.map((x) => x.v.date).sort().pop();
    const recent = all()
      .filter((d) => /^\d/.test(d.id) && firstPosted(d) && d.views && d.views.tiktok)
      .sort((a, b) => firstPosted(b).localeCompare(firstPosted(a)))
      .slice(0, 7);
    const sorted = recent.map((d) => d.views.tiktok.vues).sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
    const ttBest = [...tt].sort((a, b) => b.v.vues - a.v.vues).slice(0, 6);
    const ig = shorts.filter((d) => d.views && d.views.instagram).map((d) => ({ d, v: d.views.instagram }));
    const igBest = [...ig].sort((a, b) => b.v.vues - a.v.vues).slice(0, 6);
    const igDate = ig.map((x) => x.v.date).sort().pop();
    const yt = (acc && acc.accounts && acc.accounts.youtube && acc.accounts.youtube.latest) || [];
    const dossierOfYt = (v) => all().find((d) => (d.views && d.views.youtubeId === v.id) || (norm(d.post && d.post.youtube && d.post.youtube.title) && norm(d.post.youtube.title) === norm(v.title)));
    const ago = (iso) => {
      const days = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
      return days <= 0 ? "aujourd'hui" : days === 1 ? "hier" : `il y a ${days}${SP}j`;
    };
    const filmRank = (list) =>
      rank(
        list.map(({ d, v }) => {
          const t = thumbOf(d);
          return { title: d.title, tag: d.id, n: v.vues, img: t ? fresh(t) : null, tall: !d.long, meta: Number.isFinite(v.likes) ? `${fmt(v.likes)} j'aime` : "", onclick: () => openSheet(d.dir) };
        }),
      );

    const profile = state.data.profile || {};
    const wasOpen = $("#chiffres details.fold") ? $("#chiffres details.fold").open : false;
    root.replaceChildren(
      vhead("Chiffres", sub, [refresh], "chiffres"),
      h("div", { class: "hero-n" }, h("div", { class: "hero-n__n", text: some ? `${approx ? "≈ " : ""}${fmt(total)}` : "…" }), h("div", { class: "hero-n__l" }, h("p", { text: "abonnés sur les trois comptes" }))),
      h("div", { class: "accts" }, PLATFORMS.map(accountCard)),
      cutTestBlock(),
      holdBlock(),
      formatsBlock(),
      h(
        "div",
        { class: "stats-cols" },
        h(
          "section",
          {},
          sh("YouTube · dernières vidéos", "en direct"),
          yt.length
            ? rank(
                yt.map((v) => {
                  const d = dossierOfYt(v);
                  return { title: v.title, tag: d ? d.id : null, n: v.views, img: `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/mqdefault.jpg`, meta: `${ago(v.published)}${Number.isFinite(v.likes) ? ` · ${fmt(v.likes)} j'aime` : ""}`, href: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}` };
                }),
              )
            : h("p", { class: "hint", style: "padding:0 4px" }, state.accountsFailed ? "La chaîne ne répond pas pour l'instant." : state.accounts ? "Le flux des vidéos YouTube n'a rien renvoyé cette fois. Réessaie avec ↻ dans quelques minutes." : "Lecture de la chaîne…"),
        ),
        h(
          "section",
          {},
          sh("TikTok · meilleurs films", ttDate ? `relevé du ${stamp(ttDate, { time: false })}` : ""),
          median != null ? h("p", { class: "hint", style: "padding:0 4px 10px" }, "Médiane des 7 derniers courts relevés : ", h("b", { text: `${fmt(median)} vues` }), ".") : null,
          ttBest.length ? filmRank(ttBest) : h("p", { class: "hint", style: "padding:0 4px" }, "Pas encore de relevé."),
          sh("Instagram · meilleurs films", igDate ? `relevé du ${stamp(igDate, { time: false })}` : ""),
          igBest.length ? filmRank(igBest) : h("p", { class: "hint", style: "padding:0 4px" }, "Pas encore de relevé."),
        ),
      ),
      h("p", { class: "note" }, "Les abonnés se lisent tout seuls sur les pages publiques (au plus tous les quarts d'heure) et se gardent jour par jour. Instagram et YouTube n'affichent qu'un arrondi, d'où le « ≈ ». Les vues film par film de TikTok et d'Instagram demandent ta connexion : elles viennent des relevés — demande-m'en un, ou envoie tes captures."),
      h(
        "details",
        { class: "fold", open: wasOpen ? true : null },
        h("summary", {}, "Profil · bios et photo", icon("down")),
        h(
          "div",
          { class: "profile" },
          profile.bio ? field("Bio TikTok", profile.bio) : null,
          profile.instagram ? field("Bio Instagram", profile.instagram) : null,
          profile.youtube ? field("Description de la chaîne YouTube", profile.youtube) : null,
          h("div", { class: "group" }, h("a", { class: "row", href: "/brand/avatar.png?dl=1", download: "avatar.png" }, h("span", { class: "row__ico" }, icon("image")), h("span", { class: "row__t", text: "Photo de profil" }), h("span", { class: "row__v" }, "PNG", icon("download")))),
        ),
      ),
    );
  }

  /* ---------------------------------------------------------------- Films */

  const FILTERS = [
    { id: "all", label: "Tous", test: () => true },
    { id: "todo", label: "À publier", test: (d) => d.ready && !fullyOnline(d) },
    { id: "sched", label: "Programmés", test: (d) => schedSomewhere(d) },
    { id: "done", label: "En ligne", test: (d) => liveSomewhere(d) },
    { id: "wip", label: "En fabrication", test: (d) => !d.ready },
  ];
  /** Le filtre de format : tous, ou un seul (les longs et les compilations vont ensemble : ce sont les vidéos YouTube). */
  const formatTest = (id) => (id === "all" ? () => true : id === "long" ? (d) => formatOf(d).slot === "long" : (d) => formatOf(d).id === id);
  const MENU = ["dossier", "eclate", "long", "compte-a-rebours", "hors-serie", "boutique"]; // l'ordre des filtres : le format du soir d'abord
  const formatChoices = () => [
    { id: "all", label: "Tous les formats" },
    ...MENU.map((id) => FORMAT_BY_ID[id])
      .filter((f) => all().some(formatTest(f.id)))
      .map((f) => ({ id: f.id, label: pluralOf(f) })),
  ];
  // « auto » : d'abord ce qui est à publier (le plus proche en tête), puis les sorties (la plus récente en tête), puis la fabrication
  const autoRank = (d) => {
    const posted = firstPosted(d);
    const day = state.cal.dayOf.get(d.dir) || "9999-99-99";
    if (d.ready && !fullyOnline(d)) return `0 ${onlineSomewhere(d) ? "0000" : day} ${two(hourOf(d))}`; // le même soir : 20 h avant 22 h
    if (posted || onlineSomewhere(d)) return `1 ${String(99999999 - Number((posted || "0000-00-00").replace(/-/g, "")))}`;
    return `2 ${day}`;
  };
  const SORTS = {
    auto: autoRank,
    film: (d) => d.id,
    date: (d) => firstPosted(d) || state.cal.dayOf.get(d.dir) || "",
    tiktok: (d) => (viewsOf(d, "tiktok") || {}).vues ?? -1,
    instagram: (d) => (viewsOf(d, "instagram") || {}).vues ?? -1,
    youtube: (d) => (viewsOf(d, "youtube") || {}).vues ?? -1,
  };

  let filmsBuilt = false;
  let searchInput = null;
  function drawFilms() {
    const root = $("#films");
    if (!filmsBuilt) {
      filmsBuilt = true;
      searchInput = h("input", { type: "search", placeholder: "Chercher un film : airbag, 031, L05…", autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "search", "aria-label": "Chercher un film" });
      const clear = h("button", { type: "button", class: "iconbtn", "aria-label": "Effacer la recherche", hidden: true }, icon("x"));
      const kbd = h("kbd", { class: "only-wide", text: "/", title: "Raccourci : /" });
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        clear.hidden = !searchInput.value;
        kbd.hidden = Boolean(searchInput.value);
        drawFilmsList();
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          searchInput.value = "";
          searchInput.dispatchEvent(new Event("input"));
          searchInput.blur();
        }
      });
      clear.addEventListener("click", () => {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
        searchInput.focus();
      });
      root.replaceChildren(
        h("div", { id: "films-head" }),
        h("div", { class: "tools" }, h("div", { class: "search" }, icon("search"), searchInput, kbd, clear), h("div", { class: "segs", id: "film-segs", role: "group", "aria-label": "Filtrer par état" }), h("div", { class: "segs segs--fmt", id: "film-fmts", role: "group", "aria-label": "Filtrer par format" })),
        h("div", { id: "film-list" }),
      );
    }
    const n = all().length;
    const on = all().filter(liveSomewhere).length;
    const sch = all().filter(schedSomewhere).length;
    const wip = all().filter((d) => !d.ready).length;
    $("#films-head").replaceChildren(vhead("Films", `${plural(n, "film")} · ${on} en ligne${sch ? ` · ${sch} programmé${sch > 1 ? "s" : ""}` : ""} · ${wip} en fabrication`, [], "films"));
    drawFilmsList();
  }

  function cellFor(d, p) {
    if (!platformsOf(d).some((x) => x.id === p.id)) return h("span", { class: "cell" }, h("span", { class: "dash", text: "—" }));
    const v = viewsOf(d, p.id);
    return h("span", { class: "cell", title: v && v.date ? (v.date === "direct" ? "en direct" : `relevé du ${stamp(v.date, { time: false })}`) : "" }, v ? fmt(v.vues) : h("span", { class: "dash", text: isOn(d, p.id) ? "en ligne" : "" }), h("i", { class: isOn(d, p.id) ? "is-on" : "" }));
  }

  function dateCell(d) {
    if (!liveSomewhere(d) && schedSomewhere(d)) return h("span", { class: "t-date is-plan", text: `Programmé ${schedLabel(firstSched(d))}` });
    const posted = firstPosted(d);
    if (posted) return h("span", { class: "t-date", text: dayLabel(posted) });
    const day = state.cal.dayOf.get(d.dir);
    if (!d.ready) return h("span", { class: "t-date is-wip", text: day ? `${cap(relDay(day))} · pas prêt` : "En fabrication" });
    if (day) return h("span", { class: "t-date is-plan", text: `Prévu ${relDay(day)}` });
    return h("span", { class: "t-date", text: onlineSomewhere(d) ? "En ligne" : "Sans date" });
  }

  function drawFilmsList() {
    const segs = $("#film-segs");
    const fmts = $("#film-fmts");
    const list = $("#film-list");
    if (!segs || !list || !state.data) return;
    const q = norm(state.query);
    const match = (d) => !q || norm(`${d.id} ${d.title} ${d.slug} ${kindOf(d)}`).includes(q);
    const choices = formatChoices();
    if (!choices.some((c) => c.id === state.format)) state.format = "all";
    const inFormat = formatTest(state.format);
    const filter = FILTERS.find((f) => f.id === state.filter) || FILTERS[0];
    // les deux rangées se comptent l'une l'autre : « À publier 4 » dans le format choisi, « On l'ouvre 1 » dans l'état choisi
    segs.replaceChildren(
      ...FILTERS.map((f) =>
        h(
          "button",
          {
            type: "button",
            class: "seg",
            "aria-pressed": String(state.filter === f.id),
            onclick: () => {
              state.filter = f.id;
              mem.set("filter", f.id);
              drawFilmsList();
            },
          },
          f.label,
          h("b", { text: String(all().filter((d) => f.test(d) && inFormat(d)).length) }),
        ),
      ),
    );
    fmts.replaceChildren(
      ...choices.map((c) =>
        h(
          "button",
          {
            type: "button",
            class: "seg seg--fmt",
            "aria-pressed": String(state.format === c.id),
            onclick: () => {
              state.format = c.id;
              mem.set("format", c.id);
              drawFilmsList();
            },
          },
          c.label,
          h("b", { text: String(all().filter((d) => filter.test(d) && formatTest(c.id)(d)).length) }),
        ),
      ),
    );
    const { key: sk, dir } = state.sort;
    const val = SORTS[sk] || SORTS.date;
    const films = all()
      .filter((d) => filter.test(d) && inFormat(d) && match(d))
      .sort((a, b) => {
        const x = val(a);
        const y = val(b);
        const c = typeof x === "number" ? x - y : String(x).localeCompare(String(y), "fr", { numeric: true });
        return c * dir || b.id.localeCompare(a.id, "fr", { numeric: true });
      });
    if (!films.length) return list.replaceChildren(h("div", { class: "empty" }, h("b", { text: "Aucun film" }), q ? `Rien ne correspond à « ${state.query} ».` : "Rien dans ce filtre."));

    const th = (k, label, right = false) =>
      h(
        "th",
        { class: right ? "r" : null, "aria-sort": sk === k ? (dir > 0 ? "ascending" : "descending") : null },
        h(
          "button",
          {
            type: "button",
            class: sk === k ? "is-sorted" : null,
            onclick: () => {
              state.sort = { key: k, dir: sk === k ? -dir : k === "film" ? 1 : -1 };
              mem.set("sort2", state.sort);
              drawFilmsList();
            },
          },
          right ? icon(sk === k && dir > 0 ? "up" : "arrowdown") : null,
          label,
          right ? null : icon(sk === k && dir > 0 ? "up" : "arrowdown"),
        ),
      );
    const table = h(
      "table",
      { class: "table only-wide" },
      h("thead", {}, h("tr", {}, h("th", { style: "width:58px" }), th("film", "Film"), th("date", "Sortie"), PLATFORMS.map((p) => th(p.id, p.name, true)))),
      h(
        "tbody",
        {},
        films.map((d) => {
          const tr = h(
            "tr",
            { tabindex: "0", "aria-label": `${d.id} ${d.title}` },
            h("td", {}, thumb(d)),
            h("td", {}, h("div", { class: "t-title", text: d.title }), h("div", { class: "t-sub", text: `${kindOf(d)} ${d.id}${wentShort(d) ? " · version courte" : ""}` })),
            h("td", {}, dateCell(d)),
            PLATFORMS.map((p) => h("td", { class: "r" }, cellFor(d, p))),
          );
          tr.addEventListener("click", () => openSheet(d.dir));
          tr.addEventListener("keydown", (e) => e.key === "Enter" && openSheet(d.dir));
          return tr;
        }),
      ),
    );
    const rows = h(
      "div",
      { class: "list frows only-narrow" },
      films.map((d) => {
        const posted = firstPosted(d);
        const day = state.cal.dayOf.get(d.dir);
        const kicker = [formatOf(d).id === "eclate" ? `${kindOf(d)} ${d.id}` : d.id, !liveSomewhere(d) && schedSomewhere(d) ? h("em", { text: ` · programmé ${schedLabel(firstSched(d))}` }) : posted ? ` · ${stamp(posted, { time: false })}${wentShort(d) ? " · courte" : ""}` : !d.ready ? h("span", { class: "warn", text: " · en fabrication" }) : day ? h("em", { text: ` · prévu ${relDay(day)}` }) : ""];
        return h(
          "button",
          { type: "button", class: "item", onclick: () => openSheet(d.dir) },
          thumb(d),
          h(
            "span",
            { class: "item__body" },
            h("span", { class: "kicker" }, kicker),
            h("span", { class: "item__t", text: d.title }),
            h(
              "span",
              { class: "frow__nums" },
              platformsOf(d).map((p) => {
                const v = viewsOf(d, p.id);
                return h("span", {}, h("i", { class: isOn(d, p.id) ? "is-on" : "" }), p.short, v ? h("b", { text: fmt(v.vues) }) : null);
              }),
            ),
          ),
          h("span", { class: "item__end" }, icon("chev")),
        );
      }),
    );
    list.replaceChildren(table, rows);
  }

  /* ---------------------------------------------------------------- squelette de chargement */

  function skeleton() {
    $("#publier").replaceChildren(
      h("div", { class: "vhead" }, h("div", { class: "skel", style: "width:180px;height:40px" })),
      h("div", { class: "film" }, h("div", { class: "skel", style: "height:220px" }), h("div", { class: "skel", style: "height:320px" })),
    );
  }

  /* ---------------------------------------------------------------- clavier (PC) */

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if (typing || viewer.open) return;
    if (/^[1-4]$/.test(e.key)) {
      if (state.sheet) closeSheet();
      go(TABS[Number(e.key) - 1]);
    } else if (e.key === "/" && !state.sheet) {
      e.preventDefault();
      go("films", { top: false });
      setTimeout(() => searchInput && searchInput.focus(), 0);
    } else if (e.key.toLowerCase() === "r" && !state.sheet) load();
  });

  /* ---------------------------------------------------------------- départ */

  const film = /^#film\/(.+)$/.exec(location.hash);
  const startTab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : mem.get("tab", "publier");
  go(film ? "publier" : startTab, { top: false });
  window.addEventListener("hashchange", () => {
    const tab = location.hash.slice(1);
    if (TABS.includes(tab) && tab !== state.tab) go(tab);
  });
  skeleton();
  paintSync();
  load().then(() => {
    if (film) openSheet(decodeURIComponent(film[1]), { push: false });
    if (state.tab === "chiffres") loadAccounts();
    else setTimeout(() => loadAccounts(), 1200);
  });

  DESK.addEventListener("change", () => state.data && drawPublier());

  // la page relit le disque du PC toute seule tant qu'elle est à l'écran
  setInterval(() => document.visibilityState === "visible" && load(), 8000);
  setInterval(() => document.visibilityState === "visible" && loadAccounts(), 15 * 60 * 1000);
  setInterval(() => state.tab === "publier" && !state.sheet && tickPublierHead(), 30 * 1000);
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && load());
})();
