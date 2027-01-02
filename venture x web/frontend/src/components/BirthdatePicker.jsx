'use client'

import { useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { calculateAge, formatBirthDate, parseBirthDate } from '../lib/age'

const MONTHS = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date(2020, month, 1)),
)
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function toDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function BirthdatePicker({ value, onChange }) {
  const today = new Date()
  const selectedDate = parseBirthDate(value)
  const [isOpen, setIsOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(
    () =>
      new Date(
        selectedDate?.getFullYear() ?? today.getFullYear() - 18,
        selectedDate?.getMonth() ?? today.getMonth(),
        1,
      ),
  )

  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()
  const calendarStart = new Date(year, month, 1 - new Date(year, month, 1).getDay())
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStart.getFullYear(), calendarStart.getMonth(), calendarStart.getDate() + index)
    const age = calculateAge(toDateString(date))
    return {
      date,
      dateString: toDateString(date),
      isCurrentMonth: date.getMonth() === month,
      isSelected: dateStringEquals(date, selectedDate),
      isDisabled: age === null || age < 1 || age > 120,
    }
  })
  const selectedAge = calculateAge(value)
  const currentYear = today.getFullYear()
  const years = Array.from({ length: 121 }, (_, index) => currentYear - index)

  const changeMonth = (offset) => {
    setVisibleMonth(new Date(year, month + offset, 1))
  }

  const changeSelection = (dateString) => {
    onChange(dateString)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-required="true"
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between rounded-sm border border-border-strong bg-black/50 px-4 py-3 text-left text-base text-white outline-none transition hover:border-brand-crimson focus:border-brand-crimson"
      >
        <span className={value ? 'text-white' : 'text-text-muted'}>
          {value ? formatBirthDate(value) : 'Select your birthdate'}
        </span>
        <CalendarDays className="h-5 w-5 text-brand-soft" />
      </button>

      {selectedAge !== null && (
        <p className="mt-2 text-sm text-text-secondary" aria-live="polite">
          Age (calculated from birthdate):{' '}
          <span className="font-semibold text-brand-soft">{selectedAge} years</span>
        </p>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose birthdate"
          className="absolute z-30 mt-2 w-full min-w-[19rem] rounded-sm border border-brand-crimson/40 bg-bg-secondary p-4 shadow-[0_16px_40px_rgba(0,0,0,0.65)]"
        >
          <div className="flex items-center gap-2">
            <select
              aria-label="Birth month"
              value={month}
              onChange={(event) =>
                setVisibleMonth(new Date(year, Number(event.target.value), 1))
              }
              className="min-w-0 flex-1 rounded-sm border border-border-strong bg-bg-elevated px-2 py-2 font-tech text-sm font-bold text-white outline-none focus:border-brand-crimson"
            >
              {MONTHS.map((monthName, index) => (
                <option key={monthName} value={index}>
                  {monthName}
                </option>
              ))}
            </select>
            <select
              aria-label="Birth year"
              value={year}
              onChange={(event) =>
                setVisibleMonth(new Date(Number(event.target.value), month, 1))
              }
              className="w-24 rounded-sm border border-border-strong bg-bg-elevated px-2 py-2 font-tech text-sm font-bold text-white outline-none focus:border-brand-crimson"
            >
              {years.map((optionYear) => (
                <option key={optionYear} value={optionYear}>
                  {optionYear}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
              className="rounded-sm border border-border-strong p-2 text-text-secondary transition hover:border-brand-crimson hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              disabled={year === currentYear && month === today.getMonth()}
              onClick={() => changeMonth(1)}
              className="rounded-sm border border-border-strong p-2 text-text-secondary transition hover:border-brand-crimson hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center font-tech text-[11px] font-bold tracking-wider text-text-muted uppercase">
            {WEEKDAYS.map((weekday) => (
              <span key={weekday} className="py-1">
                {weekday}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {days.map(({ date, dateString, isCurrentMonth, isSelected, isDisabled }) => (
              <button
                key={dateString}
                type="button"
                aria-label={formatBirthDate(dateString)}
                aria-pressed={isSelected}
                disabled={isDisabled}
                onClick={() => {
                  setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1))
                  changeSelection(dateString)
                }}
                className={`aspect-square rounded-sm text-sm transition disabled:cursor-not-allowed disabled:opacity-20 ${
                  isSelected
                    ? 'bg-brand-crimson font-bold text-white'
                    : isCurrentMonth
                      ? 'text-text-primary hover:bg-brand-crimson/20 hover:text-white'
                      : 'text-text-muted hover:bg-white/5 hover:text-text-secondary'
                }`}
              >
                {date.getDate()}
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <p className="text-xs text-text-muted">Future dates are unavailable.</p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-text-secondary uppercase hover:text-white"
            >
              Close <ChevronDown className="h-3 w-3 rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function dateStringEquals(date, selectedDate) {
  return (
    selectedDate !== null &&
    date.getFullYear() === selectedDate.getFullYear() &&
    date.getMonth() === selectedDate.getMonth() &&
    date.getDate() === selectedDate.getDate()
  )
}
