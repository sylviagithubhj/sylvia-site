/* SylviaLab v5 */
(function () {
  var MAIL_ADDR = 'heeju.s.kang@gmail.com';
  var track = function (name, props) {
    try { if (window.amplitude && window.amplitude.track) window.amplitude.track(name, props || {}); } catch (e) {}
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-track]');
    if (t) track(t.getAttribute('data-track'));
  });

  /* mobile menu */
  var menu = document.getElementById('menu');
  var openBtn = document.querySelector('.menu-open');
  if (menu && openBtn) {
    var closeBtn = menu.querySelector('.menu-close');
    var open = function () { menu.hidden = false; document.body.style.overflow = 'hidden'; openBtn.setAttribute('aria-expanded', 'true'); closeBtn.focus(); };
    var close = function () { menu.hidden = true; document.body.style.overflow = ''; openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); };
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.hidden = true; document.body.style.overflow = ''; } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) close(); });
  }

  /* sticky CTA: only after the hero button leaves, hidden while the final block is visible */
  var sticky = document.querySelector('.sticky');
  var heroCta = document.querySelector('[data-hero-cta]');
  var endBlock = document.querySelector('[data-end-cta]');
  if (sticky && heroCta && 'IntersectionObserver' in window) {
    var heroVisible = true, endVisible = false;
    var upd = function () { sticky.classList.toggle('on', !heroVisible && !endVisible); };
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; upd(); }).observe(heroCta);
    if (endBlock) new IntersectionObserver(function (es) { endVisible = es[0].isIntersecting; upd(); }).observe(endBlock);
  }

  /* copy email */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var done = function () { var o = b.textContent; b.textContent = '복사했어요'; setTimeout(function () { b.textContent = o; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, done); else done();
      track('email_copy');
    });
  });

  /* contact form */
  var form = document.getElementById('contact-form');
  if (form) {
    var MAIL = 'heeju.s.kang@gmail.com';
    var setTopic = function (v) {
      var r = form.querySelector('input[name="topic"][value="' + v + '"]');
      if (r) r.checked = true;
    };
    var map = { physical: 'Physical AI 자문', agent: 'Physical AI 자문', ax: 'AX 컨설팅', teach: '강의 · 팀 교육', team: '강의 · 팀 교육', bootcamp: '강의 · 팀 교육', workshop: '강의 · 팀 교육', kit: '강의 · 팀 교육', talk: '강의 · 팀 교육', advisory: '그 밖의 협업', career: '그 밖의 협업', etc: '그 밖의 협업' };
    var q = new URLSearchParams(location.search).get('topic');
    if (q && map[q]) setTopic(map[q]);
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        setTopic(b.getAttribute('data-pick'));
        track('contact_situation', { topic: b.getAttribute('data-pick') });
        var first = form.querySelector('#f-name');
        form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () { first.focus({ preventScroll: true }); }, 300);
      });
    });
    var status = form.querySelector('.status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('.err').forEach(function (x) { x.remove(); });
      ['f-name', 'f-email', 'f-msg'].forEach(function (id) {
        var el = form.querySelector('#' + id);
        var ok = el.value.trim() && (id !== 'f-email' || /.+@.+\..+/.test(el.value));
        el.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) {
          var m = document.createElement('span'); m.className = 'err'; m.id = id + '-err';
          m.textContent = id === 'f-email' ? '답장 받을 이메일을 확인해 주세요.' : '이 칸을 채워 주세요.';
          el.setAttribute('aria-describedby', m.id); el.after(m); bad = bad || el;
        }
      });
      if (!form.querySelector('input[name="topic"]:checked')) { var m3 = document.createElement('span'); m3.className = 'err'; m3.textContent = '문의 분야를 골라 주세요.'; form.querySelector('.radios').after(m3); bad = bad || form.querySelector('input[name="topic"]'); }
      var c = form.querySelector('#f-consent');
      if (!c.checked) { var m2 = document.createElement('span'); m2.className = 'err'; m2.textContent = '동의에 체크해 주세요.'; c.closest('.consent').after(m2); bad = bad || c; }
      if (bad) { bad.focus(); return; }
      var topic = (form.querySelector('input[name="topic"]:checked') || {}).value || '상담';
      var org = form.querySelector('#f-org').value.trim();
      var subject = '[SylviaLab 상담 신청] ' + topic + ' · ' + form.querySelector('#f-name').value.trim();
      var body = '문의 종류: ' + topic + '\n이름: ' + form.querySelector('#f-name').value.trim() + '\n이메일: ' + form.querySelector('#f-email').value.trim() + (org ? '\n소속 · 업종: ' + org : '') + '\n\n' + form.querySelector('#f-msg').value.trim();
      window.__slBody = body; window.__slSubject = subject;
      track('contact_submit', { topic: topic });
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if (status) status.textContent = '이메일 앱이 열렸어요. 내용을 확인한 뒤 이메일 앱에서 보내기를 눌러 주세요. 열리지 않으면 아래 \'문의 내용 복사\'를 눌러 ' + MAIL + '으로 보내 주세요.';
    });
  }

  var cp = document.getElementById('copy-msg');
  if (cp && form) cp.addEventListener('click', function () {
    var topic = (form.querySelector('input[name="topic"]:checked') || {}).value || '';
    var org = form.querySelector('#f-org').value.trim();
    var t = '[SylviaLab 상담 문의] ' + topic + '\n이름: ' + form.querySelector('#f-name').value.trim() + '\n이메일: ' + form.querySelector('#f-email').value.trim() + (org ? '\n소속 · 업종: ' + org : '') + '\n\n' + form.querySelector('#f-msg').value.trim();
    var done = function () { cp.textContent = '복사했어요. ' + MAIL_ADDR + '으로 보내 주세요'; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
    track('contact_copy');
  });
  /* video signup */
  var vs = document.getElementById('video-signup');
  if (vs) vs.addEventListener('submit', function (e) {
    e.preventDefault();
    var em = vs.querySelector('input').value.trim();
    if (!/.+@.+\..+/.test(em)) { vs.querySelector('input').focus(); return; }
    track('video_signup');
    location.href = 'mailto:heeju.s.kang@gmail.com?subject=' + encodeURIComponent('[영상 알림 신청] ' + em) + '&body=' + encodeURIComponent('첫 편이 나오면 이 주소로 알려 주세요: ' + em);
  });
})();
