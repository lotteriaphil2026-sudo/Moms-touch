'use strict';

const adminPageCache = new Map();
let adminMemberNameClickTimer;
let adminNotificationStats = null;
let adminNotificationStatsLoading = false;
let adminNotificationStatsRequest = 0;
const adminTabs = [['overview', 'grid', 'Overview'], ['members', 'user', 'Members'], ['deposits', 'downLeft', 'Deposit requests'], ['withdrawals', 'upRight', 'Withdrawal requests'], ['receipts', 'eye', 'Receipt Logs'], ['audit', 'clock', 'Activity log']];
function clearAdminCache() {
  adminPageCache.clear();
  adminNotificationStats = null;
  adminNotificationStatsLoading = false;
  adminNotificationStatsRequest++;
}
function adminRoute() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  return {
    tab: ['overview', 'members', 'deposits', 'withdrawals', 'requests', 'receipts', 'audit'].includes(q.get('tab')) ? q.get('tab') : 'overview',
    user: q.get('user') || '',
    search: q.get('search') || '',
    accountType: ['real', 'dummy'].includes(q.get('account_type')) ? q.get('account_type') : 'real',
    status: ['pending', 'approved', 'rejected', 'all'].includes(q.get('status')) ? q.get('status') : 'pending',
    page: Math.max(1, Number(q.get('page')) || 1)
  };
}
function adminLink(tab, extra = {}) {
  return '#/admin?' + new URLSearchParams({
    tab,
    ...extra
  });
}
function adminResource(r = adminRoute()) {
  if (r.tab === 'overview') return 'overview';
  if (r.tab === 'members') return r.user ? 'users/' + encodeURIComponent(r.user) : 'users?' + new URLSearchParams({
    search: r.search,
    account_type: r.accountType,
    page: r.page
  });
  if (r.tab === 'deposits') return r.user ? 'users/' + encodeURIComponent(r.user) : 'deposit-users?' + new URLSearchParams({
    status: r.status,
    page: r.page
  });
  if (r.tab === 'receipts') return 'receipt-logs?page=' + r.page;
  if (r.tab === 'audit') return 'audit?page=' + r.page;
  return 'requests?' + new URLSearchParams({
    type: r.tab === 'withdrawals' ? 'withdraw' : 'all',
    status: r.status,
    page: r.page
  });
}
function adminFinancialEnabled() {
  var _window$PORTAL_CONFIG;
  return native && ((_window$PORTAL_CONFIG = window.PORTAL_CONFIG) === null || _window$PORTAL_CONFIG === void 0 ? void 0 : _window$PORTAL_CONFIG.financial_operations_enabled) === true;
}
function adminNotificationBadge(count) {
  const value = Number(count) || 0;
  return value > 0 ? `<span class="admin-nav-count" aria-label="${value} pending">${value}</span>` : '';
}
function refreshAdminNotificationStats(force = false) {
  var _overview$data;
  if (!native || !isPortalAdmin() || adminNotificationStatsLoading || !force && adminNotificationStats) return;
  const overview = adminPageCache.get('overview');
  if (overview !== null && overview !== void 0 && (_overview$data = overview.data) !== null && _overview$data !== void 0 && _overview$data.stats) {
    adminNotificationStats = overview.data.stats;
    return;
  }
  if (overview !== null && overview !== void 0 && overview.loading) return;
  adminNotificationStatsLoading = true;
  const actor = state.user.id,
    request = ++adminNotificationStatsRequest;
  queueMicrotask(async () => {
    let changed = false;
    try {
      const data = await api('admin/overview');
      if (request !== adminNotificationStatsRequest || !isPortalAdmin() || state.user.id !== actor) return;
      const stats = data.stats;
      changed = !adminNotificationStats || adminNotificationStats.pending_deposits !== stats.pending_deposits || adminNotificationStats.pending_withdrawals !== stats.pending_withdrawals;
      adminNotificationStats = stats;
    } catch (error) {
      if (request === adminNotificationStatsRequest && isPortalAdmin() && state.user.id === actor) console.error('Admin request notification counts could not be loaded.', error);
    } finally {
      if (request === adminNotificationStatsRequest) {
        adminNotificationStatsLoading = false;
        if (changed && route() === 'admin' && isPortalAdmin() && state.user.id === actor) render();
      }
    }
  });
}
function adminData() {
  const r = adminRoute();
  if (!native) return {
    error: 'Administrator sign-in is unavailable.'
  };
  const key = adminResource(r);
  if (!adminPageCache.has(key)) {
    const actor = state.user.id;
    adminPageCache.set(key, {
      loading: true
    });
    queueMicrotask(async () => {
      try {
        const data = await api('admin/' + key);
        if (!isPortalAdmin() || state.user.id !== actor) return;
        adminPageCache.set(key, {
          data
        });
        if (key === 'overview') adminNotificationStats = data.stats;
      } catch (err) {
        if (!isPortalAdmin() || state.user.id !== actor) return;
        adminPageCache.set(key, {
          error: err.message
        });
      }
      if (route() === 'admin' && adminResource() === key) render();
    });
  }
  return adminPageCache.get(key);
}
function adminShell(content) {
  var _adminTabs$find;
  const r = adminRoute();
  refreshAdminNotificationStats();
  const counts = adminNotificationStats;
  const deposits = counts === null || counts === void 0 ? void 0 : counts.pending_deposits,
    withdrawals = counts === null || counts === void 0 ? void 0 : counts.pending_withdrawals;
  return `<div class="admin-workspace"><aside class="sidebar admin-sidebar"><a class="brand-link" href="${adminLink('overview')}">${brand()}</a><p class="brand-sub">ADMIN WORKSPACE</p><p class="nav-label">MEMBERS & OPERATIONS</p><nav class="side-nav" aria-label="Administration">${adminTabs.map(([id, icon, label]) => `<a href="${adminLink(id)}" class="${r.tab === id ? 'active' : ''}" ${r.tab === id ? 'aria-current="page"' : ''}>${I(icon)}<span>${label}</span>${id === 'deposits' ? adminNotificationBadge(deposits) : id === 'withdrawals' ? adminNotificationBadge(withdrawals) : ''}</a>`).join('')}<a href="/portal/admin/backup" data-action="admin-backup" aria-label="Download full backup">${I('download')}<span>Backup</span></a></nav><div class="admin-sidebar-note">${I('shield')}<strong>Administrator access</strong><p>Member records, reviews, and wallet actions in one place.</p><button class="btn-link" data-action="logout">${I('logout')}Sign out</button></div></aside><div class="main-wrap"><header class="topbar"><a class="admin-mobile-brand" href="${adminLink('overview')}">${brand()}</a><div class="breadcrumb"><span>Administration</span>${I('chevron')}<span>${esc(((_adminTabs$find = adminTabs.find(t => t[0] === r.tab)) === null || _adminTabs$find === void 0 ? void 0 : _adminTabs$find[2]) || 'Requests')}</span></div><div class="top-actions"><span class="admin-role">${I('shield')} ADMIN</span><span class="admin-identity">${esc(state.user.name)}</span><button class="icon-btn" data-action="logout" aria-label="Sign out">${I('logout')}</button></div></header><main class="content admin-content">${content}<footer class="footer"><span>Mom’s Touch · Administration</span><span>Every wallet change is recorded.</span></footer></main></div><nav class="admin-mobile-nav" aria-label="Admin mobile navigation">${[['overview', 'grid', 'Home'], ['members', 'user', 'Members'], ['requests', 'wallet', 'Requests'], ['receipts', 'eye', 'Receipts'], ['audit', 'clock', 'Activity']].map(([id, icon, label]) => `<a href="${adminLink(id)}" class="${r.tab === id || id === 'requests' && ['deposits', 'withdrawals'].includes(r.tab) ? 'active' : ''}">${I(icon)}<span>${label}</span>${id === 'requests' ? adminNotificationBadge((Number(deposits) || 0) + (Number(withdrawals) || 0)) : ''}</a>`).join('')}</nav></div>`;
}
function adminHeading(title, desc, actions = '') {
  return heading('MOM’S TOUCH · ADMINISTRATION', title, desc, actions);
}
function adminPage() {
  const r = adminRoute(),
    result = adminData();
  if (result.loading) return adminHeading('Loading your workspace…', 'Member records are being retrieved.') + '<div class="panel workflow-empty" role="status">Please wait a moment.</div>';
  if (result.error) return adminHeading('We could not load this page.', 'Please try again.') + `<div class="form-error" role="alert">${esc(result.error)}</div><button class="btn btn-primary" data-action="admin-refresh">Try again</button>`;
  const d = result.data;
  if (r.tab === 'overview') return adminOverview(d);
  if (r.tab === 'members') return r.user ? `${adminMember(d)}${adminSignInHistory(d.sign_in_history || [])}` : adminMembers(d, r);
  if (r.tab === 'deposits') return r.user ? adminDepositMember(d, r) : adminDepositUsers(d, r);
  if (r.tab === 'receipts') return adminReceiptLogs(d, r);
  if (r.tab === 'audit') return adminAudit(d);
  return adminRequests(d, r);
}
function adminSignInHistory(rows) {
  return `<div class="admin-section-heading"><div><h2>Recent member sign-ins · ${rows.length}</h2><p>IP address, device/browser, and approximate location when supplied by the hosting network. Records are kept for 30 days.</p></div></div><section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Date</th><th>IP address</th><th>Device / browser</th><th>Approximate location</th></tr></thead><tbody>${rows.length ? rows.map(s => {
    const location = [s.city, s.region, s.country].filter(Boolean).join(', ');
    return `<tr><td data-label="Date">${portalDate(s.created_at)}</td><td data-label="IP address">${esc(s.ip_address || 'Unavailable')}</td><td data-label="Device / browser">${esc(s.user_agent || 'Unavailable')}</td><td data-label="Approximate location">${esc(location || 'Unavailable')}</td></tr>`;
  }).join('') : '<tr><td colspan="4" class="workflow-empty">No member sign-ins recorded in the retention period.</td></tr>'}</tbody></table></div></section>`;
}
function adminMemberReferral(user) {
  var _user$referrer;
  return `<section class="panel admin-referral-panel"><h2>Referral</h2><div class="detail-row"><span>Referral code</span><strong>${esc(user.referral_code || 'Not assigned')}</strong></div><div class="detail-row"><span>Referred by</span><strong>${esc(((_user$referrer = user.referrer) === null || _user$referrer === void 0 ? void 0 : _user$referrer.name) || 'Mom’s Touch Platform')}</strong></div><div class="detail-row"><span>Direct referrals</span><strong>${Number(user.referrals_count) || 0}</strong></div></section>`;
}
function adminPhonePushPanel() {
  return `<section class="profile-panel admin-phone-push-panel" id="phone-push-panel" style="margin:0 0 20px"><h2>Phone notifications</h2><p>Receive alerts for new member registrations, deposit and withdrawal requests, members coming online, and confirmations when you send funds or assign a package. Enable notifications on this device to get alerts in your Home Screen app.</p><p id="phone-push-status" class="muted" role="status" aria-live="polite">Checking this device…</p><button id="phone-push-button" class="btn btn-outline" type="button" data-push-action="enable">Enable on this device</button></section>`;
}
function adminOverview(d) {
  const s = d.stats;
  return adminHeading('A clear view of your member community.', 'Review requests, manage members, and keep every action accounted for.', `<button class="btn btn-outline" data-action="admin-refresh">${I('clock')}Refresh</button><a class="btn btn-primary" href="${adminLink('members')}">${I('user')}View members</a>`) + adminPhonePushPanel() + `<section class="admin-stats" aria-label="Admin summary">${[['Members', s.members, 'user', 'members'], ['Pending deposits', s.pending_deposits, 'downLeft', 'deposits'], ['Pending withdrawals', s.pending_withdrawals, 'upRight', 'withdrawals']].map(([label, value, icon, tab]) => `<a class="admin-stat panel" href="${adminLink(tab)}"><span>${label}${I(icon)}</span><strong>${value}</strong><small>View ${tab === 'members' ? 'directory' : 'requests'} ${I('arrow')}</small></a>`).join('')}<div class="admin-stat admin-stat-dark"><span>Available member funds${I('wallet')}</span><strong>${cash(s.wallet_total)}</strong><small>Reserved for withdrawals: ${cash(s.held_total)}</small></div></section><div class="admin-section-heading"><div><h2>Requests awaiting your review</h2><p>Check the member, amount, and reference before making a decision.</p></div><a class="btn-link" href="${adminLink('requests')}">View all ${I('arrow')}</a></div>${adminRequestTable(d.requests)}<section class="admin-quick-links"><a class="panel" href="${adminLink('members')}">${I('gift')}<span><strong>Send a plan or funds</strong><small>Open a member’s profile to choose an action.</small></span>${I('arrow')}</a><a class="panel" href="${adminLink('audit')}">${I('clock')}<span><strong>Review the activity log</strong><small>See the admin, recipient, amount, and reason.</small></span>${I('arrow')}</a></section>`;
}
function adminDepositUsers(d, r) {
  return adminHeading('Deposit requests by member', 'Each member appears once. Open a member to review all of their deposit requests.', `<button class="btn btn-outline" data-action="admin-refresh">${I('clock')}Refresh</button>`) + `<div class="admin-request-filters" aria-label="Request status">${['pending', 'approved', 'rejected', 'all'].map(status => `<a href="${adminLink('deposits', {
    status
  })}" class="filter-chip ${r.status === status ? 'active' : ''}" ${r.status === status ? 'aria-current="page"' : ''}>${status === 'all' ? 'All requests' : approvalStatus(status)}</a>`).join('')}</div><section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Member</th><th>Deposit requests</th><th>Total amount</th><th>Latest submission</th><th>Action</th></tr></thead><tbody>${d.items.length ? d.items.map(item => `<tr><td data-label="Member"><strong>${esc(item.user.name)}</strong><small>${esc(item.user.email)}</small></td><td data-label="Deposit requests">${item.request_count} ${r.status === 'all' ? 'request' : r.status + ' request'}${item.request_count === 1 ? '' : 's'}</td><td data-label="Total amount">${cash(item.total_amount)}</td><td data-label="Latest submission">${portalDate(item.latest_at)}</td><td data-label="Action"><a class="btn btn-outline admin-small-button" href="${adminLink('deposits', {
    user: item.user.id,
    status: r.status
  })}">View requests ${I('arrow')}</a></td></tr>`).join('') : '<tr><td colspan="5" class="workflow-empty">No deposit requests to show for this status.</td></tr>'}</tbody></table></div></section>${adminPager(d, r)}`;
}
function adminDepositMember(d, r) {
  const user = d.user,
    requests = (d.wallet_requests || []).filter(request => request.type === 'deposit').map(request => ({
      ...request,
      user
    }));
  return `<a class="admin-back" href="${adminLink('deposits', {
    status: r.status
  })}">${I('back')}Back to deposit requests</a>` + adminHeading(`${esc(user.name)} · Deposit requests`, `${requests.length} deposit request${requests.length === 1 ? '' : 's'} on this member account.`) + adminRequestTable(requests);
}
function adminReceiptLogs(d, r) {
  return adminHeading('Receipt Logs', 'View receipt photos and screenshots submitted with deposit requests.', `<button class="btn btn-outline" data-action="admin-refresh">${I('clock')}Refresh</button>`) + `<section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Member</th><th>Request</th><th>Amount</th><th>Submitted</th><th>Status</th><th>Receipt</th></tr></thead><tbody>${d.items.length ? d.items.map(item => {
    var _item$user, _item$user2, _window$PORTAL_BANK_L;
    return `<tr><td data-label="Member"><strong>${esc(((_item$user = item.user) === null || _item$user === void 0 ? void 0 : _item$user.name) || 'Unknown member')}</strong><small>${esc(((_item$user2 = item.user) === null || _item$user2 === void 0 ? void 0 : _item$user2.email) || 'Account unavailable')}</small></td><td data-label="Request">${esc(item.reference)}<small>${esc(((_window$PORTAL_BANK_L = window.PORTAL_BANK_LABELS) === null || _window$PORTAL_BANK_L === void 0 ? void 0 : _window$PORTAL_BANK_L[item.payment_method]) || item.payment_method || 'Bank not recorded')}${item.test_only ? ' · TEST ONLY' : ''}</small></td><td data-label="Amount">${cash(item.amount)}</td><td data-label="Submitted">${portalDate(item.created_at)}</td><td data-label="Status">${statusBadge(item.status)}</td><td data-label="Receipt"><a class="btn btn-outline admin-small-button" href="${esc(item.receipt_url)}" target="_blank" rel="noopener noreferrer">View receipt ${I('eye')}</a></td></tr>`;
  }).join('') : '<tr><td colspan="6" class="workflow-empty">No uploaded receipts yet.</td></tr>'}</tbody></table></div></section>${adminPager(d, r)}`;
}
function adminRequestTable(rows, showTotal = false) {
  const total = rows.reduce((sum, request) => sum + Number(request.amount || 0), 0);
  return `<section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Member</th><th>Request</th><th>Amount</th><th>Submitted</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.length ? rows.map(r => {
    var _window$PORTAL_BANK_L2;
    return `<tr><td data-label="Member"><a class="admin-member-link" href="${adminLink('members', {
      user: r.user.id
    })}">${esc(r.user.name)}</a><small>${esc(r.user.email)}</small></td><td data-label="Request"><strong>${r.type === 'deposit' ? 'Deposit' : 'Withdrawal'}</strong><small>${esc(r.reference)}</small>${r.payment_method ? `<small>${esc(((_window$PORTAL_BANK_L2 = window.PORTAL_BANK_LABELS) === null || _window$PORTAL_BANK_L2 === void 0 ? void 0 : _window$PORTAL_BANK_L2[r.payment_method]) || r.payment_method)}</small>` : ''}${r.withdrawal_destination ? `<small>${r.withdrawal_destination.type === 'e_wallet' ? 'E-wallet' : 'Bank'} · ${esc(r.withdrawal_destination.provider)}</small>` : ''}${r.test_only ? '<small>TEST ONLY · NOT PAYABLE · CANNOT APPROVE</small>' : ''}</td><td data-label="Amount"><strong>${cash(r.amount)}</strong></td><td data-label="Submitted">${portalDate(r.created_at)}</td><td data-label="Status">${statusBadge(r.status)}</td><td data-label="Action"><button class="btn btn-outline admin-small-button" data-action="admin-review" data-id="${esc(r.id)}">${r.status === 'pending' ? 'Review' : 'View details'} ${I('arrow')}</button></td></tr>`;
  }).join('') : '<tr><td colspan="6" class="workflow-empty">No requests to show. New member requests will appear here.</td></tr>'}${showTotal ? `<tr class="admin-request-total"><td colspan="2" data-label="Total"><strong>Total</strong></td><td data-label="Amount"><strong>${cash(total)}</strong></td><td colspan="3"></td></tr>` : ''}</tbody></table></div></section>`;
}
function adminMemberRequestStatuses(type, requests, user) {
  const label = type === 'deposit' ? 'Deposit' : 'Withdrawal';
  const statuses = ['pending', 'approved'];
  return `<div class="admin-section-heading"><h2>${label} requests · ${requests.length}</h2></div><div class="admin-request-filters admin-member-request-filters" data-request-group="${type}" role="group" aria-label="${label} request status">${statuses.map((status, index) => `<button class="filter-chip ${index === 0 ? 'active' : ''}" type="button" data-action="admin-member-request-filter" data-status="${status}" aria-controls="member-${type}-requests-${status}" aria-pressed="${index === 0}">${status === 'pending' ? 'Pending' : 'Approved'} · ${requests.filter(request => request.status === status).length}</button>`).join('')}</div>${statuses.map((status, index) => `<div id="member-${type}-requests-${status}" data-request-status-panel="${status}" ${index === 0 ? '' : 'hidden'}>${adminRequestTable(requests.filter(request => request.status === status).map(request => ({
    ...request,
    user
  })), status === 'approved')}</div>`).join('')}`;
}
function adminPager(data, r = adminRoute()) {
  if (data.last_page <= 1) return '';
  const extra = {
      page: Math.max(1, r.page - 1),
      ...(r.search ? {
        search: r.search
      } : {}),
      ...(r.tab === 'members' ? {
        account_type: r.accountType
      } : {}),
      ...(['deposits', 'withdrawals', 'requests'].includes(r.tab) ? {
        status: r.status
      } : {})
    },
    label = r.tab === 'members' ? 'accounts' : r.tab === 'deposits' && !r.user ? 'members' : 'records';
  return `<nav class="admin-pager" aria-label="Result pages">${r.page > 1 ? `<a class="btn btn-outline" href="${adminLink(r.tab, extra)}">Previous</a>` : '<span></span>'}<span>Page ${data.page} of ${data.last_page} · ${data.total} ${label}</span>${r.page < data.last_page ? `<a class="btn btn-outline" href="${adminLink(r.tab, {
    ...extra,
    page: r.page + 1
  })}">Next</a>` : '<span></span>'}</nav>`;
}
function adminMembers(d, r) {
  const listContext = {
    account_type: r.accountType,
    ...(r.search ? {
      search: r.search
    } : {})
  };
  return adminHeading('Member directory', 'View account details, wallet activity, plans, and franchise applications. Online status expires two minutes after a member’s last heartbeat.') + `<form class="admin-search" id="admin-search-form"><label for="member-search">Find a member</label><div>${I('search')}<input id="member-search" name="search" type="search" value="${esc(r.search)}" placeholder="Search by name or email" maxlength="100"><button class="btn btn-primary" type="submit">Search</button></div></form><div class="admin-section-heading admin-member-directory-heading"><h2>${d.total} ${r.accountType} account${d.total === 1 ? '' : 's'}</h2><nav class="admin-member-account-filters" aria-label="Member account type">${[['real', 'Real', d.real_total], ['dummy', 'Dummy', d.dummy_total]].map(([type, label, count]) => `<a class="filter-chip ${r.accountType === type ? 'active' : ''}" href="${adminLink('members', {
    ...listContext,
    account_type: type
  })}" ${r.accountType === type ? 'aria-current="page"' : ''}>${label} accounts <span>${count}</span></a>`).join('')}</nav><button class="btn-link" data-action="admin-refresh">Refresh ${I('clock')}</button></div><section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Member</th><th>Role</th><th>Available balance</th><th>Money in plans</th><th>Referrer</th><th>Joined</th><th>Action</th></tr></thead><tbody>${d.items.length ? d.items.map(u => `<tr class="${u.is_online ? 'admin-member-online' : ''}"><td data-label="Member"><strong><a class="admin-member-link" href="${adminLink('members', {
    ...listContext,
    user: u.id
  })}" ${u.is_admin ? '' : `data-member-classify="${esc(u.id)}" title="Double-click to classify"`}>${esc(u.name)}</a></strong><small>${esc(u.email)}</small><small class="admin-online-status ${u.is_online ? 'is-online' : 'is-offline'}"><i aria-hidden="true"></i>${u.is_online ? 'Online' : 'Offline'}</small></td><td data-label="Role"><span class="workflow-status ${u.is_admin ? 'workflow-approved' : ''}">${u.is_admin ? 'Admin' : 'Member'}</span></td><td data-label="Available">${cash(u.balance)}</td><td data-label="In plans">${cash(u.invested)}</td><td data-label="Referrer">${u.referrer ? `<strong>${esc(u.referrer.name)}</strong><small>${esc(u.referrer.email)}</small>` : 'Mom’s Touch Platform'}</td><td data-label="Joined">${portalDate(u.created_at)}</td><td data-label="Action"><a class="btn btn-outline admin-small-button" href="${adminLink('members', {
    ...listContext,
    user: u.id
  })}">View member ${I('arrow')}</a></td></tr>`).join('') : '<tr><td colspan="7" class="workflow-empty">No matching accounts. Try another name or email.</td></tr>'}</tbody></table></div></section>${adminPager(d, r)}`;
}
function adminMember(d) {
  const r = adminRoute(),
    u = d.user,
    w = d.wallet,
    plans = d.investments || [],
    requests = d.wallet_requests || [],
    transactions = d.transactions || [];
  const certificates = d.certificates || [];
  const deposits = requests.filter(request => request.type === 'deposit'),
    withdrawals = requests.filter(request => request.type === 'withdraw');
  const actions = !u.is_admin ? `<button class="btn btn-outline" data-action="admin-grant-home-screen-bonus" data-id="${esc(u.id)}" ${u.home_screen_bonus_claimed || u.is_dummy || !adminFinancialEnabled() ? 'disabled' : ''}>${I('gift')}${u.home_screen_bonus_claimed ? '₱200 bonus granted' : 'Grant ₱200 bonus'}</button><button class="btn btn-outline" data-action="admin-send-funds" data-id="${esc(u.id)}" ${!adminFinancialEnabled() ? 'disabled' : ''}>${I('plus')}Send funds</button><button class="btn btn-primary" data-action="admin-send-plan" data-id="${esc(u.id)}" ${!adminFinancialEnabled() ? 'disabled' : ''}>${I('gift')}Assign a plan</button><button class="btn btn-outline" type="button" data-action="admin-copy-referral" data-referral-code="${esc(u.referral_code || '')}" data-preview-type="${esc(u.referral_preview_type || 'standard')}" ${!u.referral_code ? 'disabled' : ''}>Copy assigned referral link</button>` : '';
  const memberDocuments = !u.is_admin ? `<div class="admin-member-documents"><button class="btn btn-outline" type="button" data-action="admin-send-certificate" data-id="${esc(u.id)}">${I('download')}Upload Certificate</button><button class="btn btn-outline" type="button" data-action="admin-upload-agreement" data-id="${esc(u.id)}">${I('download')}Upload Agreement</button></div>` : '';
  const memberName = u.is_admin ? esc(u.name) : `<span class="admin-classify-name" data-member-classify="${esc(u.id)}" title="Double-click to manage member">${esc(u.name)}</span>`;
  const profileFields = fields => fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('');
  const birthday = u.date_of_birth ? new Date(u.date_of_birth + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }) : 'Not provided';
  const normalizeLocation = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const signIns = d.sign_in_history || [];
  const latestLocatedSignIn = signIns.find(signIn => signIn.city || signIn.region || signIn.country);
  const recordedLocation = latestLocatedSignIn ? [latestLocatedSignIn.city, latestLocatedSignIn.region, latestLocatedSignIn.country].filter(Boolean).join(', ') : '';
  const normalizedAddress = normalizeLocation(u.address);
  const locationTerms = [latestLocatedSignIn === null || latestLocatedSignIn === void 0 ? void 0 : latestLocatedSignIn.city, latestLocatedSignIn === null || latestLocatedSignIn === void 0 ? void 0 : latestLocatedSignIn.region, latestLocatedSignIn === null || latestLocatedSignIn === void 0 ? void 0 : latestLocatedSignIn.country].map(normalizeLocation).filter(term => term && term.length >= 3);
  const addressMatches = normalizedAddress && locationTerms.some(term => normalizedAddress.includes(term) || term.includes(normalizedAddress));
  const addressStatus = !u.address ? 'unknown' : latestLocatedSignIn ? addressMatches ? 'matched' : 'mismatch' : 'unknown';
  const addressCard = u.address ? `<section class="admin-address-card admin-address-card-${addressStatus}" aria-label="Registered address location check"><div><strong>Registered address</strong><span>${esc(u.address)}</span></div><small>${addressStatus === 'matched' ? 'Location matched' : addressStatus === 'mismatch' ? 'Location did not match' : 'Location not recorded'}</small>${recordedLocation ? `<p>Sign-in location: ${esc(recordedLocation)}</p>` : ''}</section>` : '';
  const memberStatusLabels = `<div class="admin-member-status-labels" aria-label="Member account indicators">${u.referral_code_changed ? '<span class="admin-referral-changed">Referral code changed</span>' : ''}${u.home_screen_added ? '<span class="admin-home-screen-added">Home Screen App</span>' : ''}${u.home_screen_bonus_claimed ? '<span class="admin-home-screen-added">₱200 Bonus Claimed</span>' : ''}</div>`;
  const primaryDetails = [['Phone', u.phone || 'Not provided'], ['Role', u.is_admin ? 'Administrator' : 'Member']];
  const secondaryDetails = [['Email', u.email], ['Member ID', u.id], ['Gender', u.gender || 'Not provided'], ['Birthday', birthday], ['Marital status', u.marital_status || 'Not provided'], ['Joined', portalDate(u.created_at)]];
  const planDetails = plans.length ? plans.map(inv => `<article class="panel"><span class="admin-plan-icon">${I('gift')}</span><div><h3>${esc(inv.name)}</h3><p>${esc(inv.id)}</p></div><strong>${cash(inv.amount)}</strong><p>${inv.term_days ? `${rateLabel(inv.rate_bps)} per day · ${inv.term_days} days · ${inv.credited_days || 0} days credited` : 'Legacy allocation · terms unset'}</p>${statusBadge(inv.status)}${inv.status === 'active' ? `<div class="admin-plan-buttons"><button class="btn btn-outline" type="button" data-action="admin-stop-plan" data-user-id="${esc(u.id)}" data-allocation-id="${esc(inv.allocation_id)}">Delete plan</button><button class="btn btn-primary" type="button" data-action="admin-upgrade-plan" data-user-id="${esc(u.id)}" data-allocation-id="${esc(inv.allocation_id)}">Upgrade plan</button></div>` : ''}</article>`).join('') : '<p class="panel workflow-empty">No plan allocations yet.</p>';
  const activityRows = transactions.length ? transactions.map(t => {
    const bonusClaimed = String(u.home_screen_bonus_transaction_reference || '') === String(t.id);
    const eligible = !u.is_dummy && !u.home_screen_bonus_claimed && t.type === 'deposit' && Number(t.amount) === 20000 && t.description === 'Funds sent by admin';
    const bonusAction = bonusClaimed ? '<span class="workflow-status workflow-approved">Bonus claimed</span>' : eligible ? `<button class="btn btn-outline admin-small-button" type="button" data-action="admin-mark-home-screen-bonus" data-id="${esc(u.id)}" data-transaction-id="${esc(t.id)}">Mark as bonus claimed</button>` : '';
    return `<tr><td data-label="Transaction"><strong>${esc(t.description)}</strong><small>${esc(t.id)}</small></td><td data-label="Amount">${cash(t.amount)}</td><td data-label="Date & time">${new Date(t.created_at).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })}</td><td data-label="Bonus status">${bonusAction}</td></tr>`;
  }).join('') : '<tr><td colspan="4" class="workflow-empty">No wallet activity yet.</td></tr>';
  const activity = `<section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Transaction</th><th>Amount</th><th>Date & time</th><th>Bonus status</th></tr></thead><tbody>${activityRows}</tbody></table></div></section>`;
  const applications = d.franchise_applications || [];
  const applicationDetails = applications.length ? applications.map(a => `<article class="panel admin-application"><h3>${esc(a.reference)}</h3><dl>${[['Status', a.status], ['Contact name', a.contact_name], ['Email', a.contact_email], ['Mobile', a.phone], ['Country', a.country], ['Location', a.city + ', ' + a.region], ['Site situation', siteStatusLabels[a.site_status] || a.site_status], ['Budget', a.budget_cents == null ? 'Not provided' : cash(a.budget_cents)], ['Target opening', a.target_opening || 'Not specified'], ['Plans / experience', a.experience || 'Not provided'], ['Submitted', portalDate(a.created_at)]].map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></article>`).join('') : '<p class="panel workflow-empty">No franchise applications on this account.</p>';
  const sections = [['plans', `Plans · ${plans.length}`, `<div class="admin-member-plan-content"><p class="admin-member-daily-estimate">Daily estimate: ${cash(w.daily_earnings || 0)}</p><section class="admin-member-plans">${planDetails}</section></div>`], ['deposits', `Deposit requests · ${deposits.length}`, adminMemberRequestStatuses('deposit', deposits, u)], ['withdrawals', `Withdrawal requests · ${withdrawals.length}`, adminMemberRequestStatuses('withdraw', withdrawals, u)], ['activity', `Wallet activity · ${transactions.length}`, `<div class="admin-section-heading"><h2>Wallet activity · ${transactions.length}</h2></div>${activity}`], ['applications', `Franchise applications · ${applications.length}`, `<div class="admin-section-heading"><h2>Franchise applications · ${applications.length}</h2></div>${applicationDetails}`], ['certificates', `Certificates · ${certificates.length}`, `<section class="panel admin-certificate-list"><div class="admin-section-heading"><h2>Uploaded certificates · ${certificates.length}</h2></div>${certificates.length ? certificates.map(c => `<article><div><strong>${esc(c.certificate_number)}</strong><small>${esc(c.plan_name)} · ${esc(c.holder_name)}</small><small>Uploaded ${portalDate(c.sent_at)}</small></div><span class="workflow-status workflow-approved">Uploaded</span></article>`).join('') : '<p class="workflow-empty">No certificates uploaded for this member.</p>'}</section>`], ['referral', 'Referral', adminMemberReferral(u)]];
  const sectionTabLabels = {
    plans: 'Plans',
    deposits: 'Deposit',
    withdrawals: 'Withdrawals',
    activity: 'Wallet activity',
    applications: 'Franchise',
    certificates: 'Certificates',
    referral: 'Referrals'
  };
  const sectionNavigation = `<nav class="admin-member-section-tabs" aria-label="Member detail sections">${sections.map(([id, label], index) => `<button class="admin-member-section-button" type="button" data-action="admin-toggle-member-section" aria-label="${esc(label)}" aria-controls="admin-member-panel-${id}" aria-expanded="${index === 0}">${sectionTabLabels[id]}</button>`).join('')}</nav>`;
  const sectionPanels = sections.map(([id, label, content], index) => `<section class="admin-member-section-panel" id="admin-member-panel-${id}" aria-label="${label}" ${index === 0 ? '' : 'hidden'}>${content}</section>`).join('');
  const balances = [['Available balance', w.balance, 'wallet'], ['Reserved withdrawals', w.held || 0, 'clock'], ['Money in plans', w.invested, 'gift'], ['Interest received', w.earnings, 'trend']];
  return `<div class="admin-member-detail"><div class="admin-member-topline"><a class="admin-back" href="${adminLink('members', {
    account_type: r.accountType,
    ...(r.search ? {
      search: r.search
    } : {})
  })}">${I('back')}Back to members</a><div class="admin-member-label">${u.admin_label ? `<span>${esc(u.admin_label)}</span>` : ''}</div>${actions ? `<div class="admin-member-actions">${actions}</div>` : ''}</div><div class="admin-member-overview"><section class="admin-member-summary panel"><div class="admin-member-summary-heading"><h1>${memberName}</h1>${memberStatusLabels}</div><div class="admin-member-summary-primary"><dl class="admin-member-profile">${profileFields(primaryDetails)}</dl>${addressCard}</div><dl class="admin-member-profile admin-member-profile-secondary">${profileFields(secondaryDetails)}</dl></section><div class="admin-member-operations ${memberDocuments ? 'has-documents' : ''}"><section class="admin-member-balances" aria-label="Member account balances">${balances.map(([title, amount, icon]) => `<div class="panel"><div class="admin-member-balance-label">${I(icon)}<span>${title}</span></div><strong>${cash(amount)}</strong></div>`).join('')}</section>${memberDocuments}</div></div>${sectionNavigation}${sectionPanels}</div>`;
}
function cachedAdminClassification(id) {
  for (const result of adminPageCache.values()) {
    var _result$data, _result$data2;
    const member = (_result$data = result.data) === null || _result$data === void 0 ? void 0 : _result$data.user;
    if (member && String(member.id) === String(id)) return member.is_dummy === true ? 'dummy' : 'real';
    const listed = (_result$data2 = result.data) === null || _result$data2 === void 0 || (_result$data2 = _result$data2.items) === null || _result$data2 === void 0 ? void 0 : _result$data2.find(item => String(item.id) === String(id));
    if (listed) return listed.is_dummy === true ? 'dummy' : 'real';
  }
  return 'real';
}
function cachedAdminReferralPreviewType(id) {
  for (const result of adminPageCache.values()) {
    var _result$data3, _result$data4;
    const member = (_result$data3 = result.data) === null || _result$data3 === void 0 ? void 0 : _result$data3.user;
    if (member && String(member.id) === String(id)) return member.referral_preview_type === 'special' ? 'special' : 'standard';
    const listed = (_result$data4 = result.data) === null || _result$data4 === void 0 || (_result$data4 = _result$data4.items) === null || _result$data4 === void 0 ? void 0 : _result$data4.find(item => String(item.id) === String(id));
    if (listed) return listed.referral_preview_type === 'special' ? 'special' : 'standard';
  }
  return 'standard';
}
function cachedAdminLabel(id) {
  for (const result of adminPageCache.values()) {
    var _result$data5, _result$data6;
    const member = (_result$data5 = result.data) === null || _result$data5 === void 0 ? void 0 : _result$data5.user;
    if (member && String(member.id) === String(id)) return member.admin_label || '';
    const listed = (_result$data6 = result.data) === null || _result$data6 === void 0 || (_result$data6 = _result$data6.items) === null || _result$data6 === void 0 ? void 0 : _result$data6.find(item => String(item.id) === String(id));
    if (listed) return listed.admin_label || '';
  }
  return '';
}
function openAdminClassification(id) {
  if (!isPortalAdmin()) return;
  const previewType = cachedAdminReferralPreviewType(id),
    label = cachedAdminLabel(id);
  openModal(`<div class="eyebrow admin-modal-eyebrow">MEMBER CLASSIFICATION</div><h2 id="dialog-title">Classify this account</h2><p>Choose whether this is a real or dummy member. Dummy accounts remain active, and their referral links continue to work.</p><form id="admin-classify-form" data-id="${esc(id)}"><div class="field"><label for="admin-classification">Account type</label><select id="admin-classification" name="classification" required><option value="real" ${cachedAdminClassification(id) === 'real' ? 'selected' : ''}>Real</option><option value="dummy" ${cachedAdminClassification(id) === 'dummy' ? 'selected' : ''}>Dummy</option></select></div><div class="field"><label for="admin-classification-key">Admin secret key</label><input id="admin-classification-key" name="secret_key" type="password" autocomplete="off" required maxlength="256"></div><input type="hidden" name="request_id" value="${requestId()}"><div class="form-message" role="alert"></div><button class="btn btn-primary" type="submit">Save classification</button></form><p class="fineprint">Current referral preview: ${previewType === 'special' ? 'Special seminar image' : 'Standard Mom’s Touch image'}. The special preview uses this member’s existing referral code.</p><div class="admin-member-actions"><button class="btn btn-outline" type="button" data-action="admin-set-referral-preview" data-preview-type="standard" data-id="${esc(id)}" ${previewType === 'standard' ? 'disabled' : ''}>Assign Standard Preview</button><button class="btn btn-primary" type="button" data-action="admin-set-referral-preview" data-preview-type="special" data-id="${esc(id)}" ${previewType === 'special' ? 'disabled' : ''}>${previewType === 'special' ? 'Special Link Assigned' : 'Grant Special Link'} ${I('arrow')}</button></div><form id="admin-label-form" data-id="${esc(id)}"><div class="field"><label for="admin-member-label">Member label</label><input id="admin-member-label" name="label" type="text" value="${esc(label)}" maxlength="80" autocomplete="off" placeholder="Type a label"><small>This label appears in the member details header. Leave blank to remove it.</small></div><div class="form-message" role="alert"></div><button class="btn btn-outline" type="submit">Save member label</button></form>`);
}
function adminRequests(d, r) {
  const title = r.tab === 'deposits' ? 'Deposit requests' : r.tab === 'withdrawals' ? 'Withdrawal requests' : 'All wallet requests';
  return adminHeading(title, 'Review requests before balances are finalized.') + `<div class="admin-request-filters" aria-label="Request status">${['pending', 'approved', 'rejected', 'all'].map(status => `<a href="${adminLink(r.tab, {
    status
  })}" class="filter-chip ${r.status === status ? 'active' : ''}" ${r.status === status ? 'aria-current="page"' : ''}>${status === 'all' ? 'All requests' : approvalStatus(status)}</a>`).join('')}<button class="btn-link" data-action="admin-refresh">Refresh ${I('clock')}</button></div>${adminRequestTable(d.items)}${adminPager(d, r)}`;
}
const adminActionNames = {
  funds_sent: 'Funds sent',
  plan_assigned: 'Plan assigned',
  plan_stopped: 'Investment plan stopped',
  plan_upgraded: 'Investment plan upgraded',
  deposit_approved: 'Deposit approved',
  withdrawal_approved: 'Withdrawal approved',
  request_rejected: 'Request rejected',
  member_classified: 'Member classification updated',
  referral_preview_assigned: 'Referral preview assigned',
  member_label_updated: 'Member label updated',
  home_screen_bonus_granted: 'Home Screen bonus granted',
  home_screen_bonus_marked_claimed: 'Home Screen bonus marked claimed',
  member_agreement_link_updated: 'Agreement link updated',
  certificate_issued: 'Certificate uploaded'
};
function adminAudit(d) {
  return adminHeading('Every action, accounted for.', 'An audit trail of approvals, rejections, wallet credits, plan assignments, and member labels.') + `<section class="panel admin-table"><div class="table-wrap"><table><thead><tr><th>Action</th><th>Member</th><th>Amount</th><th>Administrator</th><th>Reason / note</th><th>Date</th></tr></thead><tbody>${d.items.length ? d.items.map(a => {
    var _a$metadata, _a$user, _a$user2, _a$actor;
    return `<tr><td data-label="Action"><strong>${esc(adminActionNames[a.action] || a.action)}</strong><small>${esc(a.reference)}</small>${(_a$metadata = a.metadata) !== null && _a$metadata !== void 0 && _a$metadata.plan_name ? `<small>${esc(a.metadata.plan_name)}</small>` : ''}</td><td data-label="Member">${esc(((_a$user = a.user) === null || _a$user === void 0 ? void 0 : _a$user.name) || 'Member')}<small>${esc(((_a$user2 = a.user) === null || _a$user2 === void 0 ? void 0 : _a$user2.email) || '')}</small></td><td data-label="Amount">${cash(a.amount)}</td><td data-label="Administrator">${esc(((_a$actor = a.actor) === null || _a$actor === void 0 ? void 0 : _a$actor.name) || 'Admin')}</td><td data-label="Note">${esc(a.note)}</td><td data-label="Date">${portalDate(a.created_at)}</td></tr>`;
  }).join('') : '<tr><td colspan="6" class="workflow-empty">No admin actions yet. Completed actions will appear here automatically.</td></tr>'}</tbody></table></div></section>${adminPager(d)}`;
}
function cachedAdminMember(id) {
  for (const result of adminPageCache.values()) {
    var _result$data7;
    if ((_result$data7 = result.data) !== null && _result$data7 !== void 0 && _result$data7.user && String(result.data.user.id) === String(id)) return result.data;
  }
  throw new Error('Open the member’s profile before choosing this action.');
}
function cachedAdminRequest(id) {
  for (const result of adminPageCache.values()) {
    var _d$wallet_requests;
    const d = result.data;
    if (!d) continue;
    const rows = d.requests || ((_d$wallet_requests = d.wallet_requests) === null || _d$wallet_requests === void 0 ? void 0 : _d$wallet_requests.map(r => ({
      ...r,
      user: d.user
    }))) || d.items || [];
    const record = rows.find(r => String(r.id) === String(id) && r.type);
    if (record) return record;
  }
  throw new Error('Refresh the request list and try again.');
}
function openAdminSend(id, type) {
  if (!isPortalAdmin()) return;
  if (!adminFinancialEnabled()) {
    toast('Wallet operations are disabled.');
    return;
  }
  const account = cachedAdminMember(id),
    u = account.user;
  const plan = plans[0];
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · ${type === 'plan' ? 'PLAN ASSIGNMENT' : 'WALLET CREDIT'}</div><h2 id="dialog-title">${type === 'plan' ? 'Assign a plan' : 'Send funds'}</h2><p>Recipient: <strong>${esc(u.name)}</strong><br>${esc(u.email)}</p><form id="admin-money-form" data-kind="${type}" data-member="${esc(id)}" data-request-id="${requestId()}"><div class="admin-form-fields">${type === 'plan' ? `<div class="field"><label for="admin-plan">Package / plan</label><select name="plan" id="admin-plan">${plans.map(p => `<option value="${p.id}">${p.name} · ${adminPlanAmountRange(p)}</option>`).join('')}</select></div>` : ''}<div class="field"><label for="admin-amount">${type === 'plan' ? 'Plan principal' : 'Wallet credit'} in PHP</label><input id="admin-amount" name="amount" type="text" inputmode="decimal" maxlength="12" required placeholder="5000.00" ${type === 'plan' ? `value="${plan.min / 100}"` : ''}><p class="field-hint">Enter an amount from 100 to 1,000,000 pesos; commas are added automatically.</p></div><div class="field"><label for="admin-note">Reason for this action</label><textarea id="admin-note" name="note" required minlength="3" maxlength="500" rows="3" placeholder="A short note for the activity log"></textarea></div><p class="admin-form-notice">${type === 'plan' ? 'This adds an admin-funded plan to the member’s account. The member’s available wallet balance is not charged.' : 'This credits the member’s internal wallet balance.'} No real bank or e-wallet payment is sent.</p><button class="btn btn-primary" type="submit">Review ${type === 'plan' ? 'plan assignment' : 'wallet credit'} ${I('arrow')}</button></div><div id="admin-operation-review" hidden></div><div class="form-message" role="alert"></div></form>`);
}
function openAdminHomeScreenBonus(id) {
  if (!isPortalAdmin()) return;
  if (!adminFinancialEnabled()) {
    toast('Wallet operations are disabled.');
    return;
  }
  const account = cachedAdminMember(id),
    user = account.user;
  if (user.home_screen_bonus_claimed) {
    toast('This member has already claimed the Home Screen bonus.');
    return;
  }
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · MEMBER BONUS</div><h2 id="dialog-title">Grant the ₱200 Home Screen bonus?</h2><p>Recipient: <strong>${esc(user.name)}</strong><br>${esc(user.email)}</p><p>This credits ₱200 to the member’s wallet, records the promotion as claimed, and prevents another Home Screen bonus claim. The action is recorded in the admin activity log.</p><p class="admin-form-notice">No real bank or e-wallet payment is sent.</p><button class="btn btn-primary" type="button" data-action="admin-confirm-home-screen-bonus" data-id="${esc(id)}">Confirm ₱200 bonus ${I('check')}</button>`);
}
function openAdminMarkHomeScreenBonus(userId, transactionId) {
  var _account$transactions;
  if (!isPortalAdmin()) return;
  const account = cachedAdminMember(userId),
    user = account.user;
  const transaction = (_account$transactions = account.transactions) === null || _account$transactions === void 0 ? void 0 : _account$transactions.find(item => String(item.id) === String(transactionId));
  if (!transaction || transaction.type !== 'deposit' || Number(transaction.amount) !== 20000 || transaction.description !== 'Funds sent by admin') throw new Error('Only an existing ₱200 transfer sent by an administrator can be marked.');
  if (user.home_screen_bonus_claimed) {
    toast('This member has already claimed the Home Screen bonus.');
    return;
  }
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · BONUS RECONCILIATION</div><h2 id="dialog-title">Mark this transfer as the bonus?</h2><p>Recipient: <strong>${esc(user.name)}</strong><br>Transfer: <strong>₱200.00</strong></p><p>This links the existing funds transfer to the Home Screen promotion and prevents another claim. It will not credit the wallet again.</p><button class="btn btn-primary" type="button" data-action="admin-confirm-mark-home-screen-bonus" data-user-id="${esc(userId)}" data-transaction-id="${esc(transactionId)}">Mark as bonus claimed ${I('check')}</button>`);
}
function openAdminStopPlan(userId, allocationId) {
  if (!isPortalAdmin()) return;
  const account = cachedAdminMember(userId),
    u = account.user;
  const allocation = (account.investments || []).find(inv => String(inv.allocation_id) === String(allocationId));
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · STOP ACTIVE PLAN</div><h2 id="dialog-title">Stop ${esc((allocation === null || allocation === void 0 ? void 0 : allocation.name) || 'this plan')}?</h2><p>Member: <strong>${esc(u.name)}</strong><br>Principal: <strong>${allocation ? cash(allocation.amount) : 'Not available'}</strong></p><form id="admin-stop-plan-form" data-user-id="${esc(userId)}" data-allocation-id="${esc(allocationId)}"><div class="field"><label for="admin-stop-plan-reason">Reason for stopping this plan</label><textarea id="admin-stop-plan-reason" name="reason" required minlength="3" maxlength="500" rows="3" placeholder="Upgrade or other reason"></textarea></div><p class="admin-form-notice">The plan will become stopped. Existing interest history and total earnings will remain. The principal will not be returned to the available wallet balance.</p><div class="form-message" role="alert"></div><button class="btn btn-primary" type="submit">Stop plan ${I('arrow')}</button></form>`);
}
function adminPlanAmountRange(plan) {
  return plan.max === null ? `${cash(plan.min)} and above` : `${cash(plan.min)}–${cash(plan.max)}`;
}
function adminUpgradeAmountHint(plan, currentAmount) {
  return `${plan.name} amount range is ${adminPlanAmountRange(plan)}. New amount must exceed the current principal of ${cash(currentAmount)}. Commas and an optional ₱ sign are accepted.`;
}
function validateAdminUpgrade(form, data) {
  const plan = plans.find(item => item.id === data.plan);
  if (!plan) throw new Error('Choose a valid plan.');
  const amount = moneyCents(String(data.amount).replace(/[₱,\s]/g, ''));
  const currentAmount = Number(form.dataset.currentAmount) || 0;
  if (amount < plan.min || plan.max !== null && amount > plan.max) throw new Error(`${plan.name} amount must be ${adminPlanAmountRange(plan)}.`);
  if (amount <= currentAmount) throw new Error(`The new amount must exceed the current principal of ${cash(currentAmount)}.`);
}
function openAdminUpgradePlan(userId, allocationId) {
  if (!isPortalAdmin()) return;
  const account = cachedAdminMember(userId),
    u = account.user;
  const allocation = (account.investments || []).find(inv => String(inv.allocation_id) === String(allocationId));
  const currentAmount = (allocation === null || allocation === void 0 ? void 0 : allocation.amount) || 0;
  const selectedPlan = plans.find(plan => plan.id === (allocation === null || allocation === void 0 ? void 0 : allocation.plan)) || plans[0];
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · UPGRADE ACTIVE PLAN</div><h2 id="dialog-title">Upgrade ${esc((allocation === null || allocation === void 0 ? void 0 : allocation.name) || 'plan')}</h2><p>Member: <strong>${esc(u.name)}</strong><br>Current amount: <strong>${allocation ? cash(allocation.amount) : 'Not available'}</strong></p><form id="admin-upgrade-plan-form" data-user-id="${esc(userId)}" data-allocation-id="${esc(allocationId)}" data-current-amount="${currentAmount}"><div class="field"><label for="admin-upgrade-plan">Selected plan</label><select id="admin-upgrade-plan" name="plan" required>${plans.map(p => `<option value="${p.id}" ${(allocation === null || allocation === void 0 ? void 0 : allocation.plan) === p.id ? 'selected' : ''}>${p.name} · ${rateLabel(p.rateBps)} daily</option>`).join('')}</select></div><div class="field"><label for="admin-upgrade-amount">New principal amount in PHP</label><input id="admin-upgrade-amount" name="amount" type="text" inputmode="decimal" required placeholder="e.g. 7,000.00"><small id="admin-upgrade-amount-hint">${selectedPlan ? adminUpgradeAmountHint(selectedPlan, currentAmount) : 'Choose a valid plan.'}</small></div><div class="field"><label for="admin-upgrade-reason">Reason for upgrade</label><textarea id="admin-upgrade-reason" name="reason" required minlength="3" maxlength="500" rows="3" placeholder="Upgrade reason"></textarea></div><p class="admin-form-notice">The old plan will become stopped. The new plan will become active with the higher amount. Previous interest history and earnings will remain intact.</p><div class="form-message" role="alert"></div><button class="btn btn-primary" type="submit">Upgrade plan ${I('arrow')}</button></form>`);
}
function openAdminCertificate(id) {
  var _plans$;
  if (!isPortalAdmin()) return;
  const account = cachedAdminMember(id),
    u = account.user,
    plans = account.investments || [];
  const today = new Date().toISOString().slice(0, 10);
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · INVESTMENT CERTIFICATE</div><h2 id="dialog-title">Upload Certificate</h2><p>Member: <strong>${esc(u.name)}</strong></p><form id="admin-certificate-form" data-member="${esc(id)}"><div class="field"><label for="admin-certificate-file">Certificate file</label><input id="admin-certificate-file" name="certificate" type="file" required accept=".jpg,.jpeg,.png,.webp,.pdf,application/pdf,image/jpeg,image/png,image/webp"><small>JPG, PNG, WEBP, or PDF · maximum 10 MB.</small></div><div class="field"><label for="admin-certificate-holder">Certificate holder</label><input id="admin-certificate-holder" name="holder_name" value="${esc(u.name)}" required maxlength="120"></div><div class="field"><label for="admin-certificate-number">Certificate number</label><input id="admin-certificate-number" name="certificate_number" value="MT-" required maxlength="80" placeholder="MT-0038419"></div><div class="field"><label for="admin-certificate-plan">Selected plan</label><input id="admin-certificate-plan" name="plan_name" value="${esc(((_plans$ = plans[0]) === null || _plans$ === void 0 ? void 0 : _plans$.name) || '')}" required maxlength="120" placeholder="Mom’s Select"></div><div class="field"><label for="admin-certificate-date">Date indicated</label><input id="admin-certificate-date" name="indicated_date" type="date" value="${today}" required></div><div class="field"><label for="admin-certificate-sender">Sender name</label><input id="admin-certificate-sender" name="sender_name" value="Francis" required maxlength="80"></div><p class="admin-form-notice">The certificate will be saved to this member's profile. They can view or download it by opening My Certificate.</p><div class="form-message" role="alert"></div><button class="btn btn-primary" type="submit">Upload Certificate ${I('arrow')}</button></form>`);
}
function openAdminAgreement(id) {
  if (!isPortalAdmin()) return;
  const u = cachedAdminMember(id).user;
  const currentUrl = u.contract_agreement_url || '';
  openModal(`<div class="eyebrow admin-modal-eyebrow">ADMIN · MEMBER AGREEMENT</div><h2 id="dialog-title">Upload Agreement</h2><p>Paste a Google Drive or Google Docs share link for <strong>${esc(u.name)}</strong>.</p><form id="admin-agreement-form" data-member="${esc(id)}"><div class="field"><label for="admin-agreement-url">Google Drive link</label><input id="admin-agreement-url" name="contract_agreement_url" type="url" value="${esc(currentUrl)}" required maxlength="2048" placeholder="https://drive.google.com/file/d/..."><small>Make sure the member has permission to open the document.</small></div><div class="form-message" role="alert"></div><button class="btn btn-primary" type="submit">Save agreement link ${I('arrow')}</button></form>`);
}
function showAdminMoneyReview(form, data) {
  const amount = moneyCents(data.amount),
    kind = form.dataset.kind,
    p = plans.find(x => x.id === data.plan),
    account = cachedAdminMember(form.dataset.member);
  if (amount < 10000 || amount > 100000000) throw new Error('Enter an amount between ₱100 and ₱1,000,000.');
  if (kind === 'plan' && (!p || amount < p.min || p.max !== null && amount > p.max)) throw new Error(`This plan amount must be ${p ? adminPlanAmountRange(p) : 'within a valid plan range'}.`);
  if (data.note.trim().length < 3) throw new Error('Enter a reason of at least 3 characters.');
  form.querySelector('.admin-form-fields').hidden = true;
  const review = form.querySelector('#admin-operation-review');
  review.hidden = false;
  form.dataset.stage = 'confirm';
  review.innerHTML = `<h3 tabindex="-1">Check the details before confirming.</h3><dl class="admin-confirm-details"><div><dt>Member</dt><dd>${esc(account.user.name)}</dd></div><div><dt>${kind === 'plan' ? 'Plan principal' : 'Wallet credit'}</dt><dd>${cash(amount)}</dd></div>${kind === 'plan' ? `<div><dt>Plan</dt><dd>${esc(p.name)}</dd></div><div><dt>Rate and term</dt><dd>${rateLabel(p.rateBps)} daily · ${p.days} days</dd></div><div><dt>Daily interest</dt><dd>${cash(dailyInterestCents(amount, p.rateBps))}</dd></div>` : ''}<div><dt>Reason</dt><dd>${esc(data.note.trim())}</dd></div></dl><p class="admin-form-notice">This creates an internal ledger record. Confirm only after checking the member and amount.</p><button type="button" class="btn btn-outline" data-action="admin-edit-operation">${I('back')}Go back and edit</button><button class="btn btn-dark" type="submit">Confirm ${kind === 'plan' ? 'plan assignment' : 'wallet credit'} ${I('check')}</button>`;
  review.querySelector('h3').focus();
}
function restoreAdminMoneyForm(form) {
  form.dataset.stage = 'edit';
  form.querySelector('.admin-form-fields').hidden = false;
  form.querySelector('#admin-operation-review').hidden = true;
}
function openAdminReview(id) {
  if (!isPortalAdmin()) return;
  const r = cachedAdminRequest(id);
  if (!r) throw new Error('Request not found.');
  const destination = r.withdrawal_destination;
  const payoutDetails = r.type === 'withdraw' ? `<div><dt>Withdrawal account</dt><dd>${destination ? `${destination.type === 'e_wallet' ? 'E-wallet' : 'Bank'} · ${esc(destination.provider)}<small>${esc(destination.account_holder)} · ${esc(destination.account_number)}</small>` : 'No payout details were saved with this request.'}</dd></div>` : '';
  openModal(`<div class="eyebrow admin-modal-eyebrow">${esc(r.reference)}</div><h2 id="dialog-title">${r.type === 'deposit' ? 'Deposit' : 'Withdrawal'} request</h2><dl class="admin-confirm-details"><div><dt>Member</dt><dd>${esc(r.user.name)}<small>${esc(r.user.email)}</small></dd></div><div><dt>Amount</dt><dd>${cash(r.amount)}</dd></div><div><dt>Submitted</dt><dd>${portalDate(r.created_at)}</dd></div>${payoutDetails}<div><dt>Status</dt><dd>${statusBadge(r.status)}</dd></div><div><dt>Member note</dt><dd>${esc(r.member_note || 'No note provided')}</dd></div></dl>${r.status === 'pending' && adminFinancialEnabled() ? `<form id="admin-review-form" data-id="${esc(id)}"><div class="field"><label for="admin-decision">Your decision</label><select name="decision" id="admin-decision" required><option value="">Select a decision</option><option value="approve">Approve this request</option><option value="reject">Reject this request</option></select></div><div class="field"><label for="admin-review-note">Review note (visible to the member)</label><textarea id="admin-review-note" name="note" rows="3" required minlength="3" maxlength="500" placeholder="Explain your decision briefly"></textarea></div><p class="admin-form-notice">${r.type === 'deposit' ? 'Approving credits the internal wallet. Rejecting leaves the balance unchanged.' : 'The amount is already reserved. Approval completes the withdrawal record; rejection returns it to the available balance.'} No real payment is processed.</p><div class="form-message" role="alert"></div><button type="submit" class="btn btn-primary">Confirm decision ${I('check')}</button></form>` : `<p class="admin-form-notice">${esc(r.review_note || 'Wallet operations are disabled.')}</p><button class="btn btn-outline" data-action="close">Close</button>`}`);
}
function adminOperationReceipt(title, message, amount, recipient) {
  openModal(`<div class="admin-receipt-icon">${I('check')}</div><h2 id="dialog-title">${esc(title)}</h2><p>${esc(message)}</p>${amount ? `<dl class="admin-confirm-details"><div><dt>Amount</dt><dd>${cash(amount)}</dd></div><div><dt>Member</dt><dd>${esc(recipient)}</dd></div></dl>` : ''}<p class="admin-form-notice">The action is recorded in the activity log. No real payment was sent.</p><button class="btn btn-dark" data-action="close">Done ${I('check')}</button>`);
}
document.addEventListener('click', async e => {
  const control = e.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;
  if (!action.startsWith('admin-')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!isPortalAdmin()) return;
  try {
    if (action === 'admin-home') {
      closeModal();
      go('admin');
    }
    if (action === 'admin-refresh') {
      clearAdminCache();
      render();
    }
    if (action === 'admin-backup') {
      if (!window.confirm('This backup contains all database records, including password hashes and tokens, plus stored files. Keep it secure. Download now?')) return;
      window.location.assign('/portal/admin/backup');
      return;
    }
    if (action === 'admin-send-funds') openAdminSend(control.dataset.id, 'funds');
    if (action === 'admin-send-plan') openAdminSend(control.dataset.id, 'plan');
    if (action === 'admin-grant-home-screen-bonus') openAdminHomeScreenBonus(control.dataset.id);
    if (action === 'admin-mark-home-screen-bonus') openAdminMarkHomeScreenBonus(control.dataset.id, control.dataset.transactionId);
    if (action === 'admin-confirm-mark-home-screen-bonus') {
      control.disabled = true;
      const userId = control.dataset.userId,
        transactionId = control.dataset.transactionId;
      const user = cachedAdminMember(userId).user;
      try {
        const result = await api('admin/users/' + encodeURIComponent(userId) + '/transactions/' + encodeURIComponent(transactionId) + '/mark-home-screen-bonus', 'POST');
        clearAdminCache();
        closeModal();
        render();
        if (result.marked) adminOperationReceipt('Bonus marked as claimed.', `The existing ₱200 transfer for ${user.name} is linked to the Home Screen bonus. No additional funds were added.`, 0, user.name);else toast(result.message);
      } finally {
        control.disabled = false;
      }
    }
    if (action === 'admin-confirm-home-screen-bonus') {
      control.disabled = true;
      const account = cachedAdminMember(control.dataset.id),
        user = account.user;
      try {
        const result = await api('admin/users/' + encodeURIComponent(control.dataset.id) + '/home-screen-bonus', 'POST');
        clearAdminCache();
        closeModal();
        render();
        if (result.granted) adminOperationReceipt('₱200 bonus granted.', `${result.message} ${result.notification_queued ? 'A phone notification was queued.' : 'No phone notification was queued; the member can see the credit in wallet activity.'}`, 20000, user.name);else toast(result.message);
      } finally {
        control.disabled = false;
      }
    }
    if (action === 'admin-upload-agreement') openAdminAgreement(control.dataset.id);
    if (action === 'admin-stop-plan') openAdminStopPlan(control.dataset.userId, control.dataset.allocationId);
    if (action === 'admin-upgrade-plan') openAdminUpgradePlan(control.dataset.userId, control.dataset.allocationId);
    if (action === 'admin-send-certificate') openAdminCertificate(control.dataset.id);
    if (action === 'admin-review') openAdminReview(control.dataset.id);
    if (action === 'admin-toggle-member-section') {
      const detail = control.closest('.admin-member-detail'),
        panel = detail && document.getElementById(control.getAttribute('aria-controls'));
      if (!detail || !panel || !detail.contains(panel)) return;
      detail.querySelectorAll('.admin-member-section-panel').forEach(section => section.hidden = true);
      detail.querySelectorAll('.admin-member-section-button').forEach(button => button.setAttribute('aria-expanded', 'false'));
      control.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
    }
    if (action === 'admin-member-request-filter') {
      const group = control.closest('[data-request-group]'),
        status = control.dataset.status;
      if (!group || !['pending', 'approved'].includes(status)) return;
      group.parentElement.querySelectorAll('[data-request-status-panel]').forEach(panel => {
        panel.hidden = panel.dataset.requestStatusPanel !== status;
      });
      group.querySelectorAll('[data-action="admin-member-request-filter"]').forEach(button => {
        const active = button === control;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }
    if (action === 'admin-copy-referral') {
      var _navigator$clipboard;
      const code = control.dataset.referralCode;
      if (!code) throw new Error('This member does not have a referral link.');
      if (!((_navigator$clipboard = navigator.clipboard) !== null && _navigator$clipboard !== void 0 && _navigator$clipboard.writeText)) throw new Error('Clipboard access is unavailable in this browser.');
      const link = control.dataset.previewType === 'special' ? specialReferralUrl(code) : referralUrl(code);
      await navigator.clipboard.writeText(link);
      toast('Member referral link copied.');
    }
    if (action === 'admin-set-referral-preview') {
      const userId = control.dataset.id,
        previewType = control.dataset.previewType;
      if (!userId || !['standard', 'special'].includes(previewType)) throw new Error('Choose a valid referral preview for this member.');
      control.disabled = true;
      try {
        const result = await api('admin/users/' + encodeURIComponent(userId) + '/referral-preview', 'POST', {
          preview_type: previewType
        });
        clearAdminCache();
        closeModal();
        render();
        toast(result.message);
      } finally {
        control.disabled = false;
      }
    }
    if (action === 'admin-edit-operation') {
      const form = control.closest('form');
      restoreAdminMoneyForm(form);
      form.querySelector('[name=amount]').focus();
    }
  } catch (err) {
    toast(err.message);
  }
}, true);
document.addEventListener('click', event => {
  const name = event.target.closest('a[data-member-classify]');
  if (!name || !isPortalAdmin() || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.detail === 0) return;
  event.preventDefault();
  if (event.detail === 1) {
    clearTimeout(adminMemberNameClickTimer);
    adminMemberNameClickTimer = setTimeout(() => {
      location.hash = name.hash.slice(1);
      adminMemberNameClickTimer = undefined;
    }, 300);
  } else if (event.detail === 2) {
    clearTimeout(adminMemberNameClickTimer);
    adminMemberNameClickTimer = undefined;
  }
}, true);
document.addEventListener('dblclick', event => {
  const name = event.target.closest('[data-member-classify]');
  if (!name || !isPortalAdmin()) return;
  event.preventDefault();
  openAdminClassification(name.dataset.memberClassify);
});
document.addEventListener('submit', async e => {
  const form = e.target;
  if (form.id === 'admin-search-form') {
    e.preventDefault();
    e.stopImmediatePropagation();
    const r = adminRoute();
    location.hash = adminLink('members', {
      search: form.elements.search.value.trim(),
      account_type: r.accountType
    }).slice(1);
    return;
  }
  if (!['admin-money-form', 'admin-review-form', 'admin-classify-form', 'admin-label-form', 'admin-certificate-form', 'admin-agreement-form', 'admin-stop-plan-form', 'admin-upgrade-plan-form'].includes(form.id)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!isPortalAdmin() || isLoading) return;
  const data = Object.fromEntries(new FormData(form));
  if (typeof data.amount === 'string') data.amount = data.amount.replace(/,/g, '');
  try {
    if (form.id === 'admin-money-form' && form.dataset.stage !== 'confirm') {
      showAdminMoneyReview(form, data);
      return;
    }
    if (form.id === 'admin-upgrade-plan-form') validateAdminUpgrade(form, data);
    isLoading = true;
    form.querySelectorAll('button[type=submit]').forEach(b => b.disabled = true);
    if (form.id === 'admin-label-form') {
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.id) + '/label', 'POST', {
        label: data.label
      });
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-certificate-form') {
      const formData = new FormData(form);
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.member) + '/certificates', 'POST', formData);
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-agreement-form') {
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.member) + '/contract-agreement', 'POST', data);
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-stop-plan-form') {
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.userId) + '/plans/' + encodeURIComponent(form.dataset.allocationId) + '/stop', 'POST', data);
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-upgrade-plan-form') {
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.userId) + '/plans/' + encodeURIComponent(form.dataset.allocationId) + '/upgrade', 'POST', data);
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-classify-form') {
      const result = await api('admin/users/' + encodeURIComponent(form.dataset.id) + '/classification', 'POST', data);
      clearAdminCache();
      closeModal();
      render();
      toast(result.message);
    } else if (form.id === 'admin-money-form') {
      const account = cachedAdminMember(form.dataset.member),
        kind = form.dataset.kind,
        amount = moneyCents(data.amount),
        result = await api('admin/users/' + encodeURIComponent(form.dataset.member) + '/' + (kind === 'plan' ? 'plans' : 'funds'), 'POST', {
          ...data,
          request_id: form.dataset.requestId
        });
      clearAdminCache();
      closeModal();
      render();
      const notice = result.notification_queued === true ? 'A phone notification was queued. Delivery depends on the queue worker and the member’s device settings.' : result.notification_queued === false ? 'No phone notification was queued. Check the member’s notification subscription and VAPID configuration.' : 'This action was already processed; no new phone notification was queued.';
      adminOperationReceipt(kind === 'plan' ? 'Plan assigned.' : 'Funds sent.', `${kind === 'plan' ? 'The member’s plan is active.' : 'The member’s internal wallet was credited.'} ${notice}`, amount, account.user.name);
    } else {
      const request = cachedAdminRequest(form.dataset.id);
      await api('admin/requests/' + encodeURIComponent(form.dataset.id) + '/review', 'POST', data);
      clearAdminCache();
      closeModal();
      render();
      adminOperationReceipt(data.decision === 'approve' ? 'Request approved.' : 'Request rejected.', 'The member can see the decision and your review note.', request.amount, request.user.name);
    }
  } catch (err) {
    if (form.id === 'admin-money-form' && form.dataset.stage === 'confirm') restoreAdminMoneyForm(form);
    errorIn(form, err.message);
  } finally {
    isLoading = false;
    form.querySelectorAll('button[type=submit]').forEach(b => b.disabled = false);
  }
}, true);
window.addEventListener('hashchange', clearAdminCache);
let adminPresenceRefreshInFlight = false;
window.setInterval(async () => {
  var _adminPageCache$get;
  const r = adminRoute();
  if (document.hidden || route() !== 'admin' || !isPortalAdmin() || currentModal || isLoading) return;
  refreshAdminNotificationStats(true);
  if (r.tab !== 'members' || r.user || adminPresenceRefreshInFlight) return;
  const key = adminResource(r);
  if (!((_adminPageCache$get = adminPageCache.get(key)) !== null && _adminPageCache$get !== void 0 && _adminPageCache$get.data)) return;
  const actor = state.user.id;
  adminPresenceRefreshInFlight = true;
  try {
    const data = await api('admin/' + key);
    if (!isPortalAdmin() || state.user.id !== actor) return;
    adminPageCache.set(key, {
      data
    });
    if (route() === 'admin' && adminResource() === key) render();
  } catch (error) {
    console.error('Admin member presence refresh failed.', error);
  } finally {
    adminPresenceRefreshInFlight = false;
  }
}, 30000);
document.addEventListener('change', event => {
  if (event.target.id === 'admin-upgrade-plan') {
    const form = event.target.form;
    const plan = plans.find(v => v.id === event.target.value);
    const hint = form && form.querySelector('#admin-upgrade-amount-hint');
    if (plan && hint) hint.textContent = adminUpgradeAmountHint(plan, Number(form.dataset.currentAmount) || 0);
  }
  if (event.target.id === 'admin-plan') {
    const p = plans.find(v => v.id === event.target.value);
    const amount = document.getElementById('admin-amount');
    const cents = moneyCents(amount.value);
    if (p && (cents < p.min || p.max !== null && cents > p.max)) amount.value = String(p.min / 100);
  }
});
