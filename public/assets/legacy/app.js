'use strict';

var _window$PORTAL_CONFIG, _state, _state$franchise_appl, _window$PORTAL_CONFIG11;
const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  wallet: '<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14v10H6a3 3 0 0 1-3-3V7"/><path d="M20 12h-5v5h5"/><path d="M17 14.5h.01"/>',
  trend: '<path d="m3 17 6-6 4 4 8-10"/><path d="M15 5h6v6"/>',
  events: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 5h2m4 0h2"/>',
  burger: '<path d="M4 10a8 8 0 0 1 16 0H4Zm-1 4h18M4 18h16a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3Z"/><path d="M9 6h.01M15 7h.01M12 5h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upRight: '<path d="M6 18 18 6M6 6h12v12"/>',
  downLeft: '<path d="m18 6-12 12m0-12v12h12"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-12 0h12m-8 12h4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m0 3h.01"/>',
  shield: '<path d="M12 3 4 6v5c0 5 8 10 8 10s8-5 8-10V6l-8-3Z"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  leaf: '<path d="M20 4c-8-1-16 0-16 8a7 7 0 0 0 7 7c8 0 9-7 9-15ZM4 21 15 10"/>',
  spark: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Zm7 0v4m-2-2h4"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8C2 8 5 0 9 3c2 1 3 5 3 5Zm0 0c10 0 7-8 3-5-2 1-3 5-3 5Z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 15v6h14v-6"/>',
  logout: '<path d="M9 4H4v16h5m4-4 4-4-4-4m-5 4h13"/>'
};
icons.store = '<path d="M3 10h18l-2-6H5l-2 6Zm2 1v10h14V11M9 21v-7h6v7M3 10a3 3 0 0 0 4 2 3 3 0 0 0 5 0 3 3 0 0 0 5 0 3 3 0 0 0 4-2"/>';
const I = (n, c = '') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.spark}</svg>`;
const $ = s => document.querySelector(s);
const esc = v => String(v !== null && v !== void 0 ? v : '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
function requestId() {
  if (typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = bytes[6] & 15 | 64;
  bytes[8] = bytes[8] & 63 | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
const cash = c => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2
}).format(c / 100);
const short = c => new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0
}).format(c / 100);
const imageUrl = image => image === 'burger.webp' ? '/assets/The%20iconic%20chicken%20burger.png' : image.startsWith('/') ? image : `/assets/${image}`;
const native = !!((_window$PORTAL_CONFIG = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG !== void 0 && _window$PORTAL_CONFIG.laravel);
let serverError = false;
const plans = investmentPlanDefinitions;
const depositPlanRanges = plans.map(plan => ({
  id: plan.id,
  label: plan.name.replace('Mom’s ', ''),
  minimum: plan.min,
  maximum: plan.max
}));
const events = [{
  id: 1,
  title: 'Meet your new favorite: the Deep Cheese Burger',
  tag: 'FRESH FROM THE KITCHEN',
  headline: 'A little crunch. A lot to love.',
  desc: 'Crispy chicken, rich cheese, and a little Mom’s Touch. Explore a comforting new favorite, made for the moments that deserve something good.',
  image: '/Sesame%20crispy%20chicken%20burger.png',
  style: 'yellow',
  date: 'November 17 – 30, 2026',
  status: 'ongoing',
  sticker: 'THE GOOD STUFF'
}, {
  id: 2,
  title: 'Good food. Even better company.',
  tag: 'BETTER TOGETHER',
  headline: 'Bring your favorite people.',
  desc: 'Some things taste better together. Discover chicken favorites made for sharing with the people who make your day.',
  image: 'chicken.webp',
  style: 'peach',
  date: 'November 15 – December 15, 2026',
  status: 'ongoing',
  sticker: 'MADE TO SHARE'
}, {
  id: 3,
  title: 'A warm welcome to the Members Club',
  tag: 'A LITTLE SOMETHING FOR YOU',
  headline: 'Your seat at the table.',
  desc: 'Your member space brings wallet activity, investment allocations, events, and menu favorites into one thoughtfully simple place.',
  image: '/Crispy%20chicken%20fillet%20burger.png',
  style: 'brown',
  date: 'November 1 – December 31, 2026',
  status: 'ongoing',
  sticker: 'MEMBERS CLUB'
}, {
  id: 4,
  title: 'The crunch that started it all',
  tag: 'MEMBER MOMENTS',
  headline: 'Good memories. Great bites.',
  desc: 'A look back at our illustrative launch-week celebration. Explore what’s coming next in the ongoing events tab.',
  image: 'burger.webp',
  style: 'sage',
  date: 'October 20 – 31, 2026',
  status: 'ended',
  sticker: 'EVENT ENDED'
}, {
  id: 5,
  title: 'A side of happiness',
  tag: 'LITTLE EXTRAS',
  headline: 'A little extra happiness.',
  desc: 'Our illustrative side-dish showcase has ended. Browse the menu to discover your next favorite.',
  image: 'fries.webp',
  style: 'peach',
  date: 'October 1 – 15, 2026',
  status: 'ended',
  sticker: 'EVENT ENDED'
}];
const koreaRafflePromotion = {
  id: 'korea-raffle',
  title: 'Mom’s Touch — Your Ticket to Korea',
  tag: 'MEMBER PROMOTION',
  headline: 'Your ticket to Korea.',
  desc: 'Invest. Claim daily. Get a chance to win a 3-day, all-expenses-paid trip to South Korea.',
  image: '/assets/korea-raffle-card.jpg',
  imageAlt: 'South Korean palace and city at sunset',
  style: 'brown',
  fullImage: true,
  date: 'November 27, 2026 – January 27, 2027',
  sticker: 'CLAIM DAILY',
  href: '/moms-touch-korea-raffle'
};
const homeScreenBonusPromotion = {
  title: 'A little bonus for your Home Screen',
  tag: 'MEMBER REWARD',
  headline: 'Claim ₱200.',
  desc: 'Open Mom’s Touch from your phone’s Home Screen to claim a one-time wallet bonus.',
  image: 'burger.webp',
  imageAlt: 'Mom’s Touch chicken burger',
  style: 'yellow',
  date: 'One-time member reward',
  sticker: '₱200 BONUS'
};
events.unshift({
  id: 6,
  title: 'Mom’s Touch Eyes Philippine Expansion as Korean Fast-Food Brand Accelerates Global Growth',
  tag: 'BUSINESS NEWS',
  headline: 'Mom’s Touch looks to new markets.',
  image: '/moms-touch-shibuya.png',
  imageAlt: 'Mom’s Touch Shibuya storefront',
  style: 'brown',
  date: 'November 18, 2026',
  status: 'ongoing',
  sticker: 'READ ARTICLE',
  url: 'https://philstar-business.com/articles/moms-touch-eyes-philippine-expansion-as-korean-fast-food-brand-accelerates-global-growth/',
  summaryLabel: 'Expanding Opportunities in the Philippine Market',
  summary: ['As Korean cuisine and restaurant concepts continue to attract Filipino consumers, the Philippines presents potential opportunities for Mom’s Touch to establish a stronger presence in the local quick-service restaurant industry.', 'Possible development strategies include introducing new restaurant locations in major commercial districts, shopping centers, and high-traffic residential communities.', 'The brand’s menu, particularly its chicken burgers, fried chicken, and value-oriented meals, could appeal to Filipino consumers looking for convenient dining options with distinct Korean flavors.', 'A Philippine expansion strategy could also explore opportunities for local business participation, franchise partnerships, and restaurant development.'],
  sourceNote: 'This portal summary describes possible market opportunities; it is not the publisher’s full article, an official Mom’s Touch announcement, confirmation of local openings, or an investment offer. Verify claims through official channels.'
});
events.unshift({
  id: 7,
  title: 'Mom’s Touch Confirms Philippine Expansion',
  tag: 'CORPORATE NEWS',
  headline: 'Mom’s Touch confirms local expansion.',
  image: '/moms-touch-philippine-expansion-2026-11-23.png',
  imageAlt: 'Mom’s Touch Philippine expansion announcement',
  style: 'brown',
  date: 'December 19, 2026',
  dateMeta: 'Corporate News',
  status: 'ongoing',
  sticker: 'READ ARTICLE',
  summaryLabel: 'Corporate News',
  summary: ['Mom’s Touch, the South Korean restaurant brand known for its signature chicken burgers and fried chicken, announces its planned expansion into the Philippines, marking a new chapter in its international growth strategy.', 'The expansion aims to introduce the brand’s distinctive Korean dining experience to Filipino consumers, combining quality ingredients, freshly prepared meals, and exceptional customer service.'],
  summarySections: [{
    heading: 'Strategic expansion in Southeast Asia',
    paragraphs: ['The Philippines represents an important growth opportunity for Mom’s Touch, supported by the country’s dynamic foodservice industry, growing interest in Korean cuisine, and strong consumer demand for international restaurant concepts.', 'The proposed expansion will prioritize strategic commercial locations and key urban markets, with further locations to be evaluated as development progresses.']
  }, {
    heading: 'Preparing for the Philippine market',
    paragraphs: ['The company’s proposed development strategy includes restaurant site selection, operational planning, local workforce development, supply chain preparation, and potential business collaborations.', 'Mom’s Touch seeks to maintain its established brand identity while adapting its restaurant experience to the preferences of Filipino consumers.']
  }, {
    heading: 'Looking ahead',
    paragraphs: ['The Philippine expansion represents an opportunity to strengthen the brand’s international presence while creating meaningful connections with local communities.', 'Further announcements regarding official store locations, opening schedules, and operational developments will be released following the completion of the necessary preparations and regulatory requirements.', 'Mom’s Touch looks forward to bringing its signature Korean flavors and dining experience to the Philippines.']
  }]
});
events.splice(1, 0, {
  id: 8,
  title: 'Mom’s Touch Philippine Expansion Plans Highlighted at Business Seminar',
  tag: 'BUSINESS SEMINAR',
  headline: 'Mom’s Touch expansion featured at a business seminar.',
  image: '/Seminar%20room%20with%20refreshed%20Mom%E2%80%99s%20Touch%20banners.png?v=20261125-full-image',
  imageAlt: 'Attendees viewing a Mom’s Touch Philippine expansion presentation at a business seminar',
  style: 'brown',
  fullImage: true,
  status: 'ongoing',
  sticker: 'SEMINAR HIGHLIGHTS',
  summaryLabel: 'Business seminar presentation',
  summary: ['Mom’s Touch’s proposed Philippine expansion took the spotlight during a seminar presentation featuring the brand’s Korean chicken and burger concept. The gathering introduced attendees to expansion-related themes, with materials highlighting franchising, partnerships and store development.', 'Participants were seated around a central presentation area as a speaker addressed the room, supported by a projected display and branded banners. The small-group setting placed the presentation at the center of the gathering, bringing the brand’s identity and proposed business direction into focus.', 'Throughout the venue, visual materials connected Mom’s Touch’s food offerings with opportunities associated with developing its presence in the Philippines. Displays featuring its chicken and burger products complemented banners introducing the broader themes of local expansion and potential business collaboration.', 'The photograph captures a moment from the presentation, with attendees following the session amid Mom’s Touch branding. Together, the seminar materials present an introduction to the expansion concept and the business topics surrounding a possible Philippine rollout.']
});
events.unshift({
  id: 9,
  title: 'Chavit Singson Joins Mom’s Touch at Philippine Team Recognition Event',
  tag: 'PHILIPPINE TEAM',
  headline: 'Celebrating dedication and teamwork.',
  image: '/Chavit.jpg',
  imageAlt: 'Former Ilocos Sur Governor Luis “Chavit” Singson speaking at a Mom’s Touch team recognition event',
  style: 'brown',
  fullImage: true,
  status: 'ongoing',
  date: 'November 28, 2026',
  dateLabel: 'Event date',
  summaryLabel: 'Philippine team recognition event',
  emphasis: 'former Ilocos Sur Governor Luis “Chavit” Singson as a guest speaker',
  summary: ['Mom’s Touch celebrates the dedication, hard work, and commitment of its Philippine team in supporting the brand’s growth initiatives.', 'The gathering features former Ilocos Sur Governor Luis “Chavit” Singson as a guest speaker, with a focus on leadership, entrepreneurship, and the importance of collaboration in business development.', 'The occasion highlights the value of teamwork and shared aspirations as Mom’s Touch explores new opportunities in the Philippine market.']
});
events.unshift({
  id: 10,
  title: 'Explore the Mom’s Touch Philippines Menu Preview',
  tag: 'PHILIPPINES MENU PREVIEW',
  headline: 'Discover the flavors.',
  image: '/assets/The%20iconic%20chicken%20burger.png?v=20261129-event-banner',
  imageAlt: 'The iconic chicken burger with golden crispy chicken and fresh lettuce',
  style: 'brown',
  status: 'ongoing',
  imageCard: true,
  href: '/moms-touch-philippines-menu-preview'
});
const menu = [{
  id: 'deep-cheese',
  name: 'Deep Cheese Burger',
  cat: 'Burgers',
  image: '/Sesame%20crispy%20chicken%20burger.png',
  desc: 'Golden chicken, creamy cheese, crisp lettuce, and a soft sesame bun.'
}, {
  id: 'fillet',
  name: 'Fillet Burger',
  cat: 'Burgers',
  image: '/Crispy%20chicken%20fillet%20burger.png',
  desc: 'A comforting classic with tender chicken and fresh, crisp greens.'
}, {
  id: 'wings',
  name: 'Original Chicken Wings',
  cat: 'Chicken',
  image: '/Chicken%20wings.png',
  desc: 'Golden, savory chicken wings with a satisfying crispy finish.'
}, {
  id: 'fries',
  name: 'Cajun French Fries',
  cat: 'Sides',
  image: '/Cajun%20fries%20in%20a%20Mom%E2%80%99s%20Touch%20pouch.png',
  desc: 'Golden fries with a warm, savory Cajun seasoning.'
}];
function seed() {
  return emptyPortalState();
}
// Discard legacy fictional records. Authentication and balances are server-owned.
for (const key of ['mt-preview', 'mt-admin-preview']) {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
let state = seed();
(_state$franchise_appl = (_state = state).franchise_applications) !== null && _state$franchise_appl !== void 0 ? _state$franchise_appl : _state.franchise_applications = [];
let adminMfaSetupRequired = false,
  adminMfaSetup = null,
  adminMfaRecoveryCodes = null,
  adminMfaSetupError = '';
let splashLoginPending = false,
  splashPortalReady = false,
  splashVideoEnded = false,
  splashTransitionStarted = false;
let eventTab = 'ongoing',
  menuFilter = 'All',
  activityFilter = 'all';
let featuredEventIndex = events.findIndex(event => event.id === 1),
  featuredEventPaused = false,
  featuredEventTimer = null;
let portalLoaderHideTimer = null,
  portalLoaderVideoWatchdog = null,
  portalLoaderStartedAt = null,
  portalLoaderMinimumMs = 0,
  googleLoginPromptTimer = null;
let isLoading = false;
let modalReturnFocus = null;
let currentModal = '';
let toastTimer;
let pendingDeposit = null;
let googleOnboardingProfile = null,
  googleOnboardingError = null,
  notificationPromptedUser = null;
window.PORTAL_BANK_LABELS = {
  landbank: 'Landbank',
  bpi: 'BPI',
  security_bank: 'Security Bank',
  palawan_pay: 'Palawan Pay'
};
const depositBankLabels = window.PORTAL_BANK_LABELS;
const depositQrImages = {
  landbank: '/LANDBANK.png',
  bpi: '/bpi.png',
  security_bank: '/Security%20Bank.png',
  palawan_pay: '/assets/Palawan-Pay-Qr.svg?v=20261127-palawan-pay'
};
const depositBankLogos = {
  landbank: '/assets/landbank-logo.svg?v=20261125-bank-logos',
  bpi: '/assets/bpi-logo.svg?v=20261125-bank-logos',
  security_bank: '/assets/security-bank-logo.svg?v=20261125-bank-logos',
  palawan_pay: '/assets/Palawan%20Pay.svg?v=20261127-palawan-pay'
};
const nav = [['dashboard', 'grid', 'Overview'], ['wallet', 'wallet', 'My wallet'], ['investments', 'trend', 'Investments'], ['events', 'events', 'Events & Promotions'], ['franchising', 'store', 'Franchising'], ['menu', 'burger', 'Our menu'], ['account', 'user', 'My account']];
function route() {
  let p = location.hash.replace('#/', '').split('?')[0];
  return [...nav.map(n => n[0]), 'login', 'register', 'forgot', 'google-onboarding', 'admin-mfa', 'admin'].includes(p) ? p : 'login';
}
function showPortalLoader(minimumMs = 0) {
  const loader = $('#portal-loader');
  if (!loader) return;
  if (loader.hidden || loader.classList.contains('is-hiding') || portalLoaderStartedAt === null) portalLoaderStartedAt = performance.now();
  portalLoaderMinimumMs = Math.max(portalLoaderMinimumMs, minimumMs);
  clearTimeout(portalLoaderHideTimer);
  loader.hidden = false;
  loader.setAttribute('aria-hidden', 'false');
  loader.classList.remove('is-hiding');
  const video = loader.querySelector('video');
  const fallback = error => {
    if (loader.hidden || loader.classList.contains('video-fallback')) return;
    loader.classList.add('video-fallback');
    console.warn('Splash video could not play; showing fallback.', error);
    clearTimeout(portalLoaderVideoWatchdog);
    portalLoaderVideoWatchdog = null;
    hidePortalLoader();
  };
  if (!video || typeof video.play !== 'function') {
    fallback(new Error('Video playback is unavailable.'));
    return;
  }
  video.loop = false;
  if (!video.dataset.fallbackBound) {
    video.addEventListener('error', () => fallback(video.error));
    video.dataset.fallbackBound = 'true';
  }
  if (!video.dataset.endedBound) {
    video.addEventListener('ended', () => {
      clearTimeout(portalLoaderVideoWatchdog);
      portalLoaderVideoWatchdog = null;
      splashVideoEnded = true;
      hidePortalLoader();
    });
    video.dataset.endedBound = 'true';
  }
  if (video.ended) {
    video.currentTime = 0;
    splashVideoEnded = false;
  }
  if (video.paused) {
    try {
      const playback = video.play();
      if (playback && typeof playback.then === 'function') playback.then(() => {
        if (!loader.classList.contains('is-transitioning')) loader.classList.remove('video-fallback');
      }).catch(fallback);
    } catch (error) {
      fallback(error);
    }
  }
  clearTimeout(portalLoaderVideoWatchdog);
  const initialTime = video.currentTime;
  portalLoaderVideoWatchdog = window.setTimeout(() => {
    if (loader.hidden || video.ended || loader.classList.contains('video-fallback')) return;
    if (video.currentTime <= initialTime + .1) {
      fallback(new Error('Splash video did not start.'));
      return;
    }
    portalLoaderVideoWatchdog = window.setTimeout(() => {
      if (!loader.hidden && !video.ended) fallback(new Error('Splash video timed out.'));
    }, 8000);
  }, 4000);
}
function startSplashLoginTransition(loader) {
  var _window$matchMedia, _window;
  if (splashTransitionStarted) return;
  clearTimeout(portalLoaderVideoWatchdog);
  portalLoaderVideoWatchdog = null;
  const headerLogo = $('#app .auth-story .brand');
  if (!headerLogo) return;
  const logoRect = headerLogo.getBoundingClientRect();
  const horizontalLogo = loader.querySelector('.portal-loader-brand');
  horizontalLogo.style.setProperty('--header-logo-left', `${logoRect.left}px`);
  horizontalLogo.style.setProperty('--header-logo-top', `${logoRect.top}px`);
  horizontalLogo.style.setProperty('--header-logo-width', `${logoRect.width}px`);
  horizontalLogo.style.setProperty('--splash-logo-start-width', `${Math.min(window.innerWidth * .62, 360)}px`);
  splashTransitionStarted = true;
  loader.classList.add('is-transitioning');
  document.body.classList.add('splash-login-entering');
  const reducedMotion = (_window$matchMedia = (_window = window).matchMedia) === null || _window$matchMedia === void 0 ? void 0 : _window$matchMedia.call(_window, '(prefers-reduced-motion: reduce)').matches;
  window.setTimeout(() => {
    var _loader$querySelector;
    loader.hidden = true;
    loader.setAttribute('aria-hidden', 'true');
    (_loader$querySelector = loader.querySelector('video')) === null || _loader$querySelector === void 0 || _loader$querySelector.pause();
    loader.classList.remove('is-transitioning', 'video-fallback');
    document.body.classList.remove('splash-login-preloaded', 'splash-login-entering');
    portalLoaderMinimumMs = 0;
    portalLoaderStartedAt = null;
    splashTransitionStarted = false;
  }, reducedMotion ? 0 : 650);
}
function hidePortalLoader(page = route()) {
  const loader = $('#portal-loader');
  if (!loader || loader.hidden || splashTransitionStarted) return;
  if (splashLoginPending) {
    if (!splashPortalReady) return;
    if (page === 'login' && document.querySelector('#app .auth-page')) {
      if (!splashVideoEnded && !loader.classList.contains('video-fallback')) return;
      const remaining = portalLoaderMinimumMs - (performance.now() - (portalLoaderStartedAt !== null && portalLoaderStartedAt !== void 0 ? portalLoaderStartedAt : performance.now()));
      if (remaining > 0) {
        clearTimeout(portalLoaderHideTimer);
        portalLoaderHideTimer = window.setTimeout(() => hidePortalLoader(page), remaining);
        return;
      }
      splashLoginPending = false;
      startSplashLoginTransition(loader);
      return;
    }
    splashLoginPending = false;
    document.body.classList.remove('splash-login-preloaded');
  }
  const remaining = portalLoaderMinimumMs - (performance.now() - (portalLoaderStartedAt !== null && portalLoaderStartedAt !== void 0 ? portalLoaderStartedAt : performance.now()));
  if (remaining > 0) {
    clearTimeout(portalLoaderHideTimer);
    portalLoaderHideTimer = window.setTimeout(() => hidePortalLoader(page), remaining);
    return;
  }
  portalLoaderMinimumMs = 0;
  clearTimeout(portalLoaderVideoWatchdog);
  portalLoaderVideoWatchdog = null;
  loader.classList.add('is-hiding');
  loader.setAttribute('aria-hidden', 'true');
  clearTimeout(portalLoaderHideTimer);
  portalLoaderHideTimer = window.setTimeout(() => {
    var _loader$querySelector2;
    loader.hidden = true;
    (_loader$querySelector2 = loader.querySelector('video')) === null || _loader$querySelector2 === void 0 || _loader$querySelector2.pause();
    portalLoaderStartedAt = null;
  }, 280);
}
function portalLoaderDuration(page) {
  return ['investments', 'wallet', 'events', 'franchising'].includes(page) ? 3000 : 0;
}
function go(p) {
  if (p === 'korea-raffle') {
    location.assign('/moms-touch-korea-raffle');
    return;
  }
  showPortalLoader(portalLoaderDuration(p));
  if (route() === p) {
    render();
  } else location.hash = '/' + p;
}
function signed() {
  if (state.user) return true;
  go('login');
  toast('Sign in to manage your account.');
  return false;
}
async function refreshCsrfToken() {
  const response = await fetch('/portal/state', {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      Accept: 'application/json'
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.csrf !== 'string' || !data.csrf) throw new Error(data.message || 'Your session could not be refreshed. Please reload and try again.');
  window.PORTAL_CONFIG.csrf = data.csrf;
}
async function api(path, method = 'GET', body, extraHeaders = {}) {
  if (!native) throw new Error('Sign-in is temporarily unavailable. Please check back soon.');
  const multipart = body instanceof FormData;
  const request = () => {
    var _window$PORTAL_CONFIG2;
    return fetch('/portal/' + path, {
      method,
      credentials: 'same-origin',
      headers: {
        'Accept': 'application/json',
        ...(multipart ? {} : {
          'Content-Type': 'application/json'
        }),
        'X-CSRF-TOKEN': ((_window$PORTAL_CONFIG2 = window.PORTAL_CONFIG) === null || _window$PORTAL_CONFIG2 === void 0 ? void 0 : _window$PORTAL_CONFIG2.csrf) || '',
        ...extraHeaders
      },
      ...(body ? {
        body: multipart ? body : JSON.stringify(body)
      } : {})
    });
  };
  let r = await request();
  if (r.status === 419 && method !== 'GET') {
    await refreshCsrfToken();
    r = await request();
  }
  const data = await r.json().catch(() => ({
    message: 'Unable to reach the portal. Please try again.'
  }));
  if (data.csrf) window.PORTAL_CONFIG.csrf = data.csrf;
  if (!r.ok) {
    if (r.status === 401 && state.user) {
      state.user = null;
      clearAdminCache();
      closeModal();
      go('login');
      toast('Your session ended. Please sign in again.');
    }
    throw new Error(r.status === 419 ? 'Your session expired or could not be verified. Please refresh the page and try again.' : Object.values(data.errors || {}).flat()[0] || data.message || 'Please try again.');
  }
  return data;
}
function brand(cls = 'brand') {
  return `<img class="${cls}" src="/assets/brand.webp" alt="Mom’s Touch" width="245" height="32">`;
}
function shell(body, page) {
  var _nav$find;
  const user = state.user,
    polishedPage = ['wallet', 'investments', 'events', 'franchising', 'account'].includes(page);
  return `<aside class="sidebar"><a class="brand-link" href="#/dashboard" aria-label="Mom’s Touch overview">${brand()}</a><p class="brand-sub">YOUR MEMBER SPACE</p><p class="nav-label">THE EVERYDAY GOOD</p><nav class="side-nav" aria-label="Main navigation">${nav.map(([id, icon, label]) => `<a href="#/${id}" class="${page === id ? 'active' : ''}" ${page === id ? 'aria-current="page"' : ''}>${I(icon)}<span>${label}</span>${id === 'events' ? `<span class="nav-count">${events.filter(e => e.status === 'ongoing').length}</span>` : ''}</a>`).join('')}</nav><div class="side-bottom"><div class="care-card"><div class="care-icon">${I('heart')}</div><h4>A little help, with care.</h4><p>We’re here to make your member experience feel easy.</p><button data-action="help">Visit help center ${I('arrow')}</button></div><div class="side-foot">${I('shield')}<span>Made with care. Always.</span></div></div></aside><div class="main-wrap"><header class="topbar"><a class="mobile-brand" href="#/dashboard" style="display:none">${brand('mobile-brand')}</a><div class="breadcrumb"><span>Member portal</span>${I('chevron')}<span>${((_nav$find = nav.find(n => n[0] === page)) === null || _nav$find === void 0 ? void 0 : _nav$find[2]) || 'Overview'}</span></div><div class="top-actions"><span class="language">${I('globe')} English</span><button class="icon-btn search-btn" data-action="search" aria-label="Search portal">${I('search')}</button><button class="icon-btn" data-action="notifications" aria-label="View notifications"><img class="notification-burger-icon" src="/burger-notification.svg" alt="" aria-hidden="true"><i class="unread"></i></button><span class="top-separator"></span><button class="profile-btn" data-action="${user ? 'account' : 'login'}" aria-label="${user ? 'Open my account' : 'Sign in'}"><span class="avatar">${user ? esc(user.name.split(' ').map(w => w[0]).slice(0, 2).join('')) : 'M'}</span><span class="profile-copy"><strong>${user ? esc(user.name.split(' ')[0]) : 'Hello, there'}</strong><small>${user ? 'Member' : 'Sign in to your space'}</small></span>${I('down')}</button></div></header><main class="content${polishedPage ? ' member-feature-page' : ''}">${serverError ? '<div class="form-error">We could not load your account. Refresh the page to try again.</div>' : ''}${body}<footer class="footer"><span>© 2026 Mom’s Touch. Made with care.</span><div class="footer-links"><button data-action="privacy">Privacy policy</button><button data-action="terms">Terms of use</button><button data-action="help">Need help?</button></div></footer></main></div><nav class="bottom-nav" aria-label="Mobile navigation">${[['dashboard', 'grid', 'Home'], ['wallet', 'wallet', 'Wallet'], ['investments', 'trend', 'Invest'], ['events', 'events', 'Events'], ['franchising', 'store', 'Franchise'], ['account', 'user', 'My']].map(([id, icon, label]) => `<a href="#/${id}" class="${page === id ? 'active' : ''}" ${page === id ? 'aria-current="page"' : ''}>${I(icon)}<span>${label}</span></a>`).join('')}</nav>`;
}
function heading(kicker, title, desc, actions = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ''}</div>${actions ? `<div class="heading-actions">${actions}</div>` : ''}</div>`;
}
const walletNotice = () => {
  var _window$PORTAL_CONFIG3;
  return `<div class="demo-notice">${I('shield')} ${(_window$PORTAL_CONFIG3 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG3 !== void 0 && _window$PORTAL_CONFIG3.financial_operations_enabled ? 'Wallet changes are recorded after server approval. Bank and e-wallet transfers are handled separately.' : 'Wallet operations are temporarily paused.'}</div>`;
};
function walletCard() {
  return `<div class="wallet-card"><div class="wallet-top"><span>${I('wallet')}Available balance</span><span class="currency-badge">PHP</span></div><div class="balance"><span class="balance-currency">₱</span>${new Intl.NumberFormat('en-PH', {
    minimumFractionDigits: 2
  }).format(state.wallet.balance / 100)}</div><div class="wallet-meta"><span>Mom’s Touch</span><span class="account-id">•••• ${state.user ? String(state.user.id || '2026').slice(-4).padStart(4, '0') : '2026'}</span></div><div class="wallet-bottom"><button class="wallet-add" data-action="deposit">${I('plus')}Add funds</button><button class="wallet-withdraw" data-action="withdraw">${I('store')}Withdraw</button></div></div>`;
}
function chart() {
  var _state$transactions, _state$transactions$;
  const tx = [...state.transactions].reverse();
  let value = 0;
  let values = [0];
  for (const t of tx) {
    if (['deposit', 'interest', 'plan_grant', 'referral_bonus', 'promotion_bonus'].includes(t.type)) value += t.amount;
    if (t.type === 'withdraw') value -= t.amount;
    values.push(value);
  }
  if (values.length < 2) values = [0, 0, 0, 0];
  const max = Math.max(...values, 100000),
    min = 0;
  const coords = values.map((v, i) => `${(i / (values.length - 1) * 500).toFixed(2)},${(102 - (v - min) / (max - min) * 82).toFixed(2)}`);
  const line = 'M' + coords.join(' L');
  const d0 = (_state$transactions = state.transactions[state.transactions.length - 1]) === null || _state$transactions === void 0 ? void 0 : _state$transactions.created_at;
  const d1 = (_state$transactions$ = state.transactions[0]) === null || _state$transactions$ === void 0 ? void 0 : _state$transactions$.created_at;
  const date = s => s ? new Date(s).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  }) : 'Today';
  const lastCoord = coords[coords.length - 1];
  return `<div class="chart"><svg role="img" aria-label="Illustrative total balance history from ${date(d0)} to ${date(d1)}" viewBox="0 0 500 120" preserveAspectRatio="none"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f1b63d" stop-opacity=".17"/><stop offset="100%" stop-color="#f1b63d" stop-opacity="0"/></linearGradient></defs>${[25, 60, 95].map(y => `<path d="M0 ${y}H500" stroke="#efede5" stroke-dasharray="3 4"/>`).join('')}<path d="${line} L500 120 L0 120 Z" fill="url(#chart-fill)" stroke="none"/><path d="${line}" stroke="#e9b24b" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="500" cy="${lastCoord.split(',')[1]}" r="3.5" fill="#f1b63d" stroke="white" stroke-width="2"/></svg><div class="chart-labels"><span>${date(d0)}</span><span>Illustrative balance history</span><span>${date(d1)}</span></div></div>`;
}
function investmentsMini() {
  return `<div class="panel"><div class="panel-head"><h2>Your investments</h2><button class="btn-link" data-action="investments" aria-label="View all investments">${I('upRight')}</button></div><p class="panel-sub" style="padding:0 23px">Little steps for your next chapter.</p><div class="mini-investments">${state.investments.length ? state.investments.slice(0, 2).map(inv => `<div class="investment-row"><div class="investment-icon">${I(inv.plan === 'select' ? 'leaf' : 'trend')}</div><div><strong>${esc(inv.name)} allocation</strong><small>${esc(inv.id)}</small></div><div class="inv-amount"><strong>${short(inv.amount)}</strong><small>${inv.term_days ? rateLabel(inv.rate_bps) + ' daily · ' + inv.term_days + ' days' : 'Legacy · terms unset'}</small></div></div>`).join('') : '<p class="muted" style="padding:22px 0;font-size:11px">Your first allocation starts here.</p>'}</div><div class="mini-footer"><span>${I('clock')} Simple interest · By active plan</span><button class="btn-link" data-action="invest" style="font-size:9px">Add new ${I('plus')}</button></div></div>`;
}
function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function isStandaloneMode() {
  var _window$matchMedia2, _window2;
  return Boolean(((_window$matchMedia2 = (_window2 = window).matchMedia) === null || _window$matchMedia2 === void 0 ? void 0 : _window$matchMedia2.call(_window2, '(display-mode: standalone)').matches) || window.navigator.standalone === true);
}
function featuredEventCopy(event) {
  const label = event.url ? 'Read article' : event.status === 'ended' ? 'See past event' : 'Explore event';
  const tag = event.status === 'ended' ? 'PAST EVENT' : event.tag;
  return `<div class="eyebrow">${I('spark')} ${esc(tag)}</div><h2>${esc(event.headline)}</h2><p>${esc(event.desc)}</p><button class="btn btn-dark" data-action="event" data-id="${event.id}">${label} ${I('arrow')}</button>`;
}
function featuredEventArt(event) {
  return `<img src="${imageUrl(event.image)}" alt="${esc(event.imageAlt || event.title)}"><div class="round-stamp"><span>${esc(event.sticker)}</span></div>`;
}
function featureBanner() {
  const event = events[featuredEventIndex];
  const paused = featuredEventPaused || !featuredEventTimer && prefersReducedMotion();
  return `<div class="feature-banner feature-${event.style}" id="featured-event-carousel" role="region" aria-roledescription="carousel" aria-label="Featured events"><div class="banner-copy"><div id="featured-event-copy">${featuredEventCopy(event)}</div><div class="feature-carousel-controls" role="group" aria-label="Featured event controls"><button class="carousel-icon" type="button" data-action="featured-event-prev" aria-label="Previous event">${I('back')}</button><span id="featured-event-position" aria-live="polite" aria-atomic="true">${featuredEventIndex + 1} of ${events.length}</span><button class="carousel-icon" type="button" data-action="featured-event-next" aria-label="Next event">${I('arrow')}</button><button type="button" data-action="featured-event-toggle" aria-pressed="${paused}" aria-label="${paused ? 'Resume' : 'Pause'} automatic event rotation">${paused ? 'Play' : 'Pause'}</button></div></div><div class="banner-art ${event.url ? 'article-slide' : ''}" id="featured-event-art">${featuredEventArt(event)}</div></div>`;
}
function updateFeaturedEvent() {
  const event = events[featuredEventIndex],
    copy = $('#featured-event-copy'),
    art = $('#featured-event-art'),
    banner = $('#featured-event-carousel'),
    position = $('#featured-event-position');
  if (!event || !copy || !art || !banner) return;
  copy.innerHTML = featuredEventCopy(event);
  art.className = `banner-art ${event.url ? 'article-slide' : ''}`;
  art.innerHTML = featuredEventArt(event);
  banner.className = `feature-banner feature-${event.style}`;
  if (position) position.textContent = `${featuredEventIndex + 1} of ${events.length}`;
}
function moveFeaturedEvent(step) {
  featuredEventIndex = (featuredEventIndex + step + events.length) % events.length;
  updateFeaturedEvent();
}
function updateFeaturedEventToggle() {
  const button = $('[data-action="featured-event-toggle"]');
  if (!button) return;
  const paused = featuredEventPaused || !featuredEventTimer && prefersReducedMotion();
  button.textContent = paused ? 'Play' : 'Pause';
  button.setAttribute('aria-pressed', String(paused));
  button.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} automatic event rotation`);
}
function startFeaturedEventCarousel(page, allowReducedMotion = false) {
  if (page !== 'dashboard' || featuredEventTimer || events.length < 2 || prefersReducedMotion() && !allowReducedMotion) return;
  featuredEventTimer = window.setInterval(() => {
    const carousel = $('#featured-event-carousel');
    if (!carousel || document.hidden || currentModal || featuredEventPaused || carousel.matches(':hover')) return;
    moveFeaturedEvent(1);
  }, 6500);
}
function transactionDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Time unavailable';
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}
function accountNotifications() {
  const items = (state.transactions || []).map(t => {
    const type = t.type || '';
    let title = t.description || 'Account transaction',
      icon = 'wallet',
      detail = 'Transaction completed.',
      sign = '';
    if (type === 'deposit' || type === 'interest' || type === 'plan_grant' || type === 'referral_bonus' || type === 'promotion_bonus') {
      sign = '+';
      icon = type === 'interest' ? 'leaf' : 'downLeft';
      title = type === 'promotion_bonus' ? 'Promotion bonus received' : type === 'referral_bonus' ? 'Referral incentive received' : type === 'plan_grant' ? 'Investment plan assigned' : type === 'interest' ? 'Interest credited' : 'Funds added';
      detail = t.description || 'Funds were added to your account.';
    } else if (type === 'withdraw') {
      sign = '−';
      icon = 'upRight';
      title = 'Withdrawal completed';
      detail = t.description || 'Funds were withdrawn from your wallet.';
    } else if (type === 'invest') {
      sign = '−';
      icon = 'trend';
      title = 'Investment allocation';
      detail = t.description || 'Funds were moved into an investment.';
    }
    const details = [['Reference', t.id], ['Status', t.status || 'completed'], ['Wallet balance after', cash(t.balance_after || 0)]];
    return {
      id: t.id,
      title,
      icon,
      detail: detail + (t.status && t.status !== 'completed' ? ` · ${esc(t.status)}` : ''),
      amount: t.amount ? `${sign}${cash(t.amount)}` : '',
      time: t.created_at,
      read: Boolean(t.read_at),
      details
    };
  });
  (state.wallet_requests || []).forEach(r => {
    const withdrawn = r.type === 'withdraw',
      status = r.status || 'pending';
    const title = withdrawn ? status === 'approved' ? 'Withdrawal approved' : status === 'rejected' ? 'Withdrawal declined' : 'Withdrawal request submitted' : status === 'approved' ? 'Deposit approved' : status === 'rejected' ? 'Deposit declined' : 'Deposit request submitted';
    const statusText = status === 'pending' ? 'Awaiting administrator review' : status === 'approved' ? 'Approved and recorded' : 'Review declined';
    const details = [['Reference', r.reference], ['Request type', withdrawn ? 'Withdrawal' : 'Deposit'], ['Status', statusText], ['Payment method', r.payment_method], ['Member note', r.member_note], ['Administrator note', r.review_note], ['Reviewed', r.reviewed_at ? transactionDateTime(r.reviewed_at) : null]].filter(([, value]) => value);
    items.push({
      id: `request-${r.id || r.reference}`,
      title,
      icon: withdrawn ? 'upRight' : 'downLeft',
      detail: r.review_note || r.member_note || statusText,
      amount: cash(r.amount || 0),
      time: r.reviewed_at || r.created_at,
      read: Boolean(r.read_at),
      details
    });
  });
  return items.filter(item => item.time).sort((a, b) => new Date(b.time) - new Date(a.time));
}
function updateHomeScreenBadge() {
  var _state$wallet, _navigator$clearAppBa, _navigator;
  const count = state.user && !state.user.is_admin ? Number((_state$wallet = state.wallet) === null || _state$wallet === void 0 ? void 0 : _state$wallet.unread_notifications) || 0 : 0;
  updateNotificationBell(count);
  if (typeof navigator.setAppBadge !== 'function') return;
  const update = count > 0 ? navigator.setAppBadge(count) : (_navigator$clearAppBa = (_navigator = navigator).clearAppBadge) === null || _navigator$clearAppBa === void 0 ? void 0 : _navigator$clearAppBa.call(_navigator);
  if (update && typeof update.catch === 'function') update.catch(error => console.warn('Home screen badge could not be updated.', error));
}
function updateNotificationBell(count) {
  var _button$querySelector, _button$querySelector2;
  const button = $('[data-action="notifications"]');
  if (!button) return;
  (_button$querySelector = button.querySelector('.unread')) === null || _button$querySelector === void 0 || _button$querySelector.remove();
  (_button$querySelector2 = button.querySelector('.unread-count')) === null || _button$querySelector2 === void 0 || _button$querySelector2.remove();
  const unread = count > 0 ? document.createElement('span') : null;
  if (unread) {
    unread.className = 'unread-count';
    unread.textContent = count > 99 ? '99+' : String(count);
    button.append(unread);
  }
  button.setAttribute('aria-label', count > 0 ? `View notifications (${count} unread)` : 'View notifications');
}
function openNotificationsModal() {
  var _state$wallet2;
  const notifications = accountNotifications();
  const unreadCount = Number((_state$wallet2 = state.wallet) === null || _state$wallet2 === void 0 ? void 0 : _state$wallet2.unread_notifications) || 0;
  const notificationItems = notifications.length ? notifications.map(n => `<div class="notification notification-item ${n.read ? 'read' : 'unread'}">${I(n.icon)}<div class="notification-item-content"><div class="notification-heading"><strong>${esc(n.title)}</strong>${n.read ? '' : '<span class="notification-unread">New</span>'}</div><p>${esc(n.detail)}</p>${n.amount ? `<div class="notification-amount">${esc(n.amount)}</div>` : ''}<small>${esc(transactionDateTime(n.time))}</small><details class="notification-details"><summary>View details</summary><dl class="notification-detail-list">${n.details.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></details></div></div>`).join('') : `<div class="notification">${I('wallet')}<div><strong>No account activity yet.</strong><p>Your deposits, withdrawals, investments, and interest updates will appear here.</p><small>Account activity</small></div></div>`;
  openModal(`<h2 id="dialog-title">A little heads-up.</h2><p>Your recent transactions and wallet requests.</p><div class="notification-controls"><span>${unreadCount} unread</span><button class="btn-link" data-action="notifications-read-all" ${unreadCount ? '' : 'disabled'}>Mark all as read</button></div><div class="notification-list">${notificationItems}</div><button class="btn btn-dark" data-action="wallet" type="button">View wallet activity ${I('arrow')}</button>`);
}
function activityPager(kind) {
  var _state$activity_pagin;
  const key = kind === 'wallet-requests' ? 'wallet_requests' : kind,
    page = (_state$activity_pagin = state.activity_pagination) === null || _state$activity_pagin === void 0 ? void 0 : _state$activity_pagin[key];
  if (!page || page.last_page < 2) return '';
  return `<nav class="activity-pagination" aria-label="${kind === 'transactions' ? 'Transaction' : 'Wallet request'} pages"><span>Page ${page.current_page} of ${page.last_page} · ${page.total} total</span><button class="btn btn-outline" type="button" data-action="activity-page" data-kind="${kind}" data-page="${page.current_page - 1}" ${page.current_page <= 1 ? 'disabled' : ''}>Previous</button><button class="btn btn-outline" type="button" data-action="activity-page" data-kind="${kind}" data-page="${page.current_page + 1}" ${page.current_page >= page.last_page ? 'disabled' : ''}>Next</button></nav>`;
}
function transactionsTable(limit = 5, applyActivityFilter = true) {
  const credits = ['deposit', 'interest', 'plan_grant', 'referral_bonus', 'promotion_bonus'];
  let rows = state.transactions.filter(t => !applyActivityFilter || activityFilter === 'all' || t.type === activityFilter).slice(0, limit);
  return `<div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Date & time</th><th>Amount</th><th>Status</th></tr></thead><tbody>${rows.length ? rows.map(t => `<tr><td><div class="tx-description"><span class="tx-icon ${credits.includes(t.type) ? '' : 'negative'}">${I(credits.includes(t.type) ? 'downLeft' : 'upRight')}</span><span class="tx-copy"><span>${esc(t.description)}</span><small class="tx-date-time">${transactionDateTime(t.created_at)}</small></span></div></td><td>${transactionDateTime(t.created_at)}</td><td class="tx-amount ${credits.includes(t.type) ? '' : 'negative'}">${credits.includes(t.type) ? '+' : '−'}${cash(t.amount)}</td><td><span class="status-pill">Completed</span></td></tr>`).join('') : '<tr><td colspan="4" style="text-align:center;padding:30px">No transactions to show yet.</td></tr>'}</tbody></table></div>`;
}
function dashboard() {
  var _state$user, _state$user2;
  const referralCode = String(((_state$user = state.user) === null || _state$user === void 0 ? void 0 : _state$user.referral_code) || '').trim();
  const referralPreviewType = ((_state$user2 = state.user) === null || _state$user2 === void 0 ? void 0 : _state$user2.referral_preview_type) === 'special' ? 'special' : 'standard';
  const headingMarkup = heading('YOUR EVERYDAY, A LITTLE BETTER', state.user ? `Good to see you, ${esc(state.user.name.split(' ')[0])}.` : 'Your good things, in one place.', '', `<button class="btn btn-outline" data-action="activity">${I('clock')}View activity</button><button class="btn btn-primary" type="button" data-action="copy-referral" data-referral-code="${esc(referralCode)}" data-preview-type="${referralPreviewType}" ${referralCode ? '' : 'disabled title="A referral code is needed to create your link."'}>Copy ${referralPreviewType === 'special' ? 'special preview link' : 'referral link'}</button>`);
  const summary = `<section class="summary-grid" aria-label="Account summary">${walletCard()}<div class="stat-card"><div class="stat-top">Total invested <span class="stat-icon">${I('trend')}</span></div><div class="stat-value">${cash(state.wallet.invested).split('.')[0]}<span class="decimal">.${cash(state.wallet.invested).split('.')[1]}</span></div><div class="stat-note"><span class="status-dot"></span>${state.investments.length} investment allocations</div></div><div class="stat-card"><div class="stat-top">Interest Earned <span class="stat-icon green">${I('leaf')}</span></div><div class="stat-value">${cash(state.wallet.earnings || 0).split('.')[0]}<span class="decimal">.${cash(state.wallet.earnings || 0).split('.')[1]}</span></div><div class="stat-note">${I('clock')}Total interest credited</div></div></section>`;
  const lower = `<section class="middle-grid investments-only">${investmentsMini()}</section><section><div class="section-head"><div><h2>A little more to look forward to.</h2><p>The latest bites, moments, and member updates.</p></div><a class="btn-link" href="#/events">All events ${I('arrow')}</a></div><div class="dashboard-lower">${featureBanner()}<div class="member-promo franchise-promo">${I('store')}<h3>A new chapter.<br>Your personal touch.</h3><p>Have a place in mind for Mom’s Touch? Let’s start with an introduction.</p><a class="btn-link" href="#/franchising">Explore franchising ${I('arrow')}</a></div></div></section><section class="panel transactions"><div class="panel-head"><h2>Recent activity</h2><button class="btn-link" data-action="activity">View all ${I('arrow')}</button></div>${transactionsTable(3, false)}</section>${walletNotice()}`;
  return `<div class="member-dashboard">${headingMarkup}${summary}${lower}</div>`;
}
function wallet() {
  return heading('YOUR MONEY, AT A GLANCE', 'A little clarity. A lot of control.', 'Deposit and withdrawal requests are reviewed by an administrator.', `<button class="btn btn-primary" data-action="deposit">${I('plus')}Add funds</button>`) + `<section class="wallet-wide">${walletCard()}<div class="wallet-detail"><h3>Your wallet breakdown</h3><div class="detail-row"><span>Available funds</span><strong>${cash(state.wallet.balance)}</strong></div><div class="detail-row"><span>Reserved withdrawals</span><strong>${cash(state.wallet.held || 0)}</strong></div><div class="detail-row"><span>Investment allocations</span><strong>${cash(state.wallet.invested)}</strong></div><div class="detail-row"><span>Total interest earned</span><strong>${cash(state.wallet.earnings)}</strong></div><div class="detail-row"><span>Referral incentives earned</span><strong>${cash(state.wallet.referral_earnings || 0)}</strong></div><div class="detail-row"><span>Currency</span><strong>Philippine Peso · PHP</strong></div></div></section>${memberWalletRequests()}${activityPager('wallet-requests')}<section class="panel transactions"><div class="panel-head"><h2>Transaction history</h2><button class="btn-link" data-action="export-activity" data-kind="transactions">${I('download')}Export CSV</button></div><div class="filters" style="padding:0 22px;margin:18px 0 3px">${[['all', 'All activity'], ['deposit', 'Funds added'], ['interest', 'Interest'], ['invest', 'Investments'], ['withdraw', 'Withdrawals'], ['plan_grant', 'Assigned plans'], ['referral_bonus', 'Referral incentives'], ['promotion_bonus', 'Promotion bonuses']].map(([id, name]) => `<button class="filter-chip ${activityFilter === id ? 'active' : ''}" data-action="activity-filter" data-id="${id}" aria-pressed="${activityFilter === id}">${name}</button>`).join('')}</div>${transactionsTable(20)}${activityPager('transactions')}</section>${walletNotice()}`;
}
function investments() {
  return planInvestmentPage();
}
function eventCard(e) {
  if (e.imageCard) return `<a class="event-card menu-preview-event-card" href="${esc(e.href)}" aria-label="Open the Mom’s Touch Philippines menu preview"><img class="menu-preview-event-image" src="${imageUrl(e.image)}" alt="${esc(e.imageAlt)}"><div class="event-content"><div class="eyebrow">${esc(e.tag)}</div><h3>${esc(e.title)}</h3><div class="event-meta"><span>A taste of Korea to look forward to.</span>${I('arrow')}</div></div></a>`;
  const card = e.href ? `a href="${esc(e.href)}"` : `button data-action="${esc(e.action || 'event')}" data-id="${esc(e.id || '')}" aria-label="Read ${esc(e.title)}"`;
  return `<${card} class="event-card"><div class="event-art ${e.style} ${e.url ? 'external-article-art' : ''} ${e.fullImage ? 'full-image-art' : ''}"><div class="eyebrow">${esc(e.tag)}</div><div class="event-tagline">${esc(e.headline)}</div><img src="${imageUrl(e.image)}" alt="${esc(e.imageAlt || (e.image === 'chicken.webp' ? 'Golden chicken wings' : 'Mom’s Touch menu favorite'))}"><span class="art-sticker">${esc(e.sticker)}</span></div><div class="event-content">${e.url ? '' : `<div class="eyebrow">${e.href || e.action ? 'PROMOTION' : e.status === 'ongoing' ? 'MEMBER UPDATE' : 'PAST EVENT'}</div>`}<h3>${esc(e.title)}</h3><div class="event-meta">${e.date ? `<span>${esc(e.date)}</span>` : ''}${I('arrow')}</div></div></${e.href ? 'a' : 'button'}>`;
}
function homeScreenBonusCard() {
  var _state$user3, _window$PORTAL_CONFIG4;
  const promo = homeScreenBonusPromotion,
    standalone = isStandaloneMode(),
    claimed = ((_state$user3 = state.user) === null || _state$user3 === void 0 ? void 0 : _state$user3.home_screen_bonus_claimed) === true,
    member = state.user && !state.user.is_admin && !state.user.is_dummy,
    paused = !((_window$PORTAL_CONFIG4 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG4 !== void 0 && _window$PORTAL_CONFIG4.financial_operations_enabled);
  const status = claimed ? 'BONUS CLAIMED' : paused ? 'TEMPORARILY PAUSED' : !state.user ? 'SIGN IN TO CLAIM' : standalone && member ? 'TAP TO CLAIM' : 'OPEN FROM HOME SCREEN';
  return `<button class="event-card home-screen-bonus-card" data-action="home-screen-bonus" aria-label="View details for the 200 peso Home Screen bonus"><div class="event-art ${promo.style}"><div class="eyebrow">${promo.tag}</div><div class="event-tagline">${promo.headline}</div><img src="${imageUrl(promo.image)}" alt="${promo.imageAlt}"><span class="art-sticker">${status}</span></div><div class="event-content"><div class="eyebrow">ONE-TIME WALLET BONUS</div><h3>${promo.title}</h3><div class="event-meta"><span>${claimed ? 'Already added to your wallet' : paused ? 'Wallet credits are temporarily paused' : !state.user ? 'Sign in with a member account' : standalone && member ? 'Open to check eligibility' : 'Available in standalone Home Screen mode'}</span>${I('arrow')}</div></div></button>`;
}
function highlightMenuPreviewEvent() {
  const card = $('.menu-preview-event-card');
  if (!card) return;
  card.classList.add('is-highlighted');
  card.focus({
    preventScroll: true
  });
  card.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'center'
  });
}
function eventsPage() {
  const highlightMenuPreview = new URLSearchParams(location.hash.split('?')[1] || '').get('highlight') === 'menu-preview';
  if (highlightMenuPreview) {
    eventTab = 'ongoing';
    history.replaceState(null, '', '#/events');
    window.setTimeout(highlightMenuPreviewEvent, 50);
  }
  const isPromotion = eventTab === 'promotions',
    cards = isPromotion ? [koreaRafflePromotion] : events.filter(e => e.status === 'ongoing');
  return heading('GOOD FOOD. GOOD MOMENTS.', 'A little more to look forward to.', 'Discover the latest bites, moments, member updates, and promotions.') + `<div class="tabs" role="tablist" aria-label="Events and promotions">${[['ongoing', 'Ongoing events', events.filter(e => e.status === 'ongoing').length], ['promotions', 'Promotions', 2]].map(([id, name, count]) => `<button class="tab ${eventTab === id ? 'active' : ''}" role="tab" aria-selected="${eventTab === id}" data-action="event-tab" data-id="${id}">${name}<span class="count">${count}</span></button>`).join('')}<button class="tab" role="tab" aria-selected="false" data-action="event-menu">Our Menu</button></div><section class="events-grid" aria-label="${isPromotion ? 'Promotions' : 'Ongoing events'}">${cards.map(eventCard).join('')}${isPromotion ? homeScreenBonusCard() : ''}</section>${isPromotion ? `<div class="demo-notice">${I('spark')}Promotion details, eligibility, and ticket claiming are available on each promotion card.</div>` : ''}`;
}
function menuPage() {
  return heading('FRESH FROM THE KITCHEN', 'Made with care. Craved by you.', 'A few favorites for your next feel-good moment.') + `<div class="filters" aria-label="Menu categories">${['All', 'Burgers', 'Chicken', 'Sides'].map(c => `<button class="filter-chip ${c === menuFilter ? 'active' : ''}" data-action="menu-filter" data-id="${c}" aria-pressed="${c === menuFilter}">${c}</button>`).join('')}</div><section class="menu-grid">${menu.filter(m => menuFilter === 'All' || m.cat === menuFilter).map(m => `<article class="menu-card"><div class="menu-image"><img src="${imageUrl(m.image)}" alt="${m.name}" loading="lazy"></div><h3>${m.name}</h3><p>${m.desc}</p><button class="btn-link" data-action="menu-detail" data-id="${m.id}">Take a closer look ${I('arrow')}</button></article>`).join('')}</section><div class="demo-notice">${I('burger')}Menu inspiration only. Availability varies by location.</div>`;
}
function referralUrl(code) {
  const url = new URL('/', window.location.origin);
  url.searchParams.set('ref', code);
  url.hash = '/register';
  return url.toString();
}
function specialReferralUrl(code) {
  const url = new URL('/', window.location.origin);
  url.searchParams.set('special_ref', code);
  url.hash = '/register';
  return url.toString();
}
function withdrawalAccountsPanel() {
  const accounts = state.withdrawal_accounts || [];
  return `<section class="profile-panel"><h3>Withdrawal accounts</h3><p>Save bank or e-wallet destinations for future withdrawal requests. Each request saves a snapshot for the administrator.</p>${accounts.length ? accounts.map(a => `<div class="detail-row"><span>${a.type === 'e_wallet' ? 'E-wallet' : 'Bank'} · ${esc(a.provider)}<small>${esc(a.account_holder)} · ••••${esc(a.last_four)}</small></span><button class="btn-link" type="button" data-action="delete-withdrawal-account" data-id="${esc(a.id)}" aria-label="Remove ${esc(a.provider)} withdrawal account">Remove</button></div>`).join('') : '<p class="muted">No withdrawal accounts saved yet.</p>'}<button class="btn btn-outline withdrawal-account-toggle" type="button" data-action="toggle-withdrawal-form" aria-expanded="false" aria-controls="withdrawal-account-form"><span>${I('plus')}</span><span>Add withdrawal account</span></button><form id="withdrawal-account-form" class="withdrawal-account-form" hidden><div class="field"><label for="withdrawal-type">Account type</label><select id="withdrawal-type" name="type" required><option value="bank">Bank account</option><option value="e_wallet">E-wallet</option></select></div><div class="field"><label for="withdrawal-provider">Bank or e-wallet provider</label><input id="withdrawal-provider" name="provider" required minlength="2" maxlength="80" placeholder="e.g. BPI, Landbank, GCash, Maya"></div><div class="field"><label for="withdrawal-holder">Account holder name</label><input id="withdrawal-holder" name="account_holder" required minlength="2" maxlength="120" autocomplete="name"></div><div class="field"><label for="withdrawal-number">Account number or e-wallet mobile number</label><input id="withdrawal-number" name="account_number" type="text" inputmode="text" required maxlength="64" autocomplete="off"></div><div class="form-message" role="status"></div><button class="btn btn-outline" type="submit">Save withdrawal account ${I('check')}</button></form></section>`;
}
function memberCertificatesDialog() {
  const certificates = state.certificates || [];
  const rows = certificates.map(c => `<article class="member-certificate-item"><div><strong>${esc(c.certificate_number)}</strong><small>${esc(c.plan_name)} · ${esc(c.holder_name)} · ${esc(c.indicated_date || '')}</small></div><div class="member-certificate-actions"><a class="btn btn-outline" href="${esc(c.view_url)}" target="_blank" rel="noopener noreferrer">View</a><a class="btn btn-outline" href="${esc(c.download_url)}">Download</a></div></article>`).join('');
  openModal(`<h2 id="dialog-title">My Certificate</h2>${certificates.length ? `<div class="member-certificate-list">${rows}</div>` : '<p class="muted">Certificates uploaded by the administrator will appear here.</p>'}`);
}
function accountMarkup() {
  var _state$user$referrer;
  if (!state.user) return heading('YOUR VERY OWN SPACE', 'Hello, future member.', 'A warm welcome, and a simple place to call yours.') + `<div class="empty-state">${I('user')}<h3>Make yourself at home.</h3><p>Sign in to explore your wallet, try investment allocations, and see your account activity.</p><a class="btn btn-primary" href="#/login">Sign in ${I('arrow')}</a></div>`;
  const referralPreviewType = state.user.referral_preview_type === 'special' ? 'special' : 'standard';
  const referralLink = state.user.referral_code ? referralPreviewType === 'special' ? specialReferralUrl(state.user.referral_code) : referralUrl(state.user.referral_code) : '';
  const referralsCount = Number(state.user.referrals_count) || 0;
  const birthday = state.user.date_of_birth ? new Date(`${state.user.date_of_birth}T00:00:00`).toLocaleDateString('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }) : 'Not provided';
  const registrationDetails = [['Phone number', state.user.phone], ['Birthday', birthday], ['Address', state.user.address], ['Gender', state.user.gender], ['Marital status', state.user.marital_status]];
  const profilePanel = `<form class="profile-panel" id="profile-form"><div class="account-profile-identity"><div class="avatar" aria-hidden="true">${esc(state.user.name.split(' ').map(w => w[0]).slice(0, 2).join(''))}</div><div class="account-profile-identity-copy"><strong>${esc(state.user.name)}</strong><span>${esc(state.user.email)}</span></div><button class="btn btn-outline account-sign-out" type="button" data-action="logout">${I('logout')}Sign out</button></div><details class="account-personal-details"><summary><span>Personal information</span><span class="account-details-chevron" aria-hidden="true"></span></summary><div class="account-personal-content"><div class="field"><label for="profile-name">Full name</label><input id="profile-name" name="name" value="${esc(state.user.name)}" required maxlength="80" autocomplete="name"></div><div class="field"><label for="profile-email">Email address</label><input id="profile-email" value="${esc(state.user.email)}" type="email" readonly style="background:#f9f6ef;color:#aa9a80"></div><div class="account-registration-details">${registrationDetails.map(([label, value]) => `<div class="detail-row"><span>${label}</span><strong>${esc(value || 'Not provided')}</strong></div>`).join('')}</div><div class="form-message" role="status"></div><button class="btn btn-dark" type="submit">Save changes ${I('check')}</button></div></details></form>`;
  const contractAgreementButton = state.user.contract_agreement_url ? `<a class="btn btn-outline" href="${esc(state.user.contract_agreement_url)}" target="_blank" rel="noopener noreferrer">${I('download')}My Contract agreement</a>` : `<button class="btn btn-outline" type="button" data-action="member-contract-agreement">${I('download')}My Contract agreement</button>`;
  const documentButtons = `<div class="account-document-actions"><button class="btn btn-outline" type="button" data-action="member-certificates">${I('download')}My Certificate</button>${contractAgreementButton}</div>`;
  const referralPanel = `<div class="profile-panel" style="margin-top:20px"><h3>Refer a friend</h3><p>Earn a 5% incentive based on each referred member’s capital investment when they invest in a plan.</p><button class="btn btn-outline referral-edit-toggle" type="button" data-action="edit-referral-code" aria-expanded="false" aria-controls="referral-code-editor">Edit Referral Code</button><form id="referral-code-editor" class="referral-code-editor" hidden><div class="field"><label for="profile-referral-code">Your referral code</label><input id="profile-referral-code" name="referral_code" value="${esc(state.user.referral_code || '')}" required minlength="2" maxlength="80" autocapitalize="characters" autocomplete="off"><small>Use letters, numbers, and hyphens.</small></div><div class="form-message" role="status"></div><button class="btn btn-dark" type="submit">Save referral code ${I('check')}</button></form><div class="field" style="margin-top:16px"><label for="referral-link">${referralPreviewType === 'special' ? 'Your special preview link' : 'Your referral link'}</label><input id="referral-link" value="${esc(referralLink)}" readonly autocomplete="off">${referralPreviewType === 'special' ? '<small>This link uses the seminar image when shared.</small>' : ''}</div><div class="detail-row"><span>Your referrer</span><strong>${esc(((_state$user$referrer = state.user.referrer) === null || _state$user$referrer === void 0 ? void 0 : _state$user$referrer.name) || 'Mom’s Touch Platform')}</strong></div><div class="detail-row"><span>Members joined through you</span><strong>${referralsCount}</strong></div><div class="detail-row"><span>Referral incentives earned</span><strong>${cash(state.wallet.referral_earnings || 0)}</strong></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn btn-outline" type="button" data-action="copy-referral" data-preview-type="${referralPreviewType}" data-referral-code="${esc(state.user.referral_code || '')}">${referralPreviewType === 'special' ? 'Copy special link' : 'Copy link'}</button><button class="btn btn-dark" type="button" data-action="share-referral" data-preview-type="${referralPreviewType}" data-referral-code="${esc(state.user.referral_code || '')}">${referralPreviewType === 'special' ? 'Share special link' : 'Share link'} ${I('arrow')}</button></div></div>`;
  return heading('YOUR MEMBER DETAILS', 'Your space. Your touch.', 'Manage the little details that make this space yours.') + `<section class="account-grid"><div class="account-profile-column">${profilePanel}${documentButtons}</div><div>${withdrawalAccountsPanel()}${referralPanel}<div class="rate-note" style="margin-top:20px">${I('shield')}<div><strong>Your space, with care.</strong>Your account is protected with secure sign-in and server-side records.</div></div></div></section>`;
}
function account() {
  const markup = accountMarkup();
  if (!state.user) return markup;
  const pushPanel = `<section class="profile-panel" id="phone-push-panel" style="margin-top:20px"><h3>Phone notifications</h3><p>Get alerts for interest credits, deposits, withdrawals, investments, and up to two Korea raffle reminders daily while the promotion is active (10:00 AM and 6:00 PM Philippine time). Alerts may appear on your lock screen; you can turn them off here or in your device settings.</p><p>On iPhone or iPad, allow badges for Mom’s Touch in Settings → Notifications to show a number on the Home Screen icon.</p><p id="phone-push-status" class="muted" role="status" aria-live="polite">Checking this device…</p><button id="phone-push-button" class="btn btn-outline" type="button" data-push-action="enable">Enable on this device</button></section>`;
  return markup.replace('<div class="rate-note" style="margin-top:20px">', pushPanel + '<div class="rate-note" style="margin-top:20px">');
}
function adminMfaPageMarkup() {
  if (Array.isArray(adminMfaRecoveryCodes)) return `<div class="auth-page"><section class="auth-form-wrap"><div class="auth-content"><div class="eyebrow">ADMINISTRATOR SECURITY</div><h1>Save your recovery codes.</h1><p>Each code works once if you lose access to your authenticator. Store them somewhere private, not on this device.</p><ul>${adminMfaRecoveryCodes.map(code => `<li><code>${esc(code)}</code></li>`).join('')}</ul><button class="btn btn-dark" type="button" data-action="admin-mfa-complete">I saved these codes</button></div></section></div>`;
  const setup = adminMfaSetupRequired,
    ready = Boolean(adminMfaSetup === null || adminMfaSetup === void 0 ? void 0 : adminMfaSetup.secret);
  const instructions = setup ? `<p>Add an account in your authenticator app using this setup key:</p><p><code class="admin-mfa-secret">${ready ? esc(adminMfaSetup.secret) : 'Preparing your secure setup key…'}</code></p><p>Choose time-based one-time passwords (TOTP), then enter the current six-digit code below.</p>` : '<p>Enter the current six-digit code from your authenticator app, or an unused recovery code.</p>';
  return `<div class="auth-page"><section class="auth-form-wrap"><div class="auth-content"><div class="eyebrow">ADMINISTRATOR SECURITY</div><h1>${setup ? 'Set up two-factor sign-in.' : 'Verify your sign-in.'}</h1>${instructions}${adminMfaSetupError ? `<div class="form-error" role="status">${esc(adminMfaSetupError)} <button type="button" data-action="admin-mfa-retry">Try again</button></div>` : ''}<form id="auth-form" data-kind="admin-mfa"><div class="field"><label for="admin-mfa-code">${setup ? 'Authenticator code' : 'Authenticator or recovery code'}</label><input id="admin-mfa-code" name="code" type="text" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="20" required></div><div class="form-message" role="status"></div><button class="btn btn-dark" type="submit" ${setup && !ready ? 'disabled' : ''}>${setup ? 'Confirm and enable' : 'Verify and continue'} ${I('arrow')}</button></form><button class="btn-link" type="button" data-action="admin-mfa-signout">Sign out</button></div></section></div>`;
}
function authPage(page) {
  var _window$PORTAL_CONFIG5, _window$PORTAL_CONFIG6, _window$PORTAL_CONFIG7, _window$PORTAL_CONFIG8;
  if (page === 'admin-mfa') return adminMfaPageMarkup();
  const googleSignup = page === 'google-onboarding',
    register = page === 'register' || googleSignup,
    forgot = page === 'forgot';
  const registrationReferralCode = (googleOnboardingProfile === null || googleOnboardingProfile === void 0 ? void 0 : googleOnboardingProfile.referral_code) || (() => {
    const hashParams = new URLSearchParams(location.hash.split('?')[1] || '');
    const searchParams = new URLSearchParams(location.search);
    return (hashParams.get('ref') || searchParams.get('special_ref') || searchParams.get('ref') || '').trim().toUpperCase();
  })();
  const showGoogleLogin = page === 'login' || page === 'register' && Boolean(registrationReferralCode);
  const registrationFields = register ? `
  <div class="field"><label for="auth-name">Full name</label><input id="auth-name" name="name" value="${esc((googleOnboardingProfile === null || googleOnboardingProfile === void 0 ? void 0 : googleOnboardingProfile.name) || '')}" placeholder="Your full name" required maxlength="80" autocomplete="name"></div>
  <div class="field"><label for="auth-referral-code">Referral code</label><input id="auth-referral-code" name="referral_code" placeholder="Enter the member's referral code" value="${esc(registrationReferralCode)}" required maxlength="80" autocapitalize="characters" autocomplete="off"></div>
  <div class="field"><label for="auth-phone">Phone number</label><input id="auth-phone" name="phone" type="tel" placeholder="+63 917 123 4567" required maxlength="30" autocomplete="tel"></div>
  <div class="field"><label for="auth-birthday">Birthday</label><input id="auth-birthday" name="date_of_birth" type="date" required autocomplete="bday"></div>
  <div class="field"><label for="auth-address">Address</label><textarea id="auth-address" name="address" placeholder="Enter your residential address" required maxlength="500" autocomplete="street-address" rows="3"></textarea></div>
  <div class="field"><label for="auth-gender">Gender</label><select id="auth-gender" name="gender" required><option value="" selected disabled>Select your gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option><option value="Prefer not to say">Prefer not to say</option></select></div>
  <div class="field"><label for="auth-marital-status">Marital status</label><select id="auth-marital-status" name="marital_status" required><option value="" selected disabled>Select your marital status</option><option value="Single">Single</option><option value="Married">Married</option><option value="Widowed">Widowed</option><option value="Separated">Separated</option></select></div>
  <div class="field auth-terms-consent"><label><input type="checkbox" name="terms_accepted" value="1" required> I agree to the <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer">Terms and Conditions</a> and acknowledge the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.</label></div>` : '';
  const passwordFields = forgot || googleSignup ? '' : `<div class="field"><label for="auth-password">Password</label><div class="password-wrap"><input id="auth-password" name="password" type="password" placeholder="${register ? 'At least 8 characters' : 'Enter your password'}" required minlength="${register ? '8' : '1'}" maxlength="128" autocomplete="${register ? 'new-password' : 'current-password'}"><button type="button" class="password-toggle" data-action="password" aria-label="Show password">${I('eye')}</button></div></div>${register ? '<div class="field"><label for="auth-confirm">Confirm password</label><input id="auth-confirm" name="password_confirmation" type="password" placeholder="Re-enter your password" minlength="8" required autocomplete="new-password"></div>' : ''}`;
  const loginOptions = !register && !forgot ? '<div class="auth-options"><a href="#/forgot">Forgot password?</a></div>' : '';
  const emailField = googleSignup ? `<div class="field"><label for="auth-email">Verified Google email</label><input id="auth-email" value="${esc((googleOnboardingProfile === null || googleOnboardingProfile === void 0 ? void 0 : googleOnboardingProfile.email) || '')}" type="email" readonly><small>This address was verified by Google.</small></div>` : `<div class="field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" placeholder="you@example.com" required autocomplete="email" maxlength="254"></div>`;
  const authLinks = native ? `<div class="auth-alternate">${register || forgot ? `Already a member? <a href="#/login${authDestination() === 'franchising' ? '?return=franchising' : ''}">Sign in</a>` : `${(_window$PORTAL_CONFIG5 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG5 !== void 0 && _window$PORTAL_CONFIG5.registration_enabled ? 'New around here?' : 'Registration is currently closed. Existing member?'} <a href="#/${(_window$PORTAL_CONFIG6 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG6 !== void 0 && _window$PORTAL_CONFIG6.registration_enabled ? 'register' : 'login'}${authDestination() === 'franchising' ? '?return=franchising' : ''}">${(_window$PORTAL_CONFIG7 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG7 !== void 0 && _window$PORTAL_CONFIG7.registration_enabled ? 'Join the club' : 'Sign in'}</a>`}</div>` : '';
  const title = googleSignup ? 'Finish setting up.' : forgot ? 'A fresh start.' : register ? 'Make yourself at home.' : 'Welcome back.';
  const description = googleSignup ? 'Complete your member details to create your account.' : forgot ? 'We’ll help you get back to your member space.' : register ? 'A little something good, made just for you.' : 'Your good things are right where you left them.';
  const formKind = googleSignup ? 'google-register' : page;
  const registrationClosed = register && !googleSignup && !((_window$PORTAL_CONFIG8 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG8 !== void 0 && _window$PORTAL_CONFIG8.registration_enabled);
  return `<div class="auth-page"><section class="auth-story"><a href="#/dashboard">${brand()}</a><div class="story-copy"><div class="eyebrow">YOUR EVERYDAY, A LITTLE BETTER</div><h1>Good things.<br>A personal touch.</h1><p>Your favorites, your wallet, and your next chapter. All in one warm, welcoming space.</p></div><div class="auth-food"><img src="/assets/burger.webp" alt="Crispy golden Mom’s Touch chicken burger"></div><div class="story-foot">Made with care. Shared with you.</div></section><section class="auth-form-wrap"><a class="auth-back" href="#/login">${I('back')}Back to sign in</a><div class="auth-content"><div class="eyebrow">MOM’S TOUCH MEMBERS CLUB</div><h2>${title}</h2><p>${description}</p>${registrationClosed ? '<div class="production-setup-note" role="status"><strong>Registration will open shortly.</strong><p>Please check back soon.</p></div>' : googleSignup ? '<p class="google-onboarding-note">Your Google account is verified. Add the details below to join the Members Club.</p>' : authEntryOptions(forgot)}<form id="auth-form" data-kind="${formKind}"><fieldset class="auth-fields" ${!native || registrationClosed ? 'disabled aria-label="This service is temporarily unavailable"' : ''}>${registrationFields}${emailField}${passwordFields}${loginOptions}<div class="form-message" role="status"></div><button class="btn btn-dark" type="submit">${googleSignup ? 'Create account' : forgot ? 'Send reset link' : register ? 'Create account' : 'Sign in'}${I('arrow')}</button></fieldset></form>${authLinks}<p class="auth-foot">By continuing, you agree to the portal’s <button data-action="terms" style="padding:0;text-decoration:underline;font-size:inherit">terms of use</button> and <button data-action="privacy" style="padding:0;text-decoration:underline;font-size:inherit">privacy policy</button>.</p></div></section>${showGoogleLogin ? '<aside class="google-login-card" aria-label="Google sign-in"><button class="google-login-button" type="button" data-action="google-login"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.05 11.05 0 0 1-4.8 7.24l7.73 6C44.38 38.12 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>Continue Via Google</button></aside>' : ''}</div>`;
}
function showGoogleLoginPrompt(page) {
  clearTimeout(googleLoginPromptTimer);
  const hashParams = new URLSearchParams(location.hash.split('?')[1] || ''),
    searchParams = new URLSearchParams(location.search),
    hasReferral = Boolean((hashParams.get('ref') || searchParams.get('special_ref') || searchParams.get('ref') || '').trim());
  if (page !== 'login' && !(page === 'register' && hasReferral)) return;
  const prompt = $('#app .google-login-card');
  if (!prompt) return;
  const reveal = () => {
    if (!prompt.isConnected || route() !== page) return;
    const loader = $('#portal-loader');
    if (loader && !loader.hidden) {
      googleLoginPromptTimer = window.setTimeout(reveal, 50);
      return;
    }
    googleLoginPromptTimer = window.setTimeout(() => {
      if (prompt.isConnected && route() === page) prompt.classList.add('is-visible');
    }, 1000);
  };
  reveal();
}
function render() {
  let p = route();
  const auth = ['login', 'register', 'forgot', 'google-onboarding', 'admin-mfa'];
  if (!location.hash) {
    history.replaceState(null, '', '#/login');
    p = 'login';
  }
  if (!state.user && !auth.includes(p)) {
    history.replaceState(null, '', '#/login');
    p = 'login';
  } else if (isPortalAdmin() && !auth.includes(p) && p !== 'admin') {
    history.replaceState(null, '', '#/admin');
    p = 'admin';
  } else if (!isPortalAdmin() && p === 'admin') {
    history.replaceState(null, '', state.user ? '#/dashboard' : '#/login');
    p = state.user ? 'dashboard' : 'login';
  }
  if (p === 'google-onboarding' && state.user) {
    history.replaceState(null, '', '#/dashboard');
    p = 'dashboard';
  }
  if (p === 'google-onboarding' && !googleOnboardingProfile) {
    history.replaceState(null, '', '#/login?google_error=expired');
    p = 'login';
  }
  document.title = `${{
    dashboard: 'Overview',
    wallet: 'My Wallet',
    investments: 'Investments',
    events: 'Events & Promotions',
    menu: 'Our Menu',
    account: 'My Account',
    franchising: 'Franchising',
    login: 'Sign In',
    register: 'Join the Club',
    forgot: 'Password Reset',
    'google-onboarding': 'Join the Club',
    'admin-mfa': 'Administrator verification',
    admin: 'Administration'
  }[p]} — Mom’s Touch`;
  $('#app').innerHTML = auth.includes(p) ? authPage(p) : p === 'admin' ? adminShell(adminPage()) : shell({
    dashboard,
    wallet,
    investments,
    events: eventsPage,
    menu: menuPage,
    account,
    franchising
  }[p](), p);
  updateHomeScreenBadge();
  finishPortalRender(p);
  startFeaturedEventCarousel(p);
  showGoogleLoginPrompt(p);
  hidePortalLoader(p);
  const googleErrors = {
    unavailable: 'Google sign-in is not configured yet.',
    denied: 'Google sign-in was cancelled.',
    invalid_state: 'The Google sign-in session expired. Please try again.',
    invalid_identity: 'Google could not verify this account. Please try again.',
    provider_error: 'Google sign-in could not be completed. Please try again.',
    account_unavailable: 'This Google account cannot be used for member sign-in.',
    linked_account: 'This email is already linked to a different Google account.',
    expired: 'Your Google sign-up session expired. Please start again.'
  };
  const googleError = new URLSearchParams(location.hash.split('?')[1] || '').get('google_error');
  if (googleError) {
    history.replaceState(null, '', '#/login');
    toast(googleErrors[googleError] || 'Google sign-in could not be completed. Please try again.');
  }
  if (googleOnboardingError) {
    toast(googleOnboardingError);
    googleOnboardingError = null;
  }
}
async function beginAdminMfa(response) {
  adminMfaSetupRequired = response.admin_mfa_setup_required === true;
  adminMfaSetup = null;
  adminMfaRecoveryCodes = null;
  adminMfaSetupError = '';
  state = seed();
  history.replaceState(null, '', '#/admin-mfa');
  if (adminMfaSetupRequired) {
    try {
      adminMfaSetup = await api('admin/mfa/setup');
      adminMfaSetupRequired = adminMfaSetup.setup_required === true;
    } catch (error) {
      adminMfaSetupError = error.message;
    }
  }
}
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}
function closeModal() {
  const root = $('#modal-root');
  root.innerHTML = '';
  $('#app').inert = false;
  document.body.style.overflow = '';
  currentModal = '';
  if (modalReturnFocus !== null && modalReturnFocus !== void 0 && modalReturnFocus.isConnected) modalReturnFocus.focus();
}
function openModal(content, wide = false, modifier = '') {
  modalReturnFocus = document.activeElement;
  const memberModal = state.user && state.user.is_admin !== true ? 'member-modal' : '';
  $('#modal-root').innerHTML = `<div class="modal-overlay" data-overlay="true"><section class="modal ${wide ? 'wide' : ''} ${modifier} ${memberModal}" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1"><button class="modal-close" data-action="close" aria-label="Close dialog">${I('close')}</button>${content}</section></div>`;
  $('#modal-root').querySelectorAll('input[name="amount"]').forEach(input => {
    if (input.maxLength > 0) input.maxLength += 4;
    formatMoneyInput(input);
  });
  $('#app').inert = true;
  document.body.style.overflow = 'hidden';
  currentModal = 'open';
  $('.modal').focus();
  hidePortalLoader();
}
const dailyPromotionPopupPending = new Set();
function maybeShowDailyPromotionPopup(user = state.user) {
  const userId = (user === null || user === void 0 ? void 0 : user.id) === undefined ? null : String(user.id);
  if (!native || !userId || user.is_admin || user.is_dummy) return;
  const now = new Date(),
    day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
    token = `${userId}:${day}`,
    storageKey = `momsTouchDailyPromotionPopup:${userId}`;
  if (dailyPromotionPopupPending.has(token)) return;
  try {
    if (localStorage.getItem(storageKey) === day) {
      dailyPromotionPopupPending.add(token);
      return;
    }
  } catch (error) {
    console.warn('Daily promotional popup status could not be read.', error);
  }
  dailyPromotionPopupPending.add(token);
  const show = () => {
    if (!state.user || String(state.user.id) !== userId || state.user.is_admin || state.user.is_dummy) {
      dailyPromotionPopupPending.delete(token);
      return;
    }
    if (currentModal || document.querySelector('#mtInstallBackdrop.is-open')) {
      window.setTimeout(show, 300);
      return;
    }
    try {
      localStorage.setItem(storageKey, day);
    } catch (error) {
      console.warn('Daily promotional popup status could not be saved.', error);
    }
    openModal('<h2 id="dialog-title" class="daily-promo-title">Discover the Mom’s Touch menu</h2><a class="daily-promo-link" href="#/events?highlight=menu-preview" aria-label="Find the Mom’s Touch menu preview in Events and Promotions"><img class="daily-promo-image" src="/assets/Mom%27s%20Touch%20promotional%20popup%20card.png" alt="" fetchpriority="high"></a>', false, 'daily-promo-modal');
    $('.modal-overlay').classList.add('daily-promo-overlay');
  };
  window.setTimeout(show, 700);
}
function openHomeScreenBonusWelcome() {
  openModal(`<div class="eyebrow" style="color:#ba934b;margin-bottom:12px">A LITTLE SOMETHING FOR YOU</div><h2 id="dialog-title">Welcome to the Members Club!</h2><p>There’s a one-time ₱200 wallet bonus waiting for you. Open Mom’s Touch from your phone’s Home Screen to claim it in Promotions.</p><button class="btn btn-primary" type="button" data-action="home-screen-bonus-events">Claim ₱200 bonus ${I('arrow')}</button><button class="btn btn-outline" type="button" data-action="home-screen-install-help" style="width:100%;margin-top:10px">How to add to Home Screen</button>`);
}
async function maybeShowHomeScreenNotificationPrompt(user = state.user) {
  var _window$PORTAL_CONFIG9, _window$MomsTouchPush;
  const userId = (user === null || user === void 0 ? void 0 : user.id) === undefined ? null : String(user.id);
  if (!native || !userId || user.is_admin || user.is_dummy || !isStandaloneMode() || !((_window$PORTAL_CONFIG9 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG9 !== void 0 && _window$PORTAL_CONFIG9.web_push_public_key) || !((_window$MomsTouchPush = window.MomsTouchPush) !== null && _window$MomsTouchPush !== void 0 && _window$MomsTouchPush.isSupported()) || notificationPromptedUser === userId || currentModal) return;
  try {
    if (await window.MomsTouchPush.isEnabled()) return;
    notificationPromptedUser = userId;
    openModal(`<div class="eyebrow" style="color:#ba934b;margin-bottom:12px">STAY IN THE LOOP</div><h2 id="dialog-title">Turn on notifications?</h2><p>Get helpful updates about your Mom’s Touch member account right on this device.</p><button class="btn btn-primary" type="button" data-action="enable-home-screen-notifications">Enable notifications ${I('arrow')}</button><button class="btn btn-outline" type="button" data-action="close" style="width:100%;margin-top:10px">Maybe later</button>`, false, 'home-screen-notification-modal');
  } catch (error) {
    console.warn('Home Screen notification status could not be checked.', error);
  }
}
function openHomeScreenBonusModal() {
  var _window$PORTAL_CONFIG0;
  const standalone = isStandaloneMode(),
    user = state.user,
    member = Boolean(user && !user.is_admin && !user.is_dummy),
    claimed = (user === null || user === void 0 ? void 0 : user.home_screen_bonus_claimed) === true,
    paused = !((_window$PORTAL_CONFIG0 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG0 !== void 0 && _window$PORTAL_CONFIG0.financial_operations_enabled),
    signInRequired = !user,
    needsHomeScreen = member && !standalone;
  const claimDisabled = claimed || paused || Boolean(user && !member);
  const message = claimed ? 'This one-time bonus has already been added to your wallet.' : paused ? 'Wallet credits are temporarily paused. Please check back later.' : signInRequired ? 'Sign in to your member account, then open Mom’s Touch from its Home Screen to claim this bonus.' : !member ? 'This bonus is only available to active member accounts.' : standalone ? 'You’re using Mom’s Touch from your Home Screen. Claim this bonus below.' : 'To claim this bonus, open Mom’s Touch using its icon on your phone’s Home Screen.';
  const buttonAction = signInRequired ? 'home-screen-bonus-sign-in' : needsHomeScreen ? 'home-screen-bonus-home-screen' : 'claim-home-screen-bonus';
  const buttonLabel = claimed ? 'Bonus already claimed' : paused ? 'Temporarily unavailable' : signInRequired ? 'Sign in to claim' : !member ? 'Member account required' : needsHomeScreen ? 'Home Screen required' : 'Claim ₱200 bonus';
  openModal(`<div class="eyebrow" style="color:#ba934b;margin-bottom:12px">MEMBER REWARD</div><h2 id="dialog-title">Claim your ₱200 bonus</h2><p>${message}</p><div class="detail-row"><span>Bonus</span><strong>₱200.00</strong></div><p class="fineprint" style="margin:12px 0 18px!important">Available once per member account. Your Home Screen app must be open and you must be signed in to claim.</p><button class="btn btn-primary" type="button" data-action="${buttonAction}" ${claimDisabled ? 'disabled' : ''}>${buttonLabel} ${I(claimed ? 'check' : 'arrow')}</button>${!standalone && !claimed && !paused ? '<button class="btn btn-outline" type="button" data-action="home-screen-install-help" style="width:100%;margin-top:10px">How to add to Home Screen</button>' : ''}`, false, 'home-screen-bonus-modal');
}
function openArticleModal(ev) {
  const summary = (ev.summary || []).map(paragraph => {
      const index = ev.emphasis ? paragraph.indexOf(ev.emphasis) : -1;
      return index < 0 ? `<p>${esc(paragraph)}</p>` : `<p>${esc(paragraph.slice(0, index))}<strong>${esc(ev.emphasis)}</strong>${esc(paragraph.slice(index + ev.emphasis.length))}</p>`;
    }).join(''),
    sections = (ev.summarySections || []).map(section => `<h3 style="margin:18px 0 8px;color:#20242b;font-size:15px">${esc(section.heading)}</h3>${section.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}`).join(''),
    published = ev.date ? `<div class="detail-row"><span>${esc(ev.dateLabel || 'Published')}</span><strong style="font-size:10px">${esc(ev.date)}${ev.dateMeta ? ` | ${esc(ev.dateMeta)}` : ''}</strong></div>` : '',
    sourceNote = ev.sourceNote ? `<p class="fineprint" style="margin-bottom:20px!important">${esc(ev.sourceNote)}</p>` : '',
    sourceLink = ev.url ? `<a class="btn btn-dark" href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">View article source ${I('arrow')}</a>` : '';
  openModal(`<div class="modal-visual" style="background:#eadbc1"><img src="${imageUrl(ev.image)}" alt="${esc(ev.imageAlt || 'Mom’s Touch menu favorite')}"></div><h2 id="dialog-title">${esc(ev.title)}</h2>${ev.desc ? `<p>${esc(ev.desc)}</p>` : ''}${published}<section class="article-summary" aria-label="${esc(ev.summaryLabel || 'Article summary')}">${ev.summaryLabel ? `<div class="eyebrow">${esc(ev.summaryLabel)}</div>` : ''}${summary}${sections}</section>${sourceNote}${sourceLink}<button class="btn btn-outline" data-action="close">Close</button>`, true);
}
if (window.MomsTouchReceipt) {
  window.MomsTouchReceipt.onHelp = type => {
    const investment = type === 'investment';
    window.MomsTouchReceipt.close();
    openModal(`<h2 id="dialog-title">Need help with your ${investment ? 'investment' : 'add-funds'} receipt?</h2><p>${investment ? 'Check My Investments for the allocation’s plan terms and status.' : 'Your receipt confirms that the request was submitted. Payment must be verified before funds are credited.'}</p><p>You can check your account activity and any admin notes in the portal.</p><button class="btn btn-dark" type="button" data-action="close">Close</button>`);
  };
}
function errorIn(form, msg, success = false) {
  form.querySelector('.form-message').innerHTML = `<div class="${success ? 'form-success' : 'form-error'}">${esc(msg)}</div>`;
}
function moneyCents(v) {
  v = String(v).replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return 0;
  const [whole, frac = ''] = v.split('.');
  const c = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return Number.isSafeInteger(c) ? c : 0;
}
function moneyCursorPosition(value, position, formatted) {
  const before = value.slice(0, position),
    decimal = before.indexOf('.'),
    wholeDigits = (before.slice(0, decimal < 0 ? before.length : decimal).match(/\d/g) || []).length;
  if (decimal >= 0 && formatted.includes('.')) {
    const fractionDigits = (before.slice(decimal + 1).match(/\d/g) || []).length;
    return formatted.indexOf('.') + 1 + Math.min(fractionDigits, formatted.length - formatted.indexOf('.') - 1);
  }
  let index = 0,
    digits = 0;
  while (index < formatted.length && digits < wholeDigits) {
    if (/\d/.test(formatted[index])) digits++;
    index++;
  }
  while (formatted[index] === ',') index++;
  return index;
}
function formatMoneyInput(input) {
  const value = input.value,
    focused = document.activeElement === input,
    start = focused && typeof input.selectionStart === 'number' ? input.selectionStart : value.length,
    end = focused && typeof input.selectionEnd === 'number' ? input.selectionEnd : start,
    clean = value.replace(/[,\s₱]/g, '');
  if (!/^\d*\.?\d*$/.test(clean)) return;
  const decimal = clean.indexOf('.'),
    whole = decimal < 0 ? clean : clean.slice(0, decimal),
    fraction = decimal < 0 ? '' : clean.slice(decimal + 1),
    formatted = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (decimal < 0 ? '' : '.' + fraction);
  if (formatted === value) return;
  const nextStart = moneyCursorPosition(value, start, formatted),
    nextEnd = moneyCursorPosition(value, end, formatted);
  input.value = formatted;
  input.setSelectionRange(nextStart, nextEnd);
}
function amountModal(type, planId = 'select') {
  if (type === 'invest') {
    openInvestmentModal(planId);
    return;
  }
  if (!signed()) return;
  if (type === 'withdraw' && !(state.withdrawal_accounts || []).length) {
    go('account');
    toast('Add a withdrawal account before requesting a withdrawal.');
    return;
  }
  const deposit = type === 'deposit';
  const payoutOptions = (state.withdrawal_accounts || []).map(account => `<option value="${esc(account.id)}">${account.type === 'e_wallet' ? 'E-wallet' : 'Bank'} · ${esc(account.provider)} · ${esc(account.account_holder)} · ••••${esc(account.last_four)}</option>`).join('');
  const amountChoices = deposit ? `<div class="amount-presets deposit-plan-presets" role="group" aria-label="Choose a deposit plan">${depositPlanRanges.map(plan => `<button type="button" data-action="deposit-plan" data-id="${plan.id}" aria-pressed="false">${plan.label}</button>`).join('')}</div><input type="hidden" name="deposit_plan"><p id="deposit-plan-range" class="deposit-plan-range" role="status" aria-live="polite">Choose a plan to see its allowed amount range.</p>` : `<div class="amount-presets">${[1000, 5000, 10000].map(a => `<button type="button" data-action="preset" data-id="${a}">${short(a * 100)}</button>`).join('')}</div>`;
  openModal(`<h2 id="dialog-title">${deposit ? 'Request a deposit.' : 'Request a withdrawal.'}</h2><p>${deposit ? 'Choose Select, Prime, or Signature to see the allowed amount range, then select a payment option to view its QR code.' : 'Choose a saved payout account. The selected details will be included with this request for admin review.'}</p><form id="money-form" data-type="${type}" data-request-id="${requestId()}">${deposit ? '' : `<div class="field"><label for="withdrawal-account-choice">Send withdrawal to</label><select id="withdrawal-account-choice" name="withdrawal_account_id" required>${payoutOptions}</select><a class="btn-link" href="#/account">Manage saved accounts</a></div>`}<div class="field"><label for="money-amount">Amount in Philippine Pesos</label><input id="money-amount" name="amount" type="text" inputmode="decimal" ${deposit ? 'disabled' : ''} placeholder="${deposit ? 'Select a plan first' : '0.00'}" required maxlength="${deposit ? '22' : '12'}" autocomplete="off"></div>${amountChoices}${deposit ? '' : `<div class="detail-row" style="margin-bottom:20px"><span>Available balance</span><strong>${cash(state.wallet.balance)}</strong></div>`}<div class="field"><label for="wallet-request-note">Reference or note (optional)</label><input id="wallet-request-note" name="note" maxlength="500" placeholder="A short note for the reviewing admin"></div><div class="form-message" role="status"></div><button class="btn btn-primary" type="submit">${deposit ? 'Continue to payment selection' : 'Submit withdrawal request'}${I('arrow')}</button><p class="fineprint">For deposits, complete payment using the selected payment QR and keep your receipt. The deposit remains pending until an admin verifies it. Withdrawals remain pending for admin review.</p></form>`);
}
function openDepositBankModal(data) {
  pendingDeposit = {
    ...data,
    bank: null
  };
  openModal(`<h2 id="dialog-title">Choose a payment option</h2><p>Select a payment option to view its QR code.</p><div class="deposit-bank-choices" style="display:grid;gap:10px;margin:20px 0">${Object.entries(depositBankLabels).map(([id, name]) => `<button class="deposit-bank-choice btn btn-outline" type="button" data-action="deposit-bank" data-id="${id}" aria-label="View ${esc(name)} payment QR"><img class="deposit-bank-logo" src="${depositBankLogos[id]}" alt="${esc(name)}">${I('arrow')}</button>`).join('')}</div><button class="btn btn-dark" type="button" data-action="close">Cancel</button>`);
}
function showDepositQr(bank) {
  var _window$PORTAL_CONFIG1, _state$user4;
  if (!pendingDeposit || isLoading || !depositBankLabels[bank]) return;
  pendingDeposit.bank = bank;
  const demoMode = Boolean((_window$PORTAL_CONFIG1 = window.PORTAL_CONFIG) === null || _window$PORTAL_CONFIG1 === void 0 ? void 0 : _window$PORTAL_CONFIG1.demo_deposit_qr);
  const needsReceipt = !((_state$user4 = state.user) !== null && _state$user4 !== void 0 && _state$user4.is_dummy);
  const instructions = demoMode ? 'This is a demo QR and cannot receive or credit real payments. Click Done to submit a demo request. Closing this window cancels it.' : 'Pay using this QR and keep your receipt. After completing payment, click Done to submit your deposit request for admin review. Closing this window cancels it.';
  openModal(`<h2 id="dialog-title" class="deposit-qr-accessible-title">${esc(depositBankLabels[bank])} payment QR</h2><img class="deposit-test-qr" src="${depositQrImages[bank]}" width="320" height="320" alt="${esc(depositBankLabels[bank])} payment QR code"><div class="deposit-qr-details">${demoMode ? `<div class="demo-notice" role="alert" style="color:#ad4b38">${I('shield')} DEMO MODE — do not make a real payment.</div>` : ''}<p class="deposit-qr-amount">Amount: <strong>${cash(moneyCents(pendingDeposit.amount))}</strong></p><p class="deposit-qr-instructions">${esc(instructions)}</p>${needsReceipt ? '<div class="field deposit-receipt-field"><label for="deposit-receipt">Upload receipt photo or screenshot</label><input id="deposit-receipt" name="receipt" type="file" accept="image/*" required><small>Required · JPG, PNG, or WebP · up to 10 MB</small></div>' : ''}<button class="btn btn-dark" type="button" data-action="deposit-confirm" aria-label="Done and submit deposit request"${needsReceipt ? ' disabled' : ''}>Done ${I('check')}</button></div>`, false, 'deposit-qr-modal');
  const receiptInput = document.getElementById('deposit-receipt');
  if (receiptInput) {
    const confirmButton = document.querySelector('[data-action="deposit-confirm"]');
    receiptInput.addEventListener('change', () => {
      var _receiptInput$files;
      confirmButton.disabled = !((_receiptInput$files = receiptInput.files) !== null && _receiptInput$files !== void 0 && _receiptInput$files.length);
    });
  }
}
async function submitDepositRequest(button) {
  var _state$user5, _receiptInput$files2;
  if (!(pendingDeposit !== null && pendingDeposit !== void 0 && pendingDeposit.bank) || isLoading) return;
  const receiptInput = document.getElementById('deposit-receipt');
  if (!((_state$user5 = state.user) !== null && _state$user5 !== void 0 && _state$user5.is_dummy) && !(receiptInput !== null && receiptInput !== void 0 && (_receiptInput$files2 = receiptInput.files) !== null && _receiptInput$files2 !== void 0 && _receiptInput$files2.length)) {
    toast('Upload your payment receipt photo or screenshot before clicking Done.');
    return;
  }
  const pending = pendingDeposit;
  isLoading = true;
  button.disabled = true;
  button.textContent = 'Submitting request…';
  try {
    var _receiptInput$files3, _state$user6, _window$MomsTouchRece;
    const body = new FormData();
    body.append('type', 'deposit');
    body.append('amount', pending.amount);
    body.append('deposit_plan', pending.planId);
    body.append('request_id', pending.requestId);
    body.append('note', pending.note);
    body.append('payment_method', pending.bank);
    const receiptImage = receiptInput === null || receiptInput === void 0 || (_receiptInput$files3 = receiptInput.files) === null || _receiptInput$files3 === void 0 ? void 0 : _receiptInput$files3[0];
    if (receiptImage) body.append('receipt', receiptImage);
    state = await api('transactions', 'POST', body);
    const request = state.submitted_request;
    if (!(request !== null && request !== void 0 && request.reference)) throw new Error('The server did not confirm the deposit request.');
    const receipt = {
      amount: Number(request.amount) / 100,
      bank: depositBankLabels[pending.bank],
      fee: 0,
      referenceNumber: request.reference,
      createdAt: request.created_at,
      userName: (_state$user6 = state.user) === null || _state$user6 === void 0 ? void 0 : _state$user6.name,
      status: request.status === 'approved' ? 'completed' : request.status === 'rejected' ? 'rejected' : 'pending'
    };
    pendingDeposit = null;
    closeModal();
    render();
    if (!((_window$MomsTouchRece = window.MomsTouchReceipt) !== null && _window$MomsTouchRece !== void 0 && _window$MomsTouchRece.show(receipt))) toast('Your deposit request was submitted, but its receipt could not be displayed. You can check it in your wallet activity.');
  } catch (err) {
    toast(err.message);
  } finally {
    isLoading = false;
    if (button.isConnected) {
      button.disabled = false;
      button.innerHTML = `Done ${I('check')}`;
    }
  }
}
async function applyTransaction(type, raw, planId, requestId, note = '', withdrawalAccountId = null) {
  if (!native) throw new Error('Wallet operations are unavailable.');
  if (!window.PORTAL_CONFIG.financial_operations_enabled) throw new Error('Wallet operations are temporarily paused.');
  const amount = moneyCents(raw);
  if (amount < 10000 || amount > 100000000) throw new Error('Enter an amount between ₱100 and ₱1,000,000, with up to two decimal places.');
  const plan = plans.find(p => p.id === planId),
    planRange = depositPlanRanges.find(item => item.id === planId);
  if (type === 'invest') {
    if (!plan || !planRange) throw new Error('Choose a valid investment plan.');
    if (amount < planRange.minimum || planRange.maximum !== null && amount > planRange.maximum) throw new Error(`The ${planRange.label} amount must be ${cash(planRange.minimum)}${planRange.maximum === null ? ' or more' : ` to ${cash(planRange.maximum)}`}.`);
  }
  if (type !== 'deposit' && amount > state.wallet.balance) throw new Error('This amount is more than your available wallet balance.');
  state = await api('transactions', 'POST', {
    type,
    amount: raw,
    plan: planId,
    request_id: requestId,
    note,
    ...(withdrawalAccountId ? {
      withdrawal_account_id: Number(withdrawalAccountId)
    } : {})
  });
  return state;
}
async function loadMemberActivity(kind, page) {
  var _state2, _state2$activity_pagi;
  const routeKind = kind === 'wallet_requests' ? 'wallet-requests' : kind,
    query = new URLSearchParams({
      page: String(page)
    });
  if (routeKind === 'transactions') query.set('filter', activityFilter);
  const result = await api(`activity/${routeKind}?${query}`);
  const stateKey = routeKind === 'wallet-requests' ? 'wallet_requests' : 'transactions';
  state[stateKey] = result.items;
  (_state2$activity_pagi = (_state2 = state).activity_pagination) !== null && _state2$activity_pagi !== void 0 ? _state2$activity_pagi : _state2.activity_pagination = {};
  state.activity_pagination[stateKey] = result.pagination;
  render();
}
async function exportActivity(kind) {
  const routeKind = kind === 'wallet_requests' ? 'wallet-requests' : kind,
    query = new URLSearchParams();
  if (routeKind === 'transactions') query.set('filter', activityFilter);
  const queryString = query.toString(),
    response = await fetch(`/portal/activity/${routeKind}/export${queryString ? '?' + queryString : ''}`, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        Accept: 'text/csv'
      }
    });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'The activity export could not be downloaded.');
  }
  const blob = await response.blob(),
    url = URL.createObjectURL(blob),
    link = document.createElement('a');
  link.href = url;
  link.download = routeKind === 'transactions' ? 'moms-touch-transactions.csv' : 'moms-touch-wallet-requests.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Your activity has been exported.');
}
function searchResults(q) {
  const found = [...events.map(e => ({
    ...e,
    kind: 'Event',
    action: 'event',
    image: e.image
  })), ...menu.map(e => ({
    ...e,
    title: e.name,
    kind: 'Menu',
    action: 'menu-detail'
  }))].filter(e => e.title.toLowerCase().includes(q.toLowerCase())).slice(0, 7);
  $('#search-results').innerHTML = found.length ? found.map(e => `<button class="search-result" data-action="${e.action}" data-id="${e.id}"><img src="${imageUrl(e.image)}" alt=""><span><strong>${e.title}</strong><small>${e.kind}</small></span>${I('arrow')}</button>`).join('') : '<p class="muted" style="padding:20px 0;font-size:12px">No matches. Try “burger” or “member”.</p>';
}
document.addEventListener('click', async e => {
  if (e.target.matches('[data-overlay]')) {
    if (isLoading && pendingDeposit !== null && pendingDeposit !== void 0 && pendingDeposit.bank) return;
    pendingDeposit = null;
    closeModal();
    return;
  }
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action,
    id = el.dataset.id;
  if (['dashboard', 'wallet', 'investments', 'events', 'account', 'login', 'franchising'].includes(action)) {
    closeModal();
    go(action);
    return;
  }
  if (action === 'google-login') {
    var _window$PORTAL_CONFIG10;
    if (!((_window$PORTAL_CONFIG10 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG10 !== void 0 && _window$PORTAL_CONFIG10.google_login_enabled)) {
      toast('Google sign-in is not configured yet.');
      return;
    }
    const hashParams = new URLSearchParams(location.hash.split('?')[1] || ''),
      searchParams = new URLSearchParams(location.search),
      referralCode = (hashParams.get('ref') || searchParams.get('special_ref') || searchParams.get('ref') || '').trim();
    location.assign('/auth/google/redirect' + (referralCode ? '?ref=' + encodeURIComponent(referralCode) : ''));
    return;
  }
  if (action === 'home-screen-bonus') {
    openHomeScreenBonusModal();
    return;
  }
  if (action === 'home-screen-bonus-sign-in') {
    closeModal();
    go('login');
    return;
  }
  if (action === 'home-screen-bonus-home-screen') {
    toast('Open Mom’s Touch from your Home Screen to claim this bonus.');
    return;
  }
  if (action === 'home-screen-bonus-events') {
    closeModal();
    eventTab = 'promotions';
    go('events');
    return;
  }
  if (action === 'home-screen-install-help') {
    var _state$user7, _window$MomsTouchInst;
    const userId = (_state$user7 = state.user) === null || _state$user7 === void 0 ? void 0 : _state$user7.id;
    closeModal();
    if (userId) (_window$MomsTouchInst = window.MomsTouchInstall) === null || _window$MomsTouchInst === void 0 || _window$MomsTouchInst.showForUser(userId);
    return;
  }
  if (action === 'enable-home-screen-notifications') {
    el.disabled = true;
    try {
      await window.MomsTouchPush.enable();
      closeModal();
      toast('Phone notifications are on for this device.');
    } catch (error) {
      toast(error.message);
      if (el.isConnected) el.disabled = false;
    }
    return;
  }
  if (action === 'claim-home-screen-bonus') {
    if (!isStandaloneMode()) {
      toast('Open Mom’s Touch from your phone’s Home Screen to claim this bonus.');
      return;
    }
    el.disabled = true;
    try {
      state = await api('promotions/home-screen-bonus/claim', 'POST', {}, {
        'X-Home-Screen-Standalone': 'true'
      });
      closeModal();
      render();
      toast('Your ₱200 Home Screen bonus has been added to your wallet.');
    } catch (error) {
      toast(error.message);
      if (el.isConnected) el.disabled = false;
    }
    return;
  }
  if (action === 'invest') {
    if (el.closest('.earning-plan')) {
      animateInvestmentChoice(el, id);
      return;
    }
    amountModal(action, id);
    return;
  }
  if (['deposit', 'withdraw'].includes(action)) {
    amountModal(action, id);
    return;
  }
  if (action === 'deposit-plan') {
    const form = el.closest('#money-form');
    const plan = depositPlanRanges.find(item => item.id === id);
    if (!form || form.dataset.type !== 'deposit' || !plan) return;
    const input = form.elements.amount;
    form.elements.deposit_plan.value = plan.id;
    input.disabled = false;
    input.min = (plan.minimum / 100).toFixed(2);
    if (plan.maximum === null) input.removeAttribute('max');else input.max = (plan.maximum / 100).toFixed(2);
    input.value = (plan.minimum / 100).toFixed(2);
    formatMoneyInput(input);
    form.querySelectorAll('[data-action="deposit-plan"]').forEach(button => {
      const selected = button.dataset.id === plan.id;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const range = form.querySelector('#deposit-plan-range');
    range.textContent = `${plan.label}: ${cash(plan.minimum)}${plan.maximum === null ? ' and above' : `–${cash(plan.maximum)}`}.`;
    input.focus();
    return;
  }
  if (action === 'deposit-bank') {
    showDepositQr(id);
    return;
  }
  if (action === 'deposit-confirm') {
    submitDepositRequest(el);
    return;
  }
  if (action === 'franchise-signin') {
    go('login?return=franchising');
    return;
  }
  if (action === 'franchise-detail') {
    showFranchiseApplication(id);
    return;
  }
  if (action === 'close') {
    if (isLoading && pendingDeposit !== null && pendingDeposit !== void 0 && pendingDeposit.bank) return;
    pendingDeposit = null;
    closeModal();
    return;
  }
  if (action === 'featured-event-prev') {
    moveFeaturedEvent(-1);
    return;
  }
  if (action === 'featured-event-next') {
    moveFeaturedEvent(1);
    return;
  }
  if (action === 'featured-event-toggle') {
    if (featuredEventPaused || !featuredEventTimer && prefersReducedMotion()) {
      featuredEventPaused = false;
      startFeaturedEventCarousel('dashboard', true);
    } else featuredEventPaused = true;
    updateFeaturedEventToggle();
    return;
  }
  if (action === 'preset') {
    $('#money-amount').value = id;
    formatMoneyInput($('#money-amount'));
    $('#money-amount').focus();
    return;
  }
  if (action === 'delete-withdrawal-account') {
    if (!window.confirm('Remove this saved withdrawal account? Existing requests will keep their saved payout details.')) return;
    try {
      const response = await api('withdrawal-accounts/' + encodeURIComponent(id), 'DELETE');
      state.withdrawal_accounts = response.withdrawal_accounts;
      render();
      toast('Withdrawal account removed.');
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'member-certificates') {
    memberCertificatesDialog();
    return;
  }
  if (action === 'member-contract-agreement') {
    openModal('<h2 id="dialog-title">My Contract agreement</h2><p>Your contract agreement is not available in the portal yet. Please check back later.</p>');
    return;
  }
  if (action === 'edit-referral-code') {
    const form = $('#referral-code-editor');
    if (!form) return;
    const opening = form.hidden;
    form.hidden = !opening;
    el.setAttribute('aria-expanded', String(opening));
    el.textContent = opening ? 'Cancel editing' : 'Edit Referral Code';
    if (opening) form.querySelector('input').focus();
    return;
  }
  if (action === 'toggle-withdrawal-form') {
    const form = $('#withdrawal-account-form');
    if (!form) return;
    const opening = form.hidden;
    form.hidden = !opening;
    el.setAttribute('aria-expanded', String(opening));
    el.querySelector('span:last-child').textContent = opening ? 'Cancel' : 'Add withdrawal account';
    if (opening) form.querySelector('select').focus();
    return;
  }
  if (action === 'activity') {
    activityFilter = 'all';
    go('wallet');
    return;
  }
  if (action === 'activity-filter') {
    activityFilter = id;
    try {
      await loadMemberActivity('transactions', 1);
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'activity-page') {
    const kind = el.dataset.kind,
      page = Number(el.dataset.page);
    if (!Number.isInteger(page) || page < 1) return;
    try {
      await loadMemberActivity(kind, page);
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'event-tab') {
    eventTab = id;
    render();
    return;
  }
  if (action === 'event-menu') {
    go('menu');
    return;
  }
  if (action === 'menu-filter') {
    menuFilter = id;
    render();
    return;
  }
  if (action === 'export-activity') {
    try {
      await exportActivity(el.dataset.kind);
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'password') {
    const inp = $('#auth-password');
    inp.type = inp.type === 'password' ? 'text' : 'password';
    el.setAttribute('aria-label', inp.type === 'password' ? 'Show password' : 'Hide password');
    return;
  }
  if (action === 'admin-mfa-complete') {
    try {
      state = await api('state');
      adminMfaRecoveryCodes = null;
      render();
      go('admin');
      toast('Administrator verification complete.');
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'admin-mfa-signout') {
    try {
      await api('logout', 'POST');
      state = seed();
      adminMfaSetupRequired = false;
      adminMfaSetup = null;
      adminMfaRecoveryCodes = null;
      adminMfaSetupError = '';
      go('login');
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'admin-mfa-retry') {
    try {
      adminMfaSetup = await api('admin/mfa/setup');
      adminMfaSetupError = '';
    } catch (error) {
      adminMfaSetupError = error.message;
    }
    render();
    return;
  }
  if (action === 'logout') {
    franchiseSuccessReference = null;
    try {
      if (native) await api('logout', 'POST');
      state = seed();
      notificationPromptedUser = null;
      clearAdminCache();
      go('login');
      toast('You’ve signed out. See you soon.');
    } catch (err) {
      toast(err.message);
    }
    return;
  }
  if (action === 'event') {
    var _ev$summary;
    const ev = events.find(v => String(v.id) === id);
    if (!ev) return;
    if (ev.url || (_ev$summary = ev.summary) !== null && _ev$summary !== void 0 && _ev$summary.length) {
      openArticleModal(ev);
      return;
    }
    openModal(`<div class="modal-visual" style="background:${ev.style === 'brown' ? '#eadbc1' : '#f8e5b4'}"><img src="${imageUrl(ev.image)}" alt="${ev.imageAlt || 'Mom’s Touch favorite'}"></div><div class="eyebrow" style="color:#ba934b;margin-bottom:11px">${ev.tag}</div><h2 id="dialog-title">${ev.title}</h2><p>${ev.desc}</p><div class="detail-row"><span>Event period</span><strong style="font-size:10px">${ev.date}</strong></div><p class="fineprint" style="margin-bottom:20px!important">Illustrative event for this portal preview. This is not a live promotion.</p><button class="btn btn-dark" data-action="close">Sounds good ${I('check')}</button>`, true);
    return;
  }
  if (action === 'menu-detail') {
    const m = menu.find(x => x.id === id);
    if (!m) return;
    openModal(`<div class="modal-visual menu-detail-visual"><img src="${imageUrl(m.image)}" alt="${m.name}"></div><div class="eyebrow" style="color:#b18b40;margin-bottom:12px">${m.cat}</div><h2 id="dialog-title">${m.name}</h2><p>${m.desc}</p><p class="fineprint" style="margin-bottom:20px!important">Product photography is illustrative. Please check local availability, ingredients, and allergen information before ordering.</p><button class="btn btn-dark" data-action="close">Back to the good stuff ${I('arrow')}</button>`);
    return;
  }
  if (action === 'search') {
    openModal('<h2 id="dialog-title">Find your good thing.</h2><div class="search-field">' + I('search') + '<input id="portal-search" type="search" placeholder="Search events and menu favorites" aria-label="Search events and menu favorites" autocomplete="off"></div><div id="search-results"></div>');
    searchResults('');
    $('#portal-search').focus();
    return;
  }
  if (action === 'notifications') {
    openNotificationsModal();
    return;
  }
  if (action === 'notifications-read-all') {
    var _state$wallet3;
    if (!Number((_state$wallet3 = state.wallet) === null || _state$wallet3 === void 0 ? void 0 : _state$wallet3.unread_notifications)) return;
    try {
      state = await api('notifications/read-all', 'POST');
      closeModal();
      render();
      openNotificationsModal();
      toast('All notifications marked as read.');
    } catch (error) {
      toast(error.message);
    }
    return;
  }
  if (action === 'help') {
    openModal(`<h2 id="dialog-title">A little help, with care.</h2><p>Here are a few things to know about your member space.</p><div class="notification"><div><strong>How does the wallet work?</strong><p>Submit deposit and withdrawal requests for admin review, allocate available funds to a plan, and view or export your transaction history. Approvals update the internal ledger; bank transfers are handled separately.</p></div></div><div class="notification"><div><strong>How is daily interest credited?</strong><p>Simple interest is calculated on the original invested amount. Credits begin after a completed 24-hour period and stop at the plan’s term. Interest does not compound. Principal stays allocated.</p></div></div><div class="notification"><div><strong>How do I request a withdrawal?</strong><p>Save one or more bank or e-wallet accounts in My account, choose the destination when submitting a withdrawal, and wait for admin review. The selected payout details are saved with that request.</p></div></div><div class="notification"><div><strong>Are my records saved?</strong><p>Your account activity is saved on the application server.</p></div></div>`);
    return;
  }
  if (action === 'privacy' || action === 'terms') {
    const privacy = action === 'privacy';
    if (privacy) {
      window.location.href = '/privacy-policy';
      return;
    }
    window.location.href = '/terms-and-conditions';
    return;
  }
});
document.addEventListener('input', e => {
  if (e.target.tagName === 'INPUT' && e.target.name === 'amount' && e.target.type === 'text') formatMoneyInput(e.target);
  if (e.target.id === 'portal-search') searchResults(e.target.value);
  if (e.target.id === 'profile-referral-code') {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9 -]/g, '');
    const preview = e.target.value.trim().replace(/[\s-]+/g, '-');
    const link = $('#referral-link');
    if (link) link.value = preview ? state.user.referral_preview_type === 'special' ? specialReferralUrl(preview) : referralUrl(preview) : '';
  }
});
document.addEventListener('submit', async e => {
  const form = e.target;
  if (!['auth-form', 'money-form', 'profile-form', 'referral-code-form', 'franchise-form', 'withdrawal-account-form'].includes(form.id)) return;
  e.preventDefault();
  if (isLoading) return;
  const data = Object.fromEntries(new FormData(form));
  if (typeof data.amount === 'string') data.amount = data.amount.replace(/,/g, '');
  const submit = form.querySelector('[type=submit]');
  isLoading = true;
  submit.disabled = true;
  try {
    if (form.id === 'franchise-form') {
      await submitFranchiseApplication(form, data);
    }
    if (form.id === 'withdrawal-account-form') {
      const response = await api('withdrawal-accounts', 'POST', data);
      state.withdrawal_accounts = response.withdrawal_accounts;
      render();
      toast('Withdrawal account saved.');
    }
    if (form.id === 'money-form') {
      if (form.dataset.type === 'deposit') {
        const plan = depositPlanRanges.find(item => item.id === data.deposit_plan);
        if (!plan) throw new Error('Choose a deposit plan before entering an amount.');
        const amount = moneyCents(data.amount.trim());
        if (!amount) throw new Error('Enter a valid amount using up to two decimal places.');
        if (amount < plan.minimum || plan.maximum !== null && amount > plan.maximum) throw new Error(`The ${plan.label} amount must be ${cash(plan.minimum)}${plan.maximum === null ? ' or more' : ` to ${cash(plan.maximum)}`}.`);
        openDepositBankModal({
          amount: data.amount.trim(),
          planId: plan.id,
          note: (data.note || '').trim(),
          requestId: form.dataset.requestId
        });
        return;
      }
      const result = await applyTransaction(form.dataset.type, data.amount, data.plan, form.dataset.requestId, data.note || '', data.withdrawal_account_id || null);
      closeModal();
      render();
      if (form.dataset.type === 'invest') {
        var _window$MomsTouchRece2, _state$user8;
        const transaction = result.completed_transaction;
        const receiptShown = transaction && ((_window$MomsTouchRece2 = window.MomsTouchReceipt) === null || _window$MomsTouchRece2 === void 0 ? void 0 : _window$MomsTouchRece2.show({
          type: 'investment',
          amount: Number(transaction.amount) / 100,
          fee: 0,
          userName: (_state$user8 = state.user) === null || _state$user8 === void 0 ? void 0 : _state$user8.name,
          toName: 'Mom’s Touch Investment Plan',
          toDescription: transaction.description,
          method: 'Wallet balance',
          referenceNumber: transaction.reference,
          createdAt: transaction.created_at,
          status: transaction.status
        }));
        if (!receiptShown) toast('Your investment was recorded, but its receipt could not be displayed. You can view it in My Investments.');
      } else toast('Your request was submitted for admin review.');
    }
    if (form.id === 'profile-form') {
      const name = data.name.trim();
      if (!name) throw new Error('Please enter your name.');
      state = await api('profile', 'PATCH', {
        name,
        referral_code: state.user.referral_code
      });
      render();
      toast('Your personal details are up to date.');
    }
    if (form.id === 'referral-code-form') {
      const referralCode = String(data.referral_code || '').trim().toUpperCase();
      if (!referralCode) throw new Error('Please enter your referral code.');
      state = await api('profile', 'PATCH', {
        name: state.user.name,
        referral_code: referralCode
      });
      render();
      toast('Your referral code is up to date.');
    }
    if (form.id === 'auth-form') {
      if (!native) throw new Error('Sign-in is temporarily unavailable. Please check back soon.');
      const kind = form.dataset.kind;
      if (kind === 'admin-mfa') {
        const code = String(data.code || '').trim();
        const verification = /^\d{6}$/.test(code) ? {
          code
        } : {
          recovery_code: code
        };
        const result = await api('admin/mfa/verify', 'POST', verification);
        if (Array.isArray(result.recovery_codes)) {
          adminMfaRecoveryCodes = result.recovery_codes;
          adminMfaSetup = null;
          adminMfaSetupRequired = false;
          render();
          return;
        }
        adminMfaSetup = null;
        adminMfaRecoveryCodes = null;
        adminMfaSetupError = '';
        state = await api('state');
        go('admin');
        toast('Administrator verification complete.');
      } else if (kind === 'forgot') {
        await api('forgot-password', 'POST', {
          email: data.email
        });
        errorIn(form, 'If an account exists for this email, a password reset link has been requested.', true);
      } else {
        var _window$MomsTouchInst2;
        const isNewSignup = kind === 'register' || kind === 'google-register',
          endpoint = kind === 'register' ? 'register' : kind === 'google-register' ? 'google-register' : 'login';
        const result = await api(endpoint, 'POST', data);
        if (result.admin_mfa_required) {
          await beginAdminMfa(result);
          render();
          return;
        }
        state = result;
        if (state.user) startPresenceHeartbeat();
        googleOnboardingProfile = null;
        if (state.user && !state.user.is_admin && !isNewSignup) (_window$MomsTouchInst2 = window.MomsTouchInstall) === null || _window$MomsTouchInst2 === void 0 || _window$MomsTouchInst2.showForUser(state.user.id);
        go(isPortalAdmin() ? 'admin' : authDestination());
        toast(isPortalAdmin() ? 'Welcome to administration.' : 'Welcome to your member space.');
        if (isNewSignup && state.user && !state.user.is_admin) window.setTimeout(openHomeScreenBonusWelcome, 500);else if (state.user && !state.user.is_admin) {
          window.setTimeout(() => maybeShowDailyPromotionPopup(), 700);
          window.setTimeout(() => maybeShowHomeScreenNotificationPrompt(), 700);
        }
      }
    }
  } catch (err) {
    errorIn(form, err.message);
  } finally {
    isLoading = false;
    if (submit.isConnected) submit.disabled = false;
  }
});
document.addEventListener('keydown', e => {
  if (!currentModal) return;
  if (e.key === 'Escape') {
    if (isLoading && pendingDeposit !== null && pendingDeposit !== void 0 && pendingDeposit.bank) return;
    pendingDeposit = null;
    closeModal();
    return;
  }
  if (e.key === 'Tab') {
    const elements = [...$('.modal').querySelectorAll('button,a,input,select,textarea,[tabindex="0"]')].filter(x => !x.disabled && x.getClientRects().length && !x.closest('[hidden]'));
    const first = elements[0],
      last = elements[elements.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === $('.modal'))) {
      e.preventDefault();
      last === null || last === void 0 || last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === $('.modal'))) {
      e.preventDefault();
      first === null || first === void 0 || first.focus();
    }
  }
});
async function loadGoogleOnboarding() {
  if (route() !== 'google-onboarding' || state.user) return;
  try {
    googleOnboardingProfile = await api('google-onboarding');
  } catch (error) {
    googleOnboardingProfile = null;
    googleOnboardingError = error.message;
    history.replaceState(null, '', '#/login');
  }
}
window.addEventListener('hashchange', async () => {
  pendingDeposit = null;
  showPortalLoader(portalLoaderDuration(route()));
  closeModal();
  await loadGoogleOnboarding();
  render();
  window.scrollTo({
    top: 0
  });
});
function preloadSplashLogin() {
  if (!location.hash) history.replaceState(null, '', '#/login');
  if (route() !== 'login') return false;
  document.body.classList.add('splash-login-preloaded');
  $('#app').innerHTML = authPage('login');
  finishPortalRender('login');
  return true;
}
async function init() {
  var _window$MomsTouchInst3;
  showPortalLoader(2000);
  splashLoginPending = preloadSplashLogin();
  if (native) {
    try {
      state = await api('state');
      if (state.admin_mfa_required) await beginAdminMfa(state);
      if (state.user) startPresenceHeartbeat();
    } catch {
      state = seed();
      serverError = true;
    }
  }
  if (native && state.user && !state.user.is_admin && !state.user.is_dummy && isStandaloneMode() && !state.user.home_screen_added) {
    try {
      await api('home-screen/mark-added', 'POST', {}, {
        'X-Home-Screen-Standalone': 'true'
      });
    } catch (error) {
      console.warn('Home Screen status could not be recorded.', error);
    }
  }
  await loadGoogleOnboarding();
  splashPortalReady = true;
  render();
  if (state.user && !state.user.is_admin) (_window$MomsTouchInst3 = window.MomsTouchInstall) === null || _window$MomsTouchInst3 === void 0 || _window$MomsTouchInst3.showForUser(state.user.id);
  if (state.user && !state.user.is_admin) window.setTimeout(() => maybeShowDailyPromotionPopup(), 700);
  if (state.user && !state.user.is_admin) window.setTimeout(() => maybeShowHomeScreenNotificationPrompt(), 700);
  if (native) setInterval(refreshInvestmentEarnings, 60000);
}
let presenceHeartbeatTimer;
let presenceHeartbeatInFlight = false;
async function sendPresenceHeartbeat() {
  if (!native || !state.user || document.hidden || presenceHeartbeatInFlight) return;
  presenceHeartbeatInFlight = true;
  try {
    await api('presence', 'POST');
  } catch (error) {
    console.error('Member presence heartbeat failed.', error);
  } finally {
    presenceHeartbeatInFlight = false;
  }
}
function startPresenceHeartbeat() {
  if (!native || presenceHeartbeatTimer) return;
  presenceHeartbeatTimer = window.setInterval(sendPresenceHeartbeat, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sendPresenceHeartbeat();
  });
  sendPresenceHeartbeat();
}
if ((_window$PORTAL_CONFIG11 = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG11 !== void 0 && _window$PORTAL_CONFIG11.visitor_verification_required) window.addEventListener('portal:visitor-verified', init, {
  once: true
});else init();
