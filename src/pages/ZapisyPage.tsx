import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  TUTORS,
  formatPolishDate,
  toIsoDate,
  type BookingRecord,
  type SubjectId,
} from '../data/siteData';
import { downloadBookingIcs } from '../utils/ics';

interface ZapisyPageProps {
  bookings: BookingRecord[];
  initialTutor?: SubjectId;
  initialDate?: string;
  initialTime?: string;
  onCreateBooking: (booking: BookingRecord) => void;
  onCancelBooking: (bookingId: string) => void;
}

const WEEKDAYS = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];

function getFirstAvailableSlot(
  subject: SubjectId,
  bookedSet: Set<string>,
): { date: string; time: string } | null {
  const tutor = TUTORS[subject];
  const today = new Date();
  for (let offset = 1; offset <= 45; offset++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const iso = toIsoDate(d);
    if (tutor.blockedDates.includes(iso)) continue;
    const hours = tutor.weeklyHours[d.getDay()] ?? [];
    for (const h of hours) {
      if (!bookedSet.has(`${subject}|${iso}|${h}`)) {
        return { date: iso, time: h };
      }
    }
  }
  return null;
}

export const ZapisyPage: React.FC<ZapisyPageProps> = ({
  bookings,
  initialTutor,
  initialDate,
  initialTime,
  onCreateBooking,
  onCancelBooking,
}) => {
  const [subject, setSubject] = useState<SubjectId>(initialTutor ?? 'matematyka');

  const bookedSet = useMemo(
    () => new Set(bookings.map((b) => `${b.subject}|${b.date}|${b.time}`)),
    [bookings],
  );

  const defaultSlot = useMemo(
    () => getFirstAvailableSlot(initialTutor ?? 'matematyka', bookedSet),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [selectedDate, setSelectedDate] = useState<string>(
    initialDate ?? defaultSlot?.date ?? toIsoDate(new Date()),
  );
  const [selectedTime, setSelectedTime] = useState<string>(
    initialTime ?? defaultSlot?.time ?? '',
  );

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = initialDate ? new Date(`${initialDate}T12:00:00`) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [lastBooking, setLastBooking] = useState<BookingRecord | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  // Sync if user navigates from a specific tutor/slot link
  useEffect(() => {
    if (initialTutor) {
      setSubject(initialTutor);
    }
    if (initialDate) {
      setSelectedDate(initialDate);
      const parsed = new Date(`${initialDate}T12:00:00`);
      setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    }
    if (initialTime) {
      setSelectedTime(initialTime);
    }
  }, [initialTutor, initialDate, initialTime]);

  const tutor = TUTORS[subject];
  const todayIso = toIsoDate(new Date());

  const handleChangeSubject = (next: SubjectId) => {
    setSubject(next);
    setLastBooking(null);
    const first = getFirstAvailableSlot(next, bookedSet);
    if (first) {
      setSelectedDate(first.date);
      setSelectedTime(first.time);
      const parsed = new Date(`${first.date}T12:00:00`);
      setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    } else {
      setSelectedTime('');
    }
  };

  // Build calendar cells for viewMonth (Monday-first grid)
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6

    const cells: Array<{
      iso: string | null;
      dayNum?: number;
      availableCount: number;
      isPast: boolean;
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ iso: null, availableCount: 0, isPast: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      const iso = toIsoDate(dateObj);
      const isPast = iso <= todayIso;
      const rawHours =
        isPast || tutor.blockedDates.includes(iso) ? [] : (tutor.weeklyHours[dateObj.getDay()] ?? []);
      const freeHours = rawHours.filter((h) => !bookedSet.has(`${subject}|${iso}|${h}`));
      cells.push({
        iso,
        dayNum: day,
        availableCount: freeHours.length,
        isPast,
      });
    }

    return cells;
  }, [viewMonth, todayIso, tutor, bookedSet, subject]);

  const hoursForSelectedDate = useMemo(() => {
    if (!selectedDate || selectedDate <= todayIso) return [];
    const d = new Date(`${selectedDate}T12:00:00`);
    if (tutor.blockedDates.includes(selectedDate)) return [];
    const rawHours = tutor.weeklyHours[d.getDay()] ?? [];
    return rawHours.map((time) => ({
      time,
      booked: bookedSet.has(`${subject}|${selectedDate}|${time}`),
    }));
  }, [selectedDate, todayIso, tutor, bookedSet, subject]);

  const monthLabel = viewMonth.toLocaleDateString('pl-PL', {
    month: 'long',
    year: 'numeric',
  });

  const handleSelectDate = (iso: string) => {
    setSelectedDate(iso);
    setLastBooking(null);
    const d = new Date(`${iso}T12:00:00`);
    const raw = tutor.weeklyHours[d.getDay()] ?? [];
    const firstFree = raw.find((h) => !bookedSet.has(`${subject}|${iso}|${h}`));
    setSelectedTime(firstFree ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !studentName.trim() || !email.trim()) return;

    const record: BookingRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subject,
      tutorName: tutor.name,
      date: selectedDate,
      time: selectedTime,
      studentName: studentName.trim(),
      email: email.trim(),
      topic: topic.trim(),
      createdAt: new Date().toISOString(),
    };

    onCreateBooking(record);
    setLastBooking(record);
    setTopic('');
    setSelectedTime('');
    setTimeout(() => {
      successRef.current?.focus();
    }, 30);
  };

  const handleBookAnother = () => {
    setLastBooking(null);
    const nextFree = getFirstAvailableSlot(subject, bookedSet);
    if (nextFree) {
      setSelectedDate(nextFree.date);
      setSelectedTime(nextFree.time);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-[var(--roz)] pt-14 pb-10 md:pt-20 md:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#14211e]">
            Umów lekcję online
          </h1>
          <p className="text-lg sm:text-xl text-[#3d4f4a] max-w-2xl">
            Wybierz przedmiot, dzień i godzinę. Lekcja trwa 60 minut.
          </p>
        </div>
      </section>

      {/* Interactive Calendar & Booking Form */}
      <section className="bg-[var(--roz)] pb-20 md:pb-28">
        <div
          id="zapisy"
          className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-start"
        >
          {/* Left column: Subject toggle + Month Calendar + Time Slots */}
          <div className="space-y-6">
            {/* Subject / Tutor Switcher */}
            <div id="wybor" className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Wybierz przedmiot">
              {(['matematyka', 'fizyka'] as SubjectId[]).map((id) => {
                const t = TUTORS[id];
                const active = subject === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleChangeSubject(id)}
                    aria-pressed={active}
                    className={`text-left p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-white border-[#14211e]'
                        : 'bg-[var(--papier)] border-[#14211e]/12 hover:border-[#14211e]/35'
                    }`}
                  >
                    <div className="font-display font-bold text-lg text-[#14211e]">
                      {t.subjectLabel}
                    </div>
                    <div className="text-sm text-[#3d4f4a] mt-0.5">
                      {t.name} · {t.rate} zł / 60 min
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Monthly Calendar */}
            <div className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-5 sm:p-7 space-y-5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  id="wstecz"
                  aria-label="Poprzedni miesiąc"
                  onClick={() =>
                    setViewMonth(
                      (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1),
                    )
                  }
                  className="w-10 h-10 rounded-xl border border-[#14211e]/15 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2
                  id="mies"
                  aria-live="polite"
                  className="font-display font-bold text-xl capitalize text-[#14211e]"
                >
                  {monthLabel}
                </h2>
                <button
                  type="button"
                  id="dalej"
                  aria-label="Następny miesiąc"
                  onClick={() =>
                    setViewMonth(
                      (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1),
                    )
                  }
                  className="w-10 h-10 rounded-xl border border-[#14211e]/15 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[#3d4f4a]">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div id="siatka" className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell.iso) {
                    return <div key={`empty-${idx}`} aria-hidden="true" />;
                  }
                  const isSelected = cell.iso === selectedDate;
                  const disabled = cell.availableCount === 0;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectDate(cell.iso!)}
                      aria-pressed={isSelected}
                      aria-label={`${formatPolishDate(cell.iso)}, wolnych terminów: ${cell.availableCount}`}
                      className={`h-11 rounded-xl font-semibold text-sm tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#14211e] text-white cursor-pointer'
                          : disabled
                            ? 'text-[#14211e]/25 cursor-not-allowed'
                            : 'bg-white border border-[#14211e]/15 text-[#14211e] hover:border-[#14211e] cursor-pointer'
                      }`}
                    >
                      {cell.dayNum}
                    </button>
                  );
                })}
              </div>

              {/* Time slots for selected day */}
              <div className="pt-4 border-t border-[#14211e]/10 space-y-3">
                <p id="dzien-opis" aria-live="polite" className="font-semibold text-[#14211e]">
                  {selectedDate
                    ? `Wolne godziny: ${formatPolishDate(selectedDate)}`
                    : 'Wybierz dzień w kalendarzu'}
                </p>

                <div id="godziny" className="flex flex-wrap gap-2.5">
                  {hoursForSelectedDate.length === 0 ? (
                    <p className="text-sm text-[#3d4f4a]">
                      Brak wolnych terminów w tym dniu. Wybierz inny podświetlony dzień.
                    </p>
                  ) : (
                    hoursForSelectedDate.map(({ time, booked }) => {
                      const active = selectedTime === time && !booked;
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={booked}
                          onClick={() => {
                            setSelectedTime(time);
                            setLastBooking(null);
                          }}
                          aria-pressed={active}
                          className={`px-4 h-11 rounded-xl font-display font-bold text-base tabular-nums transition-colors ${
                            booked
                              ? 'bg-[#14211e]/5 text-[#14211e]/30 line-through cursor-not-allowed'
                              : active
                                ? 'bg-[#0b8a6f] text-white cursor-pointer'
                                : 'bg-white border border-[#14211e]/20 text-[#14211e] hover:border-[#14211e] cursor-pointer'
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Form + Confirmation + My Lessons */}
          <div className="space-y-6">
            {!lastBooking ? (
              <form
                id="formularz"
                onSubmit={handleSubmit}
                className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 space-y-5"
              >
                <h2 className="text-2xl sm:text-3xl font-bold">Twoje dane</h2>
                <p id="podsumowanie" aria-live="polite" className="text-sm font-semibold text-[#0b8a6f]">
                  {selectedDate && selectedTime
                    ? `${tutor.subjectLabel} (${tutor.name}) · ${formatPolishDate(selectedDate)}, godz. ${selectedTime}`
                    : 'Wybierz dzień i godzinę z kalendarza po lewej.'}
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="f-imie" className="block text-sm font-semibold text-[#14211e]">
                    Imię
                  </label>
                  <input
                    id="f-imie"
                    name="imie"
                    autoComplete="given-name"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="np. Kacper"
                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#14211e]/25 text-[#14211e] text-base"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="f-email" className="block text-sm font-semibold text-[#14211e]">
                    E-mail
                  </label>
                  <input
                    id="f-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kacper@example.com"
                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#14211e]/25 text-[#14211e] text-base"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="f-temat" className="block text-sm font-semibold text-[#14211e]">
                    Nad czym chcesz popracować?
                  </label>
                  <textarea
                    id="f-temat"
                    name="temat"
                    rows={3}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Na przykład: zadania z parametrem"
                    className="w-full p-4 rounded-xl bg-white border border-[#14211e]/25 text-[#14211e] text-base resize-y"
                  />
                </div>

                <button
                  type="submit"
                  id="wyslij"
                  disabled={!selectedDate || !selectedTime}
                  className="btn-primary w-full"
                >
                  Zarezerwuj lekcję
                </button>

                <p className="text-xs text-[#3d4f4a]">
                  Nie masz 18 lat? Umów lekcję razem z rodzicem lub opiekunem.
                </p>
              </form>
            ) : (
              <div
                ref={successRef}
                id="sukces"
                tabIndex={-1}
                role="status"
                className="bg-[var(--mieta)] border border-[#14211e]/15 rounded-2xl p-6 sm:p-8 space-y-5"
              >
                <h2 className="text-2xl sm:text-3xl font-bold">Lekcja zarezerwowana</h2>
                <p id="sukces-opis" className="text-[#14211e]/90 leading-relaxed">
                  <strong>{TUTORS[lastBooking.subject].subjectLabel}</strong> z{' '}
                  <strong>{lastBooking.tutorName}</strong> —{' '}
                  {formatPolishDate(lastBooking.date)} o godzinie{' '}
                  <strong className="tabular-nums">{lastBooking.time}</strong>.
                  {lastBooking.topic && ` Temat: ${lastBooking.topic}.`}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    id="ics"
                    onClick={() => downloadBookingIcs(lastBooking)}
                    className="btn-primary"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>Dodaj do kalendarza (.ics)</span>
                  </button>
                  <button
                    type="button"
                    id="nastepna"
                    onClick={handleBookAnother}
                    className="btn-secondary"
                  >
                    Umów kolejną
                  </button>
                </div>
              </div>
            )}

            <p className="text-xs text-[#3d4f4a] leading-relaxed">
              Wersja testowa: rezerwacje zapisują się tylko w tej przeglądarce i nikt ich jeszcze nie dostaje.
            </p>

            {/* User's booked lessons */}
            {bookings.length > 0 && (
              <div
                id="moje-box"
                className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-xl font-bold">Twoje lekcje</h3>
                <ul id="moje" className="divide-y divide-[#14211e]/10">
                  {bookings.map((b) => (
                    <li
                      key={b.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-semibold text-sm text-[#14211e]">
                          {TUTORS[b.subject].subjectLabel} · {b.tutorName}
                        </div>
                        <div className="text-sm text-[#3d4f4a] tabular-nums">
                          {formatPolishDate(b.date)}, godz. {b.time}
                        </div>
                        {b.topic && (
                          <div className="text-xs text-[#3d4f4a] truncate">Temat: {b.topic}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => downloadBookingIcs(b)}
                          aria-label={`Pobierz plik kalendarza .ics dla lekcji ${b.date}`}
                          className="w-9 h-9 rounded-lg border border-[#14211e]/15 inline-flex items-center justify-center hover:bg-white cursor-pointer"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(b.id)}
                          aria-label={`Odwołaj lekcję ${b.date} ${b.time}`}
                          className="w-9 h-9 rounded-lg text-[#3d4f4a] hover:text-[#b91c1c] hover:bg-[#b91c1c]/8 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
