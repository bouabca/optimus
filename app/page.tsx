"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Loader2, Copy, Check } from "lucide-react"

export default function Home() {
  const [n8nScript, setN8nScript] = useState("")
  const [credentials, setCredentials] = useState({
    gmail: "",
    airtable: "",
    other: "",
  })
  const [pythonCode, setPythonCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")

  const handleConvert = async () => {
    if (!n8nScript.trim()) {
      setError("Please enter an n8n script")
      return
    }

    setLoading(true)
    setError("")
    setPythonCode("")

    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          n8nScript,
          credentials: {
            gmail: credentials.gmail || "Not provided",
            airtable: credentials.airtable || "Not provided",
            other: credentials.other || "Not provided",
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Conversion failed")
        return
      }

      setPythonCode(data.pythonCode)
    } catch (err) {
      setError("An error occurred during conversion")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-3">⚡ Optimus</h1>
          <p className="text-xl text-slate-300">Convert n8n workflows to FastAPI Python code instantly</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-6">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">n8n Workflow Script</h2>
              <Textarea
                placeholder="Paste your n8n workflow JSON or script here..."
                value={n8nScript}
                onChange={(e) => setN8nScript(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 min-h-64 font-mono text-sm"
              />
            </Card>

            {/* Credentials Section */}
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Credentials (Optional)</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Gmail API Key</label>
                  <Input
                    type="password"
                    placeholder="Enter Gmail credentials..."
                    value={credentials.gmail}
                    onChange={(e) => setCredentials({ ...credentials, gmail: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Airtable API Key</label>
                  <Input
                    type="password"
                    placeholder="Enter Airtable credentials..."
                    value={credentials.airtable}
                    onChange={(e) =>
                      setCredentials({
                        ...credentials,
                        airtable: e.target.value,
                      })
                    }
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Other Credentials</label>
                  <Input
                    type="password"
                    placeholder="Enter other API keys..."
                    value={credentials.other}
                    onChange={(e) => setCredentials({ ...credentials, other: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>
              </div>
            </Card>

            {/* Convert Button */}
            <Button
              onClick={handleConvert}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Converting...
                </>
              ) : (
                "Convert to Python"
              )}
            </Button>

            {error && <div className="bg-red-900/20 border border-red-700 text-red-300 p-4 rounded-lg">{error}</div>}
          </div>

          {/* Output Section */}
          <div>
            <Card className="bg-slate-800 border-slate-700 p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">FastAPI Python Code</h2>
                {pythonCode && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-sm transition"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="flex-1 bg-slate-900 rounded border border-slate-700 p-4 overflow-auto">
                {pythonCode ? (
                  <pre className="text-slate-300 font-mono text-sm whitespace-pre-wrap break-words">{pythonCode}</pre>
                ) : (
                  <div className="text-slate-500 text-center py-12">Your converted Python code will appear here</div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </main>
  )
}
