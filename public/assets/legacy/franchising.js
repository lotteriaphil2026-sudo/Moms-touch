'use strict';

let franchiseSuccessReference = null;
const siteStatusLabels = {
  exploring: 'Exploring locations',
  proposed: 'I have a proposed location',
  secured: 'I own or lease a potential site'
};
function authDestination() {
  const destination = new URLSearchParams(location.hash.split('?')[1] || '').get('return');
  return destination === 'franchising' ? 'franchising' : destination === 'korea-raffle' ? 'korea-raffle' : 'dashboard';
}
function applicationStatus(application) {
  return {
    submitted: 'Submitted',
    in_review: 'In review',
    contacted: 'Contacted',
    closed: 'Closed'
  }[application.status] || 'Submitted';
}
function franchiseApplicationRows() {
  const apps = state.franchise_applications || [];
  return `<section class="panel franchise-history"><div class="panel-head"><div><h2>My applications</h2><p class="panel-sub">A simple place to follow your next chapter.</p></div><span class="neutral-tag">${apps.length} TOTAL</span></div>${apps.length ? `<div class="application-list">${apps.map(a => `<div class="application-item"><div class="application-symbol">${I('store')}</div><div class="application-summary"><strong>${esc(a.city)}, ${esc(a.region)}</strong><small>${esc(a.reference)} · ${new Date(a.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })}</small></div><span class="status-pill pending">${applicationStatus(a)}</span><button class="icon-btn" data-action="franchise-detail" data-id="${esc(a.reference)}" aria-label="View application ${esc(a.reference)}">${I('arrow')}</button></div>`).join('')}</div>` : `<div class="franchise-empty">${I('store')}<div><strong>Your next chapter starts with an introduction.</strong><p>Your applications will appear here after you submit.</p></div></div>`}</section>`;
}
function franchising() {
  const member = state.user;
  return heading('A NEW CHAPTER, TOGETHER', 'Good things grow in good neighborhoods.', 'Tell us where you would love to bring Mom’s Touch.') + `<section class="franchise-layout"><div class="franchise-intro"><div class="franchise-hero"><div class="eyebrow">MOM’S TOUCH FRANCHISING</div><h2>Bring a little<br>Mom’s Touch<br>to your community.</h2><p>A familiar favorite. A welcoming space.<br>A new possibility, with your personal touch.</p><div class="franchise-hero-art"><div class="franchise-circle"></div><img src="/assets/fillet.webp" alt="Mom’s Touch crispy chicken burger"><span>MADE WITH CARE.<br>SHARED WITH YOU.</span></div></div><div class="franchise-steps"><h3>A simple start to something good.</h3>${[['01', 'Tell us your vision', 'Introduce yourself and your preferred location.'], ['02', 'Application review', 'Your details provide a starting point for review.'], ['03', 'Explore the possibilities', 'Discuss the location, requirements, and next steps.']].map(([n, t, d]) => `<div class="franchise-step"><span>${n}</span><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}<div class="franchise-note">${I('help')}<p>Franchise fees, availability, and requirements will be discussed separately. Submitting an application does not confirm a franchise award.</p></div></div></div><div class="franchise-application-column">${franchiseSuccessReference ? `<div class="franchise-success" role="status"><span>${I('check')}</span><div><strong>Your application is saved.</strong><p>Reference: <b>${esc(franchiseSuccessReference)}</b><br>You can view your submitted details below.</p></div></div>` : ''}${member ? `<form class="franchise-form panel" id="franchise-form" data-request-id="${requestId()}"><div class="franchise-form-head"><div class="eyebrow">YOUR NEXT STEP</div><h2>Let’s start with you.</h2><p>A few details to help us understand your plans.<br>Fields marked * are required.</p></div><div class="franchise-form-body"><div class="form-section-label"><span>01</span> Your details</div><div class="franchise-fields"><div class="field"><label for="franchise-name">Full name *</label><input id="franchise-name" name="contact_name" value="${esc(member.name)}" required minlength="2" maxlength="80" autocomplete="name"></div><div class="field"><label for="franchise-email">Email address *</label><input id="franchise-email" name="contact_email" type="email" value="${esc(member.email)}" required maxlength="254" autocomplete="email"></div><div class="field"><label for="franchise-phone">Mobile number *</label><input id="franchise-phone" name="phone" type="tel" placeholder="+63 912 345 6789" required minlength="7" maxlength="30" autocomplete="tel"></div><div class="field"><label for="franchise-country">Country *</label><input id="franchise-country" name="country" value="Philippines" required maxlength="80" autocomplete="country-name"></div></div><div class="form-section-label"><span>02</span> Your preferred location</div><div class="franchise-fields"><div class="field"><label for="franchise-city">City / municipality *</label><input id="franchise-city" name="city" placeholder="e.g. Taguig" required maxlength="100" autocomplete="address-level2"></div><div class="field"><label for="franchise-region">Province / region *</label><input id="franchise-region" name="region" placeholder="e.g. Metro Manila" required maxlength="100" autocomplete="address-level1"></div><div class="field field-full"><label for="franchise-site">Do you have a potential site? *</label><select id="franchise-site" name="site_status" required><option value="">Select your current situation</option>${Object.entries(siteStatusLabels).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div></div><div class="form-section-label"><span>03</span> A little about your plans</div><div class="franchise-fields"><div class="field"><label for="franchise-budget">Available budget in PHP <small>Optional</small></label><input id="franchise-budget" name="budget" inputmode="decimal" type="text" placeholder="e.g. 2500000" maxlength="12"><p class="field-hint">For planning only. This is not a franchise quotation.</p></div><div class="field"><label for="franchise-opening">Target opening <small>Optional</small></label><input id="franchise-opening" name="target_opening" type="month"></div><div class="field field-full"><label for="franchise-experience">Tell us about your plans <small>Optional</small></label><textarea id="franchise-experience" name="experience" rows="4" maxlength="2000" placeholder="Your business experience, proposed location, or what you have in mind…"></textarea></div></div><label class="franchise-consent"><input type="checkbox" name="consent" value="1" required><span>I agree to be contacted about this application and to the use of these details for its review.</span></label><div class="form-message" role="alert"></div><button class="btn btn-dark franchise-submit" type="submit">Submit franchise application ${I('arrow')}</button><p class="franchise-form-foot">${I('shield')}Your application is linked to your member account.</p></div></form>` : `<div class="panel franchise-signin"><span class="franchise-signin-icon">${I('store')}</span><div class="eyebrow">YOUR NEXT STEP</div><h2>Let’s start with an introduction.</h2><p>Sign in to complete your franchise application and keep your submitted details together in your member space.</p><button class="btn btn-dark" data-action="franchise-signin">Sign in to apply ${I('arrow')}</button><div class="franchise-signin-info"><span>${I('user')}Your contact details</span><span>${I('store')}Your preferred location</span><span>${I('clock')}Your plans and timeline</span></div><p class="fineprint">New to the club? You can create an account on the sign-in page.</p></div>`}${franchiseApplicationRows()}</div></section>`;
}
async function submitFranchiseApplication(form, data) {
  var _state$franchise_appl;
  if (!state.user) throw new Error('Please sign in before applying.');
  for (const key of ['contact_name', 'contact_email', 'phone', 'country', 'city', 'region', 'experience']) data[key] = String(data[key] || '').trim();
  if (data.contact_name.length < 2) throw new Error('Please enter your full name.');
  const digits = data.phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 20 || !/^[+\d][\d\s().-]+$/.test(data.phone)) throw new Error('Please enter a valid contact number.');
  if (!data.city || !data.region || !data.country) throw new Error('Please enter your preferred city, region, and country.');
  if (!siteStatusLabels[data.site_status]) throw new Error('Please select your current site situation.');
  if (!data.consent) throw new Error('Please confirm that you agree to be contacted about your application.');
  const budget = String(data.budget || '').trim();
  const cents = budget ? moneyCents(budget) : null;
  if (budget && (!cents || cents > 10000000000)) throw new Error('Enter a budget between ₱0.01 and ₱100,000,000, using up to two decimal places.');
  const input = {
    ...data,
    budget: budget || null,
    target_opening: data.target_opening || null,
    consent: true,
    request_id: form.dataset.requestId
  };
  state = await api('franchise-applications', 'POST', input);
  franchiseSuccessReference = (_state$franchise_appl = state.franchise_applications[0]) === null || _state$franchise_appl === void 0 ? void 0 : _state$franchise_appl.reference;
  render();
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
  toast('Your application is saved.');
}
function showFranchiseApplication(reference) {
  const a = (state.franchise_applications || []).find(x => x.reference === reference);
  if (!a) return;
  openModal(`<div class="eyebrow" style="color:#ac873c;margin-bottom:12px">${esc(a.reference)}</div><h2 id="dialog-title">Your franchise application.</h2><p>Your submitted details, all in one place.</p>${[['Status', applicationStatus(a)], ['Contact name', a.contact_name], ['Email', a.contact_email], ['Mobile', a.phone], ['Location', `${a.city}, ${a.region}`], ['Country', a.country], ['Site situation', siteStatusLabels[a.site_status]], ['Budget', a.budget_cents == null ? 'Not provided' : cash(a.budget_cents)], ['Target opening', a.target_opening || 'Not specified']].map(([label, value]) => `<div class="detail-row"><span>${label}</span><strong>${esc(value)}</strong></div>`).join('')}${a.experience ? `<div class="application-experience"><strong>Your plans</strong><p>${esc(a.experience)}</p></div>` : ''}<button class="btn btn-dark" style="margin-top:23px" data-action="close">Back to your applications ${I('arrow')}</button>`, true);
}
