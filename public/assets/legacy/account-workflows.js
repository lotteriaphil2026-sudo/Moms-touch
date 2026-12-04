'use strict';

function isPortalAdmin() {
  var _state$user;
  return native && ((_state$user = state.user) === null || _state$user === void 0 ? void 0 : _state$user.is_admin) === true;
}
function approvalStatus(status) {
  return {
    pending: 'Pending review',
    approved: 'Approved',
    rejected: 'Rejected',
    active: 'Active',
    completed: 'Term completed',
    stopped: 'Stopped'
  }[status] || status;
}
function statusBadge(status) {
  return `<span class="workflow-status workflow-${esc(status)}">${esc(approvalStatus(status))}</span>`;
}
function portalDate(date) {
  return date ? new Date(date).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }) : '—';
}
function memberWalletRequests() {
  const rows = state.wallet_requests || [];
  const groups = [{
    type: 'deposit',
    title: 'Deposit requests',
    empty: 'Your deposit requests will appear here after you submit a deposit.'
  }, {
    type: 'withdraw',
    title: 'Withdrawal requests',
    empty: 'Your withdrawal requests will appear here after you submit a withdrawal.'
  }];
  return `<div class="member-request-groups"><div class="panel-head"><h2>Wallet requests</h2><button class="btn-link" data-action="export-activity" data-kind="wallet-requests">Export requests CSV</button></div>${groups.map(group => {
    var _state$activity_pagin;
    const requests = rows.filter(request => request.type === group.type);
    const counts = ((_state$activity_pagin = state.activity_pagination) === null || _state$activity_pagin === void 0 || (_state$activity_pagin = _state$activity_pagin.wallet_requests) === null || _state$activity_pagin === void 0 || (_state$activity_pagin = _state$activity_pagin.counts) === null || _state$activity_pagin === void 0 ? void 0 : _state$activity_pagin[group.type]) || {
      total: requests.length,
      pending: requests.filter(request => request.status === 'pending').length
    };
    return `<details class="panel member-requests member-request-group"><summary class="panel-head member-request-summary"><div class="member-request-summary-copy"><h2>${group.title}</h2><p class="panel-sub">Track administrator reviews and request notes. ${counts.pending} pending.</p></div><span class="neutral-tag">${counts.total} ${counts.total === 1 ? 'REQUEST' : 'REQUESTS'}</span><span class="member-request-chevron" aria-hidden="true"></span></summary>${requests.length ? `<div class="request-cards">${requests.map(r => {
      var _window$PORTAL_BANK_L;
      return `<article class="member-request"><div><strong>${group.type === 'deposit' ? 'Deposit' : 'Withdrawal'} · ${cash(r.amount)}</strong><small>${esc(r.reference)} · ${portalDate(r.created_at)}${r.payment_method ? ` · ${esc(((_window$PORTAL_BANK_L = window.PORTAL_BANK_LABELS) === null || _window$PORTAL_BANK_L === void 0 ? void 0 : _window$PORTAL_BANK_L[r.payment_method]) || r.payment_method)}` : ''}</small>${r.test_only ? '<p class="demo-notice">TEST ONLY — this request cannot be approved or credited.</p>' : ''}${r.review_note ? `<p>Review note: ${esc(r.review_note)}</p>` : ''}${r.type === 'withdraw' && r.status === 'pending' ? '<p>This amount is reserved while the admin reviews your request.</p>' : ''}</div>${statusBadge(r.status)}</article>`;
    }).join('')}</div>` : `<p class="workflow-empty">${group.empty}</p>`}</details>`;
  }).join('')}</div>`;
}
function authEntryOptions() {
  if (!native) return '<div class="production-setup-note" role="status"><strong>Your member space is getting ready.</strong><p>Sign-in and registration will open shortly. Please check back soon.</p></div>';
  return '';
}
function finishPortalRender(page) {
  var _state$wallet, _state$wallet$held, _state, _state$wallet_request, _state2, _state2$withdrawal_ac, _window$PORTAL_CONFIG;
  (_state$wallet$held = (_state$wallet = state.wallet).held) !== null && _state$wallet$held !== void 0 ? _state$wallet$held : _state$wallet.held = 0;
  (_state$wallet_request = (_state = state).wallet_requests) !== null && _state$wallet_request !== void 0 ? _state$wallet_request : _state.wallet_requests = [];
  (_state2$withdrawal_ac = (_state2 = state).withdrawal_accounts) !== null && _state2$withdrawal_ac !== void 0 ? _state2$withdrawal_ac : _state2.withdrawal_accounts = [];
  if (!native || !((_window$PORTAL_CONFIG = window.PORTAL_CONFIG) !== null && _window$PORTAL_CONFIG !== void 0 && _window$PORTAL_CONFIG.financial_operations_enabled)) {
    document.querySelectorAll('[data-action="deposit"],[data-action="withdraw"],[data-action="invest"]').forEach(button => {
      button.disabled = true;
      button.title = 'Wallet operations are temporarily paused.';
    });
  }
  if (page === 'register') {
    const searchParams = new URLSearchParams(location.search);
    const referralCode = searchParams.get('special_ref') || searchParams.get('ref');
    const form = document.getElementById('auth-form');
    if (referralCode && form) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'referral_code';
      input.value = referralCode;
      form.append(input);
    }
  }
  if (page === 'login' && native && state.user) {
    const form = document.getElementById('auth-form');
    if (form) {
      form.hidden = true;
      form.insertAdjacentHTML('beforebegin', `<div class="existing-session"><p>You are signed in as <strong>${esc(state.user.name)}</strong>.</p><button class="btn btn-dark" data-action="${isPortalAdmin() ? 'admin-home' : 'dashboard'}">Continue to ${isPortalAdmin() ? 'admin' : 'your account'} ${I('arrow')}</button><button class="btn btn-outline" data-action="logout">Use another account</button></div>`);
    }
  }
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-action="logout"]')) clearAdminCache();
}, true);
document.addEventListener('click', async e => {
  var _state$user2, _button$dataset$refer, _document$getElementB;
  const button = e.target.closest('[data-action="copy-referral"],[data-action="share-referral"]');
  if (!button) return;
  const special = (button.dataset.previewType || ((_state$user2 = state.user) === null || _state$user2 === void 0 ? void 0 : _state$user2.referral_preview_type)) === 'special';
  const code = (_button$dataset$refer = button.dataset.referralCode) === null || _button$dataset$refer === void 0 ? void 0 : _button$dataset$refer.trim();
  const link = code ? special ? specialReferralUrl(code) : referralUrl(code) : (_document$getElementB = document.getElementById('referral-link')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.value;
  if (!link) {
    toast('Your referral link is not available.');
    return;
  }
  try {
    var _navigator$clipboard;
    if (button.dataset.action === 'share-referral' && navigator.share) {
      try {
        await navigator.share({
          title: special ? 'A special Mom’s Touch invitation' : 'Mom’s Touch member portal',
          text: special ? 'Share this special Mom’s Touch invitation.' : 'Join Mom’s Touch using my referral link.',
          url: link
        });
        return;
      } catch (error) {
        if ((error === null || error === void 0 ? void 0 : error.name) === 'AbortError') return;
      }
    }
    if (!((_navigator$clipboard = navigator.clipboard) !== null && _navigator$clipboard !== void 0 && _navigator$clipboard.writeText)) throw new Error('Clipboard access is unavailable in this browser.');
    await navigator.clipboard.writeText(link);
    toast(special ? 'Special preview link copied.' : 'Referral link copied.');
  } catch (error) {
    toast(error instanceof Error ? error.message : 'Unable to share the referral link.');
  }
});
