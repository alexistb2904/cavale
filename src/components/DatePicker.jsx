import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatDay, today } from '../lib/dates.js';
import Popup from './Popup.jsx';

const pad = (n) => String(n).padStart(2, '0');
const monthOf = (iso) => `${iso.slice(0, 7)}-01`;
const addMonths = (iso, n) => {
  const date = new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1 + n, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-01`;
};
const locale = (lang) => (lang === 'en' ? 'en-GB' : 'fr-FR');

// The weeks of a month, Monday first. Days outside the month are null.
function weeksOf(month) {
  const year = +month.slice(0, 4);
  const index = +month.slice(5, 7) - 1;
  const lead = (new Date(year, index, 1).getDay() + 6) % 7;
  const length = new Date(year, index + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length }, (_, i) => `${month.slice(0, 8)}${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

// One or two months of days. Arrow keys walk the days, Page Up and Page Down change month.
function Calendar({ view, setView, months, min, isDisabled, classOf, onPick, onHover, focusDay, setFocusDay }) {
  const { t, i18n } = useTranslation();
  const grid = useRef(null);
  const moved = useRef(false);
  const lang = locale(i18n.language);
  // 1 January 2024 was a Monday.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(2024, 0, 1 + i)));

  useEffect(() => {
    if (moved.current) grid.current?.querySelector(`[data-day="${focusDay}"]`)?.focus();
    moved.current = false;
  }, [focusDay, view]);

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    let next = null;
    if (step) next = addDays(focusDay, step);
    else if (event.key === 'PageDown') next = addMonths(focusDay, 1).slice(0, 8) + focusDay.slice(8);
    else if (event.key === 'PageUp') next = addMonths(focusDay, -1).slice(0, 8) + focusDay.slice(8);
    if (!next) return;
    event.preventDefault();
    // A day that does not exist (the 31st of a short month) lands on the month's last day.
    if (Number.isNaN(Date.parse(next))) next = addDays(addMonths(next.slice(0, 8) + '01', 1), -1);
    if (next < min) next = min;
    moved.current = true;
    setFocusDay(next);
    if (next < view) setView(monthOf(next));
    else if (next >= addMonths(view, months)) setView(addMonths(monthOf(next), 1 - months));
  };

  return (
    <div className="cal" ref={grid} onKeyDown={onKeyDown} onPointerLeave={() => onHover?.('')}>
      <div className="cal__nav">
        <button type="button" className="icon-btn" aria-label={t('calendar.prev')} disabled={view <= monthOf(min)} onClick={() => setView(addMonths(view, -1))}>
          <ChevronLeft />
        </button>
        <button type="button" className="icon-btn" aria-label={t('calendar.next')} onClick={() => setView(addMonths(view, 1))}>
          <ChevronRight />
        </button>
      </div>
      <div className="cal__months">
        {Array.from({ length: months }, (_, m) => addMonths(view, m)).map((month) => (
          <div key={month} className="cal__month" role="grid" aria-label={new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(`${month}T12:00:00`))}>
            <p className="cal__title" aria-hidden="true">
              {new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(`${month}T12:00:00`))}
            </p>
            <div className="cal__row cal__row--head" role="row">
              {weekdays.map((day) => (
                <span key={day} role="columnheader">
                  {day.slice(0, 2)}
                </span>
              ))}
            </div>
            {weeksOf(month).map((week, w) => (
              <div key={w} className="cal__row" role="row">
                {week.map((day, d) =>
                  day ? (
                    <button
                      key={day}
                      type="button"
                      role="gridcell"
                      data-day={day}
                      className={`cal__day ${classOf(day)} ${day === today() ? 'is-today' : ''}`}
                      tabIndex={day === focusDay ? 0 : -1}
                      disabled={day < min || isDisabled(day)}
                      aria-label={formatDay(day, i18n.language, { weekday: 'long', day: 'numeric', month: 'long' })}
                      aria-pressed={classOf(day).includes('is-selected')}
                      onClick={() => onPick(day)}
                      onPointerEnter={() => onHover?.(day)}
                      onFocus={() => onHover?.(day)}
                    >
                      {+day.slice(8)}
                    </button>
                  ) : (
                    <span key={d} role="gridcell" />
                  ),
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function useTwoMonths() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 760px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 760px)');
    const onChange = () => setWide(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return wide ? 2 : 1;
}

function Trigger({ ref, id, label, value, placeholder, variant, popId, anchorName, invalid, onOpen }) {
  const { i18n } = useTranslation();
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      className={`datefield datefield--${variant}`}
      popoverTarget={popId}
      style={{ anchorName }}
      aria-invalid={invalid ? 'true' : undefined}
      onPointerDown={onOpen}
      onKeyDown={onOpen}
    >
      <span className="datefield__label">{label}</span>
      <span className={`datefield__value ${value ? '' : 'is-empty'}`}>{value ? formatDay(value, i18n.language) : placeholder}</span>
      <CalendarDays aria-hidden="true" />
    </button>
  );
}

// Pick-up and return in one calendar: first click sets the pick-up, second the return.
// `booked` is a list of { start, end } ranges that cannot be rented (end exclusive).
export function DateRangeField({ from, to, onChange, min = today(), booked = [], variant = 'input', invalid = false }) {
  const { t } = useTranslation();
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const fromButton = useRef(null);
  const toButton = useRef(null);
  const trigger = useRef(null);
  const popup = useRef(null);
  const months = useTwoMonths();
  const [picking, setPicking] = useState('from');
  const [view, setView] = useState(monthOf(from || min));
  const [focusDay, setFocusDay] = useState(from || min);
  const [hover, setHover] = useState('');

  const openFor = (which) => () => {
    trigger.current = which === 'from' ? fromButton.current : toButton.current;
    setPicking(which === 'to' && from ? 'to' : 'from');
  };
  const onOpenChange = useCallback(
    (open) => {
      if (!open) return setHover('');
      const start = from || min;
      setView(monthOf(start));
      setFocusDay(start);
    },
    [from, min],
  );

  const blocked = (day) => booked.some((range) => day >= range.start && day < range.end);
  // A return date cannot jump over somebody else's booking.
  const limit = from && booked.map((range) => range.start).filter((start) => start > from).sort()[0];
  const pickingReturn = (day) => picking === 'to' && from && day > from;
  const isDisabled = (day) => (pickingReturn(day) ? !!limit && day > limit : blocked(day));

  const onPick = (day) => {
    if (pickingReturn(day)) {
      onChange({ from, to: day });
      popup.current.hidePopover();
      toButton.current.focus();
    } else {
      const nextLimit = booked.map((range) => range.start).filter((start) => start > day).sort()[0];
      onChange({ from: day, to: to > day && !(nextLimit && to > nextLimit) ? to : '' });
      setPicking('to');
    }
  };

  const end = to || (picking === 'to' && hover > from ? hover : '');
  const classOf = (day) =>
    [day === from && 'is-selected is-start', day === to && 'is-selected is-end', from && end && day > from && day < end && 'in-range', from && end && day === end && !to && 'is-preview']
      .filter(Boolean)
      .join(' ');

  return (
    <div className={`daterange daterange--${variant}`}>
      <Trigger ref={fromButton} id={`df${uid}`} label={t('home.bar.pickup')} value={from} placeholder={t('calendar.pick')} variant={variant} popId={`dp${uid}`} anchorName={`--df${uid}`} invalid={invalid} onOpen={openFor('from')} />
      <Trigger ref={toButton} id={`dt${uid}`} label={t('home.bar.return')} value={to} placeholder={t('calendar.pick')} variant={variant} popId={`dp${uid}`} anchorName={`--dt${uid}`} invalid={invalid} onOpen={openFor('to')} />
      <Popup ref={popup} id={`dp${uid}`} trigger={trigger} anchorName={picking === 'to' && from ? `--dt${uid}` : `--df${uid}`} onOpenChange={onOpenChange} className="popup--cal popup--sheet" role="dialog" aria-label={t('calendar.rangeTitle')}>
        <p className="cal__hint" aria-live="polite">
          {picking === 'to' && from ? t('calendar.pickReturn') : t('calendar.pickPickup')}
        </p>
        <Calendar view={view} setView={setView} months={months} min={min} isDisabled={isDisabled} classOf={classOf} onPick={onPick} onHover={setHover} focusDay={focusDay} setFocusDay={setFocusDay} />
      </Popup>
    </div>
  );
}

// A single day (appointment).
export function DateField({ value, onChange, min = today(), label, variant = 'input', invalid = false }) {
  const { t } = useTranslation();
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const button = useRef(null);
  const popup = useRef(null);
  const [view, setView] = useState(monthOf(value || min));
  const [focusDay, setFocusDay] = useState(value || min);
  const onOpenChange = useCallback(
    (open) => {
      if (!open) return;
      setView(monthOf(value || min));
      setFocusDay(value || min);
    },
    [value, min],
  );
  const onPick = (day) => {
    onChange(day);
    popup.current.hidePopover();
    button.current.focus();
  };
  return (
    <div className={`daterange daterange--single daterange--${variant}`}>
      <Trigger ref={button} id={`d${uid}`} label={label} value={value} placeholder={t('calendar.pick')} variant={variant} popId={`p${uid}`} anchorName={`--d${uid}`} invalid={invalid} />
      <Popup ref={popup} id={`p${uid}`} trigger={button} anchorName={`--d${uid}`} onOpenChange={onOpenChange} className="popup--cal popup--sheet" role="dialog" aria-label={label}>
        <Calendar view={view} setView={setView} months={1} min={min} isDisabled={() => false} classOf={(day) => (day === value ? 'is-selected is-start is-end' : '')} onPick={onPick} focusDay={focusDay} setFocusDay={setFocusDay} />
      </Popup>
    </div>
  );
}
