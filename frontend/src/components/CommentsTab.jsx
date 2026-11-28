import { useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { uid } from '../lib/store'

const TAGS = ['Звонок', 'Email', 'Интерес', 'Возражение']

export default function CommentsTab({ company, author, comments, onAdd, onDelete }) {
  const [text, setText] = useState('')
  const [tag, setTag] = useState(TAGS[0])

  const submit = (e) => {
    e?.preventDefault()
    if (!text.trim()) return
    onAdd({ id: uid(), companyId: company.id, text: text.trim(), tag, author, createdAt: new Date().toISOString() })
    setText('')
  }

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-line bg-bg/60 p-3">
        <label htmlFor="comment" className="sr-only">
          Новый комментарий
        </label>
        <textarea
          id="comment"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e)
          }}
          placeholder={`Комментарий о ${company.name}…`}
          className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <div className="flex flex-wrap items-center gap-2">
          {TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={`rounded-full px-2.5 py-1 text-xs transition ${
                tag === t ? 'bg-brand text-bg' : 'bg-panel2 text-muted hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
          <button
            type="submit"
            disabled={!text.trim()}
            className="ml-auto flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-bg hover:bg-brand-dark hover:text-ink disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Отправить
          </button>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">Комментариев пока нет. Ctrl + Enter — быстрая отправка.</p>
      ) : (
        <ol className="relative flex flex-col gap-4 border-l border-line pl-5">
          {comments.map((c) => (
            <li key={c.id} className="rise group relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-panel" />
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-ink">{c.author}</span>
                <span className="rounded bg-panel2 px-1.5 py-0.5">{c.tag}</span>
                <time dateTime={c.createdAt}>
                  {new Date(c.createdAt).toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
                <button
                  type="button"
                  onClick={() => onDelete(c.id)}
                  className="ml-auto opacity-0 transition hover:text-danger group-hover:opacity-100 focus:opacity-100"
                  aria-label="Удалить комментарий"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{c.text}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
