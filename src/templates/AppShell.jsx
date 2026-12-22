import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import AppSidebar from "../AppSidebar.jsx";
import { useFaviconVuscom } from "../brand/Brand.jsx";
import { normalizeNavTree } from "../navTree.js";
import ThemeToggle from "../theme/ThemeToggle.jsx";
import IconButton from "../atoms/IconButton.jsx";

const STORAGE_KEY = "vuscom.sidebar.collapsed";
// Stable defaults: a fresh `[]` per render would re-run every memo below.
const NESSUNA_VOCE = [];

// Pages that want room (a report builder, a wide table) ask for a compact
// sidebar while they are mounted; outside an AppShell the request is a no-op.
const CompattaContext = createContext(null);

/**
 * Keeps the sidebar compact while the calling page is mounted (`attiva`), and
 * gives it back to the user's saved preference when the page goes away. The
 * preference itself is never overwritten while a page is forcing the compact
 * layout: its toggle is local to that page.
 */
export function useSidebarCompatta(attiva = true) {
  const richiedi = useContext(CompattaContext);
  useEffect(() => {
    if (!attiva || !richiedi) return undefined;
    return richiedi();
  }, [attiva, richiedi]);
}

function readCollapsed() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function matches(node, pathname) {
  if (!node.to) return false;
  return node.to === "/"
    ? pathname === "/"
    : pathname === node.to || pathname.startsWith(`${node.to}/`);
}

// Ids of the groups that contain the active route, at any depth.
function activeGroupIds(nodes, pathname) {
  const ids = [];
  for (const node of nodes) {
    if (!node?.children) continue;
    const inner = activeGroupIds(node.children, pathname);
    const hit =
      inner.length > 0 || node.children.some((c) => matches(c, pathname));
    if (hit) ids.push(node.id || node.label, ...inner);
  }
  return ids;
}

/**
 * Standard page frame for every VUS COM portal: shared sidebar, top bar and
 * scrolling content area. Must be rendered inside a Router.
 * `compattaAdOgniPagina` makes every navigation start with a compact sidebar
 * (opt-in per portal: the default keeps the user's saved preference).
 * `azioniSidebar` is a node, or `({ compressa, chiudiMenu }) => node` so it can change
 * shape with the sidebar and close the mobile menu (e.g. `azioniSegnalazioni`): open, it gets its own
 * row in the footer above the theme toggle; collapsed, it stacks over the
 * toggle. The shell takes it from outside, so this entry never imports
 * `@vuscom/ui/segnalazioni`.
 * `idContenuto` is the id of <main>, target of the «Vai al contenuto» skip link
 * (default `contenuto`): a portal that already uses that id picks another.
 * The mobile menu closes on Esc (focus back to the burger) and on navigation.
 */
