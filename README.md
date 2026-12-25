# @vuscom/ui

Design system condiviso tra i portali VUS COM: Hub Offerte, Cruscotto, Outbound,
Configuratore e Portale Segnalazioni. Tutti hanno lo stesso stile grafico, e tutti
tranne il Portale Segnalazioni anche la stessa struttura (`AppShell`). Anche ogni
portale nuovo nasce così. Lo verifica `vuscom-ui-conformita` (sotto).

Contiene solo presentazione: nessun dato, nessun endpoint, nessun segreto.
Il repo è pubblico apposta, così le build Docker dei progetti possono
installarlo senza token.

## Cosa contiene

Quattro strati, dal più piccolo al più grande:

1. **Tema** — token CSS (`theme.css`), preset Tailwind (`preset`), `useTheme`,
   `ThemeToggle`, `THEME_INIT_SCRIPT` (evita il lampo bianco al primo paint).
2. **Atomi e molecole** — i controlli di base.
3. **Organismi** — blocchi composti (tabelle, finestre, notifiche).
4. **Template** — struttura delle pagine (`AppShell`, `PageHeader`, `Section`, `LoginPage`).

Più `AppSidebar` / `normalizeNavTree` / `collectGroupIds` e gli entry `@vuscom/ui/utenti`
e `@vuscom/ui/segnalazioni` e `@vuscom/ui/grafici`.

Albero di navigazione: una foglia ha `to` (con `badge`/`badgeTone`), un gruppo a fisarmonica
`{ label, icon, children }`, una **sezione** `{ section: "Clienti segnalati", children }`:
titolo fisso maiuscolo, non richiudibile (i badge restano visibili), da compressa un divisore.
`normalizeNavTree` appiattisce i gruppi con un figlio solo, mai le sezioni; toglie entrambi se vuoti.
Tutto in italiano nei testi, `dark:` su ogni componente, niente elementi nativi
(`select`, checkbox, radio): i controlli sono propri.

### Utilità
`cn(...)` (clsx + tailwind-merge) · `formatNumero` e gli altri formattatori di
`lib/format.js` · `useTheme()` → `{ theme, setTheme, toggleTheme }`.
- **Periodi** (dalla 1.12.0, UTC, etichette it-IT): `periodOf(data, "settimana"|"mese")` → `"2026-W42"` / `"2026-10"` ·
  `periodSpan(key)` → `{ start, end }` (`end` escluso) · `periodLabel(key, { breve })` · `periodsBetween(dal, al, gran)` ·
  `isPartial(key, { from, to, now })` (tagliato dal filtro o non ancora chiuso; `now: null` ignora il calendario).
- **CSV** (dalla 1.12.0): `toCsv(rows, columns)` / `esportaCsv(nomeFile, rows, columns)` — BOM, `;`, virgola
  decimale, escape e neutralizzazione delle formule. Le colonne sono quelle di `DataTable`: valore da
  `csv(row)` → `sortAccessor` → `row[key]`, titolo da `csvHeader` → `header` stringa; `csv: false` esclude.
- **Date** `parseDataIt("4/10/2026")` → `"2026-10-04"` (`null` vuoto, `undefined` non valida) · `formatDataIt(iso)`.

