'use client'
import { useState } from 'react'

const demoTargets = [
  { label: 'Hemant Demo', phone: process.env.NEXT_PUBLIC_DEMO_PHONE_1 || '+917738705798' },
  { label: 'Test Number', phone: process.env.NEXT_PUBLIC_DEMO_PHONE_2 || '+919321572497' },
]

export default function Dashboard() {
  const [loadingPhone, setLoadingPhone] = useState<string | null>(null)
  const [message, setMessage] = useState<string>('')

  const callNow = async (phone: string, label: string) => {
    setLoadingPhone(phone)
    setMessage('')
    try {
      const res = await fetch('/api/vapi/direct-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, customer_name: label }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Call failed')
      setMessage(`Call sent to ${phone}. Call ID: ${data.callId}`)
    } catch (e) {
      const err = e as Error
      setMessage(`Error: ${err.message}`)
    } finally {
      setLoadingPhone(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-2">Vapi Direct Call Demo</h1>
        <p className="text-slate-400 mb-6">No DB. Call only when you click a button.</p>

        <div className="space-y-4">
          {demoTargets.map((t) => (
            <div key={t.phone} className="bg-slate-800/50 rounded-xl p-5 border border-slate-700">
              <p className="font-medium">{t.label}</p>
              <p className="text-sm text-slate-400 mb-3">{t.phone}</p>
              <button
                onClick={() => callNow(t.phone, t.label)}
                disabled={loadingPhone !== null}
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-50"
              >
                {loadingPhone === t.phone ? 'Calling...' : `Call ${t.label}`}
              </button>
            </div>
          ))}
        </div>

        {message && (
          <div className="mt-4 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm">
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
