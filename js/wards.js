const KEY = 'wosanova-beds';
const role = sessionStorage.getItem('wosanova-role');
const canAdmit = role === 'Doctor' || role === 'Triage nurse';
const beds = document.querySelector('#beds');
const statusLine = document.querySelector('#ward-status');
const names = ['Bed 1', 'Bed 2', 'Bed 3', 'Bed 4', 'Bed 5', 'Bed 6'];
const load = () => JSON.parse(localStorage.getItem(KEY)) || {};

function setBed(name, value) {
  localStorage.setItem(KEY, JSON.stringify({ ...load(), [name]: value }));
  statusLine.textContent = '';
  showBeds();
}

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function addButton(parent, text, action) {
  const button = add(parent, 'button', text, 'button button-secondary');
  button.type = 'button';
  button.addEventListener('click', action);
}

function showBeds() {
  const data = load();
  beds.replaceChildren();
  const free = names.filter((name) => !data[name]).length;
  document.querySelector('#summary-line').textContent = `${free} of ${names.length} beds free`;

  names.forEach((name) => {
    const bed = data[name];
    const card = add(beds, 'article', '', 'patient-card');
    add(card, 'h2', name);

    if (bed?.cleaning) {
      add(card, 'p', 'Being cleaned', 'missing');
      if (canAdmit) addButton(card, 'Mark ready', () => setBed(name, null));
    } else if (bed) {
      add(card, 'p', `${bed.patient} (${bed.number})`);
      add(card, 'p', `Reason: ${bed.reason}`);
      add(card, 'p', `Admitted: ${bed.at}`);
      if (role === 'Doctor') addButton(card, 'Discharge', () => setBed(name, { cleaning: true }));
    } else {
      add(card, 'p', 'Free');
      if (canAdmit) addAdmitForm(card, name);
    }
  });
}

function addAdmitForm(card, name) {
  const form = add(card, 'form', '');
  [['patient', 'Patient name'], ['number', 'Hospital number'], ['reason', 'Reason for admission']]
    .forEach(([field, text]) => {
      const input = add(add(form, 'label', text), 'input', '', 'search-input');
      input.name = field;
      input.required = true;
    });
  add(form, 'button', 'Admit', 'button button-secondary').type = 'submit';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const entry = Object.fromEntries(new FormData(form));
    const number = entry.number.trim().toUpperCase();
    const taken = Object.entries(load()).find(([, b]) => b?.number?.trim().toUpperCase() === number);

    if (taken) {
      statusLine.textContent = `${number} is already in ${taken[0]}.`;
      return;
    }
    setBed(name, { ...entry, at: new Date().toLocaleString() });
  });
}

showBeds();