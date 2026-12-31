const list = document.querySelector('#patient-list');
const search = document.querySelector('#search');
let patients = [];

function addLine(card, text, className = '') {
  const line = document.createElement('p');
  line.textContent = text;
  line.className = className;
  card.append(line);
}

function addButton(card, text, action, id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-secondary';
  button.textContent = text;
  button.addEventListener('click', async () => {
    button.disabled = true;
    const { error } = await db.rpc('intake_update', { p_id: id, p_action: action });
    if (error) return addLine(card, `Could not save: ${error.message}`, 'danger');
    loadPatients();
  });
  card.append(button);
}

function showPatients() {
  const term = search.value.trim().toLowerCase();
  const matches = patients.filter((item) =>
    `${item.patient_name} ${item.hospital_number}`.toLowerCase().includes(term)
  );

  list.replaceChildren();
  if (matches.length === 0) addLine(list, 'No patients found.');

  matches.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'patient-card';

    const name = document.createElement('h2');
    name.textContent = `${item.patient_name} (${item.hospital_number})`;
    card.append(name);

    addLine(card, `${item.department} · ${item.urgency} · ${item.visit_type}`);
    addLine(card, `Status: ${item.status}`);
    addLine(card, item.has_imaging ? 'Imaging: attached' : 'Imaging: MISSING', item.has_imaging ? '' : 'missing');
    addLine(card, item.has_notes ? 'Notes: attached' : 'Notes: MISSING', item.has_notes ? '' : 'missing');

    if (item.status !== 'Arrived') addButton(card, 'Check in', 'arrived', item.id);
    if (item.status !== 'No-show') addButton(card, 'No-show', 'no-show', item.id);
    if (!item.has_imaging) addButton(card, 'Imaging received', 'imaging', item.id);
    if (!item.has_notes) addButton(card, 'Notes received', 'notes', item.id);

    list.append(card);
  });
}

async function loadPatients() {
  const { data, error } = await db.rpc('intake_list');
  if (error) {
    list.replaceChildren();
    return addLine(list, `Could not load patients: ${error.message}`, 'danger');
  }
  patients = data;
  showPatients();
}

search.addEventListener('input', showPatients);
setInterval(loadPatients, 30000);
loadPatients();