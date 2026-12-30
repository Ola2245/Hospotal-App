const reports = document.querySelector('#reports');
const role = sessionStorage.getItem('wosanova-role');
const read = (name) => JSON.parse(localStorage.getItem(`wosanova-${name}`)) || [];

function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function section(title, rows) {
  const card = add(reports, 'article', '', 'patient-card');
  add(card, 'h2', title);
  const table = add(card, 'table', '', 'report-table');
  rows.forEach(([label, value]) => {
    const row = add(table, 'tr', '');
    add(row, 'th', label).scope = 'row';
    add(row, 'td', value);
  });
}

function showReports() {
  reports.replaceChildren();
  if (role !== 'Admin' && role !== 'Lead physiotherapist') {
    return add(reports, 'p', 'Sign in as Admin or Lead physiotherapist to see reports.');
  }

  const referrals = read('referrals');
  const waiting = read('triage').filter((p) => !p.seen);
  const beds = Object.values(read('beds')).filter(Boolean);
  const bills = read('bills').filter((b) => !b.voided);
  const orders = read('orders');

  section('Patient flow', [
    ['Referrals', referrals.length],
    ['Urgent referrals', referrals.filter((r) => r.urgency === 'Urgent: today').length],
    ['Open escalations', referrals.filter((r) => r.escalated).length],
    ['No-shows', referrals.filter((r) => r.status === 'No-show').length],
    ['Waiting in emergency', waiting.length],
    ['Appointments booked', read('appointments').filter((a) => a.status === 'Booked').length]
  ]);

  section('Wards and departments', [
    ['Beds in use or cleaning', `${beds.length} of 6`],
    ['Orders waiting', orders.filter((o) => !o.result).length],
    ['Home care approved', referrals.filter((r) => r.homeCare?.decision === 'Approved').length]
  ]);

  const billed = bills.reduce((sum, b) => sum + b.amount, 0);
  const paid = bills.reduce((sum, b) => sum + b.paid, 0);
  section('Billing', [
    ['Billed', `₦${billed.toLocaleString('en-NG')}`],
    ['Received', `₦${paid.toLocaleString('en-NG')}`],
    ['Outstanding', `₦${(billed - paid).toLocaleString('en-NG')}`]
  ]);
}

window.addEventListener('storage', showReports);
showReports();