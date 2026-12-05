/* PenguinX Brief — ชวนสมัคร newsletter (เฉพาะหน้า EN และ TH)
 *
 * พฤติกรรม (ตามผลวิจัย ธ.ค. 2026 — ไม่เด้งทันทีที่เข้าเว็บ):
 *  - Desktop: popup กลางจอเด้งเองหลัง 8 วินาที ครั้งเดียวต่อ session
 *  - Mobile:  การ์ดเล็กเลื่อนขึ้นจากล่างหลัง 8 วินาที (ไม่บังทั้งจอ ตามแนวทาง Google เรื่อง intrusive interstitials)
 *  - ปิดแล้วไม่เด้งเองอีก 14 วัน เหลือปุ่มลอยสีส้มให้กดเปิดเอง
 *  - คนที่สมัครแล้วไม่เห็นอะไรอีก / ไม่เด้งเองในหน้า privacy, ระหว่างกรอกฟอร์ม หรือตอนแบนเนอร์คุกกี้/เลือกภาษายังเปิดอยู่
 *  - ปุ่มลอยซ่อนเองเมื่อฟอร์ม "Book a call" อยู่บนจอ
 *
 * ข้อความอยู่ในไฟล์นี้ (ไม่ผ่าน build-i18n.py) เพราะ popup ทำเฉพาะ 2 ภาษา หน้า ZH/JA/KO จะออกจากสคริปต์ทันที
 * สมัครแล้วส่งไป /api/subscribe
 */
