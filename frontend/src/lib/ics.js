const stamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escape = (text = '') => text.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')

export function downloadMeetingIcs(meeting) {
  const start = new Date(`${meeting.date}T${meeting.time || '10:00'}`)
  const end = new Date(start.getTime() + (meeting.duration || 60) * 60000)
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MarketPilot//CRM//RU',
    'BEGIN:VEVENT',
    `UID:${meeting.id}@marketpilot`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escape(`${meeting.title} — ${meeting.companyName}`)}`,
    `DESCRIPTION:${escape(meeting.note)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `meeting-${meeting.date}.ics`
  link.click()
  URL.revokeObjectURL(url)
}
