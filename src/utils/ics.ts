import type { BookingRecord } from '../data/siteData';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDateTime(dateIso: string, timeHm: string, addMinutes = 0): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = timeHm.split(':').map(Number);
  const dt = new Date(y, m - 1, d, hh, mm + addMinutes, 0);
  return (
    `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T` +
    `${pad(dt.getHours())}${pad(dt.getMinutes())}00`
  );
}

export function buildBookingIcs(booking: BookingRecord): string {
  const dtStart = formatIcsDateTime(booking.date, booking.time, 0);
  const dtEnd = formatIcsDateTime(booking.date, booking.time, 60);
  const now = new Date();
  const dtStamp =
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T` +
    `${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;

  const subjectLabel =
    booking.subject === 'matematyka' ? 'Matematyka rozszerzona' : 'Fizyka rozszerzona';
  const summary = `Punkt po punkcie: ${subjectLabel} (${booking.tutorName})`;
  const description = [
    `Korepetycje online — ${subjectLabel}`,
    `Prowadzący: ${booking.tutorName}`,
    `Uczeń: ${booking.studentName}`,
    booking.topic ? `Temat: ${booking.topic}` : '',
  ]
    .filter(Boolean)
    .join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Punkt po punkcie//Zapisy//PL',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@punktpopunkcie.pl`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadBookingIcs(booking: BookingRecord): void {
  const ics = buildBookingIcs(booking);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lekcja-${booking.subject}-${booking.date}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
