const KEY = 'wosanova-appointments';
const form = document.querySelector('#booking-form');
const picker = document.querySelector('#request');
const diary = document.querySelector('#diary');
const statusLine = document.querySelector('#form-status');
const load = () => JSON.parse(localStorage.getItem(KEY)) || [];
const store = (list) => localStorage.setItem(KEY, JSON.stringify(list));

form.elements.date.min = new Date().toLocaleDateString('en-CA');

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showRequests() {
  picker.replaceChildren();
  add(picker, 'option', 'None').value = '';
  getRequests()
    .filter((r) => r.status !== 'Booked')
    .forEach((r) => (add(picker, 'option', `Request: ${r.fullName} (${r.service})`).value = r.id));
  getReferrals()
    .forEach((r) => (add(picker, 'option', `Referred: ${r.patientName} (${r.hospitalNumber})`).value = r.createdAt));
}

picker.addEventListener('change', () => {
  const chosen = picker.value;
  const request = getRequests().find((r) => r.id === chosen);
  const referral = getReferrals().find((r) => r.createdAt === chosen);
  if (!request && !referral) return form.reset();

  form.elements.patient.value = request ? request.fullName : referral.patientName;
  form.elements.phone.value = request ? request.phone : '';
  const service = request ? request.service : referral.department;
  form.elements.service.value = service === 'Not sure' ? '' : service;
  form.elements.date.value = request ? request.visitDate : '';
});

function showDiary() {
  const list = load().sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  diary.replaceChildren();
  if (list.length === 0) add(diary, 'p', 'No appointments.');

  list.forEach((item) => {
    const card = add(diary, 'article', '', 'patient-card');
    add(card, 'h3', `${item.date} at ${item.time}`);
    add(card, 'p', `${item.patient} · ${item.service} · ${item.phone}`);
    add(card, 'p', `Status: ${item.status}`);
    if (item.status !== 'Booked') return;

    ['Attended', 'Cancelled'].forEach((status) => {
      const button = add(card, 'button', status, 'button button-secondary');
      button.type = 'button';
      button.addEventListener('click', () => {
        store(load().map((a) => (a.id === item.id ? { ...a, status } : a)));
        showDiary();
      });
    });
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(form));
  const clash = load().some((a) =>
    a.status !== 'Cancelled' && a.service === entry.service &&
    a.date === entry.date && a.time === entry.time);

  if (clash) {
    statusLine.textContent = `${entry.service} is already booked at that time.`;
    return;
  }

  store([...load(), { ...entry, id: Date.now(), status: 'Booked' }]);
  if (picker.value) {
    storeRequests(getRequests().map((r) => (r.id === picker.value ? { ...r, status: 'Booked' } : r)));
  }
  form.reset();
  statusLine.textContent = 'Appointment booked.';
  showRequests();
  showDiary();
});

showRequests();
showDiary();