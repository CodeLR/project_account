import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { toDayKey, pad } from '../lib/store'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export default function CalendarPanel({ meetings, onSelectCompany }) {
  const today = new Date()
  const todayKey = toDayKey(today)
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState(todayKey)

  const byDay = useMemo(() => {
    const map = {}
    for (const m of meetings) (map[m.date] ??= []).push(m)
    Object.values(map).forEach((list) => list.sort((a, b) => a.time.localeCompare(b.time)))
    return map
  }, [meetings])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  const upcoming = meetings
    .filter((m) => !m.done && m.date >= todayKey)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 5)

  const dayMeetings = byDay[selectedDay] ?? []

  return (
    <aside className="flex flex-col gap-5" aria-label="Календарь встреч">
      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold capitalize">
            {cursor.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="rounded-md p-1.5 text-muted hover:bg-panel2 hover:text-ink"
              aria-label="Предыдущий месяц"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="rounded-md p-1.5 text-muted hover:bg-panel2 hover:text-ink"
              aria-label="Следующий месяц"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-1 text-[10px] font-semibold uppercase tracking-wider text-muted/70">
              {d}
            </span>
          ))}
          {cells.map((day, i) => {
            if (!day) return <span key={`e${i}`} />
            const key = `${year}-${pad(month + 1)}-${pad(day)}`
            const count = byDay[key]?.length ?? 0
            const isToday = key === todayKey
            const isSelected = key === selectedDay
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDay(key)}
                aria-pressed={isSelected}
                aria-label={`${day}, встреч: ${count}`}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${
                  isSelected
                    ? 'bg-brand font-semibold text-bg'
                    : isToday
                      ? 'text-brand ring-1 ring-brand/50'
                      : 'hover:bg-panel2'
                }`}
              >
                {day}
                {count > 0 && (
                  <span className={`absolute bottom-1 h-1 w-1 rounded-full ${isSelected ? 'bg-bg' : 'bg-ok'}`} />
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-2 text-xs text-muted">
            {new Date(`${selectedDay}T00:00`).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          {dayMeetings.length === 0 ? (
            <p className="text-sm text-muted/70">Нет встреч</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {dayMeetings.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCompany(m.companyId)}
                    className="flex w-full items-center gap-2 rounded-lg bg-panel2 px-2.5 py-2 text-left text-sm hover:ring-1 hover:ring-brand/40"
                  >
                    <span className="font-mono text-xs text-brand">{m.time}</span>
                    <span className={`truncate ${m.done ? 'text-muted line-through' : ''}`}>{m.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Ближайшие встречи</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted">Запланируйте встречу во вкладке клиента</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onSelectCompany(m.companyId)}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-panel2"
                >
                  <div className="flex w-12 shrink-0 flex-col items-center rounded-lg bg-warn/15 py-1 text-warn">
                    <span className="font-mono text-sm font-semibold">{m.date.slice(8)}</span>
                    <span className="text-[10px] uppercase">
                      {new Date(`${m.date}T00:00`).toLocaleDateString('ru-RU', { month: 'short' })}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m.title}</p>
                    <p className="truncate text-xs text-muted">
                      {m.time} · {m.companyName}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  )
}
