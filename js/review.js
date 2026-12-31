const inbox = document.querySelector('#inbox');
const role = sessionStorage.getItem('wosanova-role');

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

async function showInbox() {
  const { data, error } = await db.from('session_notes')
    .select('*, referrals(patient_name, hospital_number, precautions, escalated)')
    .eq('status', 'Pending supervisor review');

  inbox.replaceChildren();
  if (error) return add(inbox, 'p', `Could not load notes: ${error.message}`, 'danger');
  if (data.length === 0) add(inbox, 'p', 'No notes waiting for review.');
  data.sort((a, b) => isEscalated(b.referrals) - isEscalated(a.referrals)).forEach(showCard);
}

function showCard(note) {
  const patient = note.referrals;
  const card = add(inbox, 'article', '', 'patient-card');
  add(card, 'h2', `${patient.patient_name} (${patient.hospital_number})`);
  if (isEscalated(patient)) add(card, 'p', 'ESCALATED: clinician needed now', 'danger');
  add(card, 'p', `Precautions: ${patient.precautions}`);
  add(card, 'p', `Drafted by: ${note.drafted_by}`);
  add(card, 'p', `Subjective: ${note.subjective}`);
  add(card, 'p', `Objective: ${note.objective}`);
  add(card, 'p', `Assessment: ${note.assessment}`);
  add(card, 'p', `Plan: ${note.plan}`);

  const label = add(card, 'label', 'Comment (needed to return)');
  const comment = add(label, 'textarea', '', 'search-input');
  const message = add(card, 'p', '');

  [['Approve and sign', 'approve'], ['Return to student', 'return']].forEach(([text, action]) => {
    const button = add(card, 'button', text, 'button button-secondary');
    button.type = 'button';
    button.addEventListener('click', async () => {
      const { error } = await db.rpc('review_note', {
        p_id: note.referral_id,
        p_action: action,
        p_comment: comment.value,
        p_seen: note.updated_at
      });
      if (error) return (message.textContent = error.message);
      showInbox();
    });
  });
}

showInbox();