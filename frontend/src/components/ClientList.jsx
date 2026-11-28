import { Search, X } from 'lucide-react'

const hostname = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function ClientList({
  companies,
  total,
  isLoading,
  error,
  query,
  onQueryChange,
  country,
  onCountryChange,
  selectedId,
  onSelect,
}) {
  return (
    <section className="card flex max-h-[calc(100vh-13rem)] min-h-96 flex-col" aria-labelledby="clients-title">
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex items-center justify-between">
          <h2 id="clients-title" className="font-semibold">
            Клиенты
          </h2>
          <span className="rounded-md bg-brand/15 px-2 py-0.5 font-mono text-xs text-brand">
            {companies.length}/{total}
          </span>
        </div>
        <label className="relative block">
          <span className="sr-only">Поиск клиентов</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Название, отрасль, сайт…"
            className="field pl-9"
          />
        </label>
        {country && (
          <div className="flex items-center gap-2 text-xs text-muted">
            Страна:
            <span className="flex items-center gap-1 rounded-full bg-ok/15 px-2.5 py-1 font-medium text-ok">
              {country}
              <button type="button" onClick={() => onCountryChange('')} aria-label="Сбросить фильтр страны">
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          </div>
        )}
      </div>

      <ul className="scroll-thin flex-1 overflow-y-auto p-2">
        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="m-1 h-16 animate-pulse rounded-xl bg-panel2" />
          ))}
        {error && (
          <li className="m-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            Не удалось загрузить клиентов: {error.message}
          </li>
        )}
        {!isLoading && !error && companies.length === 0 && (
          <li className="p-6 text-center text-sm text-muted">Клиентов не найдено</li>
        )}
        {companies.map((c) => {
          const active = c.id === selectedId
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                  active ? 'bg-brand/15 ring-1 ring-brand/40' : 'hover:bg-panel2'
                }`}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-panel2 font-semibold text-brand ring-1 ring-line">
                  {c.name[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted">
                    {[c.industry, c.country].filter(Boolean).join(' · ')}
                  </p>
                  {c.website && <p className="truncate font-mono text-[11px] text-muted/70">{hostname(c.website)}</p>}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
