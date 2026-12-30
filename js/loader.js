{
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.setAttribute('role', 'status');
  loader.innerHTML = '<span class="spinner" aria-hidden="true"></span><p>Loading…</p>';

  // emergency screen stays instant
  const isUrgent = (path) => path.endsWith('triage.html');
  const hide = () => loader.classList.add('is-hidden');

  if (!isUrgent(location.pathname)) document.documentElement.append(loader);
  window.addEventListener('load', () => setTimeout(hide, 1200));
  window.addEventListener('pageshow', (event) => event.persisted && hide());

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.button || event.ctrlKey || event.metaKey || link.target === '_blank') return;

    const url = new URL(link.href);
    const samePageJump = url.pathname === location.pathname && url.hash;
    if (url.origin !== location.origin || samePageJump || isUrgent(url.pathname)) return;

    event.preventDefault();
    loader.classList.remove('is-hidden');
    document.documentElement.append(loader);
    setTimeout(() => (location.href = link.href), 700);
  });
}