const select = document.querySelector('#patient');
const list = document.querySelector('#my-list');

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showExercises() {
  const patient = getReferrals().find((item) => item.createdAt === select.value);
  list.replaceChildren();
  if (!patient) return;

  if (isEscalated(patient)) {
    add(list, 'p', 'Please do not exercise for now. Contact your care team.', 'danger');
    return;
  }

  const exercises = patient.exercises || [];
  if (exercises.length === 0) add(list, 'p', 'You have no exercises yet.');

  exercises.forEach((item) => {
    const card = add(list, 'article', '', 'patient-card');
    add(card, 'h2', item.name);
    add(card, 'p', item.instructions);
    add(card, 'p', `Do ${item.sets} sets of ${item.reps}. ${item.frequency}.`);
    add(card, 'p', `You need: ${item.equipment}`);
    add(card, 'p', `Stop and contact us if: ${item.stopWhen}`, 'danger');

    if (item.link.startsWith('https://')) {
      const link = add(card, 'a', 'See how to do it', 'button button-secondary');
      link.href = item.link;
      link.target = '_blank';
      link.rel = 'noopener';
    }
  });
}

add(select, 'option', 'Choose a patient').value = '';
getReferrals().forEach((item) => {
  add(select, 'option', item.patientName).value = item.createdAt;
});

select.addEventListener('change', showExercises);
window.addEventListener('storage', showExercises);
showExercises();