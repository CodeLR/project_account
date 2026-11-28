import { useState } from 'react'
import { Building2, CalendarDays, ExternalLink, Globe2, MessageSquare } from 'lucide-react'
import CommentsTab from './CommentsTab'
import MeetingsTab from './MeetingsTab'

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export default function ClientDetails({ company, author, comments, meetings, ...handlers }) {
  const [tab, setTab] = useState('comments')

  if (!company) {
    return (
      <section className="card grid min-h-96 place-items-center p-8 text-center text-sm text-muted">
        Выберите клиента из списка, чтобы увидеть его данные
      </section>
    )
  }

  const tabs = [
    { id: 'comments', label: 'Комментарии', icon: MessageSquare, count: comments.length },
    { id: 'meetings', label: 'Встречи', icon: CalendarDays, count: meetings.length },
  ]

  return (
    <section className="card flex min-w-0 flex-col" aria-labelledby="client-title">
      <div className="relative overflow-hidden border-b border-line p-5">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-ok text-xl font-bold text-bg">
            {company.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="client-title" className="text-xl font-semibold tracking-tight text-balance">
              {company.name}
            </h2>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1 rounded-full bg-ok/15 px-2.5 py-1 text-ok">
                <Globe2 className="h-3 w-3" aria-hidden="true" />
                {company.country}
              </span>
              {company.industry && (
                <span className="flex items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-brand">
                  <Building2 className="h-3 w-3" aria-hidden="true" />
                  {company.industry}
                </span>
              )}
              <span className="rounded-full bg-panel2 px-2.5 py-1 text-muted">
                Добавлен {formatDate(company.created_at)}
              </span>
            </div>
          </div>
          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted hover:border-brand/50 hover:text-ink"
            >
              Сайт
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <p className="relative mt-4 text-sm leading-relaxed text-muted text-pretty">
          {company.description || 'Описание компании пока не добавлено.'}
        </p>
      </div>

      <div className="flex gap-1 border-b border-line px-3" role="tablist" aria-label="Работа с клиентом">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-3 text-sm transition ${
              tab === id ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
            <span className="rounded bg-panel2 px-1.5 font-mono text-[11px]">{count}</span>
          </button>
        ))}
      </div>

      <div className="p-5" role="tabpanel">
        {tab === 'comments' ? (
          <CommentsTab
            company={company}
            author={author}
            comments={comments}
            onAdd={handlers.onAddComment}
            onDelete={handlers.onDeleteComment}
          />
        ) : (
          <MeetingsTab
            company={company}
            meetings={meetings}
            onAdd={handlers.onAddMeeting}
            onToggle={handlers.onToggleMeeting}
            onDelete={handlers.onDeleteMeeting}
          />
        )}
      </div>
    </section>
  )
}
