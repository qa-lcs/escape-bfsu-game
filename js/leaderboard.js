(() => {
  'use strict';

  const config = window.BFSU_SUPABASE_CONFIG;
  const SESSION_KEY = 'bfsu_account_session_v1';
  const SUPABASE_URL = String(config?.url || '').replace(/\/+$/, '');
  const API_KEY = String(config?.publishableKey || '');
  const $ = (id) => document.getElementById(id);

  let els = null;
  let session = null;
  let profile = null;
  let authMode = 'login';
  let authBusy = false;
  let renameBusy = false;
  let inviteBusy = false;
  let realModeBusy = false;
  let leaderboardMode = 'normal';
  let leaderboardRequestId = 0;
  let pendingRun = null;
  let resultState = null;

  function formatScore(value) {
    const number = Number(value || 0);
    return Number.isFinite(number) ? Math.round(number).toLocaleString('zh-CN') : '0';
  }

  function formatRunTime(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds || 0)));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function isValidNickname(nickname) {
    return /^[\p{L}\p{N}·]{2,16}$/u.test(nickname);
  }

  function mapAuthError(error) {
    const message = String(error?.message || error || '');
    if (/invalid login credentials/i.test(message)) return '邮箱或密码错误。';
    if (/email not confirmed/i.test(message)) return '请先打开邮箱里的验证邮件，再回来登录。';
    if (/user already registered|already been registered/i.test(message)) return '该邮箱已经注册，请直接登录。';
    if (/password.*(6|six)|weak password/i.test(message)) return '密码至少需要 6 位。';
    if (/rate limit|too many/i.test(message)) return '操作太频繁，请稍等一会儿再试。';
    if (/database error saving new user/i.test(message)) return '这个昵称已经被使用，请换一个昵称。';
    if (/duplicate key|unique constraint|profiles_nickname/i.test(message)) return '这个昵称已经被使用，请换一个昵称。';
    if (/invalid email/i.test(message)) return '请输入正确的邮箱地址。';
    if (/real_mode_locked/i.test(message)) return '请先输入有效邀请码解锁真实模式。';
    if (/network|failed to fetch|load failed/i.test(message)) return '网络连接失败，请稍后重试。';
    return '操作失败，请稍后重试。';
  }

  function normalizeSession(data) {
    if (!data?.access_token || !data?.refresh_token) return null;
    return {
      ...data,
      expires_at: Number(data.expires_at || (Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600)))
    };
  }

  function saveSession() {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch (error) { /* storage may be unavailable */ }
  }

  function clearSession() {
    session = null;
    profile = null;
    saveSession();
  }

  async function apiRequest(path, options = {}) {
    const token = options.token || session?.access_token || API_KEY;
    const headers = {
      apikey: API_KEY,
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(options.headers || {})
    };
    const init = { method: options.method || 'GET', headers };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }
    let response;
    try {
      response = await fetch(SUPABASE_URL + path, init);
    } catch (error) {
      const networkError = new Error('NETWORK_ERROR');
      networkError.cause = error;
      throw networkError;
    }
    const text = await response.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (error) { data = text; }
    }
    if (!response.ok) {
      const message = typeof data === 'string'
        ? data
        : (data?.msg || data?.message || data?.error_description || data?.error || ('HTTP_' + response.status));
      const apiError = new Error(message);
      apiError.status = response.status;
      apiError.data = data;
      throw apiError;
    }
    return data;
  }

  async function refreshSession() {
    if (!session?.refresh_token) throw new Error('NO_REFRESH_TOKEN');
    const data = await apiRequest('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      token: API_KEY,
      body: { refresh_token: session.refresh_token }
    });
    const next = normalizeSession(data);
    if (!next) throw new Error('INVALID_REFRESH_RESPONSE');
    session = next;
    saveSession();
    return session;
  }

  async function ensureFreshSession() {
    if (!session) return null;
    const expiresAt = Number(session.expires_at || 0);
    if (expiresAt && expiresAt * 1000 < Date.now() + 60000) await refreshSession();
    return session;
  }

  async function authenticatedRequest(path, options = {}) {
    await ensureFreshSession();
    if (!session?.access_token) throw new Error('AUTH_REQUIRED');
    try {
      return await apiRequest(path, { ...options, token: session.access_token });
    } catch (error) {
      if (error?.status !== 401 || !session?.refresh_token) throw error;
      await refreshSession();
      return apiRequest(path, { ...options, token: session.access_token });
    }
  }

  async function fetchProfile(userId) {
    const rows = await authenticatedRequest(`/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=id,nickname,real_mode_unlocked,real_mode_enabled`);
    if (Array.isArray(rows) && rows[0]) return rows[0];
    return null;
  }

  async function restoreSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return;
      session = JSON.parse(raw);
      if (!session?.access_token || !session?.refresh_token) throw new Error('INVALID_STORED_SESSION');
      await ensureFreshSession();
      const user = await authenticatedRequest('/auth/v1/user');
      session.user = user;
      saveSession();
      profile = await fetchProfile(user.id);
      if (!profile) throw new Error('PROFILE_MISSING');
    } catch (error) {
      clearSession();
    }
  }

  async function nicknameAvailable(nickname) {
    const rows = await apiRequest(`/rest/v1/profiles?select=id&nickname=ilike.${encodeURIComponent(nickname)}&limit=1`, { token: API_KEY });
    return !Array.isArray(rows) || rows.length === 0;
  }

  async function redeemInviteCode(code) {
    return authenticatedRequest('/rest/v1/rpc/redeem_invite_code', {
      method: 'POST',
      body: { p_code: code }
    });
  }

  async function setRealModeRemote(enabled) {
    return authenticatedRequest('/rest/v1/rpc/set_real_mode', {
      method: 'POST',
      body: { p_enabled: !!enabled }
    });
  }

  async function renameProfile(nickname) {
    if (!profile || !session) throw new Error('AUTH_REQUIRED');
    if (!(await nicknameAvailable(nickname))) throw new Error('NICKNAME_TAKEN');
    const rows = await authenticatedRequest(`/rest/v1/profiles?id=eq.${encodeURIComponent(profile.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: { nickname, updated_at: new Date().toISOString() }
    });
    if (!Array.isArray(rows) || !rows[0]) throw new Error('RENAME_EMPTY');
    return rows[0];
  }

  async function signIn(email, password) {
    const data = await apiRequest('/auth/v1/token?grant_type=password', {
      method: 'POST',
      token: API_KEY,
      body: { email, password }
    });
    const next = normalizeSession(data);
    if (!next) throw new Error('登录失败，请检查邮箱和密码。');
    session = next;
    saveSession();
    const user = await authenticatedRequest('/auth/v1/user');
    session.user = user;
    saveSession();
    profile = await fetchProfile(user.id);
    if (!profile) throw new Error('账号资料尚未准备好，请稍后再试。');
    return { needsConfirmation: false };
  }

  async function register(email, password, nickname) {
    if (!(await nicknameAvailable(nickname))) {
      const error = new Error('NICKNAME_TAKEN');
      throw error;
    }
    const data = await apiRequest('/auth/v1/signup', {
      method: 'POST',
      token: API_KEY,
      body: { email, password, data: { nickname } }
    });
    const next = normalizeSession(data);
    if (!next) {
      return { needsConfirmation: true };
    }
    session = next;
    saveSession();
    const user = await authenticatedRequest('/auth/v1/user');
    session.user = user;
    saveSession();
    profile = await fetchProfile(user.id);
    if (!profile) throw new Error('账号资料尚未准备好，请稍后再试。');
    return { needsConfirmation: false };
  }

  async function signOut() {
    const token = session?.access_token;
    try {
      if (token) await apiRequest('/auth/v1/logout', { method: 'POST', token });
    } catch (error) { /* local sign-out should still complete */ }
    clearSession();
  }

  function setAuthMessage(message, type = '') {
    els.authMessage.textContent = message;
    els.authMessage.dataset.type = type;
  }

  function setRenameMessage(message, type = '') {
    if (!els?.renameMessage) return;
    els.renameMessage.textContent = message;
    els.renameMessage.dataset.type = type;
  }

  function setInviteMessage(message, type = '') {
    if (!els?.inviteMessage) return;
    els.inviteMessage.textContent = message;
    els.inviteMessage.dataset.type = type;
  }

  function setAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const registerMode = authMode === 'register';
    els.loginTab.classList.toggle('is-selected', !registerMode);
    els.loginTab.setAttribute('aria-selected', registerMode ? 'false' : 'true');
    els.registerTab.classList.toggle('is-selected', registerMode);
    els.registerTab.setAttribute('aria-selected', registerMode ? 'true' : 'false');
    els.authNicknameField.hidden = !registerMode;
    els.authNickname.required = registerMode;
    els.authPassword.autocomplete = registerMode ? 'new-password' : 'current-password';
    els.authSubmitLabel.textContent = registerMode ? '注册并绑定账号' : '登录账号';
    setAuthMessage('', '');
  }

  function setResultStatus(text, state = 'idle') {
    if (!els?.resultAccountStatus) return;
    els.resultAccountStatus.textContent = text;
    els.resultAccountRow.dataset.state = state;
    if (state === 'guest') {
      els.resultAccountBtn.textContent = '登录并上榜';
      els.resultAccountBtn.disabled = false;
    } else if (state === 'syncing') {
      els.resultAccountBtn.textContent = '正在上传';
      els.resultAccountBtn.disabled = true;
    } else if (state === 'error') {
      els.resultAccountBtn.textContent = '重试上传';
      els.resultAccountBtn.disabled = false;
    } else if (profile) {
      els.resultAccountBtn.textContent = '账号';
      els.resultAccountBtn.disabled = false;
    }
  }

  function refreshResultStatus() {
    if (!pendingRun || !resultState || resultState.runId !== pendingRun.runId) {
      if (profile) setResultStatus(`已绑定账号：${profile.nickname}`, 'account');
      else setResultStatus('游客模式 · 登录后自动上传本局成绩', 'guest');
      return;
    }
    setResultStatus(resultState.text, resultState.status);
  }

  function refreshAuthUI() {
    const loggedIn = !!profile;
    const nickname = profile?.nickname || '';
    els.introAccountStatus.textContent = loggedIn ? `已绑定账号：${nickname}` : '游客模式 · 登录后成绩可上榜';
    els.accountOpenBtn.textContent = loggedIn ? '账号' : '登录 / 注册';
    els.accountSignedOut.hidden = loggedIn;
    els.accountSignedIn.hidden = !loggedIn;
    if (loggedIn) {
      els.accountNickname.textContent = nickname;
      els.accountEmail.textContent = session?.user?.email || '';
      els.accountAvatar.textContent = nickname.slice(0, 1).toUpperCase();
      els.renameInput.value = nickname;
      const unlocked = !!profile.real_mode_unlocked;
      els.inviteForm.hidden = unlocked;
      els.inviteUnlocked.hidden = !unlocked;
      els.realModeRow.hidden = !unlocked;
      els.realModeToggle.checked = unlocked && !!profile.real_mode_enabled;
      if (!unlocked) els.inviteCodeInput.value = '';
    } else {
      setAuthMode(authMode);
      setAuthMessage('', '');
      els.renameInput.value = '';
      setRenameMessage('', '');
      els.inviteCodeInput.value = '';
      els.inviteForm.hidden = false;
      els.inviteUnlocked.hidden = true;
      els.realModeRow.hidden = true;
      els.realModeToggle.checked = false;
      setInviteMessage('', '');
    }
    refreshResultStatus();
    window.dispatchEvent(new CustomEvent('bfsu:real-mode-changed', {
      detail: { enabled: loggedIn && !!profile.real_mode_unlocked && !!profile.real_mode_enabled }
    }));
  }

  function openModal(overlay) {
    overlay.hidden = false;
    document.body.classList.add('social-modal-open');
  }

  function closeModal(overlay) {
    overlay.hidden = true;
    if (els.accountOverlay.hidden && els.leaderboardOverlay.hidden) {
      document.body.classList.remove('social-modal-open');
    }
  }

  function openAccountModal() {
    refreshAuthUI();
    setRenameMessage('', '');
    setInviteMessage('', '');
    openModal(els.accountOverlay);
    if (!profile) {
      setTimeout(() => (authMode === 'register' ? els.authNickname : els.authEmail).focus(), 60);
    }
  }

  function openLeaderboard(mode = 'normal') {
    leaderboardMode = mode === 'endless' ? 'endless' : 'normal';
    updateLeaderboardTabs();
    openModal(els.leaderboardOverlay);
    void loadLeaderboard(leaderboardMode);
  }

  function updateLeaderboardTabs() {
    els.leaderboardTabs.forEach((tab) => {
      const selected = tab.dataset.mode === leaderboardMode;
      tab.classList.toggle('is-selected', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
  }

  function createCell(className, text) {
    const cell = document.createElement('span');
    cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function renderLeaderboard(rows) {
    els.leaderboardRows.replaceChildren();
    if (!rows.length) {
      els.leaderboardTable.hidden = true;
      els.leaderboardStatus.hidden = false;
      els.leaderboardStatus.textContent = leaderboardMode === 'endless'
        ? '还没有无尽模式成绩，成为第一个上榜的人吧。'
        : '还没有限时模式成绩，登录后完成一局即可上榜。';
      return;
    }
    els.leaderboardStatus.hidden = true;
    els.leaderboardTable.hidden = false;
    const fragment = document.createDocumentFragment();
    rows.forEach((row) => {
      const rank = Number(row.rank || 0);
      const item = document.createElement('div');
      item.className = 'leaderboard-row';
      if (rank <= 3) item.classList.add('is-podium', 'is-rank-' + rank);
      if (profile && row.user_id === profile.id) item.classList.add('is-me');
      item.appendChild(createCell('leaderboard-rank', '#' + rank));
      const player = document.createElement('span');
      player.className = 'leaderboard-player';
      const name = document.createElement('strong');
      name.textContent = row.nickname || '玩家';
      const meta = document.createElement('small');
      meta.textContent = `LV.${row.level || 1}${row.victory ? ' · 已逃离' : ''}`;
      player.append(name, meta);
      item.appendChild(player);
      item.appendChild(createCell('leaderboard-score', formatScore(row.score)));
      item.appendChild(createCell('leaderboard-time', formatRunTime(row.survival_seconds)));
      item.appendChild(createCell('leaderboard-kills', String(row.kills ?? 0)));
      fragment.appendChild(item);
    });
    els.leaderboardRows.appendChild(fragment);
  }

  async function fetchLeaderboard(mode, limit = 50) {
    return apiRequest('/rest/v1/rpc/get_leaderboard', {
      method: 'POST',
      token: API_KEY,
      body: { p_mode: mode, p_limit: limit }
    });
  }

  async function loadLeaderboard(mode = leaderboardMode) {
    const requestId = ++leaderboardRequestId;
    leaderboardMode = mode === 'endless' ? 'endless' : 'normal';
    updateLeaderboardTabs();
    els.leaderboardStatus.hidden = false;
    els.leaderboardStatus.textContent = '正在加载全服排行榜…';
    els.leaderboardTable.hidden = true;
    els.leaderboardRefreshBtn.disabled = true;
    try {
      const rows = await fetchLeaderboard(leaderboardMode, 50);
      if (requestId !== leaderboardRequestId) return;
      renderLeaderboard(Array.isArray(rows) ? rows : []);
    } catch (error) {
      if (requestId !== leaderboardRequestId) return;
      els.leaderboardTable.hidden = true;
      els.leaderboardStatus.hidden = false;
      els.leaderboardStatus.textContent = '排行榜暂时无法连接，请稍后点击刷新重试。';
    } finally {
      if (requestId === leaderboardRequestId) els.leaderboardRefreshBtn.disabled = false;
    }
  }

  async function submitPendingRun() {
    if (!pendingRun || !profile || !session) return;
    if (resultState?.runId === pendingRun.runId && ['syncing', 'saved'].includes(resultState.status)) return;
    const run = pendingRun;
    resultState = { runId: run.runId, status: 'syncing', text: '正在保存本局成绩到账号…' };
    refreshResultStatus();
    try {
      const response = await authenticatedRequest('/rest/v1/rpc/submit_score', {
        method: 'POST',
        body: {
          p_mode: run.mode,
          p_survival_seconds: Math.max(0, Math.floor(run.runTime || 0)),
          p_kills: Math.max(0, Math.floor(run.kills || 0)),
          p_level: Math.max(1, Math.floor(run.level || 1)),
          p_victory: !!run.victory
        }
      });
      const saved = Array.isArray(response) ? response[0] : response;
      if (!saved) throw new Error('SCORE_SAVE_EMPTY');
      let rank = null;
      try {
        const board = await fetchLeaderboard(run.mode, 100);
        const mine = Array.isArray(board) ? board.find((row) => row.user_id === session?.user?.id) : null;
        rank = mine ? Number(mine.rank) : null;
      } catch (error) { /* rank is optional */ }
      const bestLabel = saved.is_new_best ? '新纪录已上榜' : '已保留历史最高分';
      const rankLabel = rank ? ` · 当前第 ${rank} 名` : '';
      resultState = {
        runId: run.runId,
        status: 'saved',
        text: `${profile.nickname} · ${bestLabel}${rankLabel} · ${formatScore(saved.score)} 分`
      };
      refreshResultStatus();
      if (!els.leaderboardOverlay.hidden && leaderboardMode === run.mode) void loadLeaderboard(run.mode);
    } catch (error) {
      resultState = {
        runId: run.runId,
        status: 'error',
        text: '成绩上传失败，请检查网络后重试。'
      };
      refreshResultStatus();
    }
  }

  function beginRun(detail) {
    pendingRun = {
      runId: detail?.runId || Date.now(),
      mode: detail?.mode === 'endless' ? 'endless' : 'normal',
      runTime: Number(detail?.runTime || 0),
      kills: Number(detail?.kills || 0),
      level: Number(detail?.level || 1),
      victory: !!detail?.victory
    };
    resultState = { runId: pendingRun.runId, status: 'idle', text: '' };
    if (profile) {
      void submitPendingRun();
    } else {
      resultState = { runId: pendingRun.runId, status: 'guest', text: '游客模式 · 登录后自动上传本局成绩' };
      refreshResultStatus();
    }
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (authBusy) return;
    const email = els.authEmail.value.trim();
    const password = els.authPassword.value;
    const nickname = els.authNickname.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthMessage('请输入正确的邮箱地址。', 'error');
      els.authEmail.focus();
      return;
    }
    if (password.length < 6) {
      setAuthMessage('密码至少需要 6 位。', 'error');
      els.authPassword.focus();
      return;
    }
    if (authMode === 'register') {
      if (!isValidNickname(nickname)) {
        setAuthMessage('昵称需为 2–16 位中文、字母或数字。', 'error');
        els.authNickname.focus();
        return;
      }
    }
    authBusy = true;
    els.authSubmitBtn.disabled = true;
    setAuthMessage(authMode === 'register' ? '正在创建并绑定账号…' : '正在登录…', 'loading');
    try {
      const result = authMode === 'register'
        ? await register(email, password, nickname)
        : await signIn(email, password);
      if (result.needsConfirmation) {
        setAuthMessage('注册成功！请先点击邮箱里的验证邮件，验证后再回来登录。', 'success');
        setAuthMode('login');
        els.authEmail.value = email;
        els.authPassword.value = '';
        return;
      }
      refreshAuthUI();
      closeModal(els.accountOverlay);
      if (pendingRun) void submitPendingRun();
    } catch (error) {
      if (error?.message === 'NICKNAME_TAKEN') setAuthMessage('这个昵称已经被使用，请换一个。', 'error');
      else setAuthMessage(mapAuthError(error), 'error');
    } finally {
      authBusy = false;
      els.authSubmitBtn.disabled = false;
    }
  }

  async function handleRenameSubmit(event) {
    event.preventDefault();
    if (renameBusy || !profile) return;
    const nickname = els.renameInput.value.trim();
    if (!isValidNickname(nickname)) {
      setRenameMessage('昵称需为 2–16 位中文、字母或数字。', 'error');
      els.renameInput.focus();
      return;
    }
    if (nickname === profile.nickname) {
      setRenameMessage('新昵称和当前昵称相同。', 'error');
      return;
    }
    renameBusy = true;
    els.renameBtn.disabled = true;
    setRenameMessage('正在保存新昵称…', 'loading');
    const oldNickname = profile.nickname;
    try {
      const updated = await renameProfile(nickname);
      profile.nickname = updated.nickname || nickname;
      if (resultState?.text?.includes(oldNickname)) {
        resultState.text = resultState.text.split(oldNickname).join(profile.nickname);
      }
      refreshAuthUI();
      els.renameInput.value = profile.nickname;
      setRenameMessage('昵称已修改，排行榜会同步显示新昵称。', 'success');
      if (!els.leaderboardOverlay.hidden) void loadLeaderboard(leaderboardMode);
    } catch (error) {
      if (error?.message === 'NICKNAME_TAKEN' || /duplicate key|unique constraint|profiles_nickname/i.test(String(error?.message || ''))) {
        setRenameMessage('这个昵称已经被使用，请换一个。', 'error');
      } else {
        setRenameMessage(mapAuthError(error), 'error');
      }
    } finally {
      renameBusy = false;
      els.renameBtn.disabled = false;
    }
  }

  async function handleInviteSubmit(event) {
    event.preventDefault();
    if (inviteBusy || !profile) return;
    const code = els.inviteCodeInput.value.trim();
    if (!code) {
      setInviteMessage('请输入邀请码。', 'error');
      els.inviteCodeInput.focus();
      return;
    }
    inviteBusy = true;
    els.inviteBtn.disabled = true;
    setInviteMessage('正在验证邀请码…', 'loading');
    try {
      const accepted = await redeemInviteCode(code);
      if (!accepted) throw new Error('INVALID_INVITE');
      profile.real_mode_unlocked = true;
      els.inviteCodeInput.value = '';
      refreshAuthUI();
      setInviteMessage('邀请码验证成功，真实模式已解锁。', 'success');
    } catch (error) {
      if (error?.message === 'INVALID_INVITE') setInviteMessage('邀请码无效，请检查后重试。', 'error');
      else setInviteMessage(mapAuthError(error), 'error');
    } finally {
      inviteBusy = false;
      els.inviteBtn.disabled = false;
    }
  }

  async function handleRealModeChange() {
    if (realModeBusy || !profile?.real_mode_unlocked) return;
    const requested = !!els.realModeToggle.checked;
    const previous = !!profile.real_mode_enabled;
    realModeBusy = true;
    els.realModeToggle.disabled = true;
    try {
      const saved = await setRealModeRemote(requested);
      profile.real_mode_enabled = !!saved;
      refreshAuthUI();
      setInviteMessage(
        profile.real_mode_enabled
          ? '真实模式已开启：人物已切换为之前的真实照片。'
          : '真实模式已关闭：人物已恢复为 Q 版像素风。',
        'success'
      );
    } catch (error) {
      profile.real_mode_enabled = previous;
      refreshAuthUI();
      setInviteMessage(mapAuthError(error), 'error');
    } finally {
      realModeBusy = false;
      els.realModeToggle.disabled = false;
    }
  }

  function bindEvents() {
    els.accountOpenBtn.addEventListener('click', openAccountModal);
    els.resultAccountBtn.addEventListener('click', () => {
      if (resultState?.status === 'error' && profile && pendingRun) void submitPendingRun();
      else openAccountModal();
    });
    els.leaderboardOpenBtn.addEventListener('click', () => openLeaderboard(pendingRun?.mode || 'normal'));
    els.resultLeaderboardBtn.addEventListener('click', () => openLeaderboard(pendingRun?.mode || 'normal'));
    els.accountCloseBtn.addEventListener('click', () => closeModal(els.accountOverlay));
    els.leaderboardCloseBtn.addEventListener('click', () => closeModal(els.leaderboardOverlay));
    els.accountOverlay.addEventListener('pointerdown', (event) => {
      if (event.target === els.accountOverlay) closeModal(els.accountOverlay);
    });
    els.leaderboardOverlay.addEventListener('pointerdown', (event) => {
      if (event.target === els.leaderboardOverlay) closeModal(els.leaderboardOverlay);
    });
    els.loginTab.addEventListener('click', () => setAuthMode('login'));
    els.registerTab.addEventListener('click', () => setAuthMode('register'));
    els.authForm.addEventListener('submit', handleAuthSubmit);
    els.renameForm.addEventListener('submit', handleRenameSubmit);
    els.inviteForm.addEventListener('submit', handleInviteSubmit);
    els.realModeToggle.addEventListener('change', handleRealModeChange);
    els.logoutBtn.addEventListener('click', async () => {
      els.logoutBtn.disabled = true;
      await signOut();
      els.logoutBtn.disabled = false;
      els.renameInput.value = '';
      els.inviteCodeInput.value = '';
      setRenameMessage('', '');
      setInviteMessage('', '');
      setAuthMode('login');
      refreshAuthUI();
      if (pendingRun) {
        resultState = { runId: pendingRun.runId, status: 'guest', text: '游客模式 · 登录后自动上传本局成绩' };
        refreshResultStatus();
      }
    });
    els.leaderboardTabs.forEach((tab) => {
      tab.addEventListener('click', () => void loadLeaderboard(tab.dataset.mode));
    });
    els.leaderboardRefreshBtn.addEventListener('click', () => void loadLeaderboard(leaderboardMode));
    window.addEventListener('bfsu:run-ended', (event) => beginRun(event.detail || {}));
    window.addEventListener('bfsu:run-started', () => {
      pendingRun = null;
      resultState = null;
      refreshResultStatus();
    });
    window.addEventListener('keydown', (event) => {
      const accountOpen = !els.accountOverlay.hidden;
      const leaderboardOpen = !els.leaderboardOverlay.hidden;
      if (!accountOpen && !leaderboardOpen) return;
      if (event.code !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (accountOpen) closeModal(els.accountOverlay);
      else closeModal(els.leaderboardOverlay);
    }, true);
  }

  function cacheElements() {
    els = {
      introAccountStatus: $('introAccountStatus'),
      accountOpenBtn: $('accountOpenBtn'),
      leaderboardOpenBtn: $('leaderboardOpenBtn'),
      accountOverlay: $('accountOverlay'),
      accountCloseBtn: $('accountCloseBtn'),
      accountSignedOut: $('accountSignedOut'),
      accountSignedIn: $('accountSignedIn'),
      loginTab: $('loginTab'),
      registerTab: $('registerTab'),
      authForm: $('authForm'),
      authNicknameField: $('authNicknameField'),
      authNickname: $('authNickname'),
      authEmail: $('authEmail'),
      authPassword: $('authPassword'),
      authMessage: $('authMessage'),
      authSubmitBtn: $('authSubmitBtn'),
      authSubmitLabel: $('authSubmitLabel'),
      accountAvatar: $('accountAvatar'),
      accountNickname: $('accountNickname'),
      accountEmail: $('accountEmail'),
      logoutBtn: $('logoutBtn'),
      renameForm: $('renameForm'),
      renameInput: $('renameInput'),
      renameBtn: $('renameBtn'),
      renameMessage: $('renameMessage'),
      inviteForm: $('inviteForm'),
      inviteCodeInput: $('inviteCodeInput'),
      inviteBtn: $('inviteBtn'),
      inviteMessage: $('inviteMessage'),
      inviteUnlocked: $('inviteUnlocked'),
      realModeRow: $('realModeRow'),
      realModeToggle: $('realModeToggle'),
      leaderboardOverlay: $('leaderboardOverlay'),
      leaderboardCloseBtn: $('leaderboardCloseBtn'),
      leaderboardTabs: Array.from(document.querySelectorAll('.leaderboard-tab')),
      leaderboardRefreshBtn: $('leaderboardRefreshBtn'),
      leaderboardStatus: $('leaderboardStatus'),
      leaderboardTable: $('leaderboardTable'),
      leaderboardRows: $('leaderboardRows'),
      resultAccountRow: $('resultAccountRow'),
      resultAccountStatus: $('resultAccountStatus'),
      resultAccountBtn: $('resultAccountBtn'),
      resultLeaderboardBtn: $('resultLeaderboardBtn')
    };
  }

  async function init() {
    cacheElements();
    bindEvents();
    refreshAuthUI();
    await restoreSession();
    refreshAuthUI();
  }

  window.BFSUAccount = Object.freeze({
    openAccount: openAccountModal,
    openLeaderboard,
    refresh: restoreSession,
    getProfile: () => profile
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