### Atomi
| Componente | Props principali |
|---|---|
| `Button` | `variant` (`primary` `secondary` `outline` `ghost` `destructive` `link`), `size` (`sm` `md` `lg`), `loading`, `icon`, `iconRight`, `fullWidth`; `onAction` (operazione: se torna una promise il pulsante mostra attesa, poi esito o errore dentro di sé e torna com'era, senza toast), `actionLabels` (`{pending,success,error}`, default «Fatto»/«Riprova»), `resetAfter` (ms), `onActionError(err)`, `progress` (numero 0–100 o `true` = indeterminato: linea sul bordo basso per le operazioni lunghe). Hook `useAsyncAction({action,resetAfter,onError})` per lo stesso ciclo fuori dal pulsante |
| `IconButton` | `icon`, `label` (obbligatoria, aria), `variant`, `size` |
| `Input` / `Textarea` | `invalid`, `icon` (solo Input), `rows` (solo Textarea) + props native |
| `SessionComposer` | Per scrivere a una sessione usa `value`, `onChange(testo)`, `onSend()` (restituisci la promessa per bloccare i doppi invii), `onError`, `disabled`, `loading`, `sendLabel`, `label`, `placeholder`, `rows`. Invio va a capo. Ctrl+Invio o Cmd+Invio su Mac attiva il pulsante. |
| `useSessionSendShortcut()` | Per moduli personalizzati collega `onKeyDown` al solo campo del messaggio e `buttonRef` al pulsante della sessione con `type="button"`. Mostra `hint` sul pulsante. Mantieni i blocchi di invio sul pulsante. Mai collegare la scorciatoia al pulsante che spedisce una email. |
| `Badge` | `tone` (`neutral` `primary` `success` `warning` `danger` `info`), `dot` |
| `StatusDot` | `tone`, `label`, `pulse` |
| `Spinner` | `size` (`sm` `md` `lg`), `label` |
| `ProgressBar` | `value`, `max`, `tone`, `label`, `showValue`, `aria-label` (nome accessibile senza etichetta visibile), `labelledBy` (id dell'elemento che fa da etichetta → `aria-labelledby`) — senza nessuno dei tre il nome è «Avanzamento»; `aria-valuetext` riporta la percentuale (es. «80%») |
| `Kbd` | `children` |

### Molecole
| Componente | Props principali |
|---|---|
| `Field` | `label`, `hint`, `error`, `required`, `id`, `labelPosition` (`inside` default: l'etichetta sta dentro il campo e sale con fuoco, valore o compilazione automatica, campo alto 3.5rem; `above`: sopra) — un solo figlio. Dentro solo per `Input`, `Textarea`, `Select`; per casella, interruttore, `CampoData` resta sopra. Serve `theme.css` (regole `.vui-float`) |
| `AlertStack` | `items` (`{id,tone,title,body,dismissible}`; toni `info` grigio, `success`, `warning`, `danger` solo per le anomalie), `onDismiss(id)` (senza, la pila nasconde da sé ciò che si chiude), `className` — l'unico modo di mostrare avvisi in pagina, anche dentro moduli e tabelle |
| `DenseRow` | `status`, `label`, `description` (seconda riga sotto l'etichetta, tagliata se non ci sta), `meta`, `actions`, `selected`, `onOpen` — riga di elenco denso (32px): stato a sinistra, testo che va a capo, azioni a destra; con `onOpen` l'etichetta è il pulsante. Con `Badge size="sm"` (22px), `Button size="xs"` e `IconButton size="xs"` (24px, solo dentro righe dense) |
| `InlineEditRow` | `label`, `value`, `onSave(value)` (promise: se fallisce il campo resta aperto con quanto scritto), `suffix`, `type`, `inputMode`, `errorText` — riga etichetta/valore per le pagine di impostazioni; Invio salva, Esc annulla |
| `Select` | `value`, `onChange`, `options` (`{value,label,disabled}`), `placeholder`, `allowClear`, `disabled`, `invalid` — la lista si apre in un portal (`position: fixed`), quindi non viene tagliata da tabelle e finestre. Il pulsante è un `combobox` (la lista è etichettata da lui); da tastiera: frecce, Home/End (prima/ultima opzione abilitata), digitazione di un prefisso (buffer azzerato dopo 500 ms), Invio/Spazio, Esc |
| `Toggle` | `checked`, `onChange`, `label`, `description`, `disabled`, `id` + props extra sul pulsante (cablabile da `Field`) |
| `FileDrop` | `accept`, `maxSize` (byte), `multiple`, `disabled`, `loading` (Spinner), `error` (Alert), `onFiles(files)` (solo i file validi), `onReject([{file,motivo}])`, `label`, `buttonLabel`, `hint` — area trascina-e-rilascia più pulsante; l'input nativo è nascosto, da tastiera si usa il pulsante; gli scartati (tipo/dimensione) compaiono in un Alert |
| `Checkbox` | `checked`, `indeterminate`, `onChange`, `label`, `disabled`, `id` + props extra sul pulsante (cablabile da `Field`) |
| `Tabs` | `value`, `onChange`, `items` (`{id,label}`), `idPrefix` — con `useTabIds()` gli id sono per istanza (`ids.tab(x)`, `ids.panel(x)`); senza, restano `tab-<id>`/`panel-<id>` (helper `tabPanelId(id, idPrefix)`). `controllaPannello` (facoltativo): non indicato, la scheda attiva riceve `aria-controls` solo se nella pagina esiste un elemento con l'id del pannello, così chi non rende il pannello non ha più un riferimento rotto e chi lo rende (`role="tabpanel"` con `id={ids.panel(x)}`) lo mantiene senza cambiare nulla; `true` lo forza sempre, `false` mai. Scelto il rilevamento automatico al posto di un opt-in con default `false` perché non toglie il collegamento ai portali che già rendono il pannello |
| `SegmentedControl` | `value`, `onChange`, `options` (`{value,label,icon}`), `size` |
| `Tooltip` | `content`, `side`, `wide` |
| `InfoTip` | `children`, `label`, `side`, `wide` (va a capo; automatico per stringhe lunghe) |
| `CampoData` | `value`/`onChange` in ISO (`"YYYY-MM-DD"`, `null` = vuoto), `min`, `max`, `invalid`, `onValidita(false)` quando il testo è rifiutato (il valore resta quello di prima: il modulo non va inviato) e `onValidita(true)` quando torna buono — si scrive `gg/mm/aaaa` o si sceglie dal calendario; mai `input type=date`. `aria-describedby`, `aria-invalid` e gli altri attributi vanno all'input; con testo non valido un messaggio sr-only «Data non valida, usa il formato gg/mm/aaaa» si aggiunge a `aria-describedby` |
| `CalendarioMese` | `value`, `onChange`, `min`, `max`, `oggi` — lunedì primo, frecce/PagSu/PagGiù da tastiera |
| `ChipFiltro` | `children`, `onRemove`, `removeLabel` (etichetta accessibile del pulsante di rimozione; senza, usa il testo del chip se è una stringa) |
| `TagCombinazione` | `servizio` ("luce"/"gas" o array), `prezzo` ("Fisso" o etichetta variabile), `cliente` (Domestico, Business, Non domestico, Condominio, Altri usi; stringa o array), `placet` (bool), `className`: classificazione di offerte e documenti come tag con icona |
| `PulsanteEsportaCsv` | `nomeFile`, `rows` (array o funzione letta al clic), `columns` (di `DataTable`) |

### Organismi
| Componente | Props principali |
|---|---|
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | `interactive` (Card); `title`, `description`, `actions` (CardHeader). Dalla 1.36.0 **ogni Card con un `CardHeader` si compatta** (resta l'intestazione; pulsante «Comprimi/Espandi <titolo>» con `aria-expanded`): `collapse` (`"vertical"` predefinito \| `"horizontal"`: striscia stretta col titolo in verticale), `notCollapsible="<motivo>"` (unico modo per spegnerlo), `collapseId` (o `id`: stato ricordato per pagina in localStorage), `defaultCollapsed`, `collapsed` + `onCollapsedChange` (controllato), `store` (`{get,set}`, `null` = non ricordato). Sotto `lg` una card orizzontale parte compattata, sulla riga dell'intestazione |
| `SidePanel` (dalla 1.36.0) | `title`, `actions` + le props di Card tranne `collapse` — pannello laterale (`<aside>`) che si compatta in orizzontale; i portali non scrivono `<aside>` a mano (conformità `card-compattabili`) |
| `SidePanel` denso (opt-in) | `side="right"`: pannello a destra del contenuto, la freccia piega verso destra · `sticky`: da `lg` resta sotto l'intestazione di pagina e scorre da solo (altezza dell'intestazione in `--side-panel-top`, es. `className="[--side-panel-top:56px]"` sul contenitore) · `rail`: pulsanti a icona mostrati nella striscia compattata al posto del titolo in verticale |
| `KpiStrip` | `items` (`{id,label,value,note,state,icon,chart,active,onClick}`; `state` = success, warning, danger, info, solo se il numero dice uno stato) — numeri in un'unica fascia; con `onClick` il numero è un pulsante che filtra la pagina. Due per riga sotto `md`. Per un numero da solo c'è `KpiCard` |
| `MasterDetail` | `list`, `detail`, `open`, `onBack`, `backLabel`, `columns` (valore CSS) — lista e dettaglio affiancati; sotto `lg` il dettaglio prende il posto della lista, con il pulsante per tornare. L'altezza si dà con `className` |
| `Card fill` | la card è alta quanto la sua riga da `lg` e scorre solo `CardContent`; la riga deve avere un'altezza |
| `CardGrid` + `Card defaultSize` | griglia a dodici colonne da `lg`; ogni card prende `defaultSize` (`small`, `medium`, `large`, `wide`, `full`) o `size` controllata, `sizes` (quelle ammesse), `onSizeChange`. La persona la cambia dal pulsante «Dimensione» nell'intestazione; con `collapseId` la scelta è ricordata. Sotto `lg` una card per riga, senza pulsante |
| `StepChain` | `steps` (`{id,title,state,stateLabel,executor,trailing,duration,detail}`), `label`, `openId`, `onOpenChange` (senza `openId` si apre da sola) — i passi di un servizio e com'è andato ognuno; con `detail` il passo si apre sul posto. Per una procedura da compilare c'è `Stepper` |
| `Meter` | `value` (0-100), `label` (letta dagli screen reader), `state` (solo se il numero dice uno stato), `showValue` — quanto ce n'è, su una riga. Per un lavoro in corso c'è `ProgressBar` |
| `SplitBar` | `parts=[{label, value, tone?}]`, `label`, `size` (`sm`, `lg`), `format` — un totale diviso in parti: una barra e la legenda con numeri e quote. `tone` solo se la parte è uno stato |
| `FactList` | `items` (`{id,label,value}`) — etichetta e valore, un fatto per riga |
| `Timeline` | `items` (`{id,when,title,note,state}`) — che cosa è successo e quando, dal più recente |
| `DayTrack` | `rows` (`{id,title,description,trailing,marks,color,emptyText}`; mark = `{id,at,state,label}`, `at` in ore 0-24), `label`, `now`, `selected`, `onSelect(riga, segno?)` — la giornata ora per ora. I giri a meno di 24px diventano un pulsante solo, che apre il suo ultimo non riuscito; sotto `lg` o in una card stretta si sceglie la riga |
| `DayMarkSign` | `state`, `color` — il segno di `DayTrack` da solo, per una legenda |
| `Roadmap` | `from`, `weeks`, `today`, `rows` (`{id,title,description,color,bars,milestone}`; barra = `{id,title,from,to,state,progress,note}`), `label`, `selected`, `onSelect` — tappe nel tempo. Le barre che si sovrappongono vanno su righe diverse; in una card stretta ogni tappa ha la sua riga. Una tappa senza giorni validi o fuori periodo resta scritta sotto la traccia |
| `STATE_WORDS` | parola e colore di ogni stato dell'API (`STATE_WORDS.to_approve` → `{label:"Da approvare",state:"warning"}`): `<Badge tone={x.state}>{x.label}</Badge>` |
| `KpiCard` | `label`, `value` (`null`/`NaN` → «—»), `hint`, `delta` (`{value,label}`), `tone` (anche `info`), `icon`, `loading`, `help`, `segnala` (vedi Segnalazioni), `collapseId`, `notCollapsible` (si compatta sull'etichetta) |
| `TopScrollX` | `children`, `className`, `ariaLabel` (predefinito: «Tabella scorrevole») — contenitore a scorrimento orizzontale con una seconda barra in alto, sincronizzata con quella in fondo, visibile solo se il contenuto deborda (dalla 1.18.0). `DataTable` lo usa già; per una tabella scritta a mano avvolgila qui. Senza `ResizeObserver` misura una volta sola |
| `DataOra` | `value`, `soloData` — data e ora su due righe (giorno sopra, hh:mm sotto più chiaro, `tabular-nums`, niente secondi), trattino se vuoto o non valida (dalla 1.18.0) |
| `DataTable` | `columns` (`{key,header,cell,sortable,sortAccessor,align,width}`), `rows`, `rowKey`, `onRowClick`, `loading`, `error`, `onRetry`, `empty`, `initialSort`, `dense`, `caption`, `mobileCards` (predefinito: `false`), `className`, `segnala` (anche per colonna: `colonna.segnala`) — `error` mostra un avviso di errore e `onRetry` aggiunge «Riprova». Con `mobileCards` ogni riga diventa una Card sotto `sm`. `onRowClick` non scatta sui controlli nella cella (link, pulsanti, `[data-no-row-click]`). Colonna con `bar: true` (dalla 1.12.0): barra inline proporzionale al massimo della colonna (valore da `barValue(row)` → `sortAccessor` → `row[key]`). `pageSize` (dalla 1.15.0): paginazione dopo l'ordinamento. Dalla 1.18.0: padding cella `px-3 py-2.5`, barra di scorrimento anche in alto (`TopScrollX`) e `srOnly: true` su una colonna per la sola intestazione per screen reader (colonna azioni) | Modifica nella cella: colonne con `editable: true` (opzionali `editValue(row)` testo da modificare, `editType: "number"`) + `onCellSave({row,key,value})` (promise; se fallisce il valore resta quello di prima e il motivo compare sopra la tabella) mostrano un solo pulsante «Modifica tabella» / «Fine»: celle bloccate finché non si preme; poi clic o Invio modifica, Tab e frecce spostano, Esc annulla. Mai un pulsante per riga o per cella. |
| `MatriceCalore` | `righe` (`{id,label,valori:{[periodo]:n}}`), `periodi` (chiavi o `{key,label,parziale}`), `onRigaClick`, `formatValore`, `etichettaRighe`, `totale`, `quota`, `rigaTotali`, `caption` — intensità `sqrt(valore/massimo)` sul token `primary`; opacità massima 0,8 così il testo (`text-foreground`) resta leggibile a ogni intensità nei due temi; se è più larga dello spazio scorre anche da tastiera. Dalla 1.15.0: `scala="riga"` (ogni riga sul proprio massimo), `nd` (testo per i valori mancanti; lo zero vero resta zero), `format` per riga |
| `BarraFiltriPeriodo` | `value`/`onChange` (`{dal,al,granularita}`), `predefinito`, `onReset`, `filtri` (chip extra `{id,label,onRemove}`), `granularita`, `min`, `max`, `children` (slot dei filtri della pagina) |
| `Pagination` | `page`, `pageSize`, `total`, `onPageChange`, `className` |
| `useSort` | `useSort(rows, { initial, accessors })` — numeri e date per valore, stringhe con ordinamento numerico («9» prima di «10»), `null`/`NaN` sempre in fondo |
| `Dialog` | `open`, `onClose`, `title`, `description`, `icon`, `size`, `footer`, `closeOnBackdrop`, `closeDisabled` |
| `ConfirmDialog` | `open`, `onClose`, `onConfirm` (async), `title`, `confirmLabel`, `cancelLabel`, `tone` (`primary`/`danger`), `requireText` |
| `ToastProvider`, `useToast` | `const { toast } = useToast(); toast({ title, description, tone, duration })` — annunciati dagli screen reader (`danger` in una regione `assertive`, gli altri `polite`). I toast `danger` restano aperti senza una `duration` esplicita; il timer si ferma durante hover o focus |
| `VediCome` (dalla 1.14.0) | `viste` (`{key,label,descrizione}`; vuoto → non si vede), `attiva` (key o `null`), `onSeleziona(key \| null)`, `labelAttiva`, `nota`, `labelRipristino`, `titolo` — selettore «Vedi come» della top bar, da mettere in `topbarRight` di `AppShell`. Solo presentazione: cosa vuol dire cambiare vista lo decide il portale |
| `Alert` | **Deprecato, usare `AlertStack`.** `tone` (`info` `success` `warning` `danger`), `title`, `onClose` — stessa API, ora con la grafica della pila (sfondo pastello, info grigio) |
| `EmptyState` | `icon` (opzionale), `title`, `titleAs` (predefinito: `h3`), `description`, `action` |
| `Skeleton`, `SkeletonText`, `SkeletonCard`, `SkeletonTable` | `lines` (SkeletonText) |

### Template
| Componente | Props principali |
|---|---|
| `AppShell` | `sidebar` (props di `AppSidebar` + `nav`, `adminNav`), `topbarRight`, `azioniSidebar` (nodo, o funzione `({ compressa, chiudiMenu }) => nodo`, con `chiudiMenu()` per chiudere il menu del telefono: aperta una riga sua nel piè della sidebar sopra «Tema», compressa sopra l'interruttore; per le segnalazioni `azioniSegnalazioni`), `compattaAdOgniPagina` (ogni pagina si apre con la sidebar compressa; il pulsante — pieno, nel colore primario — la riapre solo per la pagina corrente; default spento: vale la preferenza salvata); `idContenuto` (id del `<main>`, bersaglio del link «Vai al contenuto» in cima alla pagina; default `contenuto`); il menu mobile ha `aria-expanded`/`aria-controls`, si chiude con Esc (il focus torna al burger) e a ogni cambio di pagina; va dentro un Router |
| `useSidebarCompatta(attiva = true)` | hook per le pagine che vogliono spazio (builder di report, tabelle larghe): finché almeno una pagina montata lo richiede la sidebar resta compressa, poi torna alla preferenza dell'utente. Anche il toggle durante la forzatura vale solo per quella pagina e non sovrascrive la preferenza; fuori da `AppShell` non fa nulla |
| `PageHeader` | `title`, `description`, `icon`, `help`, `helpHref`, `actions`, `tabs`, `className` |
| `Section` | `id`, `title`, `description`, `actions`, `className`; con un `title` si compatta (stato ricordato per pagina con `collapseId` o `id`; `notCollapsible="<motivo>"`, `defaultCollapsed`, `collapsed` + `onCollapsedChange`, `store`) |
| `ReimpostaPassword` | schermata «nuova password» aperta dal link email: `token` (default `?token=`), `onFatto()` (torna al login), `base`, `title`, `iconaPortale` |
| `RegistrazionePage` | schermata dell'invito (rotta `/registrazione?token=…`): `token` (default `?token=`), `onAccesso(rispostaDiLogin)` (stessa callback di successo del login), `onVaiAlLogin()` (con un link scaduto/usato/non valido non mostra nulla: lascia l'email in `sessionStorage` e chiama `onVaiAlLogin()` subito; `LoginPage` la legge da sola), `base` (default `/api/auth`), `title`, `iconaPortale`. Chiama `GET {base}/invito?token=` e `POST {base}/registrazione` |
| `LoginPage` | `title`, `subtitle`, `logoLight`, `logoDark`, `onSubmit`, `usernameLabel`, `footer`, `microsoft` (`{ onAccesso, base? }`: aggiunge «Accedi con Microsoft»), `ricordami` (checkbox «Ricordami»; `onSubmit(user, pw, ricorda)`, scelta in `localStorage.rememberMe`), `registrazione` (`true` o `{ base? }`, default `/api/auth`: riga «Registrati» / «Password dimenticata?» sotto la password; «Registrati» chiede nome, cognome ed email → `POST {base}/registrati`; dopo un link di invito scaduto/usato apre con l'email nel campo e l'avviso giallo (o «Registrazione già completata…»); se `onSubmit` rifiuta con `err.detail` (o `err.body.detail`) `{codice:"non_registrato", messaggio, login}` mostra un avviso giallo con «Rimandami l'email di registrazione» → `POST {base}/invito/rimanda` `{login}`), `recupero` (`true` o `{ base? }`, default `/api/auth`: «Password dimenticata?» + schermata, `vuscom_auth.recupero`) |

Una pagina larga chiede la sidebar compatta direttamente nel proprio componente:

```jsx
import { useSidebarCompatta } from "@vuscom/ui";

function ReportAmpio() {
  useSidebarCompatta();
  return <TabellaConMolteColonne />;
}
```

Passa `false` quando la richiesta è condizionale: `useSidebarCompatta(mostraTabella)`.

## Installazione in un'app

1. `package.json`:
   ```json
   "@vuscom/ui": "github:gabrielepanciotti-vuscom/vuscom-ui#v1.7.0"
   ```
2. `tailwind.config.js` — preset e `content` (ESM, come nei progetti Vite):
   ```js
   import preset from "@vuscom/ui/preset";

   export default {
     presets: [preset],
     content: [
       "./node_modules/@vuscom/ui/src/**/*.{js,jsx}", // ⚠️ senza questa riga le classi del pacchetto non vengono generate
       "./index.html",
       "./src/**/*.{js,jsx}",
     ],
   };
   ```
   Si scansiona `src/` (pubblicato col pacchetto), non `dist/`: è lì che le
   classi stanno scritte per intero. In CommonJS: `presets: [require("@vuscom/ui/preset")]`.
3. Entry dell'app: `import "@vuscom/ui/theme.css";`
4. `index.html`: nel `<head>`, inline, prima del bundle, il valore di
   `THEME_INIT_SCRIPT`. In un `index.html` statico (Vite) non si può importare:
   si incolla la stringa letterale di `src/theme/initScript.js` così com'è:
   ```html
   <script>try{var t=null;try{t=localStorage.getItem('theme')}catch(e){}var d=t?t==='dark':window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',!!d);}catch(e){}</script>
   ```
   Se il pacchetto cambia lo script (vedi le note di rilascio), va ricopiato.

**⚠️ Hub Offerte e Cruscotto (shadcn):** `theme.css` mette un outline globale su
`*:focus-visible`. I componenti shadcn hanno già il loro `focus:ring`, quindi lì
l'anello può apparire doppio: in migrazione, togliere uno dei due (di solito il
`ring` locale del componente shadcn).

**⚠️ Il passo 2 va in testa, non è opzionale.** Le versioni si consumano **per
tag**, mai da `main`: una modifica al pacchetto non deve cambiare una build già fatta.

```jsx
import { AppShell, PageHeader, Button, DataTable } from "@vuscom/ui";
```

## Colori e marchio VUS COM (dalla 1.5.0)

Decisi da Gabriele il 09/10/2026, dopo una 1.4.0 col magenta ovunque («sembra il sito di
un'estetista»):
- **`primary` e la scala `brand-50…950` sono il blu dei portali**, la stessa tinta del blu di
  prima. `brand-*` sostituisce `blue-*`/`indigo-*` nel codice dei portali, così il colore si
  cambia da qui e non file per file.
- **`accento` è il giallo di vuscom.it** (`#fcc72c`, il giallo «luce» del sito), con
  `accento-foreground` navy. Si usa **solo per i dettagli**, mai per sfondi, pulsanti o bordi
  di selezione (un bordo giallo sulla voce attiva della sidebar è stato provato e bocciato).
- **`bg-brand-gradient`** è la sfumatura del logo (viola → magenta → corallo): resta per il
  marchio e basta.
- `success`/`warning`/`info`/`destructive` restano semantici.

Il marchio sta nel pacchetto, quindi il portale non ha file di logo propri:
- la **sidebar** mostra la «V» VUS COM chiaro/scuro se non riceve `appIcon`, e il portale
  non deve passarlo;
- **`LoginPage`** usa il marchio «VUS COM energia vicina» se non riceve `logoLight`/`logoDark`;
- **`AppShell`** e **`LoginPage`** impostano l'icona della scheda (`useFaviconVuscom`), quindi
  `index.html` non dichiara nessuna favicon;
- per usi propri ci sono `LogoV`, `MarchioVuscom` e `LOGHI_VUSCOM`. Le immagini sono data URL
  dentro il bundle: nessun asset da copiare e nessun `.png` da risolvere nei test.

## Icona di ogni portale (dalla 1.7.0)

Il riquadro è quello originale, con la stessa V nella stessa posizione: cambia **solo il colore
dello sfondo**, uno per ogni portale interno. Vale sia nella sidebar sia nell'icona della
scheda, così i portali si distinguono a colpo d'occhio (`TESSERE_PORTALE`, immagini già pronte):

| Portale | `iconaPortale` | Sfondo |
|---|---|---|
| Hub Offerte | `offerte` | verde `#16a34a` (gestione) |
| Cruscotto | `cruscotto` | verde petrolio `#0f5c55` |
| Outbound | `outbound` | bordeaux `#7f1d1d` |
| Configuratore | `configuratore` | navy `#1b3a69`, il riquadro originale |
| Admin Data API | `dataapi` | grigio pietra `#57534e` |
| Brain Editor | `braineditor` | ambra `#b45309` |

- Il portale passa `iconaPortale` nelle props della sidebar di `AppShell`. `LoginPage` accetta
  la stessa prop, per l'icona della scheda.
- **Il colore del portale è automatico (dalla 1.20.0).** Il portale passa solo il suo codice:
  `iconaPortale: "vicky"`. I portali registrati (`COLORI_PORTALE`) tengono il loro colore;
  ogni altro codice ne riceve uno fisso, ricavato dal codice (`coloreAutomatico`, in
  `src/brand/registroColori.js`) e sempre ad almeno 60 di distanza RGB da tutti i registrati
  e dal navy pubblico. Nessun colore si sceglie più a mano; il tester accetta qualunque codice
  in minuscolo e blocca solo ciò che non è un codice né un `#rrggbb` valido.
- **Aggiungere un portale non richiede una release (dalla 1.10.0).** `iconaPortale` accetta,
  oltre alle chiavi sopra, un colore esadecimale: `iconaPortale: "#0e7490"` oppure
  `iconaPortale: { colore: "#0e7490" }`. Vale ovunque: sidebar, `LogoV portale="#0e7490"`,
  scheda del browser (`useFaviconVuscom`, `LoginPage`). La tessera si genera a runtime
  dal riquadro navy originale (stessa V, stessa posizione, solo lo sfondo cambia; mappa per
  canale, quindi i bordi sfumati restano puliti) e si ricorda per colore. Senza canvas
  (test jsdom, SSR) o con un esadecimale malformato mostra la V neutra, senza errori.
- Il tester `vuscom-ui-conformita` accetta un `#rrggbb` valido, **blocca** uno malformato
  (`icona-portale`) e **avvisa** (`icona-portale-vicina`) se è troppo vicino a un portale
  esistente o al navy pubblico (distanza RGB sotto 60, soglia in `conformita-regole.json`):
  scegliere un colore ben distinto dagli altri. Le chiavi note (`COLORI_PORTALE`) restano
  valide e invariate; ai portali già in tabella non cambia niente.
- **I portali pubblici restano sempre col navy originale** (Gabriele, 09/10): il Portale
  Segnalazioni senza voce, il Configuratore, che serve anche i clienti, col navy.

## Altri portali (dalla 1.8.0)

Un solo elenco dei portali interni (`PORTALI_INTERNI` in `src/accesso/portali.js`: nome,
indirizzo interno `*.vuscom.dev`, pubblico `*.vuscom.it` dove esiste). Nessun portale scrive
più la sua lista a mano.

- **Sotto il login** `LoginPage` mostra da sola «Accedi ad altri portali» (prop
  `altriPortali`, attiva di default): i portali dell'ultimo utente che si è collegato da quel
  browser; se non c'è nessuno da ricordare, tutti sui domini interni `*.vuscom.dev` e nessuno sui
  domini pubblici `*.vuscom.it`, dove può esserci un agente esterno o un cliente.
- **Nella sidebar** `AppShell` mostra le tessere degli altri portali a cui l'utente è
  abilitato. Il portale passa `portali` nelle props della sidebar: i codici di
  `user_progetto_ruolo` restituiti dal suo `/me`. Gli stessi codici vengono ricordati per la
  pagina di login.
- **Passaggio da un portale all'altro**: il link porta a `https://<portale>/?accedi=microsoft`.
  Lì «Accedi con Microsoft» parte da solo e, con una sessione Microsoft già aperta, si entra
  senza digitare nulla. L'identità la gestisce Entra ID, i ruoli restano in `user_progetto_ruolo`.
  Senza Microsoft (fuori rete, o finché non è attivo) la pagina di arrivo chiede il login.
- Un link resta nella zona in cui si è: da `*.vuscom.it` non si propone un portale solo interno.
- Il tester avvisa con `portali-sidebar` (sidebar senza `portali`) e `portali-a-mano` (lista
  «Accedi ad altri portali» scritta nel portale).

## Guide (dalla 1.6.0)

Ogni portale ha due livelli di guida, nello stesso posto in tutti i portali:
- **la guida generale**: un pulsante nella sidebar, accanto a «comprimi». Il portale passa
  `guida` nelle props della sidebar di `AppShell`: un path (`"/guida"`), un URL (si apre in
  una nuova scheda) o `{ href, label }`. È obbligatoria: il tester la blocca se manca;
- **la guida della pagina**: dove serve, il link «Guida» di `PageHeader` (`helpHref`), che
  porta alla sezione giusta della guida generale.

## Vedi come (dalla 1.14.0)

Il cambio vista della top bar è uno solo per tutti i portali: `VediCome` in `topbarRight` di
`AppShell`. Il componente non sa niente di ruoli e permessi: riceve le viste che l'utente può
usare (chi non può riceve `[]` e non vede niente) e chiama `onSeleziona` con la chiave scelta,
o `null` per tornare alla vista reale. Offerte ci mette il travestimento lato client del ruolo,
il Portale Segnalazioni l'ingresso nell'account demo. Il tester blocca con `vedi-come` un
selettore scritto nel portale.

```jsx
<VediCome
  viste={puoCambiare ? [{ key: "viewer", label: "Viewer", descrizione: "Sola lettura" }] : []}
  attiva={vista}
  onSeleziona={(k) => { setVista(k); location.reload(); }}
  nota="Cambia solo ciò che vedi. I permessi reali restano i tuoi."
/>
```

## Conformità: `vuscom-ui-conformita`

Un portale si allinea **da solo**, rilanciando il tester finché non dà `ok`:

```bash
cd frontend && npx vuscom-ui-conformita          # tabella; esce 1 solo se c'è un bloccante
npx vuscom-ui-conformita --json                   # contratto comune dei tester (ok | avvisi | bloccante)
```

Le regole sono dati, in `bin/conformita-regole.json`.
- **Bloccanti:** versione minima, preset, `theme.css`, token del tema ridefiniti, pagine fuori
  da `AppShell`, selettore «Vedi come» scritto nel portale (`vedi-come`).
- **Avvisi:** versione non all'ultima, palette di colori propria, colori in `tailwind.config`,
  `blue`/`indigo`/`violet`/`sky` cablati, logo, favicon o loghi di login propri.

Il traguardo è **`ok`, cioè zero avvisi**. Ogni portale lo mette nei propri test
(`"conformita": "vuscom-ui-conformita"` negli script).

Una struttura di pagina diversa si dichiara, non si deduce: in `package.json` del portale
`"vuscomUi": { "struttura": "propria" }`. Oggi vale solo per il Portale Segnalazioni, e
salta la sola regola `app-shell`: lo stile resta lo stesso.

## Testo e formattazione (regola di Gabriele, 14/12/2026)

Vale per tutto il design system (`usability-check` p. 18): categoria, stato, tipo, responsabile, priorità e
data sono un `Badge` col colore semantico, mai una frase; niente paragrafi oltre ~3 righe né elenchi lunghi di
righe tutte uguali: si raggruppa per categoria, voci corte con etichetta, il resto in `Dettagli` (chiuso, si apre al clic).

## Regole del pacchetto

- Solo presentazione: niente chiamate API, niente stato di dominio, niente segreti.
  Eccezioni dichiarate: `@vuscom/ui/utenti` (tramite il `client` dell'app) e
  `@vuscom/ui/segnalazioni` (parla col router `/api/segnalazioni` del portale).
- Un test per componente (`test/`, vitest + Testing Library).
- Nessun elemento nativo visibile (`select`, checkbox, radio): controlli custom.
- Nessun colore esadecimale nei componenti: classi semantiche (`bg-primary`, `border-border`…).
- Nessun sorgente oltre 300 righe.
- Nessun React proprio: `react`, `react-dom`, `react-router-dom`, `lucide-react` sono peer dependency.
- La 1.0.0 è additiva: `AppSidebar`, `normalizeNavTree`, `collectGroupIds` e `@vuscom/ui/utenti` non cambiano API.

## Catalogo

```bash
npm run catalogo   # vite su catalogo/ → http://localhost:3399
npx playwright install chromium
npm run test:structure  # KpiStrip, MasterDetail, Card fill, pulsanti spenti, card stretta: 1440 e 390 px, due temi
npm run test:plancia  # StepChain, DayTrack, Roadmap, CardGrid: 1440 e 390 px, due temi, axe
npm run test:axe  # WCAG 2.2 A/AA, entrambi i temi a 1440 e 390 px, overflow di main a 390 px
```

Una pagina con ogni componente, tutte le varianti e gli stati, con interruttore
chiaro/scuro. È il posto dove guardare prima di scrivere un componente nuovo.

## `AppSidebar`

`AppSidebar` non gestisce il tema né conosce le azioni delle pagine: li riceve
come slot (`themeSlot`, `footerSlot`). Normalmente la si usa tramite `AppShell`,
che le passa lo stato (collasso, gruppi aperti, menu mobile). Non importa React
come dipendenza propria — usa quello dell'app che la ospita.

Da chiuso il pannello mobile (l'`<aside>` dell'overlay) è `inert` e `aria-hidden`,
così i suoi link non entrano nel Tab né nei lettori di schermo; da aperto non ha
nessuno dei due. La prop facoltativa `idPannelloMobile` dà un `id` a quell'`<aside>`,
per l'`aria-controls` del pulsante che lo apre (`AppShell` la compila da solo). Su
desktop non cambia nulla.

## Gestione utenti (`@vuscom/ui/utenti`, dalla 0.2.0)

Pagina Utenti condivisa dai tre portali, che parla col router `/api/utenti` di
`vuscom-auth` (>= 1.1.0) montato da ogni backend. Entry separato apposta: non
importa `react-router-dom`, solo `react` e `lucide-react`, così la pagina si
può montare anche fuori da un Router.

```jsx
import { GestioneUtenti } from "@vuscom/ui/utenti";

<GestioneUtenti
  portale="cruscotto"              // "offerte" | "cruscotto" | "outbound"
  nomePortale="Cruscotto"
  client={client}                  // { get(path), post(path, body), put(path, body), del(path) }
  attore={{ id: 21, ruolo: "admin" }}
  basePath="/api/utenti"           // default
  SezioneExtra={({ utente }) => …} // facoltativa, in fondo alla finestra Modifica
/>
```

Il `client` è dell'app (porta con sé cookie/token): restituisce il JSON (o `null`
su 204) e, su errore HTTP, **lancia** un `Error` con `.status` (numero) e `.body`
(JSON già letto, o `null`). La pagina mostra `body.detail` dentro la finestra
che ha fallito, e riconosce il 409 `{detail: {codice: "esiste", utente}}` per
proporre «Dai accesso a …» invece di un errore.

La tabella è pensata stretta (dalla 1.22.0): niente colonna Username (resta nella
ricerca e nei titoli delle finestre), «Altri portali» è un solo chip «N portali» che
si apre con un click sul dettaglio portale → ruolo, «Ultimo accesso» va su due righe
(data sopra, ora sotto) e una barra di scorrimento sta anche in alto (`TopScrollX`),
così le azioni a fine riga si vedono senza scorrere.

Dalla 1.32.0 gli utenti si registrano per invito: «Nuovo utente» non ha password (email obbligatoria,
«Crea e invia invito»), la colonna Stato mostra `utente.stato` (Creato, Invito inviato con «scade il …»
da `invito_scade_il`, Invito scaduto, Registrato, Disattivato), «Rimanda invito» fa
`POST {basePath}/{id}/rimanda-invito`, «Reimposta password» fa `PUT {basePath}/{id}/password` (`{}`, il
backend manda un link) e nessuna password passa più dalla UI. In cima, se presenti, «Richieste di accesso»:
`GET {basePath}/richieste` → `[{id,email,created_at}]`, «Crea utente…» (Nuovo utente precompilato, username =
parte locale dell'email) e «Rifiuta» (`POST {basePath}/richieste/{id}/rifiuta`). La pagina non fa gating per
ruolo: «solo admin» lo decide il portale (rotta/menu), come prima.

Dalla 1.37.0 (backend vuscom-auth ≥ 2.4.0, DB con `upr_denied_20261205`) **ruoli per area**: la colonna Ruolo
mostra il ruolo effettivo con la fonte sotto («a mano», «da <area>», «da ruolo generale», «nessun accesso, a
mano»), la colonna Aree l'organigramma (generale + aree). L'azione «Ruoli e accessi» apre un pannello laterale
compattabile (`?utente=<id>` nell'URL): organigramma modificabile solo da admin/superadmin, con anteprima dei
portali toccati prima di salvare (`PUT {basePath}/{id}/organigramma`), e ruolo effettivo per portale con la regola
che lo produce. Sul portale corrente: «Imposta a mano», «Nessun accesso qui» (un «no» a mano che vince sull'area)
e «Torna al calcolo» (`DELETE {basePath}/{id}/a-mano`). `operator` entra nella scala (viewer < operator < manager).

Le regole di permesso le applica il backend; la pagina nasconde solo ciò che
l'attore non potrebbe mai fare (Disattiva/Riattiva/Elimina sotto admin, le
azioni distruttive sulla propria riga). Niente `<select>`, checkbox o radio
nativi: ruolo e interruttori sono componenti propri, con varianti `dark:`.

## Segnalazioni (`@vuscom/ui/segnalazioni`, dalla 1.1.0)

Il pulsante «Segnala un problema»: l'utente indica l'elemento che non va,
scrive cosa non torna, e la segnalazione arriva come ticket con screenshot,
ultime azioni e video delle ultime azioni. Parla col router di `vuscom-auth`
(>= 1.5.0, `crea_router_segnalazioni`) montato dal backend del portale su
`/api/segnalazioni`. Entry separato: `rrweb` (2.1.7) e `modern-screenshot`
sono dipendenze di questo entry soltanto, caricate con `import()` solo se il
portale ha le segnalazioni accese — `dist/index.js` non le nomina.

```jsx
import { AppShell } from "@vuscom/ui";
import { SegnalazioniProvider, PulsanteSegnala, segnalaAttr } from "@vuscom/ui/segnalazioni";

<SegnalazioniProvider
  endpoint="/api/segnalazioni"               // default
  configEndpoint="/api/segnalazioni/config"  // default
  durataVideoSec={30}                        // default; vince quello del config
  mascheraDefault={false}                    // default; true = «Maschera i dati» parte accesa
>
  <AppShell sidebar={…} azioniSidebar={azioniSegnalazioni}>
    <KpiCard label="Clienti attivi" value={n}
      segnala={{ tipo: "kpi", id: "kpi_clienti_attivi", nome: "Clienti attivi",
                 contesto: { periodo: "2026-09" } }} />
    <div {...segnalaAttr({ tipo: "grafico", id: "trend", nome: "Trend mensile" })}>…</div>
  </AppShell>
</SegnalazioniProvider>
```

| Pezzo | Cosa fa |
|---|---|
| `SegnalazioniProvider` | Chiede `GET {configEndpoint}` (con i cookie). Se `abilitato` è `false` o la chiamata fallisce non monta nulla e non registra nulla. Altrimenti tiene il registro delle ultime **200** azioni (cambi pagina, click, richieste `fetch`/XHR con metodo, percorso senza query, stato e durata — **mai i corpi** —, `console.error`, eccezioni) e la registrazione rrweb degli ultimi `durata_video_sec` secondi, solo in memoria. **`getToken`** (`() => string | null`): per i portali che autenticano con l'header `Authorization` (Cruscotto, Hub Offerte) — ogni chiamata del widget porta `Bearer <token>`. Senza, `/config` risponde 401, il pulsante resta nascosto e in console compare un avviso. **`pubblico`** (modalità anonima per la pagina di accesso, dalla 1.31.0): niente token né cookie, niente mirino, registro azioni e video; il pulsante compare solo se `GET {configEndpoint}` (senza auth) risponde `abilitato && pubblico`; il modulo chiede email (obbligatoria) e nome, nasconde Problema/Evolutiva e il video, ha un campo honeypot nascosto, e invia a `POST {endpoint}/pubblica` (stesso `report` + campi multipart `email`, `nome`, `sito_web`, nessun `Authorization`; 429 → «Troppe segnalazioni…»). Uso: `<SegnalazioniProvider pubblico><PulsanteSegnala /></SegnalazioniProvider>` in `Login.jsx`. Props extra: `fetchImpl` (solo per i test). |
| `PulsanteSegnala` | `etichetta` cambia testo e nome accessibile. Il valore predefinito è «Segnala un problema». Per Area clienti usare `azioniSidebar={props => azioniSegnalazioni({ ...props, etichetta: "Segnala o proponi" })}`. `compatto` (solo icona). Non rende nulla se il provider è spento o assente. |
| `useSegnalazioni()` | `{ abilitato, apri(), stato }` — `stato`: `inattivo` · `mirino` · `cattura` · `modale`. |
| `segnalaAttr({tipo, id, nome, contesto})` | Le props `data-segnala` (JSON) da spargere su un elemento. Nessuno scrive il JSON a mano. `tipo` è un vocabolario aperto (`kpi`, `grafico`, `tabella`, `colonna`, `campo`, `parametro`, `export`…) con cui TicketManager sceglie la categoria. |
| `mascheraEventi`, `mascheraDom`, `mascheraAzioni`, `PRIVATO` | Le funzioni pure di maschera, esportate per i test dei portali. |

Il flusso: pulsante → **mirino** (l'elemento sotto il puntatore si evidenzia,
click = sceglie, `Esc` = annulla, «Segnala senza elemento» per i problemi
generali; si risale al primo antenato con `data-segnala`, altrimenti si
salvano testo ≤ 200 caratteri, percorso CSS breve e rettangolo) → screenshot →
**finestra** con commento obbligatorio (1–5000), «Allega il video delle ultime
azioni» (attivo di default) e «Maschera i dati» (spenta di default, `mascheraDefault`
la riaccende), anteprima dello
screenshot. L'id della segnalazione nasce all'apertura e si riusa a ogni
«Riprova»: un 503 seguito da un nuovo invio non crea due ticket.

**Privacy.** «Maschera i dati» parte **spenta** (dalla 1.8.2; un portale che tratta
dati sensibili passa `mascheraDefault` al provider e parte accesa). Si applica all'invio a screenshot, video e
testo dei click: restano struttura, colori e posizioni. Gli elementi `PRIVATO`
(`[data-segnala-privato]`, `input[type="password"]`) sono mascherati **sempre**,
anche con la maschera spenta. Pulsante e mirino portano `data-segnala-ignora`:
fuori da video, screenshot e registro; la finestra si apre dopo che screenshot,
video e registro sono già stati congelati. Con la maschera
accesa anche `page_url` perde la query string.

**Errori.** `503 {riprova: true}` o rete giù → «Non sono riuscito a inviarla.
Riprova.» con la bozza intatta. `503 {riprova: false}` → «Segnalazione non
disponibile al momento», bozza intatta, nessun «Riprova». `413`/`422` → il
messaggio nella finestra. Successo → notifica «Segnalazione #N inviata» con il
link al ticket. Il video si tronca (dall'inizio, a checkpoint interi) per
restare nei 4 MB per allegato e 5 MB in tutto.

## Grafici (`@vuscom/ui/grafici`, dalla 1.12.0)

```bash
npm install chart.js@4.4.1   # peer opzionale: serve solo a chi importa questo entry
```

```jsx
import { GraficoBarre } from "@vuscom/ui/grafici";

<GraficoBarre
  periodi={[{ key: "2026-09" }, { key: "2026-10", parziale: true }]}
  serie={[{ id: "ok", label: "Accettate", valori: { "2026-09": 10, "2026-10": 4 } }]}
  titolo="Esiti per mese"          // nome accessibile; i numeri vanno anche in una tabella sr-only
  onPeriodoClick={(key) => {}}
/>
```

Barre impilate (`impilate={false}` affiancate), legenda cliccabile, tooltip con titolo del periodo e totale
delle serie visibili, asterisco sui periodi parziali. I colori vengono dai token `--chart-1…8` (una serie può
fissarne uno con `tono: 1…8`) e seguono il tema chiaro/scuro dal vivo. `configGraficoBarre` è la
configurazione Chart.js pura, `coloriTema()` legge i token.

### Kit dashboard (life-private#522)

Regola: grigio per tutto, rosso (`destructive`) solo sull'anomalia, `primary` per «oggi» e per le linee degli stock.
Gas arancione (`--gas`, `bg-gas`) e luce gialla (`--luce`, `bg-luce`) solo dove gas e luce stanno affiancati
(torta, legende, quadratini `Campione`, bande dell'andamento). I grafici stanno sempre a destra o sotto i numeri.
Regole delle dashboard (skill `ui-mockup-review`, `usability-check`, `dev-task`; change set `2026-12-08-dashboards` e
`2026-12-09-dashboards`): prima la decisione che la dashboard aiuta a prendere; in cima ciò che richiede un intervento; i
pulsanti di una riga stanno a destra della riga, anche sul telefono (il testo va a capo nella sua colonna: `RigaProblema`
lo fa); ogni numero ha la sua ⓘ `Provenienza` ed è controllato a campione sul database prima del rilascio; per i flussi con
entrate e uscite il saldo per mese (`SaldoPerPeriodo`) con le viste Completo / Luce / Gas.
Ogni segno (barra, punto, spicchio) mostra il dato al passaggio, col tasto Tab e al tocco: un solo tooltip
(`SuggerimentoDato`), aperto uno alla volta. Stock (clienti, forniture) → linea; flussi del mese → barre con la media 12 mesi tratteggiata.
Catalogo: `npm run catalogo`, poi `/?kit` (numeri inventati del mockup del Cruscotto, v9).

| Componente | Entry | Cosa fa |
|---|---|---|
| `MetricaPrincipale` | principale | numero in testa, chip `variazione` col paragone obbligatorio, `resta` (testo o blocco), `secondo` numero affiancato se c'è spazio, `grafico` grande a destra, ⓘ `provenienza` |
| `EntrateUscite` | principale | sotto un saldo: entrate (freccia verde) e uscite (freccia rossa), totale e voci per tipo, mai a capo |
| `KpiCard` `grafico=` `dettaglio=` `attenzione` | principale | riquadro: confronto sulla riga del valore, `dettaglio` sotto, grafico in basso a tutta larghezza |
| `SuggerimentoDato`, `useSuggerimentoDato` | principale | il tooltip del kit: titolo, righe etichetta/valore, sottotitoli («Per processo») |
| `Campione` | principale | quadratino gas/luce prima di un'etichetta |
| `RigaProblema` | principale | frase + azione pronta (`azione.risultato` rotola al passaggio) + «Traccia la causa» |
| `Provenienza` | principale | ⓘ → fonte, ora, dati inclusi, interrogazione; Esc chiude |
| `VisteGrafico` | principale | selettore a parole fra viste dello stesso dato, `chiaveHash` → `#chiave=vista` |
| `CardHeader`/`Section` `riassunto=` | principale | chip a destra solo da chiusi (`tono` gas/luce), al posto delle azioni |
| `Button` `risultato=` | principale | l'etichetta rotola a ciò che si ottiene (hover e focus; movimento ridotto: niente spostamento) |
| `TabellaGrafico`, `TabellaDati` | principale | «Mostra la tabella» sotto ogni grafico |
| `GraficoPeriodo` | grafici | chart.js: pieni i periodi chiusi, tratteggiata la stima, «oggi», media tratteggiata, anomalia; tooltip del kit (`dettaglio`, `parole.valore`/`scarto`); ← →; valori negativi sotto lo zero, `tono` luce/gas, `p.attenzione` in rosso, `riferimento.allarme: false` per una media che non allarma |
| `SaldoPerPeriodo` | grafici | saldo per mese = entrate − uscite, barre sopra e sotto lo zero, media degli ultimi `mediaSu` mesi tratteggiata, viste a parole (Completo / Luce / Gas, `tono` per vista), `chiaveHash` nell'URL, tooltip con entrate e uscite; `saldoPeriodi()` per i soli calcoli |
| `BandeAndamento` | grafici | andamento in testa: totale, gas, luce in bande impilate, ognuna con la sua scala e il valore finale. Un valore `null` interrompe la linea; `vuoti=[{da, a, nome}]` colora quei periodi e dice perché |
| `MiniLinea` | grafici | stock: linea, ogni periodo scritto sotto, valore attuale sul punto finale |
| `MiniBarre` | grafici | flusso del mese: barre grigie, rosso su `anomale`, `media` tratteggiata scritta, mesi sotto |
| `TortaQuote` | grafici | quote gas/luce: conteggio grande, «gas · 78%» sotto, torta a destra; `compatta` per la testa |
| `RighePerVoce`, `Imbuto` | grafici | righe per voce (SVG), imbuto (HTML) |
| `MiniCiambella`, `Sparkline adatta` | grafici | grafici piccoli (fuori dal kit del Cruscotto) |

```jsx
<VisteGrafico titolo="Uscite per mese" chiaveHash="uscite"
  viste={[{ value: "colonne", label: "Colonne", render: () => (
    <GraficoPeriodo periodi={[{ label: "nov", valore: 452 }, { label: "dic", valore: 470, stima: true }]}
      riferimento={{ valore: 375, label: "media 12 mesi" }} oggi={{ dopo: "nov", label: "oggi" }}
      anomalia={{ da: "nov", testo: "sopra la media" }} titolo="Uscite per mese" />) }]}
  sotto={<RigaProblema messaggio="…" azione={{ label: "Apri le uscite", risultato: "310 forniture" }} onTraccia={() => {}} />}
/>

<SaldoPerPeriodo titolo="Saldo per mese" chiaveHash="saldo" oggi={{ dopo: "nov", label: "oggi" }}
  viste={[
    { value: "completo", label: "Completo", periodi: [{ label: "ott", entrate: 610, uscite: 420 }, { label: "nov", entrate: 642, uscite: 452 }] },
    { value: "luce", label: "Luce", tono: "luce", periodi: [/* … */] },
    { value: "gas", label: "Gas", tono: "gas", periodi: [/* … */] },
  ]} />
```

### `PaginaReportCampagna` (dalla 1.15.0)

La pagina Report delle campagne, identica su ogni portale (modello: il report Euris). Non fa fetch:
riceve le foto già lette dal portale.

```jsx
import { PaginaReportCampagna } from "@vuscom/ui/grafici";

<PaginaReportCampagna
  campagne={[{ id: "bonus_50", label: "Bonus 50" }, { id: "segnalatori", label: "Segnalatori" }]}
  campagna={scelta}                  // opzionale: controllata, con onCampagnaChange il portale ricarica
  onCampagnaChange={setScelta}
  righe={snapshot}                   // [{ data_riferimento, mensile, forniture_attive, storni, maturati,
                                     //    costo, margine, guadagno_netto, indicatori, dettaglio, campagna? }]
  caricando={caricando}
  errore={errore}
  azioni={<PulsanteGuida … />}       // slot a destra del titolo
/>
```

- **Intestazione**: tab «Campagna», nome della campagna come titolo, «Situazione al gg/mm/aaaa».
- **Tessere**: metriche e indicatori nella stessa griglia (`TesseraKpi`, stessa altezza), delta rispetto
  all'ultima foto mensile e `Sparkline` sulle foto di fine mese. `null` → «n.d.», mai zero.
- **Filtri** (`FiltriReport`): dal/al e settimana/mese in una riga, valgono per andamento, storico e matrice.
- **Andamento**: barre impilate (forniture attive, storni, maturati) = stato all'ultima foto del periodo.
  Con meno di 2 periodi niente grafico: «Storico in costruzione, prima foto mensile il 1/11».
- **Storico**: `DataTable` ordinabile, barre inline, 10 righe per pagina, «Solo foto mensili», Esporta CSV.
- **Variazioni per periodo**: matrice di calore periodo × indicatore delle differenze fra foto consecutive,
  scala per riga, totale = variazione netta; compare da 3 periodi.

Righe con il campo `campagna` vengono filtrate su quella scelta; senza, sono tutte della campagna scelta.
`etichetteIndicatori` (`{chiave: "Etichetta"}`) e `formatiIndicatori` (`{chiave: "euro"|"numero"}`)
correggono le etichette e l'unità degli indicatori (di default `bonus_*`, `costo*`, `margine*` sono euro).

## Editor dei template email (`@vuscom/ui/email`, dalla 1.23.0)

```jsx
import { EmailTemplateEditor } from "@vuscom/ui/email";

<EmailTemplateEditor
  value={template}            // JSON v1: { version: 1, subject, blocks: [...] }
  onChange={setTemplate}      // riceve sempre un oggetto nuovo
  catalog={{ variables: [{ name, label }], dataBlocks: [{ name, label, description, kind }] }}
  preview={{ subject, html, parts }}   // dal backend: parts[block.id] = HTML dei blocchi dati
  toolbar={<ScegliPratica />} // slot nella barra in alto (opzionale)
  onSendTest={() => {}}       // mostra «Prova a me» (opzionale)
  sourceLabel="Hub"           // «Calcolato da Hub» sui blocchi dati (default «progetto»)
/>
```

Tre colonne: palette (blocchi base, blocchi dati del progetto, variabili), email con barra del blocco
(trascina, su, giù, duplica, elimina) e proprietà del blocco scelto, compresi «Mostra solo se»
(`show_if`) e «Se i dati mancano» (`missing`). Nei testi `{{nome}}` è un'etichetta non modificabile e
si salva com'è; il testo ricco tiene solo `b i a br span[data-tone]`. «Anteprima» mostra
`preview.html` in un iframe `sandbox=""` largo 640 o 375 px. Il blocco `html` dei template vecchi si
vede ma non si offre.

Dalla 1.25.0: blocco `code` «Dettaglio tecnico» (`{ type: "code", id, text }`, riquadro monospace per errori e log,
testo semplice su più righe modificato nel pannello delle proprietà) e `footer.style` (`"full"` di default e omesso,
oppure `"short"`: logo e nome del portale, senza banner né privacy) scelto nelle proprietà del piè di pagina. Il progetto mette pagina, Salva e scelta dei dati di prova.

## Sviluppo e versionamento

```bash
npm install
npm test           # vitest
npm run build      # esbuild -> dist/ (a mano, prima del commit di rilascio)
npm run catalogo   # catalogo visivo
```

`dist/` è versionato: chi installa da GitHub lo riceve già costruito. Per
questo non c'è uno script `prepare`: con `prepare`, ogni installazione da git
scaricherebbe tutte le devDependencies (in ogni build Docker dei consumatori).
`sideEffects: ["*.css"]` lascia al bundler il tree-shaking di tutto il resto. Si rilascia
con un tag `vMAJOR.MINOR.PATCH` su `main`; i progetti si aggiornano cambiando il tag.

## Accedi con Microsoft

`AccessoMicrosoft` (e la prop `microsoft` di `LoginPage`) è il lato frontend di
`vuscom_auth.entra` (vuscom-auth ≥ 1.8.0, router montato su `/api/auth/microsoft`).

```jsx
<AccessoMicrosoft onAccesso={(risposta) => salvaSessione(risposta)} />
// Per una pagina con il solo accesso Microsoft:
<AccessoMicrosoft onAccesso={(risposta) => salvaSessione(risposta)} separatore={false} />
// oppure
<LoginPage title="Cruscotto" onSubmit={login} microsoft={{ onAccesso: salvaSessione }} />
```

- Chiede `GET /disponibile`: fuori dalla rete VUS COM (o backend senza config) **non rende
  niente**. Nessuna risposta = nessun pulsante.
- Il pulsante porta a `GET /login`; al ritorno legge `#microsoft=<biglietto>` dal frammento, lo
  **toglie subito dall'URL** e chiama `POST /scambia`.
- `onAccesso(risposta)` riceve **la stessa risposta del login con password** del portale: la
  salva come già fa (token, utente, `must_change_password`…) e naviga.
- **Ritorno al link di partenza**: il giro da Microsoft ricarica la pagina. Il kit ricorda il link
  con cui la persona era arrivata; dopo il salvataggio della sessione il portale naviga con
  `navigate(destinazioneLogin() ?? "/")`. Vale per ogni login, va chiamata una volta sola nella
  callback (non durante il render) e restituisce solo percorsi interni al portale, mai `/login`,
  la home o un link con `token`.
- `#microsoft_errore=<codice>` → messaggio in italiano (`MESSAGGI_ERRORE_MICROSOFT`), mostrato
  anche fuori rete.
- `AccessoMicrosoft` accetta `separatore` (predefinito `true`): impostalo a `false` quando
  Microsoft è l'unico metodo di accesso, per non mostrare «oppure» senza un'alternativa.
- `useAccessoMicrosoft({ base, onAccesso })` → `{ disponibile, inCorso, errore, accedi }` per chi
  vuole un aspetto diverso.

## Sessione VUS COM unica (dalla 1.24.0)

Lato frontend di `vuscom_auth.sso` (vuscom-auth 1.19.0): login una volta, dentro in tutti i
portali `*.vuscom.dev` per mesi. Il backend monta `crea_router_sso` su `/api/auth/sso`.

```jsx
import { useSessioneVuscom, scambiaSessioneVuscom, esciSessioneVuscom } from "@vuscom/ui";

// 1. all'avvio, prima del form di login
const { verificando } = useSessioneVuscom({ autenticato: !!token, onAccesso: salvaSessione });
if (verificando) return <Caricamento />;

// 2. nel client API, su un 401: riprova una volta con la sessione VUS COM
const dati = await scambiaSessioneVuscom();      // null = vai al login
if (dati) { salvaSessione(dati); return riprova(); }

// 3. al logout del portale
await esciSessioneVuscom();
```

- `onAccesso` riceve la stessa risposta del login con password: salvala allo stesso modo.
- Più 401 insieme condividono un solo scambio.
- `null` copre 401 (nessuna sessione), 403 (nessun accesso a questo portale) e rete giù.
