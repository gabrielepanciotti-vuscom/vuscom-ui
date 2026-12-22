import { useEffect, useRef, useState } from "react";
import { LogoV } from "./brand/Brand.jsx";
import PulsanteGuida from "./PulsanteGuida.jsx";
import PortaliSidebar from "./accesso/PortaliSidebar.jsx";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import useSidebarItems from "./useSidebarItems.jsx";
import SidebarUserMenu from "./SidebarUserMenu.jsx";

/**
 * Sidebar applicativa condivisa tra i frontend VUS COM.
 *
 * Navigazione a due livelli: le foglie hanno `to`, i gruppi hanno `children[]`
 * e si aprono a fisarmonica. Da compressa (60px) i gruppi diventano icone con
 * un popout al passaggio del mouse, così nessuna voce resta irraggiungibile.
 * Una sezione (`{ section: "Titolo", children }`) è invece un titolo fisso sopra
 * un blocco di voci: non si chiude, quindi i badge restano visibili; da compressa
 * diventa un divisore sottile.
 *
 * Il tema e le azioni di pagina entrano come slot (`themeSlot`, `footerSlot`)
 * invece che come dipendenze: il pacchetto non deve sapere come ogni app
 * gestisce il tema, e soprattutto non deve portarsi dietro un secondo React.
 *
 * Props principali:
 *  - mainTree[], adminTree[]: alberi già normalizzati (vedi normalizeNavTree)
 *  - expandedGroups: Set<string> degli id gruppo aperti · onToggleGroup(id)
 *  - collapsed / onToggleCollapse: modalità stretta
 *  - isOpen / onClose: overlay mobile. Da chiuso il pannello e' `inert` e `aria-hidden`,
 *    quindi i suoi link non entrano nel Tab ne' nei lettori di schermo.
 *  - idPannelloMobile: id dell'<aside> del pannello mobile, per l'`aria-controls` del
 *    pulsante che lo apre (AppShell lo genera con useId).
 *  - iconaPortale: il codice del portale ("outbound", "vicky"…): i portali registrati in
 *    COLORI_PORTALE hanno il loro colore, ogni altro codice uno automatico e distinto
 *    (registroColori.js). Ancora accettato, ma sconsigliato: un colore esadecimale
 *    ("#0e7490" / { colore: "#0e7490" }, tessera generata a runtime, nessuna release):
 *    la V sul colore del portale, in sidebar e nella scheda del browser.
 *  - portali: codici dei portali a cui l'utente e' abilitato (dal /me del portale):
 *    tessere degli altri portali in fondo alla sidebar, ricordate per la pagina di login.
 *  - portaliRichiudibili: se la sezione «Altri portali» si può chiudere per fare
 *    spazio alle voci del menu (default: sì).
 *  - guida: guida generale del portale ("/guida", URL, o { href, label }): pulsante
 *    accanto a «comprimi». Obbligatoria per il tester di conformità.
 *  - headerSlot: nodo sotto l'intestazione (marchio e nome), solo a sidebar aperta:
 *    per un controllo che vale per tutta l'app, come il filtro del tipo di compenso.
 *  - le foglie possono avere `badge` (numero: cerchietto in fondo alla riga, o sull'icona
 *    da compressa; 0 o assente = niente) e `badgeTone` ("red" default, "amber", "neutral").
 *  - `to` può portare una query (`/dashboard?tab=leads`): la voce è attiva quando il
 *    percorso coincide e ogni parametro della voce è presente nell'indirizzo corrente.
 *  - navClassName: classi extra sulla <nav> scrollabile. Serve alle utility che
 *    il pacchetto non puo' dichiarare, perche' vivono nel CSS dell'app che lo
 *    ospita (es. `scrollbar-thin` in Hub Offerte): il pacchetto non sa quali
 *    esistano, quindi le riceve invece di indovinarle.
 */
