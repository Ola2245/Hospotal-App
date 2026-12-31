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

async function run(name, args) {
  const { error } = await db.rpc(name, args);
  if (error) return add('p', `Could not save: ${error.message}`, 'danger');
  showSummary();
}

function addAction(text, action) {
  const button = add('button', text, 'button button-secondary');
  button.type = 'button';
  button.addEventListener('click', () => run('set_review', { p_id: id, p_action: action }));
}

function addResolveBox() {
  const label = add('label', 'Action taken');
  const box = add('textarea', '', 'search-input', label);
  const resolve = add('button', 'Resolve escalation', 'button button-secondary');
  resolve.type = 'button';
  resolve.addEventListener('click', () => run('resolve_escalation', { p_id: id, p_action: box.value }));
}

async function showSummary() {
  const { data: item } = await db.from('referrals').select('*').eq('id', id).maybeSingle();
  const { data: history } = await db.from('escalation_resolutions')
    .select('*').eq('referral_id', id).order('resolved_at');
  summary.replaceChildren();

  if (!item) return add('p', 'Patient not found. Return to the queue.');

  add('h1', item.patient_name);
  if (isEscalated(item)) {
    add('p', 'ESCALATED: alert a clinician directly', 'danger');
    if (canResolve) addResolveBox();
  }
  add('p', `Precautions: ${item.precautions}`, 'danger');
  add('p', `${item.urgency} · ${item.visit_type}`);
  add('p', `Reason: ${item.history}`);
  add('p', `Goal: ${item.goal}`);
  add('p', `Imaging: ${item.has_imaging ? 'attached' : 'MISSING'}`, item.has_imaging ? '' : 'missing');
  add('p', `Notes: ${item.has_notes ? 'attached' : 'MISSING'}`, item.has_notes ? '' : 'missing');
  if (item.review) add('p', `Review: ${item.review}`);
  add('hr', '');

  if (isStudent) {
    if (item.review !== 'Accepted') addAction('Submit for review', 'submit');
  } else {
    addAction('Accept', 'accept');
    addAction('Request info', 'request');
  }
  addAction('Escalate', 'escalate');

  [['Exercise plan', 'exercise-plan'], ['Messages', 'messages'], ['Session note', 'note']]
    .forEach(([text, page]) => {
      const link = add('a', text, 'button button-secondary');
      link.href = `${page}.html?id=${encodeURIComponent(id)}`;
    });

  const { data: note } = await db.from('session_notes')
    .select('status, comment').eq('referral_id', id).maybeSingle();
  if (note) add('p', `Note: ${note.status}`);
  if (note?.status === 'Returned') add('p', `Supervisor comment: ${note.comment}`, 'missing');

  const details = add('details', '');
  add('summary', 'History and full details', '', details);
  add('p', `Hospital number: ${item.hospital_number}`, '', details);
  add('p', `Diagnosis: ${item.diagnosis}`, '', details);
  add('p', `Care location: ${item.care_location}`, '', details);
  (history || []).forEach((entry) => {
    const when = new Date(entry.resolved_at).toLocaleString();
    add('p', `Resolved by ${entry.resolved_by}, ${when}: ${entry.action}`, '', details);
  });
}

showSummary();