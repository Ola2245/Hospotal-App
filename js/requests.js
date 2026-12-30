{
  const requestList = document.querySelector('#request-list');

  function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function setStatus(id, status) {
    storeRequests(getRequests().map((item) => (item.id === id ? { ...item, status } : item)));
    showRequests();
  }

  function showRequests() {
    const requests = getRequests();
    requestList.replaceChildren();
    if (requests.length === 0) add(requestList, 'p', 'No appointment requests.');

    requests.forEach((item) => {
      const card = add(requestList, 'article', '');
      card.className = 'patient-card';

      add(card, 'h3', item.fullName);
      add(card, 'p', `Phone: ${item.phone}`);
      add(card, 'p', `${item.service} · Preferred date: ${item.visitDate}`);
      add(card, 'p', item.careLocation === 'home' ? 'Home care requested: needs doctor review' : 'Clinic visit');
      add(card, 'p', `Reason: ${item.reason}`);
      add(card, 'p', `Status: ${item.status}`);

      ['Contacted', 'Booked'].filter((status) => item.status !== status && item.status !== 'Booked').forEach((status) => {
        const button = add(card, 'button', status);
        button.type = 'button';
        button.className = 'button button-secondary';
        button.addEventListener('click', () => setStatus(item.id, status));
      });
    });
  }

  window.addEventListener('storage', showRequests);
  showRequests();
}