const topp = document.querySelector('.topp'), meny = topp.querySelector('.meny');
// Esc stänger menyn på smala skärmar, och den ska inte ligga kvar öppen när fönstret blir brett
document.addEventListener('keydown', e => { if (e.key === 'Escape' && meny.open) { meny.open = false; meny.querySelector('summary').focus(); } });
matchMedia('(min-width: 1181px)').addEventListener('change', () => { meny.open = false; });
// Toppen göms på väg ner och visas på väg upp. Över herons himmel är den genomskinlig, efter den vit.
const hero = document.querySelector('.hero, .sida, .huvud');
const farg = () => topp.classList.toggle('vit', scrollY > hero.offsetHeight - (parseFloat(getComputedStyle(hero, '::before').bottom) || 0) - 60);
let forra = scrollY;
const rulla = () => {
  const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight)); // studsen i Safari räknas inte
  farg();
  if (y <= 40) topp.classList.remove('rullad', 'dold');
  else if (Math.abs(y - forra) < 6) return; // små darrningar
  else if (y < forra) { topp.classList.remove('dold'); topp.classList.add('rullad'); }
  else if (!meny.open && !topp.querySelector(':focus-visible')) topp.classList.add('dold');
  forra = y;
};
addEventListener('scroll', rulla, { passive: true });
topp.addEventListener('focusin', () => topp.classList.remove('dold'));
// Byt till smal först när den är utom synhåll
topp.addEventListener('transitionend', e => { if (e.target === topp && topp.matches('.dold')) topp.classList.add('rullad'); });
if (scrollY > 40) topp.classList.add('rullad');
farg();
// Allt som väntar på att komma in i bild får klassen syns, en gång. Det som syns samtidigt kommer efter varandra.
const nar = (delar, val) => {
  const oga = new IntersectionObserver(alla => alla.filter(e => e.isIntersecting).forEach((e, i) => {
    if (!val) e.target.style.animationDelay = `${i * .08}s`;
    e.target.classList.add('syns');
    oga.unobserve(e.target);
  }), val ?? { rootMargin: '0px 0px -12%' });
  delar.forEach(d => oga.observe(d));
};
// Staden i sidfoten tänds när man har rullat så långt att den syns
nar([document.querySelector('.scen')], { threshold: .5 });
// Bara det som ligger under skärmkanten väntar, så att inget som redan syns försvinner
const under = urval => [...document.querySelectorAll(urval)].filter(d => d.getBoundingClientRect().top > innerHeight && (d.classList.add('vantar'), true));
nar(under('.lag > *, .delad > div > *, .delad > img, .vilka .in > div, .vilka .in > ul > li, .anmal .in > *, .fragor .in > *, .text > *, .puffar a, .loggor, .lista li, .vagar a'));
// Exemplet i e-postfältet följer valet. Skiss: formuläret skickar inget än.
const anmal = document.querySelector('.anmal form');
if (anmal) {
anmal.addEventListener('change', e => { if (e.target.dataset.ex) anmal.epost.placeholder = e.target.dataset.ex; });
anmal.addEventListener('submit', e => { e.preventDefault(); anmal.querySelector('small').textContent = 'Tack! Vi hör av oss inom kort.'; anmal.reset(); });
}
// Kontaktformuläret. Skiss: skickar inget än.
const kontakt = document.querySelector('.kontakt form');
kontakt?.addEventListener('submit', e => { e.preventDefault(); kontakt.querySelector('small').textContent = 'Tack! Vi hör av oss inom en arbetsdag.'; kontakt.reset(); });
// Siffrorna räknas upp från noll när de kommer in i bild (årtalet rullar från 2002), och saktar in mot slutet. De väntar tills raden har tonat in.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const rakna = new IntersectionObserver(alla => alla.filter(e => e.isIntersecting).forEach(({ target: t }) => {
    rakna.unobserve(t);
    const mal = +t.dataset.mal, fran = +t.textContent, start = performance.now() + 500;
    const steg = nu => {
      const p = Math.max(0, Math.min((nu - start) / 2000, 1));
      t.textContent = Math.round(fran + (mal - fran) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(steg);
    };
    requestAnimationFrame(steg);
  }), { threshold: 1 });
  document.querySelectorAll('.fakta strong').forEach(t => { if (/^\d+$/.test(t.textContent)) { t.dataset.mal = t.textContent; t.textContent = t.textContent > 999 ? t.textContent - 25 : 0; rakna.observe(t); } });
}
