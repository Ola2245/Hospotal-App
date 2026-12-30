{
  const noteId = new URLSearchParams(location.search).get('id');
  const author = sessionStorage.getItem('wosanova-role');
  const canAdd = ['Doctor', 'Physiotherapist', 'Lead physiotherapist'].includes(author);
  const section = document.querySelector('#addendum-section');
  const list = document.querySelector('#addendum-list');
  const addendumForm = document.querySelector('#addendum-form');

  const findPatient = () => getReferrals().find((referral) => referral.createdAt === noteId);

  function showAddenda() {
    const patient = findPatient();
    section.hidden = !patient?.note?.signedBy;
    addendumForm.hidden = !canAdd;
    list.replaceChildren();

    (patient?.addenda || []).forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'patient-card';

      const type = entry.by === 'Doctor' ? "Doctor's comment" : 'Addendum';
      [`${type}: ${entry.text}`, `Reason: ${entry.reason}`, `${entry.by}, ${entry.at}`].forEach((text) => {
        const line = document.createElement('p');
        line.textContent = text;
        card.append(line);
      });

      list.append(card);
    });
  }

  addendumForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(addendumForm));
    const status = document.querySelector('#addendum-status');

    if (!canAdd || !data.text.trim() || !data.reason.trim()) {
      status.textContent = 'Write both the addition and the reason.';
      return;
    }

    const addenda = findPatient().addenda || [];
    addenda.push({ ...data, by: author, at: new Date().toLocaleString() });
    updateReferral(noteId, { addenda });

    addendumForm.reset();
    status.textContent = 'Addendum saved.';
    showAddenda();
  });

  // shows the section straight after a note is signed
  document.querySelector('#note-form').addEventListener('submit', showAddenda);
  showAddenda();
}