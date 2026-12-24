import { LayoutDashboard, Users, Settings } from "lucide-react";
import {
  AppShell,
  PageHeader,
  ThemeToggle,
  ToastProvider,
} from "../src/index.js";
import Azioni from "./sezioni/Azioni.jsx";
import Moduli from "./sezioni/Moduli.jsx";
import Dati from "./sezioni/Dati.jsx";
import Feedback from "./sezioni/Feedback.jsx";
import Access from "./sezioni/Access.jsx";
import Report from "./sezioni/Report.jsx";
import Cruscotto from "./sezioni/Cruscotto.jsx";
import Plancia from "./sezioni/Plancia.jsx";
import Struttura from "./sezioni/Struttura.jsx";
import Email from "./sezioni/Email.jsx";
import {
  azioniSegnalazioni,
  SegnalazioniProvider,
} from "../src/segnalazioni/index.js";

// Demo portal: reports on, every send answers with a fake ticket.
const finto = (status, corpo) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
let ticket = 1000;
// The last body sent stays on window, to inspect it from the devtools.
const fetchDemo = async (url, opzioni = {}) => {
  if (url.endsWith("/config"))
    return finto(200, { abilitato: true, durata_video_sec: 30 });
  window.__ultimaSegnalazione = opzioni.body;
  return finto(201, { ticket_id: ++ticket, url: "#", duplicato: false });
};

const SIDEBAR = {
  appName: "Catalogo",
  appSubtitle: "@vuscom/ui",
  nav: [
    { id: "home", label: "Componenti", to: "/", icon: LayoutDashboard },
    {
      id: "g",
      label: "Gruppo",
      icon: Settings,
      children: [
        { id: "g1", label: "Voce uno", to: "/uno" },
        { id: "g2", label: "Voce due", to: "/due" },
      ],
    },
  ],
  adminNav: [{ id: "u", label: "Utenti", to: "/utenti", icon: Users }],
  user: { username: "demo", ruolo: "admin" },
  onLogout: () => {},
  themeSlot: <ThemeToggle />,
};

const PARAMETRI = new URLSearchParams(window.location.search);
const SOLO_KIT = PARAMETRI.has("kit");

export default function Catalogo() {
  return (
    <SegnalazioniProvider fetchImpl={fetchDemo}>
      <ToastProvider>
        <AppShell
          sidebar={SIDEBAR}
          topbarRight={<ThemeToggle />}
          azioniSidebar={azioniSegnalazioni}
        >
          <PageHeader
            title="Catalogo componenti"
            description="Ogni componente di @vuscom/ui con varianti e stati. Cambia tema dall'interruttore."
            icon={LayoutDashboard}
          />
          {/* ?kit = only the dashboard kit, ?struttura = only the common pieces, ?plancia = the pieces of its pages: their own links */}
          {SOLO_KIT ? (
            <Cruscotto />
          ) : PARAMETRI.has("struttura") ? (
            <Struttura />
          ) : PARAMETRI.has("plancia") ? (
            <Plancia />
          ) : (
            <div className="space-y-12 pb-16">
              <Azioni />
              <Struttura />
              <Plancia />
              <Moduli />
              <Dati />
              <Cruscotto />
              <Report />
              <Email />
              <Feedback />
              <Access />
            </div>
          )}
        </AppShell>
      </ToastProvider>
    </SegnalazioniProvider>
  );
}