(function () {
  var htmlLang = (document.documentElement.lang || 'en').toLowerCase();
  var L = htmlLang.indexOf('th') === 0 ? 'th' : htmlLang.indexOf('en') === 0 ? 'en' : null;
  if (!L) return;

  // ลิงก์ไฟล์เทมเพลตแจกฟรี (lead magnet) สำหรับหน้าไทย
  // เว้นว่างไว้ = popup ไม่สัญญาว่าจะแจกเทมเพลต ใส่ลิงก์เมื่อไฟล์พร้อม แล้วข้อความจะเปลี่ยนเป็นแบบแจกเทมเพลตเอง
  var MAGNET_URL = '';

  var AUTO_DELAY = 8000;
  var COOLDOWN = 14 * 24 * 60 * 60 * 1000;
  var KEY = 'pxNewsletter';
  var SKEY = 'pxNewsletterSeen';

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function sessionSeen() { try { return sessionStorage.getItem(SKEY) === '1'; } catch (e) { return false; } }
  function markSession() { try { sessionStorage.setItem(SKEY, '1'); } catch (e) {} }

  var state = load();
  if (state.subscribed) return;

  var magnet = L === 'th' && !!MAGNET_URL;
  var T = {
    th: {
      fab: magnet ? 'รับเทมเพลตฟรี' : 'รับ PenguinX Brief',
      fabSub: magnet ? '+ PenguinX Brief' : 'อัปเดตธุรกิจอาหาร ฟรี',
      eyebrow: magnet ? 'FREE TEMPLATE · เจ๊งในกระดาษ' : 'PENGUINX BRIEF · ฟรี',
      title: magnet ? 'รับเทมเพลต Feasibility ฟรี พร้อม PenguinX Brief' : 'สรุปสิ่งที่คนทำธุรกิจอาหารควรรู้ ส่งตรงถึงอีเมล',
      teaser: magnet ? 'รับไฟล์ Feasibility ชุด “เจ๊งในกระดาษ” ฟรี' : 'รับ PenguinX Brief ฟรี',
      teaserSub: magnet ? 'คำนวณก่อนลงเงินเปิดร้าน พร้อม PenguinX Brief' : 'เทรนด์ กลยุทธ์ และเคสจริงจากวงการร้านอาหาร',
      teaserCta: 'รับเลย',
      who: 'ก่อนอื่น คุณคือใคร?',
      later: 'ไว้ทีหลัง',
      roles: { owner: 'เจ้าของร้านอาหาร / คาเฟ่', soon: 'กำลังจะเปิดร้าน', supplier: 'Supplier / ผู้ขายให้ร้านอาหาร', brand: 'แบรนด์ต่างชาติ / นักลงทุน / องค์กร' },
      editions: { operator: 'Operator Edition (รายสัปดาห์)', industry: 'Industry Edition (รายเดือน)' },
      youGet: 'คุณจะได้รับ',
      emailLabel: magnet ? 'ส่งเทมเพลตไปที่อีเมลไหนดี?' : 'อีเมลของคุณ',
      consent: 'ยินยอมให้ PenguinX ส่งข่าวสารและข้อเสนอทางการตลาดทางอีเมล ยกเลิกได้ทุกเมื่อ ตาม',
      privacy: 'นโยบายความเป็นส่วนตัว',
      submit: magnet ? 'ส่งเทมเพลตให้ฉัน' : 'สมัครรับ',
      back: '← เปลี่ยนคำตอบ',
      sending: 'กำลังส่ง…',
      invalid: 'กรุณากรอกอีเมลให้ถูกต้อง และติ๊กยินยอมรับข่าวสาร',
      error: 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง หรืออีเมลมาที่ tor@penguinx.co',
      doneTitle: 'สมัครเรียบร้อย',
      doneText: 'ขอบคุณที่ไว้ใจ PenguinX ฉบับแรกจะส่งถึงอีเมลของคุณเร็ว ๆ นี้',
      download: 'ดาวน์โหลดเทมเพลต',
      close: 'ปิด',
      dialog: 'สมัครรับ PenguinX Brief'
    },
    en: {
      fab: 'Get the PenguinX Brief',
      fabSub: "Thailand's F&B industry, free",
      eyebrow: 'PENGUINX BRIEF · FREE',
      title: "What's moving in Thailand's F&B industry, in your inbox",
      teaser: 'Get the PenguinX Brief',
      teaserSub: "What's moving in Thailand's restaurant market, for brands and suppliers.",
      teaserCta: 'Subscribe',
      who: 'First, which best describes you?',
      later: 'Maybe later',
      roles: { owner: 'Restaurant / café owner', soon: 'Opening a restaurant soon', supplier: 'Supplier to restaurants', brand: 'Foreign brand / investor / corporate' },
      editions: { operator: 'Operator Edition (weekly, in Thai)', industry: 'Industry Edition (monthly, Thai & English)' },
      youGet: "You'll receive",
      emailLabel: 'Your work email',
      consent: 'I agree to receive news and marketing offers from PenguinX by email. Unsubscribe anytime. See our',
      privacy: 'Privacy Policy',
      submit: 'Subscribe',
      back: '← Change answer',
      sending: 'Sending…',
      invalid: 'Please enter a valid email and tick the consent box.',
      error: "Something went wrong. Please try again, or email tor@penguinx.co.",
      doneTitle: "You're in",
      doneText: 'Thanks for subscribing. Your first issue is on its way soon.',
      download: 'Download the template',
      close: 'Close',
      dialog: 'Subscribe to the PenguinX Brief'
    }
  }[L];
  var EDITION_OF = { owner: 'operator', soon: 'operator', supplier: 'industry', brand: 'industry' };
  var ROLE_ORDER = ['owner', 'soon', 'supplier', 'brand'];

  function track(name, params) {
    if (window.pxTrack) window.pxTrack(name, Object.assign({ page_language: L }, params || {}));
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var ICON_GIFT = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg>';
  var ICON_X = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NEXT = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>';

  var css =
    '.pxnl,.pxnl *{box-sizing:border-box}' +
    '.pxnl{--o:#FF6B1A;--ink:#0A0E14;--card:#10151D;--line:#2A3340;--tx:#EEF6FB;--mut:#A9B2BF;font-family:Anuphan,sans-serif}' +
    '.pxnl button{font-family:inherit}' +
    '.pxnl-fab{position:fixed;right:28px;bottom:28px;z-index:9990;display:flex;align-items:center;gap:12px;height:64px;padding:0 26px 0 12px;border:0;border-radius:100px;background:var(--o);color:var(--ink);cursor:pointer;box-shadow:0 14px 36px rgba(0,0,0,.45);transition:opacity .25s,transform .25s}' +
    '.pxnl-fab[hidden]{display:none}.pxnl-fab.is-off{opacity:0;transform:translateY(12px);pointer-events:none}' +
    '.pxnl-fab:focus-visible,.pxnl-btn:focus-visible,.pxnl-role:focus-visible,.pxnl-x:focus-visible,.pxnl-link:focus-visible{outline:2px solid var(--o);outline-offset:3px}' +
    '.pxnl-fab-ic{position:relative;width:40px;height:40px;flex:none;border-radius:50%;background:var(--ink);color:var(--o);display:flex;align-items:center;justify-content:center}' +
    '.pxnl-fab-ic:before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--o);opacity:.5;animation:pxnl-pulse 2s ease-out infinite;z-index:-1}' +
    '.pxnl-fab-t{display:flex;flex-direction:column;align-items:flex-start;line-height:1.2;text-align:left}' +
    '.pxnl-fab-t b{font-size:17px;font-weight:700}.pxnl-fab-t span{font-size:12.5px;font-weight:500}' +
    '@keyframes pxnl-pulse{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.6);opacity:0}}' +
    '.pxnl-ov{position:fixed;inset:0;z-index:9995;background:rgba(5,7,10,.72);display:flex;align-items:center;justify-content:center;padding:20px;animation:pxnl-fade .2s ease-out}' +
    '.pxnl-ov[hidden],.pxnl-teaser[hidden],.pxnl-step[hidden]{display:none}' +
    '.pxnl-box{position:relative;width:100%;max-width:560px;max-height:calc(100vh - 40px);overflow:auto;background:var(--card);color:var(--tx);border:1px solid var(--line);border-top:4px solid var(--o);border-radius:24px;padding:36px 36px 28px}' +
    '.pxnl-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;background:transparent;color:var(--mut);cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%}' +
    '.pxnl-x:hover{color:var(--tx)}' +
    '.pxnl-eb{font-size:13px;letter-spacing:.16em;font-weight:600;color:var(--o);margin:0 40px 10px 0}' +
    '.pxnl-h{margin:0 32px 18px 0;font-size:28px;line-height:1.25;font-weight:600;color:var(--tx)}' +
    '.pxnl-q{font-size:15px;color:#D6DBE3;margin:0 0 10px}' +
    '.pxnl-roles{display:flex;flex-direction:column;gap:10px}' +
    '.pxnl-role{min-height:52px;padding:10px 18px;border-radius:12px;border:1.5px solid var(--line);background:var(--ink);color:var(--tx);font-size:15px;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.pxnl-role:hover{border-color:var(--o)}.pxnl-role svg{color:var(--o);flex:none}' +
    '.pxnl-link{display:block;margin:14px auto 0;min-height:44px;padding:0 12px;border:0;background:transparent;color:var(--mut);font-size:14px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.pxnl-link.is-left{margin:6px 0 0;padding:0;text-decoration:none}' +
    '.pxnl-pick{font-size:14px;color:var(--mut);margin:0 0 14px}.pxnl-pick b{color:var(--tx);font-weight:600}' +
    '.pxnl-lbl{display:flex;flex-direction:column;gap:8px;font-size:15px;color:#D6DBE3}' +
    '.pxnl-in{height:52px;padding:0 16px;border-radius:12px;border:1px solid var(--line);background:var(--ink);color:var(--tx);font:inherit;font-size:16px}' +
    '.pxnl-in:focus{outline:2px solid var(--o);outline-offset:1px}' +
    '.pxnl-cb{display:flex;gap:10px;align-items:flex-start;margin:14px 0 16px;font-size:13px;line-height:1.55;color:var(--mut)}' +
    '.pxnl-cb input{margin-top:3px;width:16px;height:16px;flex:none;accent-color:#FF6B1A}.pxnl-cb a{color:var(--tx)}' +
    '.pxnl-btn{width:100%;height:54px;border:0;border-radius:100px;background:var(--o);color:var(--ink);font-size:16px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;text-decoration:none}' +
    '.pxnl-btn:disabled{opacity:.6;cursor:default}' +
    '.pxnl-st{min-height:20px;margin:10px 0 0;font-size:13.5px;color:var(--mut)}.pxnl-st.is-err{color:#FF9B6B}' +
    '.pxnl-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.pxnl-done p{margin:0 0 18px;color:#D6DBE3;font-size:15.5px;line-height:1.6}' +
    '.pxnl-teaser{position:fixed;left:12px;right:12px;bottom:16px;z-index:9992;background:var(--card);color:var(--tx);border:1px solid var(--line);border-top:4px solid var(--o);border-radius:20px;padding:16px 18px;box-shadow:0 -10px 40px rgba(0,0,0,.55);animation:pxnl-up .3s ease-out}' +
    '.pxnl-teaser .pxnl-x{top:2px;right:2px}' +
    '.pxnl-teaser b{display:block;font-size:17px;line-height:1.35;margin:4px 36px 4px 0}.pxnl-teaser p{margin:0 0 12px;font-size:13px;color:var(--mut)}' +
    '.pxnl-teaser .pxnl-eb{font-size:12px;margin:0}' +
    '.pxnl-teaser .pxnl-btn{height:48px}' +
    '@keyframes pxnl-fade{from{opacity:0}to{opacity:1}}@keyframes pxnl-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}' +
    '@media (max-width:640px){' +
      '.pxnl-fab{left:12px;right:12px;bottom:12px;height:60px;border-radius:18px;padding:0 16px 0 10px}' +
      '.pxnl-fab-t{flex:1}' +
      'html.pxnl-has-bar body{padding-bottom:84px}' +
      '.pxnl-ov{align-items:flex-end;padding:0}' +
      '.pxnl-box{max-width:none;border-radius:24px 24px 0 0;padding:28px 20px 24px;max-height:92vh;animation:pxnl-up .25s ease-out}' +
      '.pxnl-h{font-size:22px}' +
    '}' +
    '@media (min-width:641px){.pxnl-teaser{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){.pxnl-fab-ic:before,.pxnl-ov,.pxnl-box,.pxnl-teaser{animation:none}}';

  function mobile() { return window.matchMedia && window.matchMedia('(max-width:640px)').matches; }

  function init() {
    var style = el('style');
    style.textContent = css;
    document.head.appendChild(style);

    var root = el('div', 'pxnl');
    document.body.appendChild(root);

    // ---- ปุ่มลอย ----
    var fab = el('button', 'pxnl-fab is-off');
    fab.type = 'button';
    fab.innerHTML = '<span class="pxnl-fab-ic">' + ICON_GIFT + '</span><span class="pxnl-fab-t"><b></b><span></span></span>';
    fab.querySelector('b').textContent = T.fab;
    fab.querySelector('.pxnl-fab-t span').textContent = T.fabSub;
    root.appendChild(fab);

    // ---- การ์ดเล็ก (มือถือ) ----
    var teaser = el('div', 'pxnl-teaser');
    teaser.hidden = true;
    teaser.setAttribute('role', 'region');
    teaser.setAttribute('aria-label', T.dialog);
    teaser.innerHTML = '<button type="button" class="pxnl-x">' + ICON_X + '</button><div class="pxnl-eb"></div><b></b><p></p><button type="button" class="pxnl-btn"></button>';
    teaser.querySelector('.pxnl-x').setAttribute('aria-label', T.close);
    teaser.querySelector('.pxnl-eb').textContent = T.eyebrow;
    teaser.querySelector('b').textContent = T.teaser;
    teaser.querySelector('p').textContent = T.teaserSub;
    teaser.querySelector('.pxnl-btn').textContent = T.teaserCta;
    root.appendChild(teaser);

    // ---- popup ----
    var ov = el('div', 'pxnl-ov');
    ov.hidden = true;
    var box = el('div', 'pxnl-box');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', T.dialog);
    ov.appendChild(box);
    root.appendChild(ov);

    var x = el('button', 'pxnl-x');
    x.type = 'button';
    x.innerHTML = ICON_X;
    x.setAttribute('aria-label', T.close);
    box.appendChild(x);
    box.appendChild(el('div', 'pxnl-eb', T.eyebrow));
    var h = el('h2', 'pxnl-h', T.title);
    box.appendChild(h);

    // step 1: บทบาท
    var s1 = el('div', 'pxnl-step');
    s1.appendChild(el('p', 'pxnl-q', T.who));
    var roles = el('div', 'pxnl-roles');
    ROLE_ORDER.forEach(function (id) {
      var b = el('button', 'pxnl-role');
      b.type = 'button';
      b.setAttribute('data-role', id);
      b.appendChild(document.createTextNode(T.roles[id]));
      b.insertAdjacentHTML('beforeend', ICON_NEXT);
      roles.appendChild(b);
    });
    s1.appendChild(roles);
    var later = el('button', 'pxnl-link', T.later);
    later.type = 'button';
    s1.appendChild(later);
    box.appendChild(s1);

    // step 2: อีเมล + ยินยอม
    var s2 = el('form', 'pxnl-step');
    s2.hidden = true;
    s2.noValidate = true;
    var pick = el('p', 'pxnl-pick');
    s2.appendChild(pick);
    var lbl = el('label', 'pxnl-lbl', T.emailLabel);
    var inp = el('input', 'pxnl-in');
    inp.type = 'email';
    inp.name = 'email';
    inp.required = true;
    inp.autocomplete = 'email';
    inp.placeholder = L === 'th' ? 'you@restaurant.com' : 'you@company.com';
    lbl.appendChild(inp);
    s2.appendChild(lbl);
    var hp = el('label', 'pxnl-hp');
    hp.setAttribute('aria-hidden', 'true');
    hp.innerHTML = 'Website <input type="text" name="website" tabindex="-1" autocomplete="off">';
    s2.appendChild(hp);
    var cb = el('label', 'pxnl-cb');
    var cbi = el('input');
    cbi.type = 'checkbox';
    cbi.name = 'consent';
    cb.appendChild(cbi);
    var cbt = el('span', null, T.consent + ' ');
    var pl = el('a', null, T.privacy);
    pl.href = '/privacy.html';
    pl.target = '_blank';
    pl.rel = 'noopener';
    cbt.appendChild(pl);
    cb.appendChild(cbt);
    s2.appendChild(cb);
    var sub = el('button', 'pxnl-btn', T.submit);
    sub.type = 'submit';
    s2.appendChild(sub);
    var st = el('p', 'pxnl-st');
    st.setAttribute('role', 'status');
    st.setAttribute('aria-live', 'polite');
    s2.appendChild(st);
    var back = el('button', 'pxnl-link is-left', T.back);
    back.type = 'button';
    s2.appendChild(back);
    box.appendChild(s2);

    // step 3: สำเร็จ
    var s3 = el('div', 'pxnl-step pxnl-done');
    s3.hidden = true;
    s3.appendChild(el('p', null, T.doneText));
    if (magnet) {
      var dl = el('a', 'pxnl-btn', T.download);
      dl.href = MAGNET_URL;
      dl.target = '_blank';
      dl.rel = 'noopener';
      s3.appendChild(dl);
    } else {
      var ok = el('button', 'pxnl-btn', T.close);
      ok.type = 'button';
      ok.addEventListener('click', function () { closeModal(); });
      s3.appendChild(ok);
    }
    box.appendChild(s3);

    // ---- สถานะ ----
    var role = null, lastFocus = null, autoDone = false, scrolled = false, formOnScreen = false, done = false;

    function showStep(n) {
      s1.hidden = n !== 1; s2.hidden = n !== 2; s3.hidden = n !== 3;
      if (n === 3) h.textContent = T.doneTitle;
    }
    function blocked() {
      return !!(document.getElementById('pxConsent') || document.querySelector('.px-lang-suggest'));
    }
    function updateFab() {
      var show = !done && ov.hidden && teaser.hidden && (scrolled || autoDone) && !formOnScreen && !blocked();
      fab.classList.toggle('is-off', !show);
      fab.tabIndex = show ? 0 : -1;
      document.documentElement.classList.toggle('pxnl-has-bar', show && mobile());
    }

    function openModal(trigger) {
      lastFocus = document.activeElement;
      teaser.hidden = true;
      ov.hidden = false;
      showStep(role ? 2 : 1);
      updateFab();
      document.addEventListener('keydown', onKey);
      var first = role ? inp : roles.querySelector('button');
      setTimeout(function () { first.focus(); }, 30);
      track('newsletter_view', { trigger: trigger });
    }
    function dismissed() {
      if (!done) { state.dismissedAt = Date.now(); save(state); }
    }
    function closeModal() {
      ov.hidden = true;
      document.removeEventListener('keydown', onKey);
      dismissed();
      autoDone = true;
      updateFab();
      if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(box.querySelectorAll('button,a[href],input:not([tabindex="-1"])'),
        function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }

    fab.addEventListener('click', function () { openModal('click'); });
    x.addEventListener('click', closeModal);
    later.addEventListener('click', closeModal);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(); });
    teaser.querySelector('.pxnl-btn').addEventListener('click', function () { openModal('teaser'); });
    teaser.querySelector('.pxnl-x').addEventListener('click', function () {
      teaser.hidden = true; dismissed(); autoDone = true; updateFab();
    });
    roles.addEventListener('click', function (e) {
      var b = e.target.closest('.pxnl-role');
      if (!b) return;
      role = b.getAttribute('data-role');
      pick.textContent = T.roles[role] + ' · ' + T.youGet + ' ';
      pick.appendChild(el('b', null, T.editions[EDITION_OF[role]]));
      st.textContent = ''; st.className = 'pxnl-st';
      showStep(2);
      inp.focus();
    });
    back.addEventListener('click', function () {
      role = null; showStep(1);
      roles.querySelector('button').focus();
    });

    s2.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = inp.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !cbi.checked) {
        st.textContent = T.invalid; st.className = 'pxnl-st is-err';
        (cbi.checked ? inp : cbi).focus();
        return;
      }
      sub.disabled = true;
      st.textContent = T.sending; st.className = 'pxnl-st';
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: email, role: role, consent: true,
          website: s2.querySelector('[name="website"]').value,
          page: location.pathname, lang: document.documentElement.lang || L
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('api ' + r.status);
        done = true;
        state = { subscribed: true, at: Date.now() };
        save(state);
        track('sign_up', { method: 'newsletter', edition: EDITION_OF[role], role: role });
        showStep(3);
        updateFab();
        var f = s3.querySelector('.pxnl-btn');
        if (f) f.focus();
      }).catch(function () {
        st.textContent = T.error; st.className = 'pxnl-st is-err';
      }).then(function () { sub.disabled = false; });
    });

    // ---- ซ่อนปุ่มลอยเมื่อฟอร์ม Book a call อยู่บนจอ ----
    var lead = document.getElementById('leadForm');
    if (lead && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { formOnScreen = en[0].isIntersecting; updateFab(); }).observe(lead);
    }
    window.addEventListener('scroll', function () {
      if (!scrolled && window.scrollY > 400) { scrolled = true; updateFab(); }
    }, { passive: true });
    window.addEventListener('resize', updateFab);
    // แบนเนอร์คุกกี้/เลือกภาษาถูกปิด → อัปเดตปุ่ม
    if ('MutationObserver' in window) new MutationObserver(updateFab).observe(document.body, { childList: true });

    updateFab();

    // ---- เด้งเองครั้งเดียว ----
    var cooling = state.dismissedAt && Date.now() - state.dismissedAt < COOLDOWN;
    var noAuto = cooling || sessionSeen() || /privacy/.test(location.pathname);
    if (noAuto) { autoDone = true; updateFab(); return; }

    function tryAuto() {
      if (done || !ov.hidden) return;
      var a = document.activeElement;
      var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      if (blocked() || typing || formOnScreen) { setTimeout(tryAuto, 3000); return; }
      markSession();
      if (mobile()) { teaser.hidden = false; track('newsletter_view', { trigger: 'auto_teaser' }); updateFab(); }
      else openModal('auto');
      autoDone = true;
    }
    setTimeout(tryAuto, AUTO_DELAY);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
