import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, Inbox } from "lucide-react";
import { cn } from "../lib/cn.js";
import { Card } from "./Card.jsx";
import Button from "../atoms/Button.jsx";
import TopScrollX from "../molecules/TopScrollX.jsx";
import { SkeletonTable } from "./Skeleton.jsx";
import EmptyState from "./EmptyState.jsx";
import Pagination from "./Pagination.jsx";
import useSort from "./useSort.js";
import BarraInline, { massimiBarre, valoreBarra } from "./BarraInline.jsx";
import Alert from "./Alert.jsx";
import DataTableCards from "./DataTableCards.jsx";
import { segnalaAttr } from "../segnalazioni/segnalaAttr.js";
import { BarraModifica, CellaModificabile } from "./DataTableModifica.jsx";

// Clicks on these (or inside them) belong to the control, not to the row.
const INTERATTIVI =
  "a,button,input,textarea,select,[role=listbox],[role=option],[role=switch],[role=checkbox],[data-no-row-click]";

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" };
const JUSTIFY = {
  left: "justify-start",
  right: "justify-end",
  center: "justify-center",
};

let haAvvisatoSenzaCaption = false;

const ambienteNode =
  typeof process !== "undefined" ? process.env : undefined;

function SortIcon({ dir }) {
  const Icon =
    dir === "asc" ? ChevronUp : dir === "desc" ? ChevronDown : ChevronsUpDown;
  return (
    <Icon className={cn("h-3.5 w-3.5", !dir && "opacity-40")} aria-hidden />
  );
}

/**
 * Editing: columns with `editable: true` (optional `editValue(row)`, the text
 * to edit, and `editType: "number"`) plus `onCellSave({ row, key, value })`
 * show one «Modifica tabella» button; cells stay locked until it is pressed.
 */
