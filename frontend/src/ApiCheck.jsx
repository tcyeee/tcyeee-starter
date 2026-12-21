import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ApiCheck() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')

  async function check() {
    setLoading(true)
    setResult('')
    try {
      const response = await fetch('/api/ping', { signal: AbortSignal.timeout(5000) })
      const data = await response.json()
      if (!response.ok || data.message !== 'pong') throw new Error()
      setResult(JSON.stringify(data))
    } catch {
      setResult('未收到 pong，请检查后端服务和 /api 代理。')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mt-10 border-t border-slate-200 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <code className="text-sm"><span className="text-emerald-700">GET</span> /api/ping</code>
        <Button onClick={check} disabled={loading}>
          <RefreshCw className={loading ? 'animate-spin' : ''} aria-hidden />
          {loading ? '检查中…' : '检查连接'}
        </Button>
      </div>
      <output className="mt-4 block rounded-lg bg-slate-900 p-4 font-mono text-sm text-slate-100 wrap-anywhere empty:hidden">
        {result}
      </output>
    </section>
  )
}
