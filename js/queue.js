const queue = document.querySelector('#queue');
const department = document.querySelector('#department');
const rank = { 'Urgent: today': 1, Soon: 2, Routine: 3 };

function addLine(card, text, className = '') {
  const line = document.createElement('p');
  line.textContent = text;
  line.className = className;
  card.append(line);
}

function showQueue() {
  const patients = getReferrals()
    .filter((item) => item.status !== 'No-show')
    .filter((item) => !department.value || item.department === department.value)
    .sort((a, b) => isEscalated(b) - isEscalated(a) || rank[a.urgency] - rank[b.urgency] || a.createdAt.localeCompare(b.createdAt));

  queue.replaceChildren();
  if (patients.length === 0) addLine(queue, 'No patients in this queue.');

  patients.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'patient-card';

    const name = document.createElement('h2');
    name.textContent = `${index + 1}. ${item.patientName}`;
    card.append(name);

    if (isEscalated(item)) addLine(card, 'ESCALATED: clinician needed now', 'danger');
    addLine(card, item.urgency, item.urgency === 'Urgent: today' ? 'danger' : '');
    addLine(card, `Precautions: ${item.precautions}`);
    addLine(card, `${item.department} · ${item.visitType}`);
    addLine(card, `Status: ${item.status || 'Not yet arrived'}`);
    if (!item.hasImaging || !item.hasNotes) addLine(card, 'Documents missing', 'missing');

    if (item.review) addLine(card, `Review: ${item.review}`);

    const link = document.createElement('a');
    link.className = 'button button-secondary';
    link.href = `summary.html?id=${encodeURIComponent(item.createdAt)}`;
    link.textContent = 'Open summary';
    card.append(link);

    queue.append(card);
  });
}

department.addEventListener('change', showQueue);
window.addEventListener('storage', showQueue); // updates when another tab saves
showQueue();