export default function DataTable({
  columns,
  rows,
  rowKey,
  onRowClick,
  loading = false,
  error,
  onRetry,
  empty,
  initialSort,
  dense = false,
  caption,
  pageSize,
  segnala,
  className,
  mobileCards = false,
  onCellSave,
}) {
  const modificabile = Boolean(onCellSave) && columns.some((c) => c.editable);
  const [inModifica, setInModifica] = useState(false);
  const [esito, setEsito] = useState(null);
  useEffect(() => {
    if (
      !caption &&
      !haAvvisatoSenzaCaption &&
      ambienteNode &&
      ambienteNode.NODE_ENV !== "production"
    ) {
      console.warn("DataTable richiede caption per essere accessibile.");
      haAvvisatoSenzaCaption = true;
    }
  }, [caption]);

  const accessors = {};
  columns.forEach((c) => {
    if (c.sortAccessor) accessors[c.key] = c.sortAccessor;
  });
  const { sorted, sort, toggle } = useSort(rows, {
    initial: initialSort,
    accessors,
  });

  // `pageSize` paginates after sorting, so a header click sorts every row,
  // not just the visible page; a new sort or a new row count goes back to page 1.
  const [pagina, setPagina] = useState(1);
  useEffect(() => setPagina(1), [sort, rows.length]);
  const visibili = pageSize
    ? sorted.slice((pagina - 1) * pageSize, pagina * pageSize)
    : sorted;

  const pad = dense ? "px-3 py-1.5" : "px-3 py-2.5";
  // `bar: true` on a column draws a bar proportional to that column's maximum.
  const massimi = massimiBarre(columns, rows);

  let body;
  if (error !== undefined && error !== null) {
    body = (
      <Alert tone="danger">
        <div className="space-y-3">
          <div>{error}</div>
          {onRetry && <Button onClick={onRetry}>Riprova</Button>}
        </div>
      </Alert>
    );
  } else if (loading && rows.length === 0) {
    body = (
      <div className="p-4">
        <SkeletonTable rows={5} cols={columns.length} />
      </div>
    );
  } else if (rows.length === 0) {
    body =
      empty === undefined ? (
        <EmptyState icon={Inbox} title="Nessun dato" />
      ) : typeof empty === "string" ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        empty
      );
  }

  return (
    <Card className={cn("p-0", className)} {...segnalaAttr(segnala)}>
      {body ? (
        body
      ) : (
        <>
          {modificabile && (
            <BarraModifica
              attiva={inModifica}
              esito={esito}
              onToggle={() => {
                setInModifica((v) => !v);
                setEsito(null);
              }}
            />
          )}
          <TopScrollX
            ariaLabel={caption}
            className={mobileCards ? "hidden sm:block" : undefined}
          >
            <table className="w-full text-sm" aria-busy={loading}>
              {caption && <caption className="sr-only">{caption}</caption>}
              <thead className="border-b bg-muted/50 font-medium text-muted-foreground">
                <tr>
                  {columns.map((c) => {
                    const active = sort && sort.key === c.key ? sort.dir : null;
                    const align = ALIGN[c.align] || ALIGN.left;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        {...segnalaAttr(c.segnala)}
                        style={c.width ? { width: c.width } : undefined}
                        aria-sort={
                          c.sortable
                            ? active === "asc"
                              ? "ascending"
                              : active === "desc"
                                ? "descending"
                                : "none"
                            : undefined
                        }
                        className={cn(
                          pad,
                          "whitespace-nowrap font-medium",
                          align,
                          c.className,
                        )}
                      >
                        {c.sortable ? (
                          <button
                            type="button"
                            onClick={() => toggle(c.key)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              JUSTIFY[c.align] || JUSTIFY.left,
                              active && "text-foreground",
                            )}
                          >
                            {c.header}
                            <SortIcon dir={active} />
                          </button>
                        ) : (
                          c.srOnly ? (
                            <span className="sr-only">{c.header}</span>
                          ) : (
                            c.header
                          )
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibili.map((row, ri) => (
                  <tr
                    key={rowKey(row)}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={
                      onRowClick
                        ? (e) => {
                            const hit = e.target.closest?.(INTERATTIVI);
                            if (hit && e.currentTarget.contains(hit)) return;
                            onRowClick(row);
                          }
                        : undefined
                    }
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === "Enter" && e.target === e.currentTarget)
                              onRowClick(row);
                          }
                        : undefined
                    }
                    className={cn(
                      "transition-colors hover:bg-muted/40",
                      onRowClick &&
                        "cursor-pointer focus-visible:outline-none focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    )}
                  >
                    {columns.map((c, ci) => {
                      const classe = cn(pad, ALIGN[c.align] || ALIGN.left, c.className);
                      const testo = c.cell ? c.cell(row) : (row[c.key] ?? "");
                      const dentro = c.bar ? (
                        <BarraInline value={valoreBarra(c, row)} max={massimi[c.key]}>
                          {testo}
                        </BarraInline>
                      ) : (
                        testo
                      );
                      return modificabile && c.editable ? (
                        <CellaModificabile
                          key={c.key}
                          {...segnalaAttr(c.segnala)}
                          attiva={inModifica}
                          riga={ri}
                          col={ci}
                          valore={c.editValue ? c.editValue(row) : row[c.key]}
                          etichetta={`${typeof c.header === "string" ? c.header : c.key}, riga ${ri + 1}`}
                          numerico={c.editType === "number"}
                          className={classe}
                          onSave={(value) => onCellSave({ row, key: c.key, value })}
                          onEsito={(testoEsito, errore) => setEsito({ testo: testoEsito, errore })}
                        >
                          {dentro}
                        </CellaModificabile>
                      ) : (
                        <td key={c.key} {...segnalaAttr(c.segnala)} className={classe}>
                          {dentro}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </TopScrollX>
          {/* shortcut: the mobile cards stay read-only; edit there when a portal asks for it. */}
          {mobileCards && (
            <DataTableCards
              columns={columns}
              rows={visibili}
              rowKey={rowKey}
              onRowClick={onRowClick}
              massimi={massimi}
            />
          )}
        </>
      )}
      {pageSize && !body && (
        <Pagination
          page={pagina}
          pageSize={pageSize}
          total={sorted.length}
          onPageChange={setPagina}
          className="border-t px-4 py-2"
        />
      )}
    </Card>
  );
}
