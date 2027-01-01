W.fill();
const [stage, book, wall, title, hint] = ['.stage', '.book', '.wall', '.title', '.hint'].map((s) => W.$(s));
const pops = W.$$('.pop');
let tall = stage.offsetHeight;
let at = 0;
// 스크롤 중에는 위치와 투명도만 바꾼다
const draw = (p) => {
  at = p;
  const open = W.part(p, 0.04, 0.6);
  const name = W.part(p, 0.55, 0.8);
  book.style.transform = `translate3d(0, ${tall * (0.24 + 0.44 * open)}px, 0) rotateX(${-80 + 52 * open}deg)`;
  wall.style.transform = `rotateX(${-89 + 97 * open}deg)`;
  stage.classList.toggle('opened', open > 0.9);
  hint.style.opacity = 1 - W.clamp(p * 8);
  title.style.opacity = name;
  title.style.transform = `translateY(${(1 - name) * 24}px)`;
  pops.forEach((n, i) => {
    n.style.opacity = p > 0.05 ? 1 : 0;
    n.style.setProperty('--a', `${-89 + 107 * W.part(p, 0.2 + i * 0.16, 0.66 + i * 0.16)}deg`);
  });
};

addEventListener('resize', () => {
  if (stage.offsetHeight !== tall) { tall = stage.offsetHeight; draw(at); }
});
if (W.still) draw(1); else W.onScroll(W.$('#open'), draw);

// 사진 더미: 맨 위 사진을 옆으로 밀면 맨 뒤로 간다
const pile = W.$('#pile');
if (pile) {
  const shots = W.images.gallery.map((_, i) => W.photo(i, 'shot'));
  pile.append(...shots);
  const layout = () => shots.forEach((s, i) => {
    s.style.zIndex = shots.length - i;
    s.style.transform = `translate(${i * 5}px, ${i * 7}px) rotate(${[-2, 3, -4, 5, -3, 2][i % 6] * (i ? 1 : 0.6)}deg)`;
    s.style.opacity = i < 4 ? 1 : 0;
    s.tabIndex = i ? -1 : 0;
  });
  const next = (dir) => {
    const top = shots.shift();
    top.style.transform = `translate(${dir * 130}%, 20px) rotate(${dir * 16}deg)`;
    shots.push(top);
    setTimeout(layout, 230);
  };
  layout();
  let x0 = null;
  let moved = false;
  pile.addEventListener('pointerdown', (e) => { x0 = e.clientX; moved = false; });
  pile.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 6) moved = true;
    if (moved) { shots[0].style.transition = 'none'; shots[0].style.transform = `translate(${dx}px, 0) rotate(${dx / 18}deg)`; }
  });
  const drop = (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    shots[0].style.transition = '';
    if (e.type === 'pointerup' && Math.abs(dx) > 50) next(Math.sign(dx)); else layout();
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  pile.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  pile.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { next(e.key === 'ArrowRight' ? 1 : -1); shots[0].focus(); } });
}
W.reveal();