export default function AppSidebar({
  appName = "App",
  appSubtitle = "",
  appIcon,
  mainTree = [],
  adminTree = [],
  expandedGroups,
  onToggleGroup,
  user,
  onOpenProfile,
  onLogout,
  userMenuExtras = [],
  isOpen,
  onClose,
  idPannelloMobile,
  collapsed = false,
  onToggleCollapse,
  themeSlot,
  footerSlot,
  headerSlot,
  navClassName = "",
  guida,
  iconaPortale,
  portali,
  portaliRichiudibili = true,
}) {
  const renderItem = useSidebarItems({ expandedGroups, onToggleGroup, onClose });
  const [showUserMenu, setShowUserMenu] = useState(false);
  const pannelloMobileRef = useRef(null);

  // `inert` va messo a mano: React 18 non conosce l'attributo e React 19 lo
  // vuole booleano, quindi la prop JSX non e' portabile tra le due versioni.
  useEffect(() => {
    const pannello = pannelloMobileRef.current;
    if (!pannello) return;
    if (isOpen) pannello.removeAttribute("inert");
    else pannello.setAttribute("inert", "");
  }, [isOpen]);

  useEffect(() => {
    // La sidebar viene renderizzata due volte (desktop + overlay mobile), quindi
    // un ref singolo non basta: si riconosce il "dentro" dall'attributo dati.
    function handleClickOutside(e) {
      if (!e.target.closest?.("[data-user-menu]")) setShowUserMenu(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const buildSidebar = (isCollapsed, showCollapseButton) => (
    <div
      className={`flex flex-col h-full bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:to-slate-800 border-r border-gray-200 dark:border-white/[0.06] shadow-[2px_0_12px_rgba(0,0,0,0.04)] dark:shadow-none transition-[width] duration-200 ease-out ${
        isCollapsed ? "w-[60px]" : "w-60"
      }`}
    >
      <div
        className={`flex items-center border-b border-gray-100 dark:border-white/[0.06] ${
          isCollapsed ? "flex-col gap-2 py-3 px-2" : "gap-2.5 px-4 pt-5 pb-4"
        }`}
      >
        {/* No appIcon = the official V: a portal never shows a home-made logo. */}
        <div className="flex-shrink-0">{appIcon ?? <LogoV portale={iconaPortale} />}</div>
        {!isCollapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-slate-900 dark:text-slate-100 text-[13px] font-bold leading-tight truncate">
              {appName}
            </div>
            {appSubtitle && (
              <div className="text-slate-500 dark:text-slate-400 text-[11px] tracking-wide truncate">
                {appSubtitle}
              </div>
            )}
          </div>
        )}
        <PulsanteGuida guida={guida} compressa={isCollapsed} />
        {showCollapseButton && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Espandi menu" : "Comprimi menu"}
            // Collapsed, the reopen button is the only way back to the labels:
            // a filled primary button, not a grey icon lost in the header.
            className={
              isCollapsed
                ? "flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25 hover:brightness-110 hover:shadow-lg active:scale-95 focus-visible:outline-none focus-visible:ring-4 transition-all"
                : "flex items-center justify-center w-7 h-7 rounded-md text-slate-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
            }
            title={isCollapsed ? "Espandi menu" : "Comprimi menu"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {headerSlot && !isCollapsed && (
        <div className="border-b border-gray-100 px-4 py-3 dark:border-white/[0.06]">
          {headerSlot}
        </div>
      )}

      <nav
        className={`flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-2 ${navClassName}`.trim()}
      >
        {mainTree.map((item) => renderItem(item, isCollapsed))}

        {adminTree.length > 0 && (
          <>
            <div
              className={`mt-4 mb-2 ${isCollapsed ? "px-0 flex justify-center" : "px-2.5"}`}
            >
              <div
                className={`border-t border-slate-200 dark:border-white/[0.08] ${isCollapsed ? "w-6" : "w-full"}`}
              />
            </div>
            {adminTree.map((item) => renderItem(item, isCollapsed))}
          </>
        )}
      </nav>

      <div
        className={`border-t border-gray-100 dark:border-white/[0.06] space-y-2 ${isCollapsed ? "px-2 py-3" : "px-4 py-3"}`}
      >
        {/* Azioni di pagina (es. "Aggiorna Dati"): non hanno senso da compressa. */}
        {!isCollapsed && footerSlot}

        <PortaliSidebar
          corrente={iconaPortale}
          codici={portali}
          compressa={isCollapsed}
          richiudibile={portaliRichiudibili}
        />

        {themeSlot &&
          (isCollapsed ? (
            <div className="flex justify-center">{themeSlot}</div>
          ) : (
            <div className="flex items-center justify-between px-2 py-1.5 bg-gray-50 dark:bg-white/[0.04] rounded-md">
              <span className="text-[11px] text-slate-500 dark:text-slate-500">
                Tema
              </span>
              {themeSlot}
            </div>
          ))}

        <SidebarUserMenu
          user={user}
          isCollapsed={isCollapsed}
          showUserMenu={showUserMenu}
          setShowUserMenu={setShowUserMenu}
          onOpenProfile={onOpenProfile}
          onLogout={onLogout}
          userMenuExtras={userMenuExtras}
        />
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex flex-shrink-0">
        {buildSidebar(collapsed, true)}
      </aside>

      {/* Su mobile la sidebar è sempre estesa: comprimerla non darebbe spazio. */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <aside
          ref={pannelloMobileRef}
          id={idPannelloMobile}
          aria-hidden={isOpen ? undefined : true}
          className={`relative z-50 h-full transition-transform duration-300 ease-out ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          {buildSidebar(false, false)}
        </aside>
      </div>
    </>
  );
}
