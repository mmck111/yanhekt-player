(() => {
  const CSS = `
  .setbox{max-width:568px}
  .sethead-t{display:inline-flex;align-items:center;gap:10px}
  .sethead-t svg{width:22px;height:22px;color:var(--accent,#0b57d0);flex:none}
  .setcard{background:var(--panel,#f0f4f9);border:1px solid var(--line,rgba(68,71,70,.15));border-radius:18px;padding:14px 16px;margin:12px 0}
  .setrow{margin:10px 0}
  .setcard .setrow:first-child{margin-top:0}
  .setcard .setrow:last-child{margin-bottom:0}
  .setrow label.lbl{display:block;font-size:12px;font-weight:600;color:var(--dim,#444746);margin-bottom:6px;letter-spacing:.01em}
  .setdir{display:flex;gap:8px;align-items:center}
  .setdir input{flex:1;min-width:0;height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--line-strong,var(--line,rgba(68,71,70,.25)));background:var(--input-bg,var(--surface-card,#fff));color:var(--fg,#1f1f1f);font:12px/1.3 ui-monospace,Consolas,monospace;outline:none;transition:border-color .16s,box-shadow .16s}
  .setdir input:focus{border-color:var(--accent,#0b57d0);box-shadow:0 0 0 3px var(--accent-soft,rgba(11,87,208,.18))}
  .setbtn{height:38px;border:1px solid var(--line,rgba(68,71,70,.18));background:var(--panel2,#e9eef6);color:var(--fg,#1f1f1f);border-radius:999px;padding:0 16px;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:background .15s,filter .15s,box-shadow .15s,transform .12s}
  .setbtn:hover{background:var(--panel3,#dde3ea)}
  .setbtn:active{transform:scale(.97)}
  .setbtn.pri{background:var(--accent,#0b57d0);color:var(--on-accent,#fff);border-color:transparent;box-shadow:var(--shadow-1,0 1px 2px rgba(0,0,0,.1))}
  .setbtn.pri:hover{background:var(--accent,#0b57d0);filter:brightness(1.06);box-shadow:var(--shadow-2,0 2px 6px rgba(0,0,0,.14))}
  .setgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
  .setgrid .setrow{margin:0}
  .setrow select{width:100%;height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--line-strong,var(--line,rgba(68,71,70,.25)));background:var(--input-bg,var(--surface-card,#fff));color:var(--fg,#1f1f1f);font-size:13px;outline:none;cursor:pointer;transition:border-color .16s}
  .setrow select:focus{border-color:var(--accent,#0b57d0)}
  .setchk{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;font-weight:500;cursor:pointer;padding:8px 2px;margin:2px 0;color:var(--fg,#1f1f1f);user-select:none}
  .setchk input{appearance:none;-webkit-appearance:none;position:relative;width:44px;height:26px;border-radius:999px;background:var(--panel3,#dde3ea);border:1.5px solid var(--muted,#747775);cursor:pointer;flex:none;order:2;transition:background .18s cubic-bezier(.2,0,0,1),border-color .18s}
  .setchk input::after{content:"";position:absolute;left:4px;top:50%;width:14px;height:14px;border-radius:50%;background:var(--muted,#747775);transform:translateY(-50%);transition:transform .18s cubic-bezier(.2,0,0,1),width .18s,height .18s,background .18s}
  .setchk input:checked{background:var(--accent,#0b57d0);border-color:var(--accent,#0b57d0)}
  .setchk input:checked::after{width:18px;height:18px;background:var(--on-accent,#fff);transform:translate(17px,-50%)}
  .setswitches{display:flex;flex-direction:column;gap:2px;margin-top:10px;padding-top:8px;border-top:1px solid var(--line,rgba(68,71,70,.15))}
  .seterr{font-size:12.5px;font-weight:500;color:var(--err,#b3261e);margin-top:8px;min-height:18px}
  .sethint{font-size:12px;color:var(--dim,#444746);line-height:1.55;margin-top:6px}
  .setnote{background:var(--accent-soft,#d3e3fd);color:var(--on-accent-soft,#041e49);border-radius:14px;padding:10px 14px;font-size:12.5px;line-height:1.55;margin:10px 0 4px}
  .setwarn{background:var(--warn-soft,#feefc3);color:var(--on-warn-soft,#412100);border-radius:12px;padding:9px 12px;font-size:12px;line-height:1.55;margin-top:8px}
  .setfoot{display:flex;justify-content:flex-end;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line,rgba(68,71,70,.15))}
  .setscroll{min-height:0}
  @keyframes setMobIn{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}
  @media (max-width:900px){
    #setClose{display:none}
    .setbox{width:100%;max-width:none;height:100%;max-height:none;border-radius:0;border:none;box-shadow:none;background:var(--bg,#f8fafd);padding:max(14px,env(safe-area-inset-top)) 16px 14px;display:flex;flex-direction:column;animation:none}
    .setbox h2,.setbox .setscroll,.setbox .setfoot{animation:setMobIn .2s cubic-bezier(.22,1,.36,1)}
    .setscroll{flex:1;overflow:auto;padding-right:2px}
    .setgrid{grid-template-columns:1fr}
    .setdir{flex-wrap:wrap}
    .setrow select,.setdir input{height:44px;font-size:14px}
    .setfoot{margin-top:10px;padding-top:12px}
    .setfoot .setbtn.pri{flex:1;height:42px}
  }
  `;

  let modal = null;
  let state = {
    downloadDir: '',
    askSavePath: false,
    defaultView: 'camera',
    dualPip: false,
    defaultRate: 1,
    autoNext: false,
    rememberPos: true,
  };
  let effectiveDir = '';
  let isDesktop = false;
  let isLowIL = false;
  let onApplyCb = null;
  let onOpenCb = null;
  let onCloseCb = null;
  let toastFn = m => { try { if (typeof toast === 'function') toast(m, 2600); } catch(e){} };

  function ensureUI(){
    if (modal) return;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    modal = document.createElement('div');
    modal.id = 'setModal';
    modal.className = 'lgmodal';
    modal.innerHTML = `<div class="login setbox">
      <h2><span class="sethead-t"><svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" fill="currentColor"/></svg><span>播放器与下载设置</span></span><button class="xbtn" id="setClose" type="button" aria-label="关闭">×</button></h2>
      <div class="setscroll">
      <div id="setDesktopSec" class="setcard">
        <div class="setrow">
          <label class="lbl">默认下载目录（桌面独立窗口版）</label>
          <div class="setdir">
            <input id="setDirInput" type="text" placeholder="自动使用安全可写目录（如 视频 / dist\\downloads）">
            <button class="setbtn" id="setPickDir" type="button">选择目录</button>
            <button class="setbtn" id="setOpenDir" type="button">打开</button>
          </div>
          <div class="sethint" id="setDirEff"></div>
          <div class="setwarn" id="setLowIlWarn" style="display:none"></div>
        </div>
        <label class="setchk"><span>每次下载前弹窗「另存为」</span><input id="setAskSave" type="checkbox"></label>
      </div>
      <div id="setBrowserNote" class="setnote" style="display:none">
        当前为浏览器模式，下载路径由浏览器自身设置管理；播放偏好对老/新版页面同时生效。
      </div>
      <div class="setcard">
        <div class="setgrid">
          <div class="setrow">
            <label class="lbl">默认播放视角</label>
            <select id="setView">
              <option value="camera">教师 / 全景画面</option>
              <option value="dual">双画同步（自动回落单画）</option>
              <option value="screen">课件 / 电脑屏幕</option>
              <option value="room">教室视角（仅新版/直播）</option>
            </select>
          </div>
          <div class="setrow">
            <label class="lbl">双画默认布局</label>
            <select id="setDualPip">
              <option value="0">并排双屏</option>
              <option value="1">画中画</option>
            </select>
          </div>
          <div class="setrow">
            <label class="lbl">默认倍速</label>
            <select id="setRate">
              <option value="0.75">0.75x</option>
              <option value="1">1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="1.75">1.75x</option>
              <option value="2">2.0x</option>
            </select>
          </div>
        </div>
        <div class="setswitches">
          <label class="setchk"><span>自动连播下一讲</span><input id="setAutoNext" type="checkbox"></label>
          <label class="setchk"><span>记住上次播放位置</span><input id="setRememberPos" type="checkbox"></label>
        </div>
      </div>
      <div class="seterr" id="setErr"></div>
      </div>
      <div class="setfoot">
        <button class="setbtn" id="setResetDir" type="button">恢复默认目录</button>
        <button class="setbtn pri" id="setSaveBtn" type="button">保存并应用</button>
      </div>
    </div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    modal.querySelector('#setClose').onclick = closeModal;
    modal.querySelector('#setPickDir').onclick = () => {
      modal.querySelector('#setErr').textContent = '';
      if (window.yhktApp && window.yhktApp.pickDownloadDir) {
        window.yhktApp.pickDownloadDir();
      }
    };
    modal.querySelector('#setOpenDir').onclick = () => {
      const target = modal.querySelector('#setDirInput').value.trim() || effectiveDir;
      if (window.yhktApp && window.yhktApp.openDownloadDir) {
        window.yhktApp.openDownloadDir(target);
      }
    };
    modal.querySelector('#setResetDir').onclick = async () => {
      modal.querySelector('#setDirInput').value = '';
      await submitSettings(true);
    };
    modal.querySelector('#setSaveBtn').onclick = () => submitSettings(false);
  }

  function renderForm(){
    if (!modal) return;
    const desk = !!(isDesktop || (window.yhktApp && window.yhktApp.isDesktop));
    const androidApp = !desk && !!(window.yhktApp && window.yhktApp.login);
    modal.querySelector('#setDesktopSec').style.display = desk ? '' : 'none';
    modal.querySelector('#setResetDir').style.display = desk ? '' : 'none';
    const noteEl = modal.querySelector('#setBrowserNote');
    noteEl.style.display = desk ? 'none' : '';
    if (androidApp) {
      noteEl.textContent = '当前为手机应用模式，视频默认保存至系统「内部存储/Download」（可在「下载管理」查看与播放）；播放偏好对老/新版页面同时生效。';
    } else {
      noteEl.textContent = '当前为浏览器模式，下载路径由浏览器自身设置管理；播放偏好对老/新版页面同时生效。';
    }
    modal.querySelector('#setDirInput').value = state.downloadDir || '';
    modal.querySelector('#setDirEff').textContent = effectiveDir ? ('当前实际保存目录：' + effectiveDir) : '';
    const lowEl = modal.querySelector('#setLowIlWarn');
    if (desk && isLowIL) {
      lowEl.style.display = '';
      lowEl.textContent = '⚠ 当前 exe 正在受限的低完整性目录下运行，系统会拦截写入桌面/下载/视频目录；通过安装包安装或复制到普通文件夹后即可保存到任意目录。';
    } else {
      lowEl.style.display = 'none';
    }
    modal.querySelector('#setAskSave').checked = !!state.askSavePath;
    modal.querySelector('#setView').value = state.defaultView || 'camera';
    modal.querySelector('#setDualPip').value = state.dualPip ? '1' : '0';
    modal.querySelector('#setRate').value = String(state.defaultRate || 1);
    modal.querySelector('#setAutoNext').checked = !!state.autoNext;
    modal.querySelector('#setRememberPos').checked = state.rememberPos !== false;
  }

  async function submitSettings(keepOpen){
    const errEl = modal.querySelector('#setErr');
    errEl.textContent = '';
    const payload = {
      downloadDir: modal.querySelector('#setDirInput').value.trim(),
      askSavePath: modal.querySelector('#setAskSave').checked,
      defaultView: modal.querySelector('#setView').value,
      dualPip: modal.querySelector('#setDualPip').value === '1',
      defaultRate: Number(modal.querySelector('#setRate').value) || 1,
      autoNext: modal.querySelector('#setAutoNext').checked,
      rememberPos: modal.querySelector('#setRememberPos').checked,
    };
    try {
      const r = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        errEl.textContent = (j && j.error) || ('保存失败 HTTP ' + r.status);
        return;
      }
      state = j.settings || payload;
      effectiveDir = j.effectiveDownloadDir || '';
      isDesktop = !!j.desktop;
      renderForm();
      if (onApplyCb) onApplyCb(state);
      toastFn('设置已保存并生效');
      if (!keepOpen) closeModal();
    } catch (e) {
      errEl.textContent = '请求失败：' + (e && e.message ? e.message : String(e));
    }
  }

  async function openModal(){
    ensureUI();
    if (typeof onOpenCb === 'function') onOpenCb();
    modal.querySelector('#setErr').textContent = '';
    renderForm();
    modal.style.display = 'flex';
    await load();
    renderForm();
  }

  function closeModal(){
    if (modal) modal.style.display = 'none';
    if (typeof onCloseCb === 'function') onCloseCb();
  }

  async function load(){
    try {
      const r = await fetch('/api/settings');
      const j = await r.json();
      if (j && j.ok && j.settings) {
        state = j.settings;
        effectiveDir = j.effectiveDownloadDir || '';
        isDesktop = !!j.desktop;
        isLowIL = !!j.lowIntegrity;
      }
    } catch (e) {}
    return state;
  }

  window.__yhktOnDownloadDirPicked = res => {
    if (!modal) return;
    const errEl = modal.querySelector('#setErr');
    if (!res || !res.ok) {
      errEl.textContent = (res && res.error) || '所选目录不可写';
      return;
    }
    errEl.textContent = '';
    state.downloadDir = res.dir || '';
    effectiveDir = res.dir || effectiveDir;
    modal.querySelector('#setDirInput').value = state.downloadDir;
    modal.querySelector('#setDirEff').textContent = '当前实际保存目录：' + effectiveDir;
    toastFn('已更新默认下载目录：' + state.downloadDir);
  };

  const SEM_NAMES = { 1: '第一学期', 2: '第二学期', 3: '第三学期' };
  function parseTermInfo(raw) {
    const s = String(raw || '').trim().replace(/^(old|year):/, '').trim();
    if (!s) return null;
    let sem = 0;
    if (/第三|第3|3学期|夏/.test(s)) sem = 3;
    else if (/第二|第2|2学期|春/.test(s)) sem = 2;
    else if (/第一|第1|1学期|秋/.test(s)) sem = 1;
    const m = /(20\d{2})\s*[-–—~]\s*(20\d{2})/.exec(s);
    if (m) {
      const y1 = +m[1], y2 = +m[2];
      if (y1 >= 2004 && y1 <= 2032 && y2 >= y1 && y2 - y1 <= 1) {
        const acad = m[1] + '-' + m[2];
        const canonical = sem ? `${acad} ${SEM_NAMES[sem]}` : acad;
        return { acad, y1, sem, canonical };
      }
      return null;
    }
    const m1 = /(20\d{2})/.exec(s);
    if (m1) {
      const y1 = +m1[1];
      if (y1 >= 2004 && y1 <= 2032) {
        const acad = `${y1}-${y1 + 1}`;
        return { acad, y1, sem, canonical: sem ? `${acad} ${SEM_NAMES[sem]}` : acad };
      }
    }
    return null;
  }

  function populateTermSelect(sel, rawNames, opts) {
    if (!sel) return;
    const cfg = opts || {};
    const idMap = cfg.idMap || {};
    const emptyLabel = cfg.emptyLabel || '全部时间（年份/学期）';
    const mapRaw = v => {
      const s = String(v || '').trim().replace(/^(old|year):/, '');
      return idMap[s] || s;
    };
    const prevRaw = cfg.value !== undefined ? cfg.value : sel.value;
    const prev = mapRaw(prevRaw);

    const groups = new Map();
    const addName = raw => {
      const info = parseTermInfo(raw);
      if (!info) return;
      let g = groups.get(info.acad);
      if (!g) { g = { acad: info.acad, y1: info.y1, sems: new Set() }; groups.set(info.acad, g); }
      if (info.sem) g.sems.add(info.sem);
    };
    (rawNames || []).forEach(addName);
    const maxY = Math.max(2026, new Date().getFullYear());
    for (let y = maxY; y >= 2024; y--) addName(`${y}-${y + 1}`);

    const sorted = [...groups.values()].sort((a, b) => b.y1 - a.y1 || b.acad.localeCompare(a.acad));
    sel.innerHTML = '';
    const optAll = document.createElement('option');
    optAll.value = '';
    optAll.textContent = emptyLabel;
    sel.appendChild(optAll);

    let olderGroup = null;
    for (const g of sorted) {
      const sems = [...g.sems].sort((a, b) => b - a);
      if (sems.length > 0) {
        const og = document.createElement('optgroup');
        og.label = g.acad + ' 学年';
        const oAll = document.createElement('option');
        oAll.value = g.acad;
        oAll.textContent = g.acad + ' 全学年';
        og.appendChild(oAll);
        for (const s of sems) {
          const val = `${g.acad} ${SEM_NAMES[s]}`;
          const o = document.createElement('option');
          o.value = val;
          o.textContent = val;
          og.appendChild(o);
        }
        sel.appendChild(og);
      } else {
        if (!olderGroup) {
          olderGroup = document.createElement('optgroup');
          olderGroup.label = '更早学年';
          sel.appendChild(olderGroup);
        }
        const o = document.createElement('option');
        o.value = g.acad;
        o.textContent = g.acad + ' 学年';
        olderGroup.appendChild(o);
      }
    }

    if (prev) {
      const optsList = [...sel.options];
      const exact = optsList.find(o => o.value === prev);
      if (exact) sel.value = exact.value;
      else {
        const pi = parseTermInfo(prev);
        if (pi) {
          const m = optsList.find(o => o.value === pi.canonical) || optsList.find(o => o.value === pi.acad);
          if (m) sel.value = m.value;
        }
      }
    }
  }

  window.yhktTerms = {
    parse: parseTermInfo,
    populate: populateTermSelect,
    normalizeValue(raw, idMap) {
      const s = String(raw || '').trim().replace(/^(old|year):/, '');
      const mapped = (idMap && idMap[s]) || s;
      const info = parseTermInfo(mapped);
      return info ? info.canonical : mapped;
    },
  };

  window.yhktSettings = {
    get: () => state,
    isOpen: () => !!(modal && modal.style.display === 'flex'),
    open: openModal,
    close: closeModal,
    async init(opts){
      if (opts && typeof opts.onApply === 'function') onApplyCb = opts.onApply;
      if (opts && typeof opts.onOpen === 'function') onOpenCb = opts.onOpen;
      if (opts && typeof opts.onClose === 'function') onCloseCb = opts.onClose;
      if (opts && typeof opts.toast === 'function') toastFn = opts.toast;
      const btn = document.getElementById('btnSet');
      if (btn) btn.onclick = e => { e.preventDefault(); if (opts && opts.onBeforeOpen) opts.onBeforeOpen(); openModal(); };
      const s = await load();
      if (onApplyCb) onApplyCb(s);
      return s;
    },
  };
})();
