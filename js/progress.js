{
  const form = document.querySelector('#progress-form');
  const status = document.querySelector('#progress-status');
  const picker = document.querySelector('#patient');
  const findPatient = () => getReferrals().find((item) => item.createdAt === picker.value);

  function toggleForm() {
    const patient = findPatient();
    form.hidden = !patient?.exercises?.length || isEscalated(patient);
  }

  picker.addEventListener('change', () => {
    form.reset();
    status.textContent = '';
    toggleForm();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const entry = Object.fromEntries(new FormData(form));
    entry.at = new Date().toLocaleString();

    const changes = { progress: [...(findPatient().progress || []), entry] };
    if (entry.danger) {
      changes.escalated = true;
      changes.review = 'Escalated: alert a clinician directly';
    }
    updateReferral(picker.value, changes);

    form.reset();
    status.textContent = entry.danger
      ? 'Stop exercising and get urgent medical care now. This practice app does not alert anyone.'
      : 'Progress saved.';
    status.className = entry.danger ? 'danger' : '';
    showExercises();
    toggleForm();
  });

  toggleForm();
}