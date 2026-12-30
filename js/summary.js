const summary = document.querySelector('#summary');
const id = new URLSearchParams(location.search).get('id');
const role = sessionStorage.getItem('wosanova-role');
const isStudent = role === 'Physio student';
const canResolve = role === 'Doctor' || role === 'Lead physiotherapist';

function add(tag, text, className = '', parent = summary) {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function addAction(text, review) {
  const button = add('button', text, 'button button-secondary');
  button.type = 'button';
  button.addEventListener('click', () => {
    const changes = { review };
    if (review.startsWith('Escalated')) changes.escalated = true;
    updateReferral(id, changes);
    showSummary();
  });
}

function addResolveBox(item) {
  const label = add('label', 'Action taken');
  const action = add('textarea', '', 'search-input', label);
  const resolve = add('button', 'Resolve escalation', 'button button-secondary');
  const message = add('p', '');
  message.setAttribute('role', 'status');
  resolve.type = 'button';
  resolve.addEventListener('click', () => {
    const text = action.value.trim();
    if (!text) {
      message.textContent = 'Write the action taken first.';
      return;
    }
    const history = item.escalationHistory || [];
    history.push({ action: text, by: role, at: new Date().toLocaleString() });
    updateReferral(id, { escalated: false, review: 'Escalation resolved', escalationHistory: history });
    showSummary();
  });
}

function showSummary() {
  const item = getReferrals().find((referral) => referral.createdAt === id);
  summary.replaceChildren();

  if (!item) {
    add('p', 'Patient not found. Return to the queue.');
    return;
  }

  add('h1', item.patientName);
  if (isEscalated(item)) {
    add('p', 'ESCALATED: alert a clinician directly', 'danger');
    if (canResolve) addResolveBox(item);
  }
  add('p', `Precautions: ${item.precautions}`, 'danger');
  add('p', `${item.urgency} · ${item.visitType}`);
  add('p', `Reason: ${item.history}`);
  add('p', `Goal: ${item.goal}`);
  add('p', `Imaging: ${item.hasImaging ? 'attached' : 'MISSING'}`, item.hasImaging ? '' : 'missing');
  add('p', `Notes: ${item.hasNotes ? 'attached' : 'MISSING'}`, item.hasNotes ? '' : 'missing');
  if (item.review) add('p', `Review: ${item.review}`);
  add('hr', '');

  if (isStudent) {
    if (item.review !== 'Accepted') addAction('Submit for review', 'Pending supervisor review');
  } else {
    addAction('Accept', 'Accepted');
    addAction('Request info', 'Information requested');
  }
  addAction('Escalate', 'Escalated: alert a clinician directly');

    const planLink = add('a', 'Exercise plan', 'button button-secondary');
  planLink.href = `exercise-plan.html?id=${encodeURIComponent(id)}`;

  const messageLink = add('a', 'Messages', 'button button-secondary');
  messageLink.href = `messages.html?id=${encodeURIComponent(id)}`;
  const noteLink = add('a', 'Session note', 'button button-secondary');
  noteLink.href = `note.html?id=${encodeURIComponent(id)}`;
  if (item.note) add('p', `Note: ${item.note.status}`);
  if (item.note?.status === 'Returned') add('p', `Supervisor comment: ${item.note.comment}`, 'missing');

  const details = add('details', '');
  add('summary', 'History and full details', '', details);
  add('p', `Hospital number: ${item.hospitalNumber}`, '', details);
  add('p', `Diagnosis: ${item.diagnosis}`, '', details);
  add('p', `Care location: ${item.careLocation}`, '', details);
  (item.escalationHistory || []).forEach((entry) => {
    add('p', `Resolved by ${entry.by}, ${entry.at}: ${entry.action}`, '', details);
  });
}

showSummary();