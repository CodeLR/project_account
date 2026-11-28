import { CalendarClock, Globe2, MessageSquare, Users } from 'lucide-react'

const ITEMS = [
  { key: 'clients', label: 'Клиентов в базе', icon: Users, tone: 'text-brand bg-brand/15' },
  { key: 'countries', label: 'Стран', icon: Globe2, tone: 'text-ok bg-ok/15' },
  { key: 'upcoming', label: 'Предстоящих встреч', icon: CalendarClock, tone: 'text-warn bg-warn/15' },
  { key: 'comments', label: 'Комментариев', icon: MessageSquare, tone: 'text-ink bg-panel2' },
]

export default function StatCards({ stats }) {
  return (
    <section aria-label="Сводка" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {ITEMS.map(({ key, label, icon: Icon, tone }) => (
        <div key={key} className="card rise flex items-center gap-4 p-4">
          <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-2xl font-semibold tabular-nums">{stats[key]}</p>
            <p className="truncate text-xs text-muted">{label}</p>
          </div>
        </div>
      ))}
    </section>
  )
}
