import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn.js";
import { formatNumero } from "../lib/format.js";
import InfoTip from "../molecules/InfoTip.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "./Card.jsx";
import { Skeleton } from "./Skeleton.jsx";
import { TESTO, TINTE } from "../atoms/tones.js";
import { segnalaAttr } from "../segnalazioni/segnalaAttr.js";

const vuoto = (v) =>
  v === null || v === undefined || (typeof v === "number" && Number.isNaN(v));

function Delta({ delta }) {
  const su = delta.value > 0;
  const giu = delta.value < 0;
  const Icona = giu ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium",
        su && TESTO.success,
        giu && TESTO.danger,
        !su && !giu && "text-muted-foreground",
      )}
    >
      {(su || giu) && <Icona className="h-3.5 w-3.5" aria-hidden />}
      {su ? "+" : ""}
      {formatNumero(delta.value)}
      {delta.label && (
        <span className="ml-1 font-normal text-muted-foreground">
          {delta.label}
        </span>
      )}
    </span>
  );
}

/**
 * A KPI tile. Folds like every Card (the label stays); `collapseId` remembers
 * it per page, `notCollapsible` = the reason it must never fold.
 * Dashboard tile (life-private#522 #2, pattern 21st.dev 47840): `grafico` = a
 * small chart beside the value (MiniCiambella, MiniBarre, Sparkline), the icon
 * then moves to the header corner; `attenzione` = the one tile that needs a
 * look (alert border, value and icon in the alert colour).
 */
export default function KpiCard({
  label,
  value,
  hint,
  delta,
  tone = "neutral",
  icon: Icon,
  grafico,
  attenzione = false,
  loading = false,
  help,
  segnala,
  collapseId,
  notCollapsible,
  className,
}) {
  const mostrato = vuoto(value)
    ? "—"
    : typeof value === "number"
      ? formatNumero(value)
      : value;
  return (
    <Card
      className={cn(attenzione && "border-destructive/40", className)}
      collapseId={collapseId}
      notCollapsible={notCollapsible}
      {...segnalaAttr(segnala)}
    >
      <CardHeader
        className="items-center gap-2"
        actions={
          grafico && Icon ? (
            <Icon
              aria-hidden
              className={cn(
                "h-4 w-4 shrink-0",
                attenzione ? TESTO.danger : "text-muted-foreground",
              )}
            />
          ) : undefined
        }
      >
        <div className="flex items-center gap-1">
          <CardTitle className="truncate text-sm font-normal leading-normal text-muted-foreground">
            {label}
          </CardTitle>
          {help && <InfoTip>{help}</InfoTip>}
        </div>
      </CardHeader>
      <CardContent className="pt-1">
        <div
          className={cn(
            "flex justify-between gap-3",
            grafico ? "items-center" : "items-start",
          )}
        >
          {loading ? (
            <Skeleton className="mt-1 h-8 w-24" />
          ) : (
            <p
              className={cn(
                "text-3xl font-bold tabular-nums tracking-tight",
                attenzione && TESTO.danger,
              )}
            >
              {mostrato}
            </p>
          )}
          {grafico && !loading && grafico}
          {!grafico && Icon && (
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                TINTE[tone] ?? TINTE.neutral,
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </span>
          )}
        </div>
        {!loading && (delta || hint) && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {delta && <Delta delta={delta} />}
            {hint && (
              <span className="text-xs text-muted-foreground">{hint}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
