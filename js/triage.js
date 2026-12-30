const KEY = 'wosanova-triage';
const form = document.querySelector('#triage-form');
const board = document.querySelector('#board');
const role = sessionStorage.getItem('wosanova-role');
const levels = { Red: 0, Orange: 10, Yellow: 60, Green: 240 };
const order = Object.keys(levels);

const load = () => JSON.parse(localStorage.getItem(KEY)) || [];
const store = (list) => localStorage.setItem(KEY, JSON.stringify(list));
const change = (id, changes) => {
  store(load().map((p) => (p.id === id ? { ...p, ...changes } : p)));
  showBoard();
};

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showBoard() {
  const waiting = load()
    .filter((p) => !p.seen)
    .sort((a, b) => order.indexOf(a.colour) - order.indexOf(b.colour) || a.id - b.id);

  board.replaceChildren();
  if (waiting.length === 0) add(board, 'p', 'No one is waiting.');

  waiting.forEach((p) => {
    const minutes = Math.floor((Date.now() - p.id) / 60000);
    const card = add(board, 'article', '', `patient-card level-${p.colour.toLowerCase()}`);
    add(card, 'h3', `${p.colour.toUpperCase()}: ${p.name}`);
    add(card, 'p', p.complaint);
    add(card, 'p', `RR ${p.rr || '–'} · HR ${p.hr || '–'} · BP ${p.bp || '–'} · Temp ${p.temp || '–'} · SpO2 ${p.spo2 || '–'} · ${p.avpu}`);
    const late = minutes >= levels[p.colour];
    add(card, 'p', `Waiting ${minutes} min${late ? ' · SEE NOW' : ''}`, late ? 'danger' : '');

    if (role === 'Triage nurse') {
      const label = add(card, 'label', 'Re-triage ');
      const select = add(label, 'select', '', 'search-input');
      order.forEach((colour) => add(select, 'option', colour));
      select.value = p.colour;
      select.addEventListener('change', () => change(p.id, { colour: select.value }));
    }

    if (role === 'Doctor') {
      const button = add(card, 'button', 'Mark as seen', 'button button-secondary');
      button.type = 'button';
      button.addEventListener('click', () => change(p.id, { seen: new Date().toLocaleString() }));
    }
  });
}

form.hidden = role !== 'Triage nurse';
form.addEventListener('submit', (event) => {
  event.preventDefault();
  store([...load(), { ...Object.fromEntries(new FormData(form)), id: Date.now() }]);
  form.reset();
  showBoard();
});

window.addEventListener('storage', showBoard);
setInterval(() => {
  if (!board.contains(document.activeElement)) showBoard();
}, 30000);
showBoard();