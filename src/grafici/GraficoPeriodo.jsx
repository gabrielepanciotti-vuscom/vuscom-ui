import { useEffect, useRef, useState } from "react";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from "chart.js";
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import { useTheme } from "../theme/useTheme.js";
import TabellaGrafico from "../molecules/TabellaGrafico.jsx";
import { coloriTema } from "./coloriTema.js";
import { useSuggerimentoDato } from "../molecules/SuggerimentoDato.jsx";
import { configGraficoPeriodo, descriviPeriodo, righePeriodo, sopra } from "./configPeriodo.js";

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const PAROLE = { reale: "reale", stima: "stima" };

/**
 * Period chart (life-private#522 #3a; bar pattern from 21st.dev 49917, drawn
 * with chart.js): actual periods filled, forecast outlined and dashed, an
 * «oggi» line, a dashed reference (a budget, an average) with its value, an
 * anomaly note where it starts. The alert colour goes only on actual bars over
 * the reference; the rest is neutral ink.
 * - `periodi` [{ label, valore, stima? }]; `riferimento` { valore, label };
 * - `oggi` { dopo: <label of the last actual period>, label: "oggi" };
 * - `anomalia` { da: <label>, testo };
 * - `p.attenzione`: that period in the alert colour whatever its value;
 * - `tono` "luce"|"gas": bars in the commodity colour instead of grey;
 *   negative values hang under a zero line drawn in ink (a balance);
 * - `dettaglio(p, i)`: extra tooltip rows ([label, valore] or a sub-heading);
 *   `parole.valore` / `parole.scarto` name the value and the gap rows.
 * The tooltip is the kit's shared one (SuggerimentoDato): hover, tap, keyboard.
 * Keyboard: the plot is a tab stop, ← → move the tooltip across periods.
 * A "Mostra la tabella" under it carries the numbers.
 */
export default function GraficoPeriodo({
  periodi = [],
  riferimento,
  oggi,
  anomalia,
  titolo,
  format = formatNumero,
  formatAsse,
  parole = PAROLE,
  dettaglio,
  tono,
  altezza = 220,
  conTabella = true,
  className,
}) {
  const tela = useRef(null);
  const grafico = useRef(null);
  const [attivo, setAttivo] = useState(-1);
  const { theme } = useTheme();
  const { mostra: apri, nascondi, suggerimento } = useSuggerimentoDato();
  const dati = useRef();
  dati.current = { periodi, riferimento, format, parole, dettaglio };
  const suTooltip = useRef((t) => {
    if (!t) return nascondi();
    const d = dati.current;
    const p = d.periodi[t.indice];
    if (p) apri(righePeriodo(p, t.indice, d), t.x, t.y);
  }).current;

  useEffect(() => {
    if (!tela.current || !periodi.length) return undefined;
    // Rebuilt on every change: the annotation plugin holds its data by closure.
    grafico.current = new Chart(
      tela.current,
      configGraficoPeriodo({
        periodi,
        riferimento,
        oggi,
        anomalia,
        colori: coloriTema(),
        format,
        formatAsse,
        parole,
        tono,
        suTooltip,
      }),
    );
    return () => {
      grafico.current?.destroy();
      grafico.current = null;
    };
  }, [periodi, riferimento, oggi, anomalia, format, formatAsse, parole, tono, theme]);

  const mostra = (i) => {
    const g = grafico.current;
    setAttivo(i);
    if (!g) return;
    const el = i >= 0 ? [{ datasetIndex: 0, index: i }] : [];
    g.setActiveElements(el);
    const b = g.getDatasetMeta(0).data[i];
    g.tooltip?.setActiveElements(el, b ? { x: b.x, y: b.y } : { x: 0, y: 0 });
    g.update("none");
  };
  const tasto = (e) => {
    const n = periodi.length;
    const passi = { ArrowRight: 1, ArrowLeft: -1 };
    if (e.key in passi) {
      e.preventDefault();
      mostra(attivo < 0 ? (passi[e.key] > 0 ? 0 : n - 1) : (attivo + passi[e.key] + n) % n);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      mostra(e.key === "Home" ? 0 : n - 1);
    } else if (e.key === "Escape") mostra(-1);
  };

  const sintesi = periodi[attivo]
    ? descriviPeriodo(periodi[attivo], { riferimento, format, parole })
    : "";
  return (
    <figure className={cn("m-0 w-full min-w-0", className)}>
      <div style={{ height: altezza }} className="relative">
        <canvas
          ref={tela}
          role="img"
          aria-label={titolo}
          tabIndex={0}
          data-segno=""
          onKeyDown={tasto}
          onBlur={() => mostra(-1)}
          className="rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {suggerimento}
      <figcaption className="sr-only">{titolo}</figcaption>
      <p className="sr-only" aria-live="polite">
        {sintesi}
      </p>
      {conTabella && (
        <TabellaGrafico
          titolo={titolo}
          intestazioneRiga="Periodo"
          colonne={[parole.reale, ...(riferimento ? [riferimento.label] : [])]}
          righe={periodi.map((p) => ({
            label: p.stima ? `${p.label} (${parole.stima})` : p.label,
            attenzione: p.attenzione || sopra(p, riferimento),
            celle: [format(p.valore), ...(riferimento ? [format(riferimento.valore)] : [])],
          }))}
        />
      )}
    </figure>
  );
}
