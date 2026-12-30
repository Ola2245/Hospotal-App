const visits = document.querySelector('#visits');
const role = sessionStorage.getItem('wosanova-role');
const canSchedule = role === 'Home care coordinator' || role === 'Lead physiotherapist';
const today = new Date().toLocaleDateString('en-CA');

const formTemplate = `
  <label>Visit date <input class="search-input" type="date" name="date" required></label>
  <label>Time <input class="search-input" type="time" name="time" required></label>
  <label>Therapist <input class="search-input" type="text" name="therapist" required></label>
  <label>Area and landmark <input class="search-input" type="text" name="area" required></label>
  <button class="button button-secondary" type="submit">Save visit</button>
  <p role="status"></p>
`;

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function isTaken(visit, id) {
  return getReferrals().some((item) =>
    item.createdAt !== id &&
    item.visit?.date === visit.date &&
    item.visit?.time === visit.time &&
    item.visit?.therapist.trim().toLowerCase() === visit.therapist.trim().toLowerCase()
  );
}

function showCard(item) {
  const card = add(visits, 'article', '', 'patient-card');
  const { reviewDate } = item.homeCare;
  add(card, 'h2', `${item.patientName} (${item.hospitalNumber})`);
  add(card, 'p', `Review by: ${reviewDate}`);

  if (item.visit) {
    const { date, time, therapist, area } = item.visit;
    add(card, 'p', `Visit: ${date} at ${time} · ${therapist} · ${area}`);
  } else {
    add(card, 'p', 'No visit booked');
  }

  const link = add(card, 'a', 'Open visit record', 'button button-secondary');
  link.href = `visit.html?id=${encodeURIComponent(item.createdAt)}`;
  if (item.visit?.checkedIn) return add(card, 'p', 'Visit in progress');

  if (isEscalated(item)) return add(card, 'p', 'ON HOLD: escalated, do not visit', 'danger');
  if (reviewDate < today) return add(card, 'p', 'Review overdue: update it on the Home care board', 'danger');
  if (!canSchedule) return;

  const form = add(card, 'form', '');
  form.innerHTML = formTemplate;
  form.elements.date.min = today;
  form.elements.date.max = reviewDate;

  Object.entries(item.visit || {}).forEach(([name, value]) => {
    form.elements[name].value = value;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const visit = Object.fromEntries(new FormData(form));

    if (isTaken(visit, item.createdAt)) {
      form.querySelector('[role="status"]').textContent = 'That therapist is already booked then.';
      return;
    }

    updateReferral(item.createdAt, { visit });
    showVisits();
  });
}

function showVisits() {
  visits.replaceChildren();
  const approved = getReferrals()
    .filter((item) => item.homeCare?.decision === 'Approved')
    .sort((a, b) => (a.visit?.date || '').localeCompare(b.visit?.date || ''));

  if (approved.length === 0) add(visits, 'p', 'No approved home care patients.');
  approved.forEach(showCard);
}

showVisits();