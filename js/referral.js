const form = document.querySelector('#referral-form');
const statusMessage = document.querySelector('#form-status');
const careLocation = document.querySelector('#care-location');
const homeReason = document.querySelector('#home-reason');

careLocation.addEventListener('change', () => {
  homeReason.required = careLocation.value === 'Home care recommended';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const referral = Object.fromEntries(new FormData(form));
  referral.precautions = referral.precautions.trim() || 'Not assessed';
  referral.createdAt = new Date().toISOString();

  const number = referral.hospitalNumber.trim().toUpperCase();
  const clash = getReferrals().find((item) =>
    item.hospitalNumber.trim().toUpperCase() === number &&
    item.patientName.trim().toLowerCase() !== referral.patientName.trim().toLowerCase()
  );

  if (clash) {
    statusMessage.textContent = `Hospital number already belongs to ${clash.patientName}. Check it.`;
    return;
  }

  try {
    saveReferral(referral);
    form.reset();
    homeReason.required = false;
    statusMessage.textContent = 'Referral saved on this device (practice).';
  } catch {
    statusMessage.textContent = 'Could not save the referral.';
  }
});