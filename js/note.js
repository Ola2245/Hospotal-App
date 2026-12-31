const form = document.querySelector('#note-form');
const statusMessage = document.querySelector('#form-status');
const fields = document.querySelector('#note-fields');
const id = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const isStudent = role === 'Physio student';
const canSign = role === 'Physiotherapist' || role === 'Lead physiotherapist';

function lock(message) {
  fields.disabled = true;
  statusMessage.textContent = message;
  form.querySelectorAll('button').forEach((button) => (button.hidden = true));
}

async function loadNote() {
  fields.disabled = true;
  const { data: patient } = await db.from('referrals')
    .select('patient_name, hospital_number, precautions').eq('id', id).maybeSingle();
  if (!patient) return lock('Patient not found. Return to the queue.');

  const { data: note, error } = await db.from('session_notes')
    .select('*').eq('referral_id', id).maybeSingle();
  if (error) return lock(`Could not load the note: ${error.message}`);

  document.querySelector('#patient-line').textContent =
    `${patient.patient_name} (${patient.hospital_number})`;
  document.querySelector('#precautions-line').textContent = `Precautions: ${patient.precautions}`;
  fields.disabled = false;

  if (note) {
    ['subjective', 'objective', 'assessment', 'plan'].forEach((name) => {
      form.elements[name].value = note[name];
    });
    form.elements.redFlag.checked = note.red_flag;
    statusMessage.textContent = `${note.status}. Drafted by: ${note.drafted_by}.`;
    if (note.comment) statusMessage.textContent += ` Supervisor comment: ${note.comment}`;
  }

  if (note?.status === 'Signed') lock(`Signed by ${note.signed_by}. This note is locked.`);
  else if (!isStudent && !canSign) lock('Your role cannot write this note.');
}

if (isStudent) {
  document.querySelector('#sign-button').hidden = true;
  document.querySelector('#draft-button').textContent = 'Submit for review';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const note = Object.fromEntries(new FormData(form));
  const signing = event.submitter.value === 'sign' && canSign;
  fields.disabled = true;

  const { error } = await db.rpc('save_note', {
    p_id: id,
    p_subjective: note.subjective,
    p_objective: note.objective,
    p_assessment: note.assessment,
    p_plan: note.plan,
    p_red_flag: note.redFlag === 'on',
    p_sign: signing
  });

  if (error) {
    fields.disabled = false;
    statusMessage.textContent = `Could not save: ${error.message}`;
    return;
  }
  loadNote();
});

loadNote();