"use client"

import { useMemo, useState } from "react"

type Row = {
  id: string
  label: string
  cu: number
  percent: number
  children?: Row[]
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 111.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export function ResultsTable({ rows }: { rows: Row[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const totals = useMemo(() => {
    const totalCU = rows.reduce((acc, r) => acc + r.cu, 0)
    return { totalCU }
  }, [rows])

  const toggle = (id: string) => setOpen((s) => ({ ...s, [id]: !s[id] }))

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold">Detailed Report</h2>
        <p className="text-xs text-muted-foreground">
          Code blocks ranked by compute usage. Expand rows to drill down into sub-steps.
        </p>
      </div>

      <div className="relative w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted/30">
            <tr className="text-left">
              <th scope="col" className="px-4 py-3 font-medium text-muted-foreground">
                Code Block / Description
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-muted-foreground">
                CUs Consumed
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-muted-foreground">
                Percentage of Total
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <RowItem key={row.id} row={row} idx={idx} open={!!open[row.id]} onToggle={() => toggle(row.id)} />
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border bg-muted/20">
              <td className="px-4 py-3 font-medium">Total</td>
              <td className="px-4 py-3 font-mono tabular-nums">{totals.totalCU.toLocaleString()}</td>
              <td className="px-4 py-3 font-mono tabular-nums">100%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

function RowItem({
  row,
  idx,
  open,
  onToggle,
}: {
  row: Row
  idx: number
  open: boolean
  onToggle: () => void
}) {
  const hasChildren = !!row.children?.length

  return (
    <>
      <tr className={`border-t border-border ${idx % 2 === 0 ? "bg-muted/10" : ""}`}>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {hasChildren ? (
              <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={`row-children-${row.id}`}
                className="inline-flex items-center justify-center rounded-sm p-1 text-muted-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title={open ? "Collapse" : "Expand"}
              >
                <Chevron open={open} />
                <span className="sr-only">{open ? "Collapse row" : "Expand row"}</span>
              </button>
            ) : (
              <span className="inline-block w-4" aria-hidden />
            )}

            <span className="font-medium">{row.label}</span>
          </div>
        </td>

        <td className="px-4 py-3 font-mono tabular-nums">{row.cu.toLocaleString()}</td>
        <td className="px-4 py-3 font-mono tabular-nums">{row.percent.toFixed(2)}%</td>
      </tr>

      {hasChildren && open && (
        <tr id={`row-children-${row.id}`} className="border-t border-border bg-muted/5">
          <td colSpan={3} className="px-4 py-2">
            <div className="pl-7">
              <table className="w-full text-sm">
                <tbody>
                  {row.children!.map((child, cIdx) => (
                    <tr key={child.id} className={`${cIdx % 2 === 0 ? "bg-muted/10" : ""}`}>
                      <td className="px-3 py-2">
                        <span className="text-muted-foreground">↳</span> <span>{child.label}</span>
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums">{child.cu.toLocaleString()}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{child.percent.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Analyzing...
            </>
          ) : (
            "Analyze Logs"
          )}
        </button>
      </div>
    </div>
  )
}