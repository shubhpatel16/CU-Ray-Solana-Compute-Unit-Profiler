// frontend/app/page.tsx  ← CORRECT LOCATION

"use client"
import { AppHeader } from "@/components/app-header"
import { SummaryCard } from "@/components/summary-card"
import { EditorPanel } from "@/components/editor-panel"
import { ResultsTable } from "@/components/results-table"
import { useEffect, useState } from "react"

type Row = {
  id: string
  label: string
  cu: number
  percent: number
  children?: Row[]
}

// ... rest of the code from v6
type AnalysisData = {
  total_cus: number
  fee_estimate_sol: number
  rows: Row[]
}

export default function Page() {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)

  useEffect(() => {
    const handleAnalysis = (event: CustomEvent<AnalysisData>) => {
      console.log("[Page] Received analysis:", event.detail)
      setAnalysisData(event.detail)
    }

    window.addEventListener(
      "cu-analysis-complete" as any,
      handleAnalysis as EventListener
    )

    return () => {
      window.removeEventListener(
        "cu-analysis-complete" as any,
        handleAnalysis as EventListener
      )
    }
  }, [])

  // Default demo data
  const displayData = analysisData || {
    total_cus: 150_000,
    fee_estimate_sol: 0.000005,
    rows: [
      {
        id: "1",
        label: "Account Load & Deserialization",
        cu: 12000,
        percent: 8.0,
        children: [
          { id: "1-1", label: "Memory allocation", cu: 4000, percent: 2.67 },
          { id: "1-2", label: "Deserialize account data", cu: 8000, percent: 5.33 },
        ],
      },
      {
        id: "2",
        label: "Math: Price & Slippage Calculations",
        cu: 15000,
        percent: 10.0,
        children: [
          { id: "2-1", label: "Price calculations", cu: 10000, percent: 6.67 },
          { id: "2-2", label: "Slippage checks", cu: 5000, percent: 3.33 },
        ],
      },
      {
        id: "3",
        label: "Cryptographic Operations (SHA256)",
        cu: 14000,
        percent: 9.33,
        children: [
          { id: "3-1", label: "Hash computation", cu: 14000, percent: 9.33 },
        ],
      },
      {
        id: "4",
        label: "Token Transfers & Balance Updates",
        cu: 21000,
        percent: 14.0,
        children: [
          { id: "4-1", label: "Balance validation", cu: 7000, percent: 4.67 },
          { id: "4-2", label: "Transfer execution", cu: 14000, percent: 9.33 },
        ],
      },
      {
        id: "5",
        label: "Event Queue Processing",
        cu: 38000,
        percent: 25.33,
        children: [
          { id: "5-1", label: "Queue parsing", cu: 19000, percent: 12.67 },
          { id: "5-2", label: "Event aggregation", cu: 19000, percent: 12.67 },
        ],
      },
      {
        id: "6",
        label: "System Operations & Rent",
        cu: 9000,
        percent: 6.0,
      },
      {
        id: "7",
        label: "Misc / Remaining Compute",
        cu: 41000,
        percent: 27.33,
      },
    ],
  }

  return (
    <main className="min-h-dvh flex flex-col">
      <AppHeader />
      <div className="container mx-auto w-full px-4 py-6 flex-1">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section aria-label="Input Panel" className="lg:col-span-4">
            <EditorPanel />
          </section>
          <section aria-label="Results Panel" className="lg:col-span-8 flex flex-col gap-6">
            <SummaryCard
              totalCUs={displayData.total_cus}
              feeEstimateSOL={displayData.fee_estimate_sol}
            />
            <ResultsTable rows={displayData.rows} />
          </section>
        </div>
      </div>
    </main>
  )
}
