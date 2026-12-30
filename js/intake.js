const list = document.querySelector('#patient-list');
const search = document.querySelector('#search');

function addLine(card, text, className = '') {
  const line = document.createElement('p');
  line.textContent = text;
  line.className = className;
  card.append(line);
}

function addButton(card, text, changes, id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-secondary';
  button.textContent = text;
  button.addEventListener('click', () => {
    updateReferral(id, changes);
    showPatients();
  });
  card.append(button);
}

function showPatients() {
  const term = search.value.trim().toLowerCase();
  const matches = getReferrals().filter((item) =>
    `${item.patientName} ${item.hospitalNumber}`.toLowerCase().includes(term)
  );

  list.replaceChildren();
  if (matches.length === 0) addLine(list, 'No patients found.');

  matches.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'patient-card';

    const name = document.createElement('h2');
    name.textContent = `${item.patientName} (${item.hospitalNumber})`;
    card.append(name);

    addLine(card, `${item.department} · ${item.urgency} · ${item.visitType}`);
    addLine(card, `Status: ${item.status || 'Not yet arrived'}`);
    addLine(card, item.hasImaging ? 'Imaging: attached' : 'Imaging: MISSING', item.hasImaging ? '' : 'missing');
    addLine(card, item.hasNotes ? 'Notes: attached' : 'Notes: MISSING', item.hasNotes ? '' : 'missing');

    if (item.status !== 'Arrived') addButton(card, 'Check in', { status: 'Arrived' }, item.createdAt);
    addButton(card, 'No-show', { status: 'No-show' }, item.createdAt);
    if (!item.hasImaging) addButton(card, 'Imaging received', { hasImaging: 'on' }, item.createdAt);
    if (!item.hasNotes) addButton(card, 'Notes received', { hasNotes: 'on' }, item.createdAt);

    list.append(card);
  });
}

search.addEventListener('input', showPatients);
showPatients();