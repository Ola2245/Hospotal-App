const picker = document.querySelector('#patient');
const thread = document.querySelector('#thread');
const form = document.querySelector('#message-form');
const staffId = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const isStaff = Boolean(staffId) && ['Physiotherapist', 'Lead physiotherapist'].includes(role);
document.querySelector('#staff-link').hidden = !isStaff;
const findPatient = () => getReferrals().find((item) => item.createdAt === picker.value);

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showThread() {
  const patient = findPatient();
  thread.replaceChildren();
  form.hidden = !patient;
  if (!patient) return;

  const messages = patient.messages || [];
  if (messages.length === 0) add(thread, 'p', 'No messages yet.');

  messages.forEach((message) => {
    const card = add(thread, 'article', '', 'patient-card');
    add(card, 'p', message.text);
    add(card, 'p', `${message.from}, ${message.at}`);
  });
}

add(picker, 'option', 'Choose a patient').value = '';
getReferrals().forEach((item) => {
  add(picker, 'option', item.patientName).value = item.createdAt;
});

if (isStaff) {
  picker.value = staffId;
  picker.disabled = true;
}

picker.addEventListener('change', () => {
  form.reset();
  showThread();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#text').value.trim();
  if (!text) return;

  const from = isStaff ? role : 'Patient';
  const messages = [...(findPatient().messages || []), { text, from, at: new Date().toLocaleString() }];
  updateReferral(picker.value, { messages });
  form.reset();
  showThread();
});

window.addEventListener('storage', showThread);
showThread();