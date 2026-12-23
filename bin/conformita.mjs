#!/usr/bin/env node
// Conformity tester for VUS COM portals: is this frontend using @vuscom/ui the
// way every other portal does? Run it from the portal's frontend folder:
//
//   npx vuscom-ui-conformita            # table, exit 1 only on a blocking rule
//   npx vuscom-ui-conformita --json     # the shared tester contract
//
// The rules live in conformita-regole.json next to this file: changing what
// "standard" means is editing data, not this script. Each portal runs it in
// its own test suite, so a divergence is caught by the portal's owner, not by
// someone looking at screenshots.
//
// A portal with its own page structure (Portale Segnalazioni) declares it in
// package.json: "vuscomUi": { "struttura": "propria" }. Style rules still apply.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { isCodicePortale } from "../src/brand/registroColori.js";

const QUI = dirname(fileURLToPath(import.meta.url));
const REGOLE = JSON.parse(readFileSync(join(QUI, "conformita-regole.json"), "utf8"));
const PACCHETTO = JSON.parse(readFileSync(join(QUI, "..", "package.json"), "utf8"));
const RADICE = process.cwd();
const JSON_OUT = process.argv.includes("--json");
const OFFLINE = process.argv.includes("--offline");

// --- helpers -----------------------------------------------------------------

function leggi(p) {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
}

function fileSorgente(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const nome of readdirSync(dir)) {
    if (nome === "node_modules" || nome.startsWith(".")) continue;
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) {
      // Tests may legitimately mock or assert on anything.
      if (nome === "__tests__" || nome === "test" || nome === "tests") continue;
      fileSorgente(p, out);
    } else if (/\.(jsx?|tsx?|css)$/.test(nome) && !/\.test\.|\.spec\./.test(nome)) {
      out.push(p);
    }
  }
  return out;
}

function confronta(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
}

function ultimaVersione() {
  try {
    const out = execFileSync("git", ["ls-remote", "--tags", REGOLE.repo], {
      encoding: "utf8",
      timeout: 10000,
      stdio: ["ignore", "pipe", "ignore"],
    });
    const tag = [...out.matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)].map((m) => m[1]);
    return tag.sort(confronta).at(-1) || null;
  } catch {
    return null;
  }
}

