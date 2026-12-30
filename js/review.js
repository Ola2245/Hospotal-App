const inbox = document.querySelector('#inbox');
const role = sessionStorage.getItem('wosanova-role');
const canReview = role === 'Physiotherapist' || role === 'Lead physiotherapist';

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function showInbox() {
  inbox.replaceChildren();
  if (!canReview) return add(inbox, 'p', 'Sign in as a physiotherapist to review notes.');

  const pending = getReferrals()
    .filter((item) => item.note?.status === 'Pending supervisor review')
    .sort((a, b) => isEscalated(b) - isEscalated(a));

  if (pending.length === 0) add(inbox, 'p', 'No notes waiting for review.');
  pending.forEach(showCard);
}

function showCard(item) {
  const card = add(inbox, 'article', '', 'patient-card');
  add(card, 'h2', `${item.patientName} (${item.hospitalNumber})`);
  if (isEscalated(item)) add(card, 'p', 'ESCALATED: clinician needed now', 'danger');
  add(card, 'p', `Precautions: ${item.precautions}`);
  add(card, 'p', `Drafted by: ${item.note.draftedBy}`);
  add(card, 'p', `Subjective: ${item.note.subjective}`);
  add(card, 'p', `Objective: ${item.note.objective}`);
  add(card, 'p', `Assessment: ${item.note.assessment}`);
  add(card, 'p', `Plan: ${item.note.plan}`);

  const label = add(card, 'label', 'Comment (needed to return)');
  const comment = add(label, 'textarea', '', 'search-input');
  const message = add(card, 'p', '');
  message.setAttribute('role', 'status');

  const approve = add(card, 'button', 'Approve and sign', 'button button-secondary');
  approve.type = 'button';
  approve.addEventListener('click', () => {
    updateReferral(item.createdAt, { note: { ...item.note, status: 'Signed', signedBy: role } });
    showInbox();
  });

  const back = add(card, 'button', 'Return to student', 'button button-secondary');
  back.type = 'button';
  back.addEventListener('click', () => {
    const text = comment.value.trim();
    if (!text) {
      message.textContent = 'Write a comment first.';
      return;
    }
    updateReferral(item.createdAt, { note: { ...item.note, status: 'Returned', comment: text } });
    showInbox();
  });
}

window.addEventListener('storage', showInbox);
showInbox();