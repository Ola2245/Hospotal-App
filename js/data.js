const STORAGE_KEY = 'wosanova-referrals';

function getReferrals() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveReferral(referral) {
  const referrals = getReferrals();
  referrals.push(referral);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(referrals));
}

function updateReferral(id, changes) {
  const referrals = getReferrals().map((item) =>
    item.createdAt === id ? { ...item, ...changes } : item
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(referrals));
}

function isEscalated(item) {
  return Boolean(item.escalated || item.review?.startsWith('Escalated'));
}

const REQUEST_KEY = 'wosanova-requests';

function getRequests() {
  return JSON.parse(localStorage.getItem(REQUEST_KEY)) || [];
}

function storeRequests(requests) {
  localStorage.setItem(REQUEST_KEY, JSON.stringify(requests));
}