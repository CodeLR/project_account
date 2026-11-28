import { useState } from 'react'
import { CalendarPlus, Check, Download, Trash2 } from 'lucide-react'
import { toDayKey, uid } from '../lib/store'
import { downloadMeetingIcs } from '../lib/ics'

const emptyForm = () => ({ title: '', date: toDayKey(new Date()), time: '10:00', duration: 60, note: '' })

export default function MeetingsTab({ company, meetings, onAdd, onToggle, onDelete }) {
  const [form, setForm] = useState(emptyForm)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const sorted = [...meetings].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onAdd({
      ...form,
      id: uid(),
      title: form.title.trim(),
      duration: Number(form.duration),
      companyId: company.id,
      companyName: company.name,
      done: false,
    })
    setForm(emptyForm())
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submit} className="grid gap-3 rounded-xl border border-line bg-bg/60 p-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs text-muted sm:col-span-2">
          Тема встречи
          <input required value={form.title} onChange={set('title')} placeholder="Презентация продукта" className="field" />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-muted">
          Дата
          <input type="date" required value={form.date} onChange={set('date')} className="field" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-xs text-muted">
            Время
            <input type="time" required value={form.time} onChange={set('time')} className="field" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-muted">
            Длительность
            <select value={form.duration} onChange={set('duration')} className="field">
              {[30, 60, 90, 120].map((m) => (
                <option key={m} value={m}>
                  {m} мин
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1.5 text-xs text-muted sm:col-span-2">
          Заметка
          <input value={form.note} onChange={set('note')} placeholder="Ссылка на звонок, повестка…" className="field" />
        </label>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-bg hover:bg-brand-dark hover:text-ink sm:col-span-2"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Записать в календарь
        </button>
      </form>

      {sorted.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted">Встреч с этим клиентом пока нет</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sorted.map((m) => (
            <li
              key={m.id}
              className={`rise flex items-center gap-3 rounded-xl border border-line bg-panel2/60 p-3 ${m.done ? 'opacity-60' : ''}`}
            >
              <button
                type="button"
                onClick={() => onToggle(m.id)}
                aria-pressed={m.done}
                aria-label={m.done ? 'Отметить как запланированную' : 'Отметить как проведённую'}
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${
                  m.done ? 'border-ok bg-ok text-bg' : 'border-line hover:border-ok'
                }`}
              >
                {m.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
              <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-bg py-1 font-mono">
                <span className="text-sm font-semibold">{m.date.slice(8)}.{m.date.slice(5, 7)}</span>
                <span className="text-[11px] text-brand">{m.time}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${m.done ? 'line-through' : ''}`}>{m.title}</p>
                <p className="truncate text-xs text-muted">
                  {m.duration} мин{m.note ? ` · ${m.note}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadMeetingIcs(m)}
                className="rounded-md p-1.5 text-muted hover:bg-bg hover:text-ink"
                aria-label="Скачать в Google / Outlook календарь (.ics)"
                title="Добавить в Google / Outlook (.ics)"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(m.id)}
                className="rounded-md p-1.5 text-muted hover:bg-bg hover:text-danger"
                aria-label="Удалить встречу"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
