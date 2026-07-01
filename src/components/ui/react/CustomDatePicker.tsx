import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { formatDate } from '@/lib/format';

interface CustomDatePickerProps {
  id?: string;
  /** ISO date string (yyyy-mm-dd), or '' when empty and not required */
  value: string;
  onChange: (value: string) => void;
  /** When true, hides the Clear action — empty state isn't allowed */
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildMonthGrid(viewDate: Date): Date[][] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const startOffset = new Date(year, month, 1).getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  const weeks: Date[][] = [];
  const cursor = new Date(gridStart);
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

// Custom calendar popover — replaces native <input type="date">. Reusable across tools.
export function CustomDatePicker({
  id,
  value,
  onChange,
  required = false,
  disabled = false,
  className = '',
}: CustomDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const selectedDate = useMemo(() => parseIso(value), [value]);
  const [viewDate, setViewDate] = useState(() => selectedDate ?? new Date());
  const [focusedDate, setFocusedDate] = useState(() => selectedDate ?? new Date());
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();
  const dialogId = `${id ?? generatedId}-calendar`;

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // On open: pick a sensible direction, seed the view around the current value
  useEffect(() => {
    if (!open) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < 340 && rect.top > spaceBelow);
    }
    const base = selectedDate ?? new Date();
    setViewDate(base);
    setFocusedDate(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep DOM focus on the roving-tabindex day cell as it changes
  useEffect(() => {
    if (!open) return;
    const el = gridRef.current?.querySelector<HTMLButtonElement>('.custom-date-picker__day--focused');
    el?.focus();
  }, [open, focusedDate, viewDate]);

  function commit(date: Date) {
    onChange(toIso(date));
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveFocus(days: number) {
    setFocusedDate(prev => {
      const next = new Date(prev);
      next.setDate(next.getDate() + days);
      if (next.getMonth() !== viewDate.getMonth() || next.getFullYear() !== viewDate.getFullYear()) {
        setViewDate(new Date(next.getFullYear(), next.getMonth(), 1));
      }
      return next;
    });
  }

  function handleGridKeyDown(e: React.KeyboardEvent) {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        moveFocus(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        moveFocus(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        moveFocus(-7);
        break;
      case 'ArrowDown':
        e.preventDefault();
        moveFocus(7);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        commit(focusedDate);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      default:
        break;
    }
  }

  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weeks = useMemo(() => buildMonthGrid(viewDate), [viewDate]);
  const today = useMemo(() => new Date(), []);

  return (
    <div
      className={`custom-date-picker${disabled ? ' custom-date-picker--disabled' : ''}${className ? ` ${className}` : ''}`}
      ref={rootRef}
    >
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className="custom-date-picker__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="custom-date-picker__icon">
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
        <span className={`custom-date-picker__value${!selectedDate ? ' custom-date-picker__value--placeholder' : ''}`}>
          {selectedDate ? formatDate(value) : 'Select date'}
        </span>
      </button>

      {open && (
        <div
          className={`custom-date-picker__popover${openUpward ? ' custom-date-picker__popover--up' : ''}`}
          role="dialog"
          aria-label="Choose date"
          aria-modal="false"
          id={dialogId}
        >
          <div className="custom-date-picker__header">
            <button
              type="button"
              className="custom-date-picker__nav"
              aria-label="Previous month"
              onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="custom-date-picker__month">{monthLabel}</span>
            <button
              type="button"
              className="custom-date-picker__nav"
              aria-label="Next month"
              onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="custom-date-picker__weekdays" aria-hidden="true">
            {WEEKDAY_LABELS.map((d, i) => <span key={i}>{d}</span>)}
          </div>

          <div className="custom-date-picker__grid" ref={gridRef} onKeyDown={handleGridKeyDown}>
            {weeks.map((week, wi) => (
              <div className="custom-date-picker__week" key={wi}>
                {week.map((date, di) => {
                  const inMonth = date.getMonth() === viewDate.getMonth();
                  const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;
                  const isFocused = isSameDay(date, focusedDate);
                  const isToday = isSameDay(date, today);
                  return (
                    <button
                      type="button"
                      key={di}
                      className={[
                        'custom-date-picker__day',
                        !inMonth && 'custom-date-picker__day--outside',
                        isSelected && 'custom-date-picker__day--selected',
                        isToday && 'custom-date-picker__day--today',
                        isFocused && 'custom-date-picker__day--focused',
                      ].filter(Boolean).join(' ')}
                      tabIndex={isFocused ? 0 : -1}
                      onClick={() => commit(date)}
                      onFocus={() => setFocusedDate(date)}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="custom-date-picker__footer">
            <button type="button" className="custom-date-picker__action" onClick={() => commit(new Date())}>
              Today
            </button>
            {!required && value && (
              <button
                type="button"
                className="custom-date-picker__action custom-date-picker__action--clear"
                onClick={() => { onChange(''); setOpen(false); triggerRef.current?.focus(); }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
