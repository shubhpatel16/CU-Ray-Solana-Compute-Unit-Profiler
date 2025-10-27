"use client"
import { useState } from "react"

export function EditorPanel() {
  const [logs, setLogs] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!logs.trim()) {
      setError("Please paste some logs first")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("http://localhost:8080/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ logs }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      
      // Dispatch custom event with the analysis results
      window.dispatchEvent(
        new CustomEvent("cu-analysis-complete", { detail: data })
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze logs")
      console.error("[EditorPanel] Error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold">Instruction Log</h2>
        <p className="text-xs text-muted-foreground">
          Paste your Solana transaction logs. We'll analyze CU consumption by block.
        </p>
      </div>
      <div className="p-4 flex flex-col gap-3">
        <label htmlFor="solana-logs" className="sr-only">
          Solana Instruction Log
        </label>
        <textarea
          id="solana-logs"
          className="min-h-[280px] w-full resize-y rounded-md border border-border bg-muted/20 p-3 font-mono text-sm leading-6 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder={`Paste logs here...
Example:
CU_PROFILE: INSTRUCTION_START: 200000
CU_PROFILE: ACCOUNT_LOAD_CONSUMED: 12000
CU_PROFILE: MATH_CALC_CONSUMED: 15000
...`}
          value={logs}
          onChange={(e) => {
            setLogs(e.target.value)
            setError(null)
          }}
          spellCheck={false}
          disabled={isLoading}
        />
        
        {error && (
          <div className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded p-2">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isLoading || !logs.trim()}
          className="mt-1 inline-flex items-center justify-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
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