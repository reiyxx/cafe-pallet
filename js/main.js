/* =========================================================
   pallet | 3Dラテアートカフェ：ページの「動き」を書いたファイル
   次の3つの動きが入っています。
     1. スマホ用メニュー（≡ボタン）の開け閉め
     2. ラテアートのスライダー
     3. パソコンの左のメニューで、今見ている場所に印をつける
   ・自動で切りかわる速さを変えたいときは、下の「2500」（＝2.5秒。1000で1秒）を変えます。
   ・(function () { … })(); は、それぞれの動きを箱に分けて、おたがいに影響しないようにする書き方です。
   ========================================================= */

/* ---------- 1. スマホ用メニュー（≡ボタンで開く・閉じる） ---------- */
(function () {
  var toggle = document.getElementById('menu-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var icon = document.getElementById('menu-icon');
  if (!toggle || !drawer || !icon) return;

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.classList.toggle('is-open', open);
    icon.textContent = open ? 'close' : 'menu';   // アイコンを ≡ と × で切りかえる
  }

  // ≡ボタンを押すたびに、開く⇔閉じる
  toggle.addEventListener('click', function () {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // メニューの項目を押したとき・Escキーを押したときは閉じる
  drawer.querySelectorAll('.drawer__link').forEach(function (link) {
    link.addEventListener('click', function () { setMenuOpen(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenuOpen(false);
  });
})();

/* ---------- 2. ラテアートのスライダー（2.5秒ごとに自動で切りかわる） ---------- */
(function () {
  var slider = document.getElementById('latte-slider');
  var slides = document.querySelectorAll('.latte-slide');
  var dots = document.querySelectorAll('.slider-dot');
  if (!slider || !slides.length) return;

  var current = 0;
  var timer = null;
  // 「視差効果を減らす」設定の人には、自動では動かさない
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // index番目の写真を表示する（最後の次は最初に、最初の前は最後に戻る）
  function goToSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      slide.setAttribute('data-active', i === current);
    });
    dots.forEach(function (dot, i) {
      dot.setAttribute('aria-current', i === current);
      dot.classList.toggle('is-active', i === current);
    });
  }

  function stopAutoplay() {
    clearInterval(timer);
  }

  function startAutoplay() {
    stopAutoplay();
    if (!reduceMotion) {
      timer = setInterval(function () { goToSlide(current + 1); }, 2500);   // 2500 ＝ 2.5秒ごとに次の写真へ
    }
  }

  // ボタンや点々を押したら、その写真に切りかえて、自動再生をやり直す
  function goAndRestart(index) {
    goToSlide(index);
    startAutoplay();
  }

  document.getElementById('slider-prev').addEventListener('click', function () { goAndRestart(current - 1); });
  document.getElementById('slider-next').addEventListener('click', function () { goAndRestart(current + 1); });
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { goAndRestart(i); });
  });

  // マウスを写真の上にのせている間は止める
  slider.addEventListener('mouseenter', stopAutoplay);
  slider.addEventListener('mouseleave', startAutoplay);

  startAutoplay();
})();

/* ---------- 3. 左のメニュー（パソコン）：今見ているセクションに印をつける ---------- */
(function () {
  var links = document.querySelectorAll('.side-nav__link');
  if (!links.length || !('IntersectionObserver' in window)) return;

  function setCurrent(id) {
    links.forEach(function (link) {
      link.classList.toggle('is-current', link.getAttribute('href') === '#' + id);
    });
  }

  // 画面のまんなか付近に来たセクションを「今いる場所」にする
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setCurrent(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  links.forEach(function (link) {
    var section = document.querySelector(link.getAttribute('href'));
    if (section) observer.observe(section);
  });
})();
