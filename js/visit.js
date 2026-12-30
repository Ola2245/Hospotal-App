const panel = document.querySelector('#visit');
const id = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const canVisit = role === 'Physiotherapist' || role === 'Lead physiotherapist';
const today = new Date().toLocaleDateString('en-CA');
const now = () => new Date().toLocaleString();

const formTemplate = `
  <label>What was done <textarea class="search-input" name="done" rows="3" required></textarea></label>
  <label>Pain score (0 to 10) <input class="search-input" type="number" name="pain" min="0" max="10" required></label>
  <label>Next step <input class="search-input" type="text" name="next" required></label>
  <button class="button button-primary" type="submit">Check out and save</button>
`;

function add(tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  panel.append(element);
  return element;
}

function addButton(text, action) {
  const button = add('button', text, 'button button-secondary');
  button.type = 'button';
  button.addEventListener('click', action);
}

function findPatient() {
  return getReferrals().find((referral) => referral.createdAt === id);
}

function save(changes) {
  updateReferral(id, changes);
  showVisit();
}

function showOpenVisit(item) {
  const { date, time, therapist, area, checkedIn } = item.visit;
  add('p', `${date} at ${time} · ${therapist} · ${area}`);

  if (!checkedIn) {
    const review = item.homeCare?.reviewDate;
    if (isEscalated(item)) return add('p', 'ON HOLD: escalated, do not visit', 'danger');
    if (item.homeCare?.decision !== 'Approved' || review < today) {
      return add('p', 'ON HOLD: approval needs review', 'danger');
    }
    if (date !== today) return add('p', 'Check in opens on the visit date.');
    if (canVisit) addButton('Check in', () => save({ visit: { ...item.visit, checkedIn: now() } }));
    return;
  }

  add('p', `Checked in: ${checkedIn}`);
  if (!canVisit) return;

  addButton('Report danger sign', () =>
    save({ escalated: true, review: 'Escalated: alert a clinician directly' })
  );

  const form = add('form', '');
  form.innerHTML = formTemplate;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const record = { ...item.visit, ...Object.fromEntries(new FormData(form)), checkedOut: now() };
    const visitRecords = [...(findPatient().visitRecords || []), record];
    save({ visitRecords, visit: null });
  });
}

function showVisit() {
  const item = findPatient();
  panel.replaceChildren();

  if (!item) return add('p', 'Patient not found.');

  add('h1', item.patientName);
  add('p', `Precautions: ${item.precautions}`, 'danger');
  if (isEscalated(item)) {
    add('p', 'ESCALATED: get urgent help and call a clinician now. This screen does not alert anyone.', 'danger');
  }

  if (item.visit) showOpenVisit(item);
  else add('p', 'No visit booked.');

  add('h2', 'Past visits');
  const records = item.visitRecords || [];
  if (records.length === 0) add('p', 'None yet.');
  records.forEach((r) => {
    add('p', `${r.date}: ${r.done} · Pain ${r.pain}/10 · Next: ${r.next}`);
    add('p', `${r.therapist}, in ${r.checkedIn}, out ${r.checkedOut}`);
  });
}

showVisit();