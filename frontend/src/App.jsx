import { Layers, FileCode2 } from 'lucide-react'
import ApiCheck from './ApiCheck'

export default function App() {
  return (
    <main className="grid min-h-svh place-items-center px-6 py-12">
      <div className="w-full max-w-xl">
        <header className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <Layers className="size-7 text-indigo-600" aria-hidden />
          React + Vite
          <span className="ml-auto flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500" />
            前端已就绪
          </span>
        </header>
        <h1 className="mt-8 text-5xl font-semibold tracking-tight text-slate-950 wrap-anywhere sm:text-6xl">
          {document.title}
        </h1>
        <p className="mt-5 flex flex-wrap items-center gap-2 text-slate-600">
          <FileCode2 className="size-4" aria-hidden />
          编辑 <code className="text-sm text-indigo-700">src/App.jsx</code> 开始开发
        </p>
        <ApiCheck />
      </div>
    </main>
  )
}
