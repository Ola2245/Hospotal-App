const form = document.querySelector('#login-form');
const statusMessage = document.querySelector('#form-status');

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

// Opening the login page signs you out
sessionStorage.removeItem('wosanova-role');
db.auth.signOut({ scope: 'local' });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusMessage.textContent = 'Signing in…';

  const { data, error } = await db.auth.signInWithPassword({
    email: form.elements.email.value.trim(),
    password: form.elements.password.value
  });

  if (error) {
    statusMessage.textContent = `Could not sign in: ${error.message}`;
    return;
  }

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    statusMessage.textContent = `Could not load your role: ${profileError.message}`;
    return;
  }

  sessionStorage.setItem('wosanova-role', profile.role);
  window.location.href = pages[profile.role];
});