const board = document.querySelector('#board');
const role = sessionStorage.getItem('wosanova-role');
const canDecide = role === 'Home care coordinator' || role === 'Lead physiotherapist';
const required = ['stable', 'limited', 'space', 'entry', 'caregiver', 'therapist'];
const rank = { 'Urgent: today': 1, Soon: 2, Routine: 3 };

const formTemplate = `
  <fieldset>
    <legend>Eligibility (all required)</legend>
    <label class="consent"><input type="checkbox" name="stable"> Doctor confirms medically stable</label>
    <label class="consent"><input type="checkbox" name="limited"> Housebound or high-risk commute</label>
  </fieldset>
  <fieldset>
    <legend>Supporting factor</legend>
    <label class="consent"><input type="checkbox" name="gap"> Far away, no safe transport or caregiver to bring them</label>
  </fieldset>
  <fieldset>
    <legend>Home safety (all required)</legend>
    <label class="consent"><input type="checkbox" name="space"> Clear space to walk and exercise</label>
    <label class="consent"><input type="checkbox" name="entry"> Safe entry and lighting</label>
    <label class="consent"><input type="checkbox" name="caregiver"> Caregiver present when needed</label>
    <label class="consent"><input type="checkbox" name="therapist"> No obvious risk to therapist</label>
  </fieldset>
  <label>Decision
    <select class="search-input" name="decision" required>
      <option value="">Choose one</option>
      <option>Approved</option>
      <option>Waitlisted</option>
      <option>Needs information</option>
      <option>Not eligible</option>
    </select>
  </label>
  <label>Reason and alternative offered (needed unless approved)
    <textarea class="search-input" name="reason" rows="2"></textarea>
  </label>
  <label>Review date (needed if approved)
    <input class="search-input" type="date" name="reviewDate">
  </label>
  <button class="button button-secondary" type="submit">Save decision</button>
  <p role="status"></p>
`;

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function findProblem(data, id) {
  const item = getReferrals().find((referral) => referral.createdAt === id);
  if (['Approved', 'Waitlisted'].includes(data.decision)) {
    if (isEscalated(item)) return 'Resolve the escalation first.';
    if (required.some((name) => !data[name])) return 'Complete all required checks.';
  }
  if (data.decision !== 'Approved' && !data.reason.trim()) return 'Give a reason.';
  if (data.decision === 'Approved' && !data.reviewDate) return 'Set a review date.';
  return '';
}

function showCard(item) {
  const card = add(board, 'article', '', 'patient-card');
  add(card, 'h2', `${item.patientName} (${item.hospitalNumber})`);
  if (isEscalated(item)) add(card, 'p', 'ESCALATED: not safe to approve', 'danger');
  add(card, 'p', `Doctor's reason: ${item.homeReason}`);
  const hold = isEscalated(item) && item.homeCare?.decision === 'Approved' ? ': ON HOLD, do not visit' : '';
  add(card, 'p', item.homeCare ? `Decision: ${item.homeCare.decision} (${item.homeCare.by})${hold}` : 'New request', hold ? 'danger' : '');
  if (!canDecide) return;

  const form = add(card, 'form', '');
  form.innerHTML = formTemplate;
    form.elements.reviewDate.min = new Date().toLocaleDateString('en-CA');

  Object.entries(item.homeCare || {}).forEach(([name, value]) => {
    const field = form.elements[name];
    if (!field) return;
    if (field.type === 'checkbox') field.checked = true;
    else field.value = value;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const problem = findProblem(data, item.createdAt);
    if (problem) {
      form.querySelector('[role="status"]').textContent = problem;
      return;
    }
    updateReferral(item.createdAt, { homeCare: { ...data, by: role } });
    showBoard();
  });
}

function showBoard() {
  board.replaceChildren();
  const requests = getReferrals()
    .filter((item) => item.careLocation === 'Home care recommended')
    .sort((a, b) => rank[a.urgency] - rank[b.urgency]);

  if (requests.length === 0) add(board, 'p', 'No home care requests.');
  requests.forEach(showCard);
}

showBoard();