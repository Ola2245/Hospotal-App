const form = document.querySelector('#note-form');
const statusMessage = document.querySelector('#form-status');
const fields = document.querySelector('#note-fields');
const draftButton = document.querySelector('#draft-button');
const id = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const isStudent = role === 'Physio student';
const canSign = role === 'Physiotherapist' || role === 'Lead physiotherapist';
const item = getReferrals().find((referral) => referral.createdAt === id);

function lock(message) {
  fields.disabled = true;
  statusMessage.textContent = message;
  form.querySelectorAll('button').forEach((button) => (button.hidden = true));
}

if (isStudent) {
  document.querySelector('#sign-button').hidden = true;
  draftButton.textContent = 'Submit for review';
}

if (!item) {
  lock('Patient not found. Return to the queue.');
form.querySelectorAll('button').forEach((button) => (button.hidden = true));
} else {
  document.querySelector('#patient-line').textContent = `${item.patientName} (${item.hospitalNumber})`;
  document.querySelector('#precautions-line').textContent = `Precautions: ${item.precautions}`;

  if (item.note) {
    ['subjective', 'objective', 'assessment', 'plan'].forEach((name) => {
      form.elements[name].value = item.note[name];
    });
    form.elements.redFlag.checked = item.note.redFlag === 'on';
    statusMessage.textContent = `${item.note.status}. Drafted by: ${item.note.draftedBy}.`;
  }

  if (item.note?.signedBy) lock(`Signed by ${item.note.signedBy}. This note is locked.`);
  else if (!isStudent && !canSign) lock('Your role cannot write this note.');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const signing = event.submitter.value === 'sign' && canSign;
  const saved = getReferrals().find((referral) => referral.createdAt === id);
  const note = Object.fromEntries(new FormData(form));

  note.draftedBy = saved.note?.draftedBy || role;
  note.status = signing ? 'Signed' : isStudent ? 'Pending supervisor review' : 'Draft';
  if (signing) note.signedBy = role;

  const changes = { note };
      if (note.redFlag && (!signing || !saved.note?.redFlag)) {
    changes.review = 'Escalated: alert a clinician directly';
    changes.escalated = true;
  }
  updateReferral(id, changes);

  if (signing) lock(`Signed by ${role}. This note is locked.`);
  else statusMessage.textContent = `Saved: ${note.status}.`;
});