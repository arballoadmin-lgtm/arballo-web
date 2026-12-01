const menuToggle = document.querySelector('.menu-toggle');
const siteMenu = document.querySelector('.site-nav ul');

if (menuToggle && siteMenu) {
  menuToggle.addEventListener('click', () => {
    siteMenu.classList.toggle('active');
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  });
}

window.addEventListener('click', (event) => {
  if (!siteMenu || !menuToggle) return;
  const target = event.target;

  if (!siteMenu.contains(target) && !menuToggle.contains(target)) {
    siteMenu.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});
