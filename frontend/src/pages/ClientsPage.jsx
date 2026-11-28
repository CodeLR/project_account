import { useMemo, useState } from 'react'
import { useCompanies } from '../lib/useCompanies'
import { toDayKey, useStoredList } from '../lib/store'
import StatCards from '../components/StatCards'
import ClientList from '../components/ClientList'
import ClientDetails from '../components/ClientDetails'
import CalendarPanel from '../components/CalendarPanel'

export default function ClientsPage({ profile, country, onCountryChange }) {
  const { data: companies = [], error, isLoading } = useCompanies(country)
  const [comments, updateComments] = useStoredList('mp_comments')
  const [meetings, updateMeetings] = useStoredList('mp_meetings')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return companies
    return companies.filter((c) =>
      [c.name, c.industry, c.country, c.description, c.website].some((v) => v?.toLowerCase().includes(q)),
    )
  }, [companies, query])

  const selected = filtered.find((c) => c.id === selectedId) ?? filtered[0]
  const todayKey = toDayKey(new Date())

  const stats = {
    clients: companies.length,
    countries: new Set(companies.map((c) => c.country.toLowerCase())).size,
    upcoming: meetings.filter((m) => !m.done && m.date >= todayKey).length,
    comments: comments.length,
  }

  return (
    <div className="flex flex-col gap-5">
      <StatCards stats={stats} />

      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)_340px]">
        <ClientList
          companies={filtered}
          total={companies.length}
          isLoading={isLoading}
          error={error}
          query={query}
          onQueryChange={setQuery}
          country={country}
          onCountryChange={onCountryChange}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />

        <ClientDetails
          company={selected}
          author={profile.name}
          comments={comments.filter((c) => c.companyId === selected?.id)}
          meetings={meetings.filter((m) => m.companyId === selected?.id)}
          onAddComment={(comment) => updateComments((list) => [comment, ...list])}
          onDeleteComment={(id) => updateComments((list) => list.filter((c) => c.id !== id))}
          onAddMeeting={(meeting) => updateMeetings((list) => [...list, meeting])}
          onToggleMeeting={(id) =>
            updateMeetings((list) => list.map((m) => (m.id === id ? { ...m, done: !m.done } : m)))
          }
          onDeleteMeeting={(id) => updateMeetings((list) => list.filter((m) => m.id !== id))}
        />

        <CalendarPanel meetings={meetings} onSelectCompany={setSelectedId} />
      </div>
    </div>
  )
}
