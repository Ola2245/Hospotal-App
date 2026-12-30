const KEY = 'wosanova-bills';
const form = document.querySelector('#bill-form');
const bills = document.querySelector('#bills');
const role = sessionStorage.getItem('wosanova-role');
const canBill = role === 'Front desk' || role === 'Admin';
const load = () => JSON.parse(localStorage.getItem(KEY)) || [];
const naira = (value) => `₦${value.toLocaleString('en-NG')}`;

function change(id, changes) {
  const list = load().map((bill) => (bill.id === id ? { ...bill, ...changes } : bill));
  localStorage.setItem(KEY, JSON.stringify(list));
  showBills();
}

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showBills() {
  bills.replaceChildren();
  if (!canBill) return add(bills, 'p', 'Sign in as Front desk or Admin to use billing.');

  const list = load().reverse();
  if (list.length === 0) add(bills, 'p', 'No bills.');

  list.forEach((bill) => {
    const balance = bill.amount - bill.paid;
    const card = add(bills, 'article', '', 'patient-card');
    add(card, 'h3', `${bill.patient} (${bill.number})`);
    add(card, 'p', `${bill.service} · ${bill.payer}`);
    add(card, 'p', `Total ${naira(bill.amount)} · Paid ${naira(bill.paid)} · Balance ${naira(balance)}`);
    if (bill.voided) return add(card, 'p', `VOID: ${bill.voided}`, 'danger');
    if (balance === 0) return add(card, 'p', 'Paid in full');

    const pay = add(add(card, 'label', 'Payment received (₦)'), 'input', '', 'search-input');
    pay.type = 'text';
    pay.inputMode = 'numeric';
    const reason = add(add(card, 'label', 'Reason (to void)'), 'input', '', 'search-input');
    const message = add(card, 'p', '');

    const payButton = add(card, 'button', 'Record payment', 'button button-secondary');
    payButton.type = 'button';
    payButton.addEventListener('click', () => {
      const value = Number(pay.value);
      if (!Number.isInteger(value) || value < 1 || value > balance) {
        message.textContent = `Enter a whole amount from 1 to ${balance}.`;
        return;
      }
      change(bill.id, { paid: bill.paid + value });
    });

    if (bill.paid > 0) return;
    const voidButton = add(card, 'button', 'Void bill', 'button button-secondary');
    voidButton.type = 'button';
    voidButton.addEventListener('click', () => {
      const text = reason.value.trim();
      if (!text) return (message.textContent = 'Give a reason to void.');
      change(bill.id, { voided: text });
    });
  });
}

form.hidden = !canBill;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(form));
  const bill = { ...entry, amount: Number(entry.amount), paid: 0, id: Date.now() };
  localStorage.setItem(KEY, JSON.stringify([...load(), bill]));
  form.reset();
  showBills();
});

showBills();