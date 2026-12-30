const KEY = 'wosanova-orders';
const role = sessionStorage.getItem('wosanova-role');
const form = document.querySelector('#order-form');
const list = document.querySelector('#order-list');
const departments = { 'Lab scientist': 'Laboratory', Radiographer: 'Imaging', Pharmacist: 'Pharmacy' };
const load = () => JSON.parse(localStorage.getItem(KEY)) || [];
const store = (orders) => localStorage.setItem(KEY, JSON.stringify(orders));

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showOrders() {
  const mine = departments[role];
  const orders = load().filter((o) => role === 'Doctor' || o.type === mine).reverse();
  list.replaceChildren();
  if (orders.length === 0) add(list, 'p', 'No orders.');

  orders.forEach((o) => {
    const card = add(list, 'article', '', 'patient-card');
    add(card, 'h3', `${o.patient} (${o.number}) · ${o.type}`);
    add(card, 'p', `Allergies: ${o.allergies}`, 'danger');
    add(card, 'p', `Request: ${o.request}`);
    add(card, 'p', `Clinical note: ${o.note}`);
    if (o.result) {
      add(card, 'p', `Completed: ${o.result} (${o.by}, ${o.at})`);
      if (o.critical) add(card, 'p', 'CRITICAL: contact the doctor now', 'danger');
      return;
    }
    add(card, 'p', 'Status: waiting');
    if (!mine) return;

    const result = add(add(card, 'label', mine === 'Pharmacy' ? 'Dispensing note' : 'Result'), 'textarea', '', 'search-input');
    const checkLabel = add(card, 'label', '', 'consent');
    const check = add(checkLabel, 'input', '');
    check.type = 'checkbox';
    checkLabel.append(mine === 'Pharmacy' ? 'I checked allergies and other medicines' : 'Critical result');
    const message = add(card, 'p', '');
    const button = add(card, 'button', 'Complete', 'button button-secondary');
    button.type = 'button';

    button.addEventListener('click', () => {
      const text = result.value.trim();
      if (!text) return (message.textContent = 'Write the result or note first.');
      if (mine === 'Pharmacy' && !check.checked) return (message.textContent = 'Confirm the safety check first.');
      store(load().map((item) => item.id === o.id
        ? { ...item, result: text, critical: mine !== 'Pharmacy' && check.checked, by: role, at: new Date().toLocaleString() }
        : item));
      showOrders();
    });
  });
}

if (form) {
  form.hidden = role !== 'Doctor';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    store([...load(), { ...Object.fromEntries(new FormData(form)), id: Date.now() }]);
    form.reset();
    showOrders();
  });
}

window.addEventListener('storage', showOrders);
showOrders();