/* =========================================================
   pallet | 3Dラテアートカフェ ― ページの動き
     1. スマホ用メニュー（≡ボタン）の開け閉め
     2. ラテアートのスライダー（2.5秒ごとに自動で次へ）
     3. PCの左のメニューで、今見ているセクションに印をつける
   { } で囲んだかたまりごとに、名前がぶつからないよう分けています。
   ========================================================= */

/* ---------- 1. スマホ用メニュー ---------- */
{
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const icon = document.getElementById('menu-icon');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.classList.toggle('is-open', open);
    icon.textContent = open ? 'close' : 'menu';   // ≡ と × を切りかえる
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  // メニューの項目を押したとき・Escキーで閉じる
  drawer.querySelectorAll('.drawer__link').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

/* ---------- 2. ラテアートのスライダー ---------- */
{
  const INTERVAL = 2500;   // 自動で次へ進む間隔（ミリ秒。1000で1秒）
  const slider = document.getElementById('latte-slider');
  const slides = document.querySelectorAll('.latte-slide');
  const dots = document.querySelectorAll('.slider-dot');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // 「動きを減らす」設定なら自動では動かさない
  let current = 0;
  let timer = null;

  // index番目の写真を表示（最後の次は最初、最初の前は最後へ）
  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.setAttribute('data-active', i === current));
    dots.forEach((dot, i) => {
      dot.setAttribute('aria-current', i === current);
      dot.classList.toggle('is-active', i === current);
    });
  };

  const stop = () => clearInterval(timer);
  const start = () => {
    stop();
    if (!reduceMotion) timer = setInterval(() => show(current + 1), INTERVAL);
  };

  // 矢印や点々を押したら、その写真へ移って自動再生をやり直す
  const go = (index) => {
    show(index);
    start();
  };

  document.getElementById('slider-prev').addEventListener('click', () => go(current - 1));
  document.getElementById('slider-next').addEventListener('click', () => go(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));

  // マウスをのせている間は止める
  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);

  start();
}

/* ---------- 3. PCの左のメニュー：今見ているセクションに印 ---------- */
{
  const links = document.querySelectorAll('.side-nav__link');

  // 画面のまんなか付近に来たセクションを「今いる場所」にする
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.classList.toggle('is-current', link.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  links.forEach((link) => observer.observe(document.querySelector(link.getAttribute('href'))));
}
