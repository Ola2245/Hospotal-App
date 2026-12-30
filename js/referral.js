const form = document.querySelector('#referral-form');
const statusMessage = document.querySelector('#form-status');
const careLocation = document.querySelector('#care-location');
const homeReason = document.querySelector('#home-reason');
const sendButton = form.querySelector('button[type="submit"]');

careLocation.addEventListener('change', () => {
  homeReason.required = careLocation.value === 'Home care recommended';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  sendButton.disabled = true; // stops double sending
  statusMessage.textContent = 'Saving…';

  const { error } = await db.from('referrals').insert({
    patient_name: data.patientName.trim(),
    hospital_number: data.hospitalNumber.trim().toUpperCase(),
    department: data.department,
    diagnosis: data.diagnosis.trim(),
    history: data.history.trim(),
    goal: data.goal.trim(),
    precautions: data.precautions.trim() || 'Not assessed',
    urgency: data.urgency,
    visit_type: data.visitType,
    care_location: data.careLocation,
    home_reason: data.homeReason.trim(),
    has_imaging: data.hasImaging === 'on',
    has_notes: data.hasNotes === 'on'
  });

  sendButton.disabled = false;

  if (error) {
    statusMessage.textContent = `Could not save: ${error.message}`;
    return;
  }

  form.reset();
  homeReason.required = false;
  statusMessage.textContent = 'Referral saved to the database.';
});