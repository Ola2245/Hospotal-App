const queue = document.querySelector('#queue');
const department = document.querySelector('#department');
const rank = { 'Urgent: today': 1, Soon: 2, Routine: 3 };

function addLine(card, text, className = '') {
  const line = document.createElement('p');
  line.textContent = text;
  line.className = className;
  card.append(line);
}

async function showQueue() {
  const { data, error } = await db
    .from('referrals')
    .select('*')
    .neq('status', 'No-show');

  queue.replaceChildren();
  if (error) return addLine(queue, `Could not load the queue: ${error.message}`, 'danger');

  const patients = data
    .filter((item) => !department.value || item.department === department.value)
    .sort((a, b) => isEscalated(b) - isEscalated(a)
      || rank[a.urgency] - rank[b.urgency]
      || a.created_at.localeCompare(b.created_at));

  if (patients.length === 0) addLine(queue, 'No patients in this queue.');

  patients.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'patient-card';

    const name = document.createElement('h2');
    name.textContent = `${index + 1}. ${item.patient_name}`;
    card.append(name);

    if (isEscalated(item)) addLine(card, 'ESCALATED: clinician needed now', 'danger');
    addLine(card, item.urgency, item.urgency === 'Urgent: today' ? 'danger' : '');
    addLine(card, `Precautions: ${item.precautions}`);
    addLine(card, `${item.department} · ${item.visit_type}`);
    addLine(card, `Status: ${item.status}`);
    if (!item.has_imaging || !item.has_notes) addLine(card, 'Documents missing', 'missing');
    if (item.review) addLine(card, `Review: ${item.review}`);

    const link = document.createElement('a');
    link.className = 'button button-secondary';
    link.href = `summary.html?id=${encodeURIComponent(item.id)}`;
    link.textContent = 'Open summary';
    git add .if (sessionStorage.getItem('wosanova-role') !== 'Home care coordinator') card.append(link);

    queue.append(card);
  });
}

department.addEventListener('change', showQueue);
setInterval(showQueue, 30000); // checks for new referrals every 30 seconds
showQueue();