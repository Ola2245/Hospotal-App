const form = document.querySelector('#appointment-form');
const statusMessage = document.querySelector('#form-status');
const today = new Date().toLocaleDateString('en-CA');

document.querySelector('#visit-date').min = today;
document.querySelector('#birth-date').max = today;

if (new URLSearchParams(location.search).get('care') === 'home') {
  document.querySelector('#care-location').value = 'home';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const request = Object.fromEntries(new FormData(form));
  request.id = new Date().toISOString();
  request.status = 'New';

  try {
    storeRequests([...getRequests(), request]);
    form.reset();
    statusMessage.textContent = 'Request saved on this device (practice).';
  } catch {
    statusMessage.textContent = 'Could not save your request.';
  }
});