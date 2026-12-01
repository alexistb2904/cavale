import { useCallback, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import Popup from './Popup.jsx';

// A select drawn by the site, never by the browser. Same keyboard as a native one:
// arrows move, Enter or Space pick, Escape closes, a letter jumps to the next match.
// options: [{ value, label }]. variant: "input" (form field) or "bar" (inside the booking bar).
export default function Select({ value, onChange, options, label, hideLabel = false, variant = 'input', className = '', id: givenId, invalid }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const id = givenId || `sel${uid}`;
  const anchorName = `--${id}`;
  const button = useRef(null);
  const popup = useRef(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((o) => String(o.value) === String(value)));
  const [active, setActive] = useState(selectedIndex);

  const onOpenChange = useCallback(
    (isOpen) => {
      setOpen(isOpen);
      if (isOpen) setActive(selectedIndex);
    },
    [selectedIndex],
  );

  const pick = (index) => {
    onChange(options[index].value);
    popup.current.hidePopover();
    button.current.focus();
  };

  const onKeyDown = (event) => {
    const { key } = event;
    if (!open) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        popup.current.showPopover();
      }
      return;
    }
    const move = (index) => {
      event.preventDefault();
      setActive(Math.max(0, Math.min(options.length - 1, index)));
    };
    if (key === 'ArrowDown') move(active + 1);
    else if (key === 'ArrowUp') move(active - 1);
    else if (key === 'Home') move(0);
    else if (key === 'End') move(options.length - 1);
    else if (key === 'Enter' || key === ' ') {
      // The button's own click would only close the panel, so the pick happens here.
      event.preventDefault();
      pick(active);
    } else if (key === 'Tab') popup.current.hidePopover();
    else if (key.length === 1) {
      const next = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(key.toLowerCase()));
      const first = options.findIndex((o) => o.label.toLowerCase().startsWith(key.toLowerCase()));
      if (next >= 0 || first >= 0) setActive(next >= 0 ? next : first);
    }
  };

  return (
    <div className={`select select--${variant} ${className}`}>
      <span id={`${id}-label`} className={hideLabel ? 'sr-only' : 'select__label'}>
        {label}
      </span>
      <button
        ref={button}
        id={id}
        type="button"
        className="select__button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid ? 'true' : undefined}
        popoverTarget={`${id}-pop`}
        style={{ anchorName }}
        onKeyDown={onKeyDown}
      >
        <span id={`${id}-value`}>{options[selectedIndex]?.label}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <Popup ref={popup} id={`${id}-pop`} trigger={button} anchorName={anchorName} onOpenChange={onOpenChange} className="popup--list">
        <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="select__list">
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-opt-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              className={index === active ? 'is-active' : undefined}
              onPointerMove={() => setActive(index)}
              onClick={() => pick(index)}
            >
              <span>{option.label}</span>
              {index === selectedIndex && <Check aria-hidden="true" />}
            </li>
          ))}
        </ul>
      </Popup>
    </div>
  );
}
