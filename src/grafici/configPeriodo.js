import { formatNumero } from "../lib/format.js";

/** True when the person asked the system for less motion. */
export const movimentoRidotto = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * An actual period above the reference: the only bars in the alert colour.
 * `riferimento.allarme === false` (a plain average, e.g. on a balance) never alerts.
 */
export const sopra = (p, riferimento) =>
  !p.stima && riferimento != null && riferimento.allarme !== false && p.valore > riferimento.valore;

/** Fill of one bar: anomaly red, forecast hollow, over the reference red, else the chart's tone. */
const riempimento = (p, riferimento, colori, tono) =>
  p.attenzione
    ? colori.attenzione
    : p.stima
      ? "transparent"
      : sopra(p, riferimento)
        ? colori.attenzione
        : (tono && colori[tono]) || colori.neutro;

/** One line per period, for tooltip and screen readers. */
export const descriviPeriodo = (p, { riferimento, format, parole }) =>
  [
    p.label,
    `${format(p.valore)} ${p.stima ? parole.stima : parole.reale}`,
    riferimento ? `${riferimento.label} ${format(riferimento.valore)}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

// A gap always carries its sign, once (a signed `format` already adds the "+").
const segnato = (v, format) => {
  const s = format(v);
  return v > 0 && !String(s).startsWith("+") ? `+${s}` : s;
};

/**
 * Rows of the shared tooltip (SuggerimentoDato) for one period: title, value,
 * the caller's extra rows (`dettaglio(p, i)`), the reference and the gap from it.
 */
export const righePeriodo = (p, i, { riferimento, format, parole, dettaglio }) => [
  p.stima ? `${p.label} (${parole.stima})` : p.label,
  [parole.valore ?? "Valore", format(p.valore)],
  ...(dettaglio ? dettaglio(p, i) : []),
  ...(riferimento
    ? [
        [riferimento.label, format(riferimento.valore)],
        [
          parole.scarto ?? "Rispetto al riferimento",
          segnato(p.valore - riferimento.valore, format),
        ],
      ]
    : []),
];

const testo = (ctx, s, x, y, colore, allinea = "left", peso = "normal") => {
  ctx.save();
  ctx.font = `${peso} 11px system-ui, sans-serif`;
  ctx.fillStyle = colore;
  ctx.textAlign = allinea;
  ctx.fillText(s, x, y);
  ctx.restore();
};

/**
 * Draws on top of the bars what chart.js has no option for: the dashed
 * outline of forecast bars, the dashed reference with its label, the «oggi»
 * line and the anomaly note ending where the anomaly starts. The data comes
 * by closure: chart.js would call functions in plugin options as scriptable.
 */
export const pluginAnnotazioni = (o) => ({
  id: "annotazioniPeriodo",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea: a, scales } = chart;
    const barre = chart.getDatasetMeta(0).data;
    const { periodi, riferimento, oggi, anomalia, colori, format } = o;
    ctx.save();
    // Forecast bars: outlined, dashed.
    ctx.setLineDash([3, 2]);
    ctx.strokeStyle = colori.testo;
    ctx.lineWidth = 1;
    periodi.forEach((p, i) => {
      const b = barre[i];
      if (!p.stima || !b) return;
      ctx.strokeRect(b.x - b.width / 2, b.y, b.width, b.base - b.y);
    });
    if (riferimento) {
      const y = scales.y.getPixelForValue(riferimento.valore);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = colori.primoPiano;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(a.left, y);
      ctx.lineTo(a.right, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      testo(ctx, `${riferimento.label} ${format(riferimento.valore)}`, a.left + 4, y - 5, colori.primoPiano);
    }
    const i = oggi ? periodi.findIndex((p) => p.label === oggi.dopo) : -1;
    if (i >= 0 && barre[i]) {
      const x = barre[i + 1] ? (barre[i].x + barre[i + 1].x) / 2 : a.right;
      ctx.setLineDash([]);
      ctx.strokeStyle = colori.primario;
      ctx.beginPath();
      ctx.moveTo(x, a.top - 4);
      ctx.lineTo(x, a.bottom);
      ctx.stroke();
      testo(ctx, oggi.label, x - 4, a.top - 8, colori.primario, "right", "600");
    }
    const j = anomalia ? periodi.findIndex((p) => p.label === anomalia.da) : -1;
    if (j >= 0 && barre[j]) {
      const b = barre[j];
      const bordo = b.x - b.width / 2 - 4;
      ctx.font = "11px system-ui, sans-serif";
      const largo = ctx.measureText(anomalia.testo).width;
      const entra = largo <= bordo - a.left;
      // Clear of the reference label (left end of its line, 11px tall).
      let y = b.y - 6;
      if (riferimento) {
        const yr = scales.y.getPixelForValue(riferimento.valore) - 5;
        const fineEtichetta =
          a.left + 4 + ctx.measureText(`${riferimento.label} ${format(riferimento.valore)}`).width;
        const sinistra = entra ? bordo - largo : a.left + 4;
        if (Math.abs(y - yr) < 14 && sinistra < fineEtichetta + 6) y = yr - 14;
      }
      // Ends where the anomaly starts; on a narrow chart it goes to the top left.
      if (entra) testo(ctx, anomalia.testo, bordo, Math.max(y, a.top + 10), colori.attenzione, "right");
      else testo(ctx, anomalia.testo, a.left + 4, a.top + 10, colori.attenzione);
    }
    ctx.restore();
  },
});

/**
 * Chart.js config of the period chart (life-private#522 #3a). Pure: the
 * colours come in from coloriTema, so a test can check every choice.
 */
export function configGraficoPeriodo({
  periodi,
  riferimento,
  oggi,
  anomalia,
  colori,
  format = formatNumero,
  formatAsse = format,
  parole = { reale: "reale", stima: "stima" },
  tono,
  animazione = !movimentoRidotto(),
  suTooltip,
}) {
  const valori = [...periodi.map((p) => p.valore), riferimento?.valore ?? 0];
  const max = Math.max(0, ...valori);
  const min = Math.min(0, ...valori);
  return {
    type: "bar",
    data: {
      labels: periodi.map((p) => p.label),
      datasets: [
        {
          data: periodi.map((p) => p.valore),
          backgroundColor: periodi.map((p) => riempimento(p, riferimento, colori, tono)),
          borderWidth: 0,
          // Rounded only at the free end, upward or downward (negative values).
          borderRadius: 4,
          borderSkipped: "start",
          categoryPercentage: 0.8,
          barPercentage: 0.8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: animazione ? { duration: 400 } : false,
      layout: { padding: { top: 22, right: 4 } },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: colori.testo, autoSkip: true, maxRotation: 0 },
        },
        y: {
          beginAtZero: true,
          suggestedMax: Math.ceil(max * 1.1),
          suggestedMin: min < 0 ? Math.floor(min * 1.1) : undefined,
          // With negatives the zero line is the axis: drawn in ink.
          grid: { color: (c) => (min < 0 && c.tick?.value === 0 ? colori.testo : colori.griglia) },
          border: { display: false },
          ticks: { color: colori.testo, maxTicksLimit: 4, callback: (v) => formatAsse(v) },
        },
      },
      plugins: {
        legend: { display: false },
        // suTooltip: the kit's shared tooltip draws it (null = hide).
        tooltip: suTooltip
          ? {
              enabled: false,
              external: ({ chart, tooltip }) => {
                const i = tooltip.dataPoints?.[0]?.dataIndex;
                if (!tooltip.opacity || i === undefined) return suTooltip(null);
                const r = chart.canvas.getBoundingClientRect();
                return suTooltip({ indice: i, x: r.left + tooltip.caretX, y: r.top + tooltip.caretY });
              },
            }
          : {
              displayColors: false,
              backgroundColor: colori.sfondoTooltip,
              titleColor: colori.testoTooltip,
              bodyColor: colori.testoTooltip,
              borderColor: colori.griglia,
              borderWidth: 1,
              callbacks: {
                title: () => "",
                label: (c) => descriviPeriodo(periodi[c.dataIndex], { riferimento, format, parole }),
              },
            },
      },
    },
    plugins: [pluginAnnotazioni({ periodi, riferimento, oggi, anomalia, colori, format })],
  };
}