// Euclidean RGB distance (0..441). Under REGOLE.distanza_minima_colori two
// tiles read as the same colour at sidebar size (34 px) and in a browser tab;
// the threshold lives in the rules file, like every other standard.
function distanzaRgb(a, b) {
  const x = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [p, q] = [x(a), x(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
function colorePiuVicino(hex, colori) {
  let migliore = null;
  for (const [nome, colore] of Object.entries(colori)) {
    const distanza = distanzaRgb(hex, colore);
    if (!migliore || distanza < migliore.distanza) migliore = { nome, colore, distanza };
  }
  return migliore;
}

// --- the checks ------------------------------------------------------------

const pkg = JSON.parse(leggi(join(RADICE, "package.json")) || "{}");
const struttura = pkg.vuscomUi?.struttura === "propria" ? "propria" : "appshell";
const sorgenti = fileSorgente(join(RADICE, "src")).map((p) => ({ p, testo: leggi(p) || "" }));
const tutto = (re) => sorgenti.filter(({ testo }) => re.test(testo));
const rel = (p) => relative(RADICE, p);

const trovati = []; // { codice, messaggio, evidenza?, esito? }
const fonti = [];
const segnala = (codice, messaggio, evidenza, esito = "difforme") =>
  trovati.push({ codice, messaggio, evidenza, esito });

// versione
const dichiarata = (pkg.dependencies?.["@vuscom/ui"] || "").match(/v?(\d+\.\d+\.\d+)/)?.[1];
if (!dichiarata) {
  segnala("versione-minima", "@vuscom/ui non è fra le dipendenze del progetto", "package.json");
} else {
  if (confronta(dichiarata, REGOLE.versione_minima) < 0)
    segnala(
      "versione-minima",
      `@vuscom/ui ${dichiarata}: serve almeno ${REGOLE.versione_minima} (colori, guida e icona del portale)`,
      "package.json",
    );
  const ultima = OFFLINE ? null : ultimaVersione();
  if (!ultima) fonti.push("tag di vuscom-ui (rete)");
  else if (confronta(dichiarata, ultima) < 0)
    segnala("versione-ultima", `@vuscom/ui ${dichiarata}, l'ultima è ${ultima}`, "package.json");
}

const viteConfig = ["js", "ts", "mjs", "mts", "cjs", "cts"]
  .map(ext => leggi(join(RADICE, "vite.config." + ext))).find(Boolean);
// The hook returns the notice: called without using it, unsaved work would hide the new version.
if (viteConfig && (!tutto(/[={(,:]\s*useAggiornamentoVersione\s*\(/).length ||
    !/versionPlugin\s*\(|version\.json/.test(viteConfig)))
  segnala("aggiornamento-versione", "Mostra l'avviso restituito da useAggiornamentoVersione e verifica il plugin che genera version.json", "src/ e vite.config.*");

// preset + tema
const tailwind = ["tailwind.config.js", "tailwind.config.cjs", "tailwind.config.mjs", "tailwind.config.ts"]
  .map((f) => ({ f, testo: leggi(join(RADICE, f)) }))
  .find((x) => x.testo);
if (!tailwind || !tailwind.testo.includes("@vuscom/ui/preset"))
  segnala("preset", "Tailwind non usa il preset @vuscom/ui/preset", tailwind?.f || "tailwind.config.*");
if (!tutto(/@vuscom\/ui\/theme\.css/).length)
  segnala("tema-css", "nessun file importa @vuscom/ui/theme.css", "src/");

// colori
const token = new RegExp(`^\\s*--(${REGOLE.token_tema.join("|")})\\s*:`, "m");
for (const { p, testo } of sorgenti.filter(({ p }) => p.endsWith(".css")))
  if (token.test(testo)) segnala("token-ridefiniti", "il CSS del portale ridefinisce i token del tema VUS COM", rel(p));
for (const { p, testo } of sorgenti.filter(({ p }) => p.endsWith(".css"))) {
  // Only variables holding a colour: layout variables (widths, z-index) are fine.
  const colore = /^\s*(#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%)/i;
  const privati = [
    ...new Set(
      [...testo.matchAll(/^\s*--([a-z][\w-]*)\s*:([^;]*);/gm)].filter((m) => colore.test(m[2])).map((m) => m[1]),
    ),
  ].filter((n) => !REGOLE.token_tema.some((t) => new RegExp(`^(?:${t})$`).test(n)));
  if (privati.length)
    segnala(
      "palette-privata",
      `variabili di colore proprie (${privati.slice(0, 5).join(", ")}${privati.length > 5 ? "…" : ""}): usare primary/brand/success/warning/info del tema`,
      rel(p),
    );
}
if (tailwind && /\bcolors\s*:/.test(tailwind.testo))
  segnala("colori-tailwind", "tailwind.config definisce colori propri accanto al preset", tailwind.f);
const blu = tutto(new RegExp(`\\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:${REGOLE.colori_vietati.join("|")})-\\d{2,3}\\b`));
if (blu.length)
  segnala(
    "colori-cablati",
    `${blu.length} file usano ${REGOLE.colori_vietati.join("/")} cablati al posto di primary/brand`,
    blu.slice(0, 5).map(({ p }) => rel(p)).join(", "),
  );

// struttura e marchio
if (struttura === "appshell" && !tutto(/\bAppShell\b[\s\S]*@vuscom\/ui|@vuscom\/ui[\s\S]*\bAppShell\b/).length)
  segnala("app-shell", "la pagina non è montata in AppShell di @vuscom/ui (sidebar comune)", "src/");
if (struttura === "appshell" && !tutto(/\bguida\s*:/).length)
  segnala("guida-generale", "la sidebar non ha la guida generale: passare `guida` (es. \"/guida\") nelle props della sidebar di AppShell", "src/");
if (struttura === "appshell") {
  const valori = [
    ...new Set(
      sorgenti.flatMap(({ testo }) => [
        ...[...testo.matchAll(/\biconaPortale\s*:\s*["'`]([^"'`]*)["'`]/g)].map((m) => m[1]),
        ...[...testo.matchAll(/\biconaPortale\s*:\s*\{\s*colore\s*:\s*["'`]([^"'`]*)["'`]/g)].map((m) => m[1]),
      ]),
    ),
  ];
  if (!valori.length)
    segnala("icona-portale", `la sidebar non dice di che portale è: passare iconaPortale con il codice del portale (es. "vicky"): @vuscom/ui gli assegna un colore distinto da tutti gli altri`, "src/");
  for (const v of valori) {
    if (!v.startsWith("#")) {
      // Any portal code is fine: an unregistered one gets its automatic colour.
      if (!isCodicePortale(v))
        segnala("icona-portale", `iconaPortale "${v}" non è un codice di portale: serve il codice in minuscolo (es. "vicky"), il colore lo assegna @vuscom/ui da solo`, "src/");
      continue;
    }
    if (!/^#[0-9a-f]{6}$/i.test(v)) {
      segnala("icona-portale", `iconaPortale "${v}" non è un colore valido: serve #rrggbb (6 cifre esadecimali)`, "src/");
      continue;
    }
    const vicino = colorePiuVicino(v, { ...REGOLE.colori_portali, "il navy dei portali pubblici": REGOLE.navy_pubblico });
    if (vicino && vicino.distanza < REGOLE.distanza_minima_colori)
      segnala("icona-portale-vicina", `il colore ${v} è troppo vicino a ${vicino.nome} (${vicino.colore}, distanza ${Math.round(vicino.distanza)} < ${REGOLE.distanza_minima_colori}): due portali sarebbero indistinguibili; passa il codice del portale e il colore lo sceglie @vuscom/ui`, "src/");
  }
}
// altri portali (vuscom-db#89): one catalogue in @vuscom/ui, filtered by the user's access
if (struttura === "appshell" && !tutto(/\bportali\s*:/).length)
  segnala("portali-sidebar", "la sidebar non riceve `portali` (i codici a cui l'utente è abilitato, dal /me): niente tessere per passare agli altri portali", "src/");
const listeAMano = tutto(/Accedi ad altri portali/).filter(({ p }) => !/__tests__|\.test\./.test(p));
if (listeAMano.length)
  segnala("portali-a-mano", "lista «Accedi ad altri portali» scritta a mano: la mostra già LoginPage, filtrata sui permessi dell'ultimo utente", listeAMano.map(({ p }) => rel(p)).join(", "));
// "Vedi come" (conv. #537): one selector for every portal. A file that shows the
// selector's wording or defines a switcher of its own, without taking VediCome
// from the package, is a private copy.
const usaVediCome = /\bVediCome\b[\s\S]*@vuscom\/ui|@vuscom\/ui[\s\S]*\bVediCome\b/;
// Only rendered wording (JSX text or a string starting with it): comments that
// mention the "vedi come" view in prose are not a copy.
const copieVediCome = tutto(/(?:>|["'`])\s*Vedi (?:l'app |il portale )?come\b|\bfunction\s+(?:ViewAsSwitcher|VediComeMenu)\b/).filter(
  ({ testo }) => !usaVediCome.test(testo),
);
if (copieVediCome.length)
  segnala("vedi-come", "selettore «Vedi come» scritto nel portale: usare VediCome di @vuscom/ui in topbarRight (viste, attiva, onSeleziona)", copieVediCome.map(({ p }) => rel(p)).join(", "));
// Wide tables (usabilita p.12, conv. #4534): a hand-written <table> with 7+ columns
// needs the second scrollbar on top. DataTable already has it.
const COLONNE_TABELLA_LARGA = 7;
const tabelleLarghe = sorgenti.filter(({ p, testo }) => {
  if (/__tests__|\.test\./.test(p) || /\bTopScrollX\b/.test(testo)) return false;
  return [...testo.matchAll(/<table\b[\s\S]*?<\/table>/g)].some(
    (m) => (m[0].match(/<th\b/g) || []).length >= COLONNE_TABELLA_LARGA,
  );
});
if (tabelleLarghe.length)
  segnala("tabella-larga", `tabella con ${COLONNE_TABELLA_LARGA}+ colonne senza TopScrollX: usare DataTable o avvolgerla in TopScrollX di @vuscom/ui (barra di scorrimento anche in alto)`, tabelleLarghe.map(({ p }) => rel(p)).join(", "));
// Full width (Gabriele, 23/11/2026): a page wrapped in a centred column leaves
// empty margins on both sides. Narrow caps (dialogs, a login card) are fine.
// In pixels a page column starts at 768: below it is a reading or form width (#18).
const LARGA = String.raw`\bmax-w-(?:[4-7]xl|screen-\w+|\[(?:76[89]|7[7-9]\d|[89]\d\d|\d{4,})px\])`;
const COLONNA_CENTRATA = new RegExp(`className=["'\`][^"'\`]*(?:\\bmx-auto\\b[^"'\`]*${LARGA}|${LARGA}[^"'\`]*\\bmx-auto\\b)`);
const centrate = sorgenti.filter(
  ({ p, testo }) => !/__tests__|\.test\./.test(p) && COLONNA_CENTRATA.test(testo),
);
if (centrate.length)
  segnala("pagina-centrata", `${centrate.length} file mettono la pagina in una colonna centrata (mx-auto + max-w-…): togliere il limite, la pagina usa tutta la larghezza`, centrate.slice(0, 5).map(({ p }) => rel(p)).join(", "));
// Every card and every side panel folds (Gabriele, 04/12/2026): only the kit's
// Card/SidePanel/Section carry the toggle, so a hand-made card look or <aside>
// is a block that cannot fold, and the opt-out needs a written reason.
const LOOK_CARD = /<[a-z][\w-]*\b[^>]*?className=["'`]([^"'`]*)["'`]/g;
const eCard = (cls) =>
  /\bborder\b/.test(cls) &&
  /\brounded-(?:lg|xl|2xl)\b/.test(cls) &&
  /\b(?:bg-card|shadow(?:-sm)?)\b/.test(cls) &&
  !/\b(?:fixed|absolute)\b/.test(cls); // toasts, popovers, menus: overlays, not cards
// An overlay in normal flow says so with its role, before or after className (#19).
const eOverlay = (testo, da) =>
  /\brole=(?:\{\s*)?["'`](?:tooltip|listbox|menu)["'`]/.test(testo.slice(da).match(/^<[^<]*?(?<!=)>/)?.[0] ?? "");
const nonCompattabili = sorgenti.filter(({ p, testo }) => {
  if (/__tests__|\.test\./.test(p) || p.endsWith(".css")) return false;
  if (/<aside\b/.test(testo)) return true;
  if ([...testo.matchAll(LOOK_CARD)].some((m) => eCard(m[1]) && !eOverlay(testo, m.index))) return true;
  // Opt-out without a reason, or pinned open: the fold is disabled silently.
  if (/\bnotCollapsible(?:\s*=\s*(?:""|''|\{\s*(?:""|''|``|true)\s*\}))?(?=[\s/>])/.test(testo)) return true;
  return /<(?:Card|Section|SidePanel)\b[^>]*\bcollapsed=\{\s*false\s*\}/.test(testo);
});
if (nonCompattabili.length)
  segnala("card-compattabili", `${nonCompattabili.length} file hanno card o pannelli laterali che non si compattano (<aside> o aspetto da card fatti a mano, notCollapsible senza motivo, collapsed={false}): usare Card con CardHeader, SidePanel o Section di @vuscom/ui; per non compattare, notCollapsible="<motivo>"`, nonCompattabili.slice(0, 5).map(({ p }) => rel(p)).join(", "));
const icona = tutto(/\bappIcon\s*[:=]/);
if (icona.length)
  segnala("logo-proprio", "la sidebar riceve un appIcon proprio: il logo VUS COM lo mette AppShell", icona.map(({ p }) => rel(p)).join(", "));
const html = leggi(join(RADICE, "index.html")) || "";
if (/<link[^>]+rel=["'][^"']*icon/i.test(html))
  segnala("favicon-propria", "index.html dichiara una favicon propria: quella VUS COM la imposta AppShell/LoginPage", "index.html");
const loghiLogin = tutto(/<LoginPage[\s\S]*?logo(?:Light|Dark)=/);
if (loghiLogin.length)
  segnala("logo-login", "LoginPage riceve loghi propri: il marchio VUS COM è già il default", loghiLogin.map(({ p }) => rel(p)).join(", "));

// --- the contract ----------------------------------------------------------

const perCodice = Object.fromEntries(REGOLE.regole.map((r) => [r.codice, r]));
const difformita = trovati.map((t) => {
  const r = perCodice[t.codice];
  return {
    codice: t.codice,
    esito: t.esito,
    gravita: r.gravita,
    messaggio: t.messaggio,
    evidenza: t.evidenza,
    fonte: "standard portali VUS COM (@vuscom/ui)",
    intervento: "vuscom",
    da_validare: false,
  };
});
const bloccanti = difformita.filter((d) => d.gravita === "blocca");
const avvisi = difformita.filter((d) => d.gravita === "avvisa");
const incomplete = fonti.length > 0 && process.argv.includes("--collaudo");
const esito = bloccanti.length ? "bloccante" : incomplete ? "non_collaudato" : avvisi.length ? "avvisi" : "ok";
const risposta = {
  ...(!fonti.length || incomplete || bloccanti.length ? { contratto: "collaudo/1" } : {}),
  servizio: `vuscom-ui.conformita${pkg.name ? `.${pkg.name}` : ""}`,
  esito,
  collaudato: esito !== "non_collaudato",
  salto: esito === "non_collaudato" ? "Fonte non disponibile: " + fonti.join(", ") : null,
  struttura,
  regole: { versione: REGOLE.versione, totale: REGOLE.regole.length, da_validare: 0 },
  bloccanti,
  avvisi,
  fonti_non_disponibili: fonti,
  generato_il: new Date().toISOString().slice(0, 19) + "Z",
};

if (JSON_OUT) {
  console.log(JSON.stringify(risposta, null, 2));
} else {
  const segno = { non_collaudato: "NON COLLAUDATO", ok: "OK", avvisi: "AVVISI", bloccante: "BLOCCANTE" }[esito];
  console.log(`Conformità @vuscom/ui (${PACCHETTO.version}) — ${segno}`);
  for (const d of [...bloccanti, ...avvisi])
    console.log(`  [${d.gravita === "blocca" ? "BLOCCA" : "avvisa"}] ${d.codice}: ${d.messaggio}${d.evidenza ? `  (${d.evidenza})` : ""}`);
  if (fonti.length) console.log(`  non verificato: ${fonti.join(", ")}`);
}
process.exit(bloccanti.length ? 1 : 0);
