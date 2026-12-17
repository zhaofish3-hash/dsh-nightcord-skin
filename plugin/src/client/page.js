/* page.js —— 夜聊页面组件（T07 · 参考图重做版）
 * 纯手写 JS：无模块语法、无依赖、不发请求、无轮询定时器。
 * 共享 IIFE 作用域：NC 由 trigger.js 定义（静态预览/单测时由外部提供最小 NC = {}）。
 * 所有用户/模型文本只经 textContent 写入；DOM 结构与类名见 docs/tasks/README.md §3.7 与 T07。
 * 排布取自参考图（discord-clone.html）：侧栏 = 服务器名 + 频道胶囊 + 成员列表；消息一律行式
 * （头像 + 昵称 + 时间 + 文本），用户消息不再用右对齐气泡，仅靠昵称色区分。
 */
(function () {
  'use strict';

  NC.CHARACTERS = [
    { id: 'kanade', name: '宵崎奏', handle: 'K', avatar: 'kanade' },
    { id: 'mafuyu', name: '朝比奈真冬', handle: '雪', avatar: 'mafuyu' },
    { id: 'ena', name: '东云绘名', handle: 'enana', avatar: 'ena' },
    { id: 'mizuki', name: '晓山瑞希', handle: 'Amia', avatar: 'mizuki' }
  ];

  var DEFAULT_STRINGS = {
    channelTitle: 'nightcord',
    channelSub: '25時、ナイトコードで。',
    placeholder: '说点什么…',
    placeholderBusy: '她们正在说话…',
    send: '发送',
    stop: '停止',
    back: '返回普通对话',
    clear: '清空记录',
    clearConfirm: '再点一次确认清空',
    busyClear: '还在生成中，先停止再清空',
    empty: '这里只有你们五个人。',
    typing: '{name}正在输入…',
    care: '如果你现在真的很难受：先找身边信任的人说说话；如果情况紧急，请联系当地心理援助热线或专业机构。你不是一个人。',
    errTimeout: '等太久了，她们没接上话',
    errAuth: '模型鉴权失败，检查一下 DSH 的模型配置',
    errQuota: '模型额度用完了',
    errNetwork: '网络没连上',
    errNoModel: '没有可用的模型，先在 DSH 里选一个默认模型',
    errGeneric: '这次没接上',
    quiet: '房间安静了',
    retryHint: '再发一次试试',
    /* 重做版新增：行式用户消息需要昵称与「今天」时间前缀 */
    userName: '你',
    today: '今天',
    noOnline: '至少让一个人在线上',
    mikuName: '白Miku'
  };

  NC.STRINGS = Object.assign({}, DEFAULT_STRINGS);

  var CHAR_BY_ID = {};
  for (var ci = 0; ci < NC.CHARACTERS.length; ci += 1) {
    CHAR_BY_ID[NC.CHARACTERS[ci].id] = NC.CHARACTERS[ci];
  }

  var CLEAR_CONFIRM_MS = 3000;
  var NEAR_BOTTOM_PX = 80;
  var LINE_HEIGHT_PX = 26;
  var MAX_INPUT_LINES = 4;

  function str(key) {
    var table = NC.STRINGS;
    var value = table ? table[key] : undefined;
    if (value === undefined || value === null) value = DEFAULT_STRINGS[key];
    return value === undefined || value === null ? '' : String(value);
  }

  function isRenderableLine(line) {
    if (!line || typeof line !== 'object') return false;
    if (line.pass === true) return false;
    if (line.error !== null && line.error !== undefined) return false;
    if (typeof line.text !== 'string' || line.text === '') return false;
    return true;
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear()
      && a.getMonth() === b.getMonth()
      && a.getDate() === b.getDate();
  }

  /* 时间显示：今天 → 「今天 16:02」；跨天 → 「12月16日 16:02」（参考图用「今日 16:02」） */
  function formatTime(value) {
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '';
    var clock;
    try {
      clock = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      return '';
    }
    if (!clock) return '';
    if (sameDay(date, new Date())) return str('today') + ' ' + clock;
    try {
      var day = date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      if (day) return day + ' ' + clock;
    } catch (err2) {
      /* 落到只显示时钟 */
    }
    return clock;
  }

  function assetAvatar(id) {
    var assets = NC.ASSETS;
    if (assets && typeof assets.avatar === 'function') {
      var src = assets.avatar(id);
      if (src !== undefined && src !== null && src !== '') return String(src);
    }
    return '';
  }

  NC.page = {
    create: function create(container, handlers) {
      var h = handlers || {};
      var doc = (container && container.ownerDocument) || document;

      function make(tag, className, text) {
        var node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
      }

      var destroyed = false;
      var listeners = [];
      var userAvatarNodes = [];
      var userNameNodes = [];
      var state = {
        busy: false,
        enabled: true,
        composing: false,
        typing: null,
        banner: null,
        clearArmed: false,
        clearTimer: null,
        shownCare: {},
        turnTimes: {},
        renderedUserCount: 0,
        userAvatar: '',
        userName: '',
        online: []
      };

      /* ---------------- 在线成员（侧栏开关，全局共用 localStorage） ---------------- */
      var ONLINE_KEY = 'nightcord-at-25:online';
      var ALL_IDS = NC.CHARACTERS.map(function (c) { return c.id; });
      function onlineStorage() {
        try {
          if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
        } catch (e) { /* ignore */ }
        return null;
      }
      function normalizeOnline(list) {
        var out = [];
        for (var i = 0; i < ALL_IDS.length; i += 1) {
          if (list && list.indexOf(ALL_IDS[i]) >= 0) out.push(ALL_IDS[i]);
        }
        return out;
      }
      function loadOnline() {
        var st = onlineStorage();
        if (!st) return ALL_IDS.slice();
        try {
          var raw = st.getItem(ONLINE_KEY);
          if (!raw) return ALL_IDS.slice();
          var parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) return ALL_IDS.slice();
          return normalizeOnline(parsed);
        } catch (e) {
          return ALL_IDS.slice();
        }
      }
      function saveOnline() {
        var st = onlineStorage();
        if (!st) return;
        try { st.setItem(ONLINE_KEY, JSON.stringify(state.online)); } catch (e) { /* ignore */ }
      }
      state.online = loadOnline();

      function on(target, type, fn) {
        target.addEventListener(type, fn);
        listeners.push([target, type, fn]);
      }

      /* ---------------- 头像 ---------------- */

      function userAvatarSrc() {
        if (state.userAvatar) return state.userAvatar;
        var assets = NC.ASSETS;
        if (assets && typeof assets.user === 'string' && assets.user) return assets.user;
        return assetAvatar('user');
      }

      /* 有图用 img，无图用 CSS 占位圆（不设空 src，避免浏览器按 baseURI 发一次无谓请求） */
      function buildAvatar(role) {
        var isUser = role === 'user';
        var src = isUser ? userAvatarSrc() : assetAvatar(role);
        var node;
        if (src) {
          node = make('img', 'nc-avatar');
          node.setAttribute('alt', '');
          node.src = src;
        } else {
          node = make('div', 'nc-avatar nc-avatar-empty');
          node.setAttribute('aria-hidden', 'true');
        }
        if (isUser) userAvatarNodes.push(node);
        return node;
      }

      /* ---------------- DOM 骨架 ---------------- */

      var root = make('div', 'nc-root');
      root.setAttribute('data-nc-panel', 'nightcord');

      var channelSrc = (NC.ASSETS && NC.ASSETS.channel) ? String(NC.ASSETS.channel) : '';

      var sidebar = make('aside', 'nc-sidebar');
      var server = make('div', 'nc-server');
      server.appendChild(make('span', 'nc-server-name', str('channelSub')));
      var chev = make('span', 'nc-server-chev');
      chev.setAttribute('aria-hidden', 'true');
      server.appendChild(chev);
      sidebar.appendChild(server);
      sidebar.appendChild(make('div', 'nc-rule'));

      var channel = make('div', 'nc-channel');
      if (channelSrc) {
        var channelIcon = make('img', 'nc-channel-icon');
        channelIcon.setAttribute('alt', '');
        channelIcon.src = channelSrc;
        channel.appendChild(channelIcon);
      }
      channel.appendChild(make('div', 'nc-channel-title', '# ' + str('channelTitle')));
      sidebar.appendChild(channel);

      var members = make('ul', 'nc-members');
      var memberNodes = {};
      function syncMemberNodes() {
        for (var i = 0; i < NC.CHARACTERS.length; i += 1) {
          var c = NC.CHARACTERS[i];
          var node = memberNodes[c.id];
          if (!node) continue;
          var on = state.online.indexOf(c.id) >= 0;
          node.className = 'nc-member' + (on ? '' : ' nc-member-offline');
          node.setAttribute('aria-pressed', on ? 'true' : 'false');
          node.setAttribute('title', on ? '在线（点击下线）' : '离线（点击上线）');
        }
      }
      function setOnline(ids) {
        state.online = normalizeOnline(ids);
        saveOnline();
        syncMemberNodes();
        return state.online.slice();
      }
      NC.CHARACTERS.forEach(function (character) {
        var item = make('li', 'nc-member');
        item.setAttribute('data-nc-member', character.id);
        item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');
        item.appendChild(buildAvatar(character.avatar || character.id));
        item.appendChild(make('span', 'nc-member-name', character.name));
        on(item, 'click', function () {
          var next = state.online.slice();
          var idx = next.indexOf(character.id);
          if (idx >= 0) next.splice(idx, 1);
          else next.push(character.id);
          setOnline(next);
        });
        on(item, 'keydown', function (event) {
          if (event && (event.key === 'Enter' || event.key === ' ')) {
            if (typeof event.preventDefault === 'function') event.preventDefault();
            var next = state.online.slice();
            var idx = next.indexOf(character.id);
            if (idx >= 0) next.splice(idx, 1);
            else next.push(character.id);
            setOnline(next);
          }
        });
        memberNodes[character.id] = item;
        members.appendChild(item);
      });
      syncMemberNodes();
      sidebar.appendChild(members);

      var clearBtn = make('button', 'nc-clear', str('clear'));
      clearBtn.id = 'nc-clear';
      clearBtn.type = 'button';
      sidebar.appendChild(clearBtn);
      root.appendChild(sidebar);

      var main = make('section', 'nc-main');
      var header = make('header', 'nc-header');
      if (channelSrc) {
        var headerIcon = make('img', 'nc-header-icon');
        headerIcon.setAttribute('alt', '');
        headerIcon.src = channelSrc;
        header.appendChild(headerIcon);
      }
      header.appendChild(make('div', 'nc-header-title', '# ' + str('channelTitle')));
      var backBtn = make('button', 'nc-back', str('back'));
      backBtn.id = 'nc-back';
      backBtn.type = 'button';
      header.appendChild(backBtn);
      main.appendChild(header);

      var messages = make('div', 'nc-messages');
      messages.id = 'nc-messages';
      messages.setAttribute('role', 'log');
      messages.setAttribute('aria-live', 'polite');
      main.appendChild(messages);

      var banner = make('div', 'nc-banner');
      banner.setAttribute('role', 'alert');
      banner.hidden = true;
      main.appendChild(banner);

      var composer = make('form', 'nc-composer');
      var input = make('textarea', 'nc-input');
      input.id = 'nc-input';
      input.setAttribute('rows', '1');
      input.placeholder = str('placeholder');
      composer.appendChild(input);

      /* 发送/停止做成图标按钮（图标由 page.css 伪元素绘制），文字走 aria-label / title */
      var sendBtn = make('button', 'nc-icon-btn nc-send');
      sendBtn.id = 'nc-send';
      sendBtn.type = 'submit';
      sendBtn.setAttribute('aria-label', str('send'));
      sendBtn.setAttribute('title', str('send'));
      composer.appendChild(sendBtn);

      var stopBtn = make('button', 'nc-icon-btn nc-stop');
      stopBtn.id = 'nc-stop';
      stopBtn.type = 'button';
      stopBtn.hidden = true;
      stopBtn.setAttribute('aria-label', str('stop'));
      stopBtn.setAttribute('title', str('stop'));
      composer.appendChild(stopBtn);
      main.appendChild(composer);
      root.appendChild(main);

      var petSlot = make('div', 'nc-pet-slot');
      petSlot.id = 'nc-pet-slot';
      petSlot.setAttribute('data-nc-slot', 'pet');
      petSlot.setAttribute('aria-hidden', 'true');
      root.appendChild(petSlot);

      /* 正在输入气泡：常驻消息列表底部，隐藏/显示切换 */
      var typingEl = make('div', 'nc-typing');
      typingEl.hidden = true;
      var typingText = make('span', 'nc-typing-text');
      typingEl.appendChild(typingText);
      var typingDots = make('span', 'nc-typing-dots');
      typingDots.setAttribute('aria-hidden', 'true');
      typingDots.appendChild(make('i'));
      typingDots.appendChild(make('i'));
      typingDots.appendChild(make('i'));
      typingEl.appendChild(typingDots);

      container.appendChild(root);

      /* ---------------- 滚动 ---------------- */

      function distanceFromBottom() {
        var scrollHeight = Number(messages.scrollHeight) || 0;
        var scrollTop = Number(messages.scrollTop) || 0;
        var clientHeight = Number(messages.clientHeight) || 0;
        return scrollHeight - scrollTop - clientHeight;
      }

      function isNearBottom() {
        return distanceFromBottom() < NEAR_BOTTOM_PX;
      }

      function scrollToBottom() {
        messages.scrollTop = Number(messages.scrollHeight) || 0;
      }

      function scrollIfNearBottom(force) {
        if (force || isNearBottom()) scrollToBottom();
      }

      function insertBeforeTyping(node) {
        if (typingEl.parentElement === messages) messages.insertBefore(node, typingEl);
        else messages.appendChild(node);
      }

      /* ---------------- 消息节点 ---------------- */

      function buildMessage(role, text, time) {
        var character = CHAR_BY_ID[role];
        var isUser = role === 'user';
        var row = make('div', 'nc-msg' + (isUser ? ' nc-msg-user' : ''));
        row.setAttribute('data-nc-role', role);
        row.appendChild(buildAvatar(isUser ? 'user' : (character ? (character.avatar || character.id) : role)));
        var body = make('div', 'nc-msg-body');
        var head = make('div', 'nc-msg-head');
        var displayName;
        if (isUser) displayName = state.userName || str('userName');
        else if (character) displayName = character.handle || character.name;
        else if (role === 'miku') displayName = str('mikuName');
        else displayName = role;
        var nameNode = make('span', 'nc-msg-name', displayName);
        if (isUser) userNameNodes.push(nameNode);
        head.appendChild(nameNode);
        var ts = formatTime(time);
        if (ts) head.appendChild(make('span', 'nc-msg-time', ts));
        body.appendChild(head);
        body.appendChild(make('div', 'nc-msg-text', text));
        row.appendChild(body);
        return row;
      }

      function makeCareBlock(turnId) {
        var block = make('div', 'nc-care', str('care'));
        if (turnId) block.setAttribute('data-nc-turn', turnId);
        return block;
      }

      /* ---------------- 状态控制 ---------------- */

      function applyControls() {
        var busy = state.busy;
        var enabled = state.enabled;
        input.disabled = busy || !enabled;
        input.placeholder = busy ? str('placeholderBusy') : str('placeholder');
        sendBtn.hidden = busy;
        sendBtn.disabled = busy || !enabled;
        stopBtn.hidden = !busy;
        if (!busy) stopBtn.disabled = false;
        if (!enabled) stopBtn.disabled = true;
        clearBtn.disabled = !enabled;
      }

      function setBanner(text) {
        if (destroyed) return;
        if (text === null || text === undefined || text === '') {
          state.banner = null;
          banner.textContent = '';
          banner.hidden = true;
          return;
        }
        state.banner = String(text);
        banner.textContent = state.banner;
        banner.hidden = false;
      }

      function setTyping(speakerId) {
        if (destroyed) return;
        if (speakerId === null || speakerId === undefined || speakerId === '') {
          state.typing = null;
          typingText.textContent = '';
          typingEl.hidden = true;
          typingEl.removeAttribute('data-nc-speaker');
          return;
        }
        var id = String(speakerId);
        state.typing = id;
        var character = CHAR_BY_ID[id];
        var name = character ? (character.handle || character.name) : id;
        typingText.textContent = str('typing').replace(/\{name\}/g, name);
        typingEl.setAttribute('data-nc-speaker', id);
        typingEl.hidden = false;
        if (typingEl.parentElement !== messages) {
          messages.appendChild(typingEl);
          scrollIfNearBottom(false);
        }
      }

      function showCare(turnId) {
        if (destroyed) return false;
        var key = turnId === null || turnId === undefined ? '' : String(turnId);
        if (state.shownCare[key]) return false;
        state.shownCare[key] = true;
        insertBeforeTyping(makeCareBlock(key));
        scrollIfNearBottom(false);
        return true;
      }

      function reasonText(reason) {
        var code = String(reason === null || reason === undefined ? '' : reason).toLowerCase();
        if (code === 'timeout') return str('errTimeout');
        if (code === 'auth') return str('errAuth');
        if (code === 'quota') return str('errQuota');
        if (code === 'network') return str('errNetwork');
        if (code === 'no_model') return str('errNoModel');
        return str('errGeneric');
      }

      function quietBanner(reason) {
        var quiet = str('quiet');
        var why = reasonText(reason);
        var text = why ? quiet + ' · ' + why : quiet;
        if (why && !/[。.!！?？…]$/.test(why)) text += '。';
        var hint = str('retryHint');
        if (hint) text += hint;
        return text;
      }

      function setTurn(status, reason) {
        if (destroyed) return;
        var next = String(status === null || status === undefined ? '' : status);
        if (next === 'running') {
          state.busy = true;
          setBanner(null);
          setTyping(null);
          applyControls();
          return;
        }
        state.busy = false;
        setTyping(null);
        applyControls();
        if (next === 'done') {
          setBanner(null);
        } else if (next === 'aborted' && reason === 'user') {
          setBanner(null);
        } else if (next === 'aborted' || next === 'failed') {
          setBanner(quietBanner(reason));
        }
      }

      /* ---------------- 全量渲染 / 增量上屏 ---------------- */

      function render(record) {
        if (destroyed) return;
        var wasNearBottom = isNearBottom();
        var turns = (record && Array.isArray(record.turns)) ? record.turns : [];
        var previousUserCount = state.renderedUserCount;
        var userCount = 0;
        for (var ti = 0; ti < turns.length; ti += 1) {
          var counted = turns[ti];
          if (counted && counted.user && typeof counted.user.text === 'string' && counted.user.text !== '') {
            userCount += 1;
          }
        }

        messages.textContent = '';
        userAvatarNodes.length = 0;
        userNameNodes.length = 0;
        state.shownCare = {};
        state.turnTimes = {};

        if (turns.length === 0) {
          messages.appendChild(make('div', 'nc-empty', str('empty')));
        } else {
          turns.forEach(function (turn, index) {
            if (!turn) return;
            var turnKey = turn.id === null || turn.id === undefined ? '' : String(turn.id);
            var userAt = (turn.user && turn.user.at) ? turn.user.at : null;
            var time = userAt || turn.endedAt || turn.startedAt || new Date();
            if (turnKey) state.turnTimes[turnKey] = time;

            if (turn.user && typeof turn.user.text === 'string' && turn.user.text !== '') {
              messages.appendChild(buildMessage('user', turn.user.text, userAt || new Date()));
            }

            /* 白Miku 公开插话（v1.2 P5）：渲染在用户消息之后、四人 rounds 之前 */
            var mikuLines = Array.isArray(turn.mikuLines) ? turn.mikuLines : [];
            mikuLines.forEach(function (line) {
              if (!line || typeof line !== 'object') return;
              if (typeof line.text !== 'string' || line.text === '') return;
              messages.appendChild(buildMessage('miku', line.text, line.at || time));
            });

            var careSeen = false;
            var rounds = Array.isArray(turn.rounds) ? turn.rounds : [];
            rounds.forEach(function (round) {
              var lines = (round && Array.isArray(round.lines)) ? round.lines : [];
              lines.forEach(function (line) {
                if (!isRenderableLine(line)) return;
                messages.appendChild(buildMessage(line.speaker, line.text, time));
                if (line.care === true) careSeen = true;
              });
            });

            if (turn.care === true || careSeen) {
              var careKey = turnKey || ('#' + index);
              if (!state.shownCare[careKey]) {
                state.shownCare[careKey] = true;
                messages.appendChild(makeCareBlock(turnKey));
              }
            }
          });
        }

        messages.appendChild(typingEl);
        state.renderedUserCount = userCount;
        scrollIfNearBottom(wasNearBottom || userCount > previousUserCount);
      }

      function appendLine(turnId, round, line) {
        if (destroyed) return false;
        if (!isRenderableLine(line)) return false;
        var emptyEl = messages.querySelector('.nc-empty');
        if (emptyEl) emptyEl.remove();
        var key = turnId === null || turnId === undefined ? '' : String(turnId);
        if (!state.turnTimes[key]) state.turnTimes[key] = new Date();
        insertBeforeTyping(buildMessage(line.speaker, line.text, state.turnTimes[key]));
        if (line.care === true) showCare(turnId);
        scrollIfNearBottom(false);
        return true;
      }

      /* 用户头像/名字（默认由触发层注入 DSH 账号资料或本地覆盖）：把已渲染的用户头像占位换成真图 */
      function setUserAvatar(src) {
        if (destroyed) return;
        state.userAvatar = src ? String(src) : '';
        var stale = userAvatarNodes.slice();
        userAvatarNodes.length = 0;
        for (var i = 0; i < stale.length; i += 1) {
          var old = stale[i];
          var parent = old.parentElement;
          if (!parent) continue;
          parent.insertBefore(buildAvatar('user'), old);
          old.remove();
        }
      }

      /** 设置用户在夜聊页显示的名字与头像（{ name, avatar }，任一可省略） */
      function setUserProfile(profile) {
        if (destroyed) return;
        var p = profile || {};
        if (p.name !== undefined && p.name !== null) state.userName = String(p.name);
        if (p.avatar !== undefined) setUserAvatar(p.avatar);
        for (var i = 0; i < userNameNodes.length; i += 1) {
          userNameNodes[i].textContent = state.userName || str('userName');
        }
      }

      /* ---------------- 输入与交互 ---------------- */

      function autoResize() {
        if (!input.style) return;
        var maxHeight = LINE_HEIGHT_PX * MAX_INPUT_LINES;
        input.style.height = 'auto';
        var measured = Number(input.scrollHeight) || 0;
        var next = Math.min(Math.max(measured, LINE_HEIGHT_PX), maxHeight);
        input.style.height = next + 'px';
      }

      function submit() {
        if (destroyed || state.busy || !state.enabled) return;
        var text = String(input.value === null || input.value === undefined ? '' : input.value).trim();
        if (!text) return;
        if (state.online.length === 0) {
          setBanner(str('noOnline'));
          return;
        }
        if (typeof h.onSend === 'function') h.onSend(text, state.online.slice());
        input.value = '';
        autoResize();
        state.busy = true;
        setBanner(null);
        setTyping(null);
        applyControls();
      }

      function resetClear() {
        if (state.clearTimer !== null) {
          clearTimeout(state.clearTimer);
          state.clearTimer = null;
        }
        state.clearArmed = false;
        clearBtn.textContent = str('clear');
        clearBtn.className = 'nc-clear';
        clearBtn.removeAttribute('data-nc-armed');
      }

      function armClear() {
        if (state.clearTimer !== null) clearTimeout(state.clearTimer);
        state.clearArmed = true;
        clearBtn.textContent = str('clearConfirm');
        clearBtn.className = 'nc-clear nc-clear-armed';
        clearBtn.setAttribute('data-nc-armed', 'true');
        state.clearTimer = setTimeout(function () {
          state.clearTimer = null;
          if (destroyed) return;
          resetClear();
        }, CLEAR_CONFIRM_MS);
      }

      on(composer, 'submit', function (event) {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        submit();
      });

      on(input, 'keydown', function (event) {
        if (!event) return;
        var isEnter = event.key === 'Enter' || event.keyCode === 13 || event.which === 13;
        if (!isEnter) return;
        if (state.composing || event.isComposing || event.keyCode === 229 || event.which === 229) return;
        if (event.shiftKey) return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        submit();
      });

      on(input, 'compositionstart', function () {
        state.composing = true;
      });

      on(input, 'compositionend', function () {
        state.composing = false;
      });

      on(input, 'input', function () {
        autoResize();
      });

      on(stopBtn, 'click', function () {
        if (destroyed || !state.busy || stopBtn.disabled) return;
        stopBtn.disabled = true;
        if (typeof h.onStop === 'function') h.onStop();
      });

      on(backBtn, 'click', function () {
        if (destroyed) return;
        if (typeof h.onBack === 'function') h.onBack();
      });

      on(clearBtn, 'click', function () {
        if (destroyed || !state.enabled) return;
        if (state.busy) {
          resetClear();
          setBanner(str('busyClear'));
          return;
        }
        if (!state.clearArmed) {
          armClear();
          return;
        }
        resetClear();
        if (typeof h.onClear === 'function') h.onClear();
      });

      function setEnabled(flag) {
        if (destroyed) return;
        state.enabled = flag !== false;
        if (!state.enabled) resetClear();
        applyControls();
      }

      function destroy() {
        if (destroyed) return;
        destroyed = true;
        if (state.clearTimer !== null) {
          clearTimeout(state.clearTimer);
          state.clearTimer = null;
        }
        for (var i = 0; i < listeners.length; i += 1) {
          var entry = listeners[i];
          if (entry[0] && typeof entry[0].removeEventListener === 'function') {
            entry[0].removeEventListener(entry[1], entry[2]);
          }
        }
        listeners.length = 0;
        state.shownCare = {};
        state.turnTimes = {};
        userAvatarNodes.length = 0;
        userNameNodes.length = 0;
        if (typingEl.parentElement) typingEl.remove();
        if (root.parentElement) root.remove();
        messages.textContent = '';
      }

      applyControls();
      render(null);
      if (typeof input.focus === 'function') input.focus();

      return {
        render: render,
        appendLine: appendLine,
        setTyping: setTyping,
        setTurn: setTurn,
        showCare: showCare,
        setBanner: setBanner,
        setEnabled: setEnabled,
        setUserAvatar: setUserAvatar,
        setUserProfile: setUserProfile,
        getOnline: function () { return state.online.slice(); },
        setOnline: setOnline,
        destroy: destroy
      };
    }
  };
})();
