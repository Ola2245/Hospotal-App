const form = document.querySelector('#login-form');
const statusMessage = document.querySelector('#form-status');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const role = document.querySelector('#role').value;
  sessionStorage.setItem('wosanova-role', role);

  const pages = {
    Doctor: 'consult.html',
    'Front desk': 'intake.html',
    'Triage nurse': 'triage.html',
    Physiotherapist: 'queue.html',
    'Physio student': 'queue.html',
    'Lead physiotherapist': 'review.html',
    'Home care coordinator': 'homecare.html',
    'Lab scientist': 'worklist.html',
    Radiographer: 'worklist.html',
    Pharmacist: 'worklist.html',
    Admin: 'reports.html'
  };

  if (pages[role]) {
    window.location.href = pages[role];
    return;
  }

  form.reset();
  statusMessage.textContent = `The ${role} screen is coming next.`;
});