import { useMemo, useState } from 'react'
import { mutate } from 'swr'
import { Bookmark, Bot, Building2, Globe2, Loader2, MapPin, Play, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { useCompanies } from '../lib/useCompanies'
import { uid, useStoredList } from '../lib/store'

const INDUSTRY_SUGGESTIONS = ['Металлургия', 'Строительство', 'Машиностроение', 'Логистика', 'Энергетика', 'Ритейл', 'IT']
const EMPTY = { country: '', city: '', industries: [], description: '' }

export default function AgentFiltersPage({ onOpenClients }) {
  const { data: companies = [] } = useCompanies('')
  const [presets, updatePresets] = useStoredList('mp_agent_presets')
  const [filters, setFilters] = useState(EMPTY)
  const [industryInput, setIndustryInput] = useState('')
  const [run, setRun] = useState({ status: 'idle' })

  const countries = useMemo(() => [...new Set(companies.map((c) => c.country))].sort(), [companies])

  const matches = useMemo(() => {
    const words = filters.description.toLowerCase().split(/\s+/).filter((w) => w.length > 3)
    return companies.filter((c) => {
      if (filters.country && c.country.toLowerCase() !== filters.country.trim().toLowerCase()) return false
      if (filters.industries.length && !filters.industries.some((i) => c.industry?.toLowerCase().includes(i.toLowerCase())))
        return false
      if (words.length && !words.some((w) => `${c.name} ${c.description ?? ''}`.toLowerCase().includes(w))) return false
      return true
    })
  }, [companies, filters])

  const addIndustry = (value) => {
    const v = value.trim()
    if (v && !filters.industries.includes(v)) setFilters((f) => ({ ...f, industries: [...f.industries, v] }))
    setIndustryInput('')
  }

  const removeIndustry = (v) => setFilters((f) => ({ ...f, industries: f.industries.filter((i) => i !== v) }))

  const savePreset = () => {
    const name = [filters.country, filters.city, filters.industries[0]].filter(Boolean).join(' · ') || 'Без названия'
    updatePresets((list) => [{ id: uid(), name, filters }, ...list])
  }

  const runAgent = async () => {
    setRun({ status: 'running' })
    try {
      const result = await api.runAgent({
        country: filters.country || null,
        city: filters.city || null,
        industry: filters.industries.join(', ') || null,
        description: filters.description || null,
      })
      await mutate((key) => Array.isArray(key) && key[0] === 'companies')
      setRun({ status: 'done', count: Array.isArray(result) ? result.length : result?.count })
    } catch (error) {
      setRun({
        status: 'error',
        message:
          error.status === 404
            ? 'На бэкенде пока нет эндпоинта POST /agent/search. Фильтры уже отправляются в правильном формате — добавьте этот роут в FastAPI.'
            : error.message,
      })
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="card overflow-hidden" aria-labelledby="filters-title">
        <div className="relative border-b border-line p-6">
          <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand to-ok text-bg">
              <Bot className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="filters-title" className="text-xl font-semibold tracking-tight">
                Параметры поиска клиентов
              </h2>
              <p className="text-sm text-muted">Агент найдёт компании по этим критериям и добавит их в базу</p>
            </div>
          </div>
        </div>

        <form
          className="grid gap-5 p-6 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            runAgent()
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-medium">
            <span className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-ok" aria-hidden="true" /> Страна
            </span>
            <input
              list="country-options"
              value={filters.country}
              onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
              placeholder="Например, Germany"
              className="field"
            />
            <datalist id="country-options">
              {countries.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-warn" aria-hidden="true" /> Город
            </span>
            <input
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
              placeholder="Например, Berlin"
              className="field"
            />
          </label>

          <div className="flex flex-col gap-2 text-sm font-medium md:col-span-2">
            <label htmlFor="industry" className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-brand" aria-hidden="true" /> Отрасль
            </label>
            <div className="field flex flex-wrap items-center gap-2">
              {filters.industries.map((i) => (
                <span key={i} className="flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-xs text-brand">
                  {i}
                  <button type="button" onClick={() => removeIndustry(i)} aria-label={`Убрать ${i}`}>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
              <input
                id="industry"
                value={industryInput}
                onChange={(e) => setIndustryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addIndustry(industryInput)
                  }
                }}
                placeholder={filters.industries.length ? 'Ещё…' : 'Введите и нажмите Enter'}
                className="min-w-32 flex-1 bg-transparent font-normal outline-none placeholder:text-muted"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRY_SUGGESTIONS.filter((s) => !filters.industries.includes(s)).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addIndustry(s)}
                  className="rounded-full border border-line px-2.5 py-1 text-xs font-normal text-muted hover:border-brand/50 hover:text-ink"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-2 text-sm font-medium md:col-span-2">
            Описание идеального клиента
            <textarea
              rows={5}
              value={filters.description}
              onChange={(e) => setFilters((f) => ({ ...f, description: e.target.value }))}
              placeholder="Например: производственные компании от 50 сотрудников, закупающие стальной прокат, с собственным отделом снабжения…"
              className="field resize-y font-normal leading-relaxed"
            />
            <span className="text-xs font-normal text-muted">{filters.description.length} символов</span>
          </label>

          <div className="flex flex-wrap items-center gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={run.status === 'running'}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-bg hover:bg-brand-dark hover:text-ink disabled:opacity-60"
            >
              {run.status === 'running' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {run.status === 'running' ? 'Агент ищет…' : 'Запустить агента'}
            </button>
            <button
              type="button"
              onClick={savePreset}
              className="flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm text-muted hover:border-brand/50 hover:text-ink"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Сохранить пресет
            </button>
            <button
              type="button"
              onClick={() => setFilters(EMPTY)}
              className="px-2 py-3 text-sm text-muted hover:text-ink"
            >
              Сбросить
            </button>
          </div>

          <div aria-live="polite" className="md:col-span-2">
            {run.status === 'done' && (
              <p className="rounded-xl border border-ok/30 bg-ok/10 p-3 text-sm text-ok">
                Агент завершил поиск{run.count != null ? `: найдено ${run.count}` : ''}. Список клиентов обновлён.
              </p>
            )}
            {run.status === 'error' && (
              <p className="rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">{run.message}</p>
            )}
          </div>
        </form>
      </section>

      <aside className="flex flex-col gap-5">
        <section className="card p-5">
          <h2 className="font-semibold">Уже в базе по фильтрам</h2>
          <p className="mt-1 text-xs text-muted">Город не учитывается — в базе нет этого поля</p>
          <p className="mt-4 font-mono text-4xl font-semibold text-brand">{matches.length}</p>
          <ul className="mt-3 flex flex-col gap-1.5">
            {matches.slice(0, 5).map((c) => (
              <li key={c.id} className="truncate rounded-lg bg-panel2 px-3 py-2 text-sm">
                {c.name} <span className="text-muted">· {c.country}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => onOpenClients(filters.country.trim())}
            className="mt-4 w-full rounded-lg border border-line px-3 py-2 text-sm text-muted hover:border-brand/50 hover:text-ink"
          >
            Открыть в списке клиентов
          </button>
        </section>

        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Сохранённые пресеты</h2>
          {presets.length === 0 ? (
            <p className="text-sm text-muted">Сохраните набор фильтров, чтобы быстро запускать его снова</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {presets.map((p) => (
                <li key={p.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFilters(p.filters)}
                    className="min-w-0 flex-1 truncate rounded-lg bg-panel2 px-3 py-2 text-left text-sm hover:ring-1 hover:ring-brand/40"
                  >
                    {p.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePresets((list) => list.filter((x) => x.id !== p.id))}
                    className="rounded-md p-2 text-muted hover:text-danger"
                    aria-label={`Удалить пресет ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  )
}
