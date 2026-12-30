{
  const clinical = ['Doctor', 'Triage nurse', 'Physiotherapist', 'Physio student', 'Lead physiotherapist'];
  const therapists = ['Physiotherapist', 'Lead physiotherapist'];

  const access = {
    'referral.html': ['Doctor'],
    'consult.html': ['Doctor'],
    'intake.html': ['Front desk'],
    'appointments.html': ['Front desk'],
    'billing.html': ['Front desk', 'Admin'],
    'queue.html': [...clinical, 'Home care coordinator'],
    'summary.html': clinical,
    'note.html': clinical,
    'exercise-plan.html': clinical,
    'review.html': therapists,
    'homecare.html': ['Home care coordinator', 'Lead physiotherapist'],
    'visits.html': [...therapists, 'Home care coordinator'],
    'visit.html': [...therapists, 'Home care coordinator'],
    'triage.html': ['Triage nurse', 'Doctor'],
    'wards.html': ['Triage nurse', 'Doctor'],
    'worklist.html': ['Lab scientist', 'Radiographer', 'Pharmacist'],
    'reports.html': ['Admin', 'Lead physiotherapist']
  };

  const allowed = access[location.pathname.split('/').pop()];

  async function check() {
    const { data } = await db.auth.getUser();
    if (!data.user) return location.replace('login.html');

    const { data: profile } = await db
      .from('profiles').select('role').eq('id', data.user.id).single();
    if (!profile || !allowed.includes(profile.role)) return location.replace('login.html');

    if (sessionStorage.getItem('wosanova-role') !== profile.role) {
      sessionStorage.setItem('wosanova-role', profile.role);
      return location.reload();
    }
    document.documentElement.style.visibility = '';
  }

  if (allowed) {
    document.documentElement.style.visibility = 'hidden';
    check();
    window.addEventListener('pageshow', (event) => event.persisted && location.reload());
  }
}