export default function AppShell({
  sidebar = {},
  topbarRight,
  azioniSidebar,
  compattaAdOgniPagina = false,
  portaliRichiudibili = true,
  idContenuto = "contenuto",
  children,
}) {
  const {
    nav = NESSUNA_VOCE,
    adminNav = NESSUNA_VOCE,
    ...sidebarProps
  } = sidebar;
  const { pathname } = useLocation();
  useFaviconVuscom(sidebar.iconaPortale);
  const mainTree = useMemo(() => normalizeNavTree(nav), [nav]);
  const adminTree = useMemo(() => normalizeNavTree(adminNav), [adminNav]);

  const [collapsed, setCollapsed] = useState(readCollapsed);
  // Pages currently asking for a compact sidebar. A manual choice while one
  // is active is local to those pages and is forgotten with the last request.
  const [richieste, setRichieste] = useState(0);
  const [compattaQui, setCompattaQui] = useState(null);
  const forzata = richieste > 0;
  const richiediCompatta = useMemo(
    () => () => {
      setRichieste((n) => n + 1);
      return () => setRichieste((n) => n - 1);
    },
    [],
  );
  useEffect(() => {
    if (richieste === 0) setCompattaQui(null);
  }, [richieste]);
  // `compattaAdOgniPagina`: every page opens with the sidebar compact; the
  // toggle reopens it for the current page only, and the next one starts
  // compact again. The saved preference is not used in this mode.
  const [apertaQui, setApertaQui] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const idPannelloMobile = useId();
  const burgerRef = useRef(null);
  const [expanded, setExpanded] = useState(
    () => new Set(activeGroupIds([...mainTree, ...adminTree], pathname)),
  );

  // Esc closes the mobile menu and hands the focus back to the button that
  // opened it, so a keyboard user does not restart from the top of the page.
  useEffect(() => {
    if (!isOpen) return undefined;
    function chiudiConEsc(e) {
      if (e.key !== "Escape") return;
      setIsOpen(false);
      burgerRef.current?.focus();
    }
    document.addEventListener("keydown", chiudiConEsc);
    return () => document.removeEventListener("keydown", chiudiConEsc);
  }, [isOpen]);

  const mainRef = useRef(null);
  // The effect below must fire on navigation only: callers may pass `nav`
  // inline (a new array each render), and re-running on that would scroll
  // the page to the top and reopen groups the user closed on every render.
  const treesRef = useRef(null);
  treesRef.current = [...mainTree, ...adminTree];

  // Navigating into a collapsed group opens it (never closes the user's
  // others), and a new page starts from the top, not where the last one was.
  useEffect(() => {
    const attivi = activeGroupIds(treesRef.current, pathname);
    if (attivi.length > 0)
      setExpanded((prev) =>
        attivi.every((id) => prev.has(id))
          ? prev
          : new Set([...prev, ...attivi]),
      );
    if (mainRef.current) mainRef.current.scrollTop = 0;
    setApertaQui(false);
    // navigate() and the back button change the route without a click on the
    // sidebar, so the mobile menu would stay open over the new page.
    setIsOpen(false);
  }, [pathname]);

  const toggleCollapse = () => {
    if (compattaAdOgniPagina) {
      setApertaQui((v) => !v);
      return;
    }
    // Forced compact by a page: every toggle is local to the forced page(s),
    // including a later click that compacts it again.
    if (forzata) {
      setCompattaQui((prev) => !(prev !== false));
      return;
    }
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        /* storage unavailable: the preference just won't persist */
      }
      return next;
    });
  };

  const toggleGroup = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const compressa = compattaAdOgniPagina
    ? !apertaQui
    : forzata
      ? compattaQui !== false
      : collapsed;
  const azioni =
    typeof azioniSidebar === "function"
      ? azioniSidebar({ compressa, chiudiMenu: () => setIsOpen(false) })
      : azioniSidebar;

  return (
    <CompattaContext.Provider value={richiediCompatta}>
      <div className="flex h-screen bg-app">
        <a
          href={`#${idContenuto}`}
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
        >
          Vai al contenuto
        </a>
        <AppSidebar
          {...sidebarProps}
          mainTree={mainTree}
          adminTree={adminTree}
          expandedGroups={expanded}
          onToggleGroup={toggleGroup}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          idPannelloMobile={idPannelloMobile}
          collapsed={compressa}
          onToggleCollapse={toggleCollapse}
          footerSlot={
            azioni && !compressa ? (
              <>
                {sidebarProps.footerSlot}
                {azioni}
              </>
            ) : (
              sidebarProps.footerSlot
            )
          }
          themeSlot={
            azioni && compressa ? (
              // Collapsed (60px): no footer rows, so it stacks over the toggle.
              <div className="flex flex-col items-center gap-1.5">
                {azioni}
                <ThemeToggle />
              </div>
            ) : (
              <ThemeToggle />
            )
          }
          navClassName="scrollbar-thin"
          portaliRichiudibili={portaliRichiudibili}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* relative z-30: backdrop-blur makes the header a stacking context, so
              its menus (Vedi come…) must sit above sticky z-20 content in main,
              below the mobile sidebar overlay (z-40) and dialogs (z-50). */}
          <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur">
            <IconButton
              icon={Menu}
              label="Apri menu"
              className="md:hidden"
              ref={burgerRef}
              aria-expanded={isOpen}
              aria-controls={idPannelloMobile}
              onClick={() => setIsOpen(true)}
            />
            <div className="ml-auto flex items-center gap-2">{topbarRight}</div>
          </header>
          {/* relative: absolute content (sr-only captions, labels) is laid out inside the
              scrolling main; without it it lands on the document and the page scrolls past its end. */}
          <main
            ref={mainRef}
            id={idContenuto}
            tabIndex={-1}
            className="relative flex-1 overflow-y-auto scrollbar-thin p-4 focus:outline-none md:p-6"
          >
            {/* Full width on every portal: no centred column, no side margins (Gabriele, 23/11/2026). */}
            {children}
          </main>
        </div>
      </div>
    </CompattaContext.Provider>
  );
}
