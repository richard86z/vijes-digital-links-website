/* Accessible, shared Vijes Digital Links hamburger navigation. */
(function () {
  'use strict';
  // Seasonal Christmas decoration: Santa, a swinging bell and wrapped gifts.
  if (!document.querySelector('.vdl-christmas-scene')) {
    document.body.classList.add('vdl-christmas-season');
    var christmasScene = document.createElement('div');
    christmasScene.className = 'vdl-christmas-scene';
    christmasScene.setAttribute('role', 'img');
    christmasScene.setAttribute('aria-label', 'Merry Christmas: Santa swinging a bell beside wrapped gifts');
    christmasScene.innerHTML =
      '<span class="vdl-christmas-santa" aria-hidden="true">🎅</span>' +
      '<span class="vdl-christmas-bell" aria-hidden="true">🔔</span>' +
      '<span class="vdl-christmas-gifts" aria-hidden="true">🎁🎁</span>' +
      '<span class="vdl-christmas-greeting">Merry Christmas</span>';
    document.body.appendChild(christmasScene);
  }

  var header = document.querySelector('.site-header');
  if (!header || header.dataset.sharedMenuReady === 'true') return;

  var brand = header.querySelector('.brand');
  var brandMarkup = brand ? brand.outerHTML : '<a class="brand" href="/index.html" aria-label="Vijes Digital Links home"><img class="brand-logo" src="/logo.svg" alt="Vijes Digital Links logo"><span class="brand-name">VIJES <b>DIGITAL LINKS</b></span></a>';

  header.innerHTML = brandMarkup +
    '<button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-controls="site-menu" aria-expanded="false">' +
      '<span></span><span></span><span></span>' +
    '</button>' +
    '<div class="site-menu-panel" id="site-menu" hidden>' +
      '<nav class="menu-group" aria-label="Explore Vijes">' +
        '<h2>Explore</h2>' +
        '<a href="/index.html#home">Home</a>' +
        '<a href="/index.html#about">About Vijes</a>' +
        '<a href="/index.html#business-solutions">Problems We Help Solve</a>' +
        '<a href="/index.html#services">All Services</a>' +
        '<a href="/index.html#approach">How We Work</a>' +
        '<a href="/index.html#contact">Contact &amp; Enquiries</a>' +
      '</nav>' +
      '<nav class="menu-group" aria-label="Vijes services">' +
        '<h2>Services</h2>' +
        '<a href="/digital-marketing.html">Digital Marketing</a>' +
        '<a href="/social-media-management.html">Social Media Management</a>' +
        '<a href="/content-email-marketing.html">Content &amp; Email Marketing</a>' +
        '<a href="/website-design-digital-design.html">Websites &amp; Digital Design</a>' +
        '<a href="/business-automation-operations.html">Automation &amp; Operations</a>' +
        '<a href="/market-research-business-development.html">Research &amp; Business Development</a>' +
        '<a href="/translation-interpretation.html">Translation &amp; Interpretation</a>' +
        '<a href="/outsourcing-project-support.html">Outsourcing &amp; Project Support</a>' +
      '</nav>' +
      '<nav class="menu-group" aria-label="Platforms and opportunities">' +
        '<h2>Platforms &amp; Opportunities</h2>' +
        '<a href="/revenue-engine-ai.html">Vijes Revenue Engine AI</a>' +
        '<a href="/billboard.html">Vijes Billboard</a>' +
        '<a href="/marketplace.html">Vijes Marketplace</a>' +
        '<a href="/partnerships.html">Partnership Opportunities</a>' +
      '</nav>' +
      '<nav class="menu-group" aria-label="Company resources and policies">' +
        '<h2>Company &amp; Resources</h2>' +
        '<a href="/portfolio.html">Portfolio &amp; Projects</a>' +
        '<a href="/resources.html">Business Resources</a>' +
        '<a href="/where-to-advertise-products-online.html">Advertising Guide</a>' +
        '<a href="/careers.html">Careers</a>' +
        '<a href="/privacy.html">Privacy Notice</a>' +
        '<a href="/terms.html">Terms of Use</a>' +
      '</nav>' +
    '</div>';

  header.dataset.sharedMenuReady = 'true';
  var toggle = header.querySelector('.menu-toggle');
  var panel = header.querySelector('#site-menu');

  function closeMenu() {
    panel.hidden = true;
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
  }

  toggle.addEventListener('click', function () {
    var opening = panel.hidden;
    panel.hidden = !opening;
    toggle.classList.toggle('is-open', opening);
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.setAttribute('aria-label', opening ? 'Close navigation menu' : 'Open navigation menu');
  });

  panel.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.site-header')) closeMenu();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) {
      closeMenu();
      toggle.focus();
    }
  });
})();
