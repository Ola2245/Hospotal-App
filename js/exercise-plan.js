const id = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const canEdit = role === 'Physiotherapist' || role === 'Lead physiotherapist';
const list = document.querySelector('#exercise-list');
const form = document.querySelector('#exercise-form');
const findPatient = () => getReferrals().find((referral) => referral.createdAt === id);

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showPlan() {
  const patient = findPatient();
  list.replaceChildren();

    add(list, 'h2', 'Patient progress');
  (patient.progress || []).slice().reverse().forEach((entry) => {
    add(list, 'p',
      `${entry.at}: done ${entry.done}, pain ${entry.pain}/10. ${entry.problem}`,
      entry.danger ? 'danger' : '');
  });

  if (!patient) {
    add(list, 'p', 'Patient not found.');
    return;
  }

  const onHold = isEscalated(patient);
  document.querySelector('#patient-line').textContent =
    `${patient.patientName} · Precautions: ${patient.precautions}`;
  document.querySelector('#warning-line').textContent =
    onHold ? 'ON HOLD: escalated. Do not add or continue exercises.' : '';
  form.hidden = !canEdit || onHold;

  const exercises = patient.exercises || [];
  if (exercises.length === 0) add(list, 'p', 'No exercises yet.');

  exercises.forEach((item, index) => {
    const card = add(list, 'article', '', 'patient-card');
    add(card, 'h2', item.name);
    add(card, 'p', item.instructions);
    add(card, 'p', `${item.sets} sets of ${item.reps} · ${item.frequency}`);
    add(card, 'p', `Equipment: ${item.equipment}`);
    add(card, 'p', `Stop and contact us if: ${item.stopWhen}`, 'danger');

    if (item.link.startsWith('https://')) {
      const link = add(card, 'a', 'View picture or video', 'button button-secondary');
      link.href = item.link;
      link.target = '_blank';
      link.rel = 'noopener';
    }

    if (canEdit) {
      const remove = add(card, 'button', 'Remove', 'button button-secondary');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        updateReferral(id, { exercises: exercises.filter((_, i) => i !== index) });
        showPlan();
      });
    }
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const exercise = Object.fromEntries(new FormData(form));
  updateReferral(id, { exercises: [...(findPatient().exercises || []), exercise] });
  form.reset();
  showPlan();
});

showPlan();