import { useState } from 'react'
import { LogOut, SlidersHorizontal, Sparkles, Users, UserPlus } from 'lucide-react'
import ClientsPage from '../pages/ClientsPage'
import AddClientPage from '../pages/AddClientPage'
import AgentFiltersPage from '../pages/AgentFiltersPage'

const NAV = [
  { id: 'clients', label: 'Клиенты', icon: Users },
  { id: 'agent', label: 'Фильтры агента', icon: SlidersHorizontal },
  { id: 'add-client', label: 'Добавить клиента', icon: UserPlus },
]

const initials = (name = '') =>
  name.split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()

export default function Dashboard({ profile, onLogout }) {
  const [page, setPage] = useState('clients')
  const [country, setCountry] = useState('')

  const openClients = (nextCountry) => {
    setCountry(nextCountry ?? '')
    setPage('clients')
  }

  return (
    <div className="app-dark flex min-h-screen bg-bg font-sans text-ink antialiased">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-panel/70 backdrop-blur lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-line px-5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-ok font-bold text-bg">
            M
          </div>
          <div className="leading-tight">
            <p className="font-semibold tracking-tight">MarketPilot</p>
            <p className="text-[11px] text-muted">AI CRM</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3 text-sm" aria-label="Основная навигация">
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-muted/70">Работа</p>
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPage(id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${active ? 'bg-brand/15 font-medium text-ink' : 'text-muted hover:bg-panel2 hover:text-ink'
                  }`}
              >
                {active && <span className="absolute bottom-2 left-0 top-2 w-0.5 rounded-full bg-brand" />}
                <Icon className={`h-4 w-4 ${active ? 'text-brand' : ''}`} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="m-3 rounded-xl border border-brand/30 bg-brand/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 text-brand" aria-hidden="true" />
            AI-агент
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Настройте фильтры, и агент найдёт новых клиентов под ваш профиль.
          </p>
          <button
            type="button"
            onClick={() => setPage('agent')}
            className="mt-3 w-full rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-bg hover:bg-brand-dark hover:text-ink"
          >
            Настроить поиск
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-bg/80 px-4 backdrop-blur md:px-6">
          <nav className="flex gap-1 lg:hidden" aria-label="Навигация">
            {NAV.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPage(id)}
                aria-current={page === id ? 'page' : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm ${page === id ? 'bg-brand/15 text-ink' : 'text-muted'}`}
              >
                {label}
              </button>
            ))}
          </nav>
          <h1 className="hidden text-lg font-semibold tracking-tight lg:block">
            {page === 'clients' ? 'Клиенты' : 'Фильтры AI-агента'}
          </h1>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{profile.name}</p>
              <p className="text-xs text-muted">{profile.email}</p>
            </div>
            <div
              className="grid h-9 w-9 place-items-center rounded-full bg-panel2 text-xs font-semibold text-brand ring-1 ring-line"
              aria-hidden="true"
            >
              {initials(profile.name)}
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:border-danger/50 hover:text-danger"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          {page === 'clients' ? (
            <ClientsPage profile={profile} country={country} onCountryChange={setCountry} />
          ) : page === 'agent' ? (
            <AgentFiltersPage onOpenClients={openClients} />
          ) : (
            <AddClientPage />
          )}
        </main>
      </div>
    </div>
  )
}
