// Typed date and time boxes for the Astrology and Flying Star pages. Made for phone number pads: the dashes and
// the colon appear by themselves, AM and PM are buttons, and the line under the box shows what was understood.
const TypedFields = (function () {
  const pad = n => String(n).padStart(2, '0');
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  // 1971-12-25, 1971/12/25, 19711225, Dec 25 1971 or 25 December 1971. Gives YYYY-MM-DD, or '' when it can't be read
  function readDate(text) {
    text = text.trim();
    let y, m, d, x;
    if ((x = /^(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})$/.exec(text) || /^(\d{4})(\d\d)(\d\d)$/.exec(text))) [, y, m, d] = x.map(Number);
    else if ((x = /^([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i.exec(text))) { m = MONTHS.indexOf(x[1].slice(0, 3).toLowerCase()) + 1; d = +x[2]; y = +x[3]; }
    else if ((x = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,9})\.?,?\s+(\d{4})$/i.exec(text))) { d = +x[1]; m = MONTHS.indexOf(x[2].slice(0, 3).toLowerCase()) + 1; y = +x[3]; }
    if (!m || !d || m > 12 || new Date(Date.UTC(y, m - 1, d)).getUTCDate() !== d) return '';
    return `${y}-${pad(m)}-${pad(d)}`;
  }
  // 7:30 PM, 0730pm, 7 p.m. or 19:30. Gives HH:MM, or '' when it can't be read, or 'ampm' when AM or PM is missing
  function readTime(text) {
    const m = /^(\d{1,2})(?:[:. ]?(\d\d))?\s*([ap])?\.?\s*(?:m\.?)?$/i.exec(text.trim());
    if (!m || (m[3] ? false : /m/i.test(text))) return '';
    let h = +m[1]; const min = +(m[2] || 0);
    if (min > 59 || h > 23 || (m[3] && (h < 1 || h > 12)) || (!m[3] && !m[2])) return '';
    if (!m[3] && h >= 1 && h <= 12) return 'ampm';
    if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0);
    return `${pad(h)}:${pad(min)}`;
  }

  function shapeDate(v) {
    if (/^\d{4}-\d[-/. ]$/.test(v)) return `${v.slice(0, 5)}0${v[5]}-`;      // 1971-1- becomes 1971-01-
    if (!/^[\d-]+$/.test(v) || /^\d{4}-\d{1,2}-\d{0,2}$/.test(v)) return v;
    const d = v.replace(/-/g, '').slice(0, 8);
    return [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join('-');
  }
  function shapeTime(v) {
    if (!/^\d{3,}$/.test(v) && !/^\d{1,2}:\d{3,}$/.test(v)) return v;
    const d = v.replace(':', '').slice(0, 4), cut = d.length === 4 || d[0] === '0' ? 2 : 1;
    return `${d.slice(0, cut)}:${d.slice(cut)}`;
  }
  // Tidy only while typing at the end of the box, never while deleting or while the keyboard is still composing
  const typing = (e, input) => !e.isComposing && !/^delete/.test(e.inputType || '') && input.selectionStart === input.value.length;

  function date(input, note) {
    const sample = note.textContent;
    const show = () => {
      const v = readDate(input.value);
      note.textContent = v ? '\u2713 ' + new Date(v + 'T12:00Z').toLocaleDateString('en-CA', { timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : sample;
      note.classList.toggle('ok', !!v);
    };
    input.addEventListener('input', e => { if (typing(e, input)) { const v = shapeDate(input.value); if (v !== input.value) input.value = v; } show(); });
    input.addEventListener('blur', () => { const v = readDate(input.value); if (v) input.value = v; show(); });
    if (input.form) input.form.addEventListener('reset', () => setTimeout(show));
    return { value: () => readDate(input.value), set: v => { input.value = v; show(); } };
  }

  function time(input, group, note) {
    const sample = note.textContent, buttons = [...group.querySelectorAll('button')];
    let half = '';                                                          // 'AM', 'PM' or not chosen yet
    const value = () => {
      const text = input.value.trim(), h = parseInt(text, 10);
      if (!text) return '';
      return readTime(/[a-z]/i.test(text) || h > 12 || h === 0 ? text : `${text} ${half}`);      // typed letters or a 24-hour time win over the buttons
    };
    const show = () => {
      const v = value(), h = +v.slice(0, 2), ok = /^\d/.test(v);
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.value === half)));
      note.textContent = ok ? `\u2713 ${h % 12 || 12}:${v.slice(3)} ${h < 12 ? 'AM' : 'PM'}` : v === 'ampm' ? 'Now tap AM or PM' : sample;
      note.classList.toggle('ok', ok);
    };
    const settle = () => { const v = value(), h = +v.slice(0, 2); if (/^\d/.test(v)) { half = h < 12 ? 'AM' : 'PM'; input.value = `${pad(h % 12 || 12)}:${v.slice(3)}`; } show(); };
    input.addEventListener('input', e => { if (typing(e, input)) { const v = shapeTime(input.value); if (v !== input.value) input.value = v; } show(); });
    input.addEventListener('blur', settle);
    buttons.forEach(b => b.addEventListener('click', () => { half = b.value; input.value = input.value.replace(/\s*[ap]\.?\s*m?\.?\s*$/i, ''); settle(); input.dispatchEvent(new Event('input', { bubbles: true })); }));
    const clear = () => { half = ''; input.value = ''; show(); };
    if (input.form) input.form.addEventListener('reset', () => setTimeout(clear));
    show();
    return { value, clear };
  }
  return { date, time, readDate, readTime };
})();
