'use strict';

(_document$querySelect => {
  (_document$querySelect = document.querySelector('.top > a')) === null || _document$querySelect === void 0 || _document$querySelect.remove();
  const hero = document.querySelector('.hero');
  if (hero) {
    const heroImage = document.createElement('img');
    heroImage.className = 'menu-preview-hero-image';
    heroImage.src = '/assets/Crispy%20chicken%20burger%20under%20a%20golden%20eclipse.png?v=20261129-full-image-hero';
    heroImage.alt = 'Crispy chicken burger under a golden eclipse';
    hero.replaceChildren(heroImage);
  }
  if (location.pathname === '/assets/moms-touch-philippines-menu-preview.html') {
    history.replaceState(null, '', '/moms-touch-philippines-menu-preview');
  }
  const grid = document.getElementById('grid');
  if (!grid) return;
  const comingSoonImage = 'Mom%E2%80%99s%20Touch%20Coming%20Soon.png';
  const enhanceCards = () => {
    grid.querySelectorAll('.card').forEach(card => {
      var _card$querySelector;
      const name = (_card$querySelector = card.querySelector('.info h3')) === null || _card$querySelector === void 0 || (_card$querySelector = _card$querySelector.textContent) === null || _card$querySelector === void 0 ? void 0 : _card$querySelector.trim();
      const image = name ? comingSoonImage : null;
      const visual = card.querySelector('.visual');
      if (!image || !visual || visual.dataset.productImage === image) return;
      const product = document.createElement('img');
      product.className = 'menu-product-image';
      product.src = `/assets/${image}`;
      product.alt = 'Mom’s Touch menu coming soon';
      product.loading = 'lazy';
      product.decoding = 'async';
      const flag = visual.querySelector('.flag');
      visual.replaceChildren(product);
      if (flag) visual.append(flag);
      visual.dataset.productImage = image;
    });
  };
  enhanceCards();
  new MutationObserver(enhanceCards).observe(grid, {
    childList: true
  });
  const tabs = document.getElementById('tabs');
  const mainMenuButton = document.querySelector('.dock button[data-cat="All"]');
  if (tabs && mainMenuButton) {
    const discoverMarkup = mainMenuButton.innerHTML;
    const homeMarkup = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>Home';
    const isMainMenu = () => {
      var _tabs$querySelector;
      return (_tabs$querySelector = tabs.querySelector('.tab.active')) === null || _tabs$querySelector === void 0 ? void 0 : _tabs$querySelector.textContent.trim().startsWith('In the spotlight');
    };
    const updateMainMenuButton = () => {
      const home = isMainMenu();
      mainMenuButton.innerHTML = home ? homeMarkup : discoverMarkup;
      mainMenuButton.setAttribute('aria-label', home ? 'Go to member dashboard' : 'Return to menu discovery');
    };
    mainMenuButton.onclick = event => {
      var _tabs$querySelector2, _document$getElementB;
      event.preventDefault();
      if (isMainMenu()) {
        location.assign('/#/dashboard');
        return;
      }
      (_tabs$querySelector2 = tabs.querySelector('.tab')) === null || _tabs$querySelector2 === void 0 || _tabs$querySelector2.click();
      (_document$getElementB = document.getElementById('menu')) === null || _document$getElementB === void 0 || _document$getElementB.scrollIntoView({
        block: 'start'
      });
    };
    new MutationObserver(updateMainMenuButton).observe(tabs, {
      attributes: true,
      attributeFilter: ['class'],
      childList: true,
      subtree: true
    });
    updateMainMenuButton();
  }
})();
