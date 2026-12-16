const topp = document.querySelector('.topp'), meny = topp.querySelector('.meny');
// Esc stänger menyn på smala skärmar, och den ska inte ligga kvar öppen när fönstret blir brett
document.addEventListener('keydown', e => { if (e.key === 'Escape' && meny.open) { meny.open = false; meny.querySelector('summary').focus(); } });
matchMedia('(min-width: 1181px)').addEventListener('change', () => { meny.open = false; });
// Toppen göms på väg ner och visas på väg upp. Över herons himmel är den genomskinlig, efter den beige som sidan.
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
nar(under('.lag > *, .delad > div > *, .delad > img, .vilka .in > div, .vilka .in > ul > li, .anmal .in > *, .fragor .in > *, .text > *, .puffar a, .lead .in > *, .loggor, .lista li, .vagar a, .bild, .senaste li'));
// Exemplet i e-postfältet följer valet. Skiss: formuläret skickar inget än.
const anmal = document.querySelector('.anmal form');
if (anmal) {
  const not = anmal.querySelector('small'), knapp = anmal.querySelector('.btn'), grund = not.textContent;
  const visa = (text, falt) => { not.textContent = text; not.classList.toggle('fel', !!falt); falt?.focus(); };
  anmal.noValidate = true; // egna felmeddelanden på svenska i stället för webbläsarens
  anmal.addEventListener('input', e => { if (e.target.dataset.ex) anmal.epost.placeholder = e.target.dataset.ex; visa(grund); });
  anmal.addEventListener('submit', e => {
    e.preventDefault();
    if (!anmal.vem.value) return visa('Välj vem du är, så skickar vi rätt information.', anmal.vem[0]);
    if (!anmal.epost.checkValidity()) return visa(`Skriv en e-postadress, till exempel ${anmal.epost.placeholder}.`, anmal.epost);
    anmal.classList.add('skickar'); knapp.textContent = 'Skickar';
    setTimeout(() => {
      anmal.classList.remove('skickar'); knapp.textContent = 'Skicka'; anmal.hidden = true;
      const tack = document.createElement('div');
      tack.className = 'tack'; tack.tabIndex = -1;
      tack.innerHTML = '<h3>Tack!</h3><p></p><button type="button">Ändra uppgifterna</button>';
      tack.querySelector('p').textContent = `Vi hör av oss till ${anmal.epost.value}.`;
      tack.querySelector('button').onclick = () => { tack.remove(); anmal.hidden = false; anmal.epost.focus(); };
      anmal.after(tack); tack.focus({ preventScroll: true });
    }, 900);
  });
}
// Kontaktformuläret. Skiss: skickar inget än.
const kontakt = document.querySelector('.kontakt form');
kontakt?.addEventListener('submit', e => { e.preventDefault(); kontakt.querySelector('small').textContent = 'Tack! Vi hör av oss inom en arbetsdag.'; kontakt.reset(); });
// Dagar kvar till kraven. Från och med den 1 januari 2027 står årtalet i html-koden kvar.
const dagar = document.querySelector('.dagar'), kvar = Math.ceil((new Date(2027, 0, 1) - Date.now()) / 864e5);
if (dagar && kvar > 0) { dagar.firstChild.textContent = kvar; dagar.lastChild.textContent = `${kvar === 1 ? 'dag' : 'dagar'} kvar till den 1 januari 2027`; }
// Siffrorna rullar på plats som i en mätare: varje siffra är ett band 0–9 som glider upp, från höger till vänster, ett kort i taget. I årtalet rullar bara de två sista. De väntar tills raden har tonat in.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const rulla = new IntersectionObserver(alla => alla.filter(e => e.isIntersecting).forEach(({ target: t }) => {
    rulla.unobserve(t);
    const plats = [...t.closest('.fakta').querySelectorAll('strong')].indexOf(t);
    setTimeout(() => [...t.querySelectorAll('.rulle')].reverse().forEach((b, j) => { b.style.transitionDelay = j * 90 + 'ms'; b.style.translate = `0 -${b.dataset.d}em`; }), 500 + plats * 150);
  }), { threshold: 1 });
  document.querySelectorAll('.fakta strong').forEach(t => {
    const tal = t.textContent;
    if (!/^\d+$/.test(tal)) return;
    const band = '0123456789'.replace(/./g, '<span>$&</span>');
    t.innerHTML = `<span class="las">${tal}</span>` + [...tal].map((d, k) => tal > 999 && k < 2 ? `<span aria-hidden="true">${d}</span>` : `<span class="kol" aria-hidden="true"><span>${d}</span><span class="rulle" data-d="${d}">${band}</span></span>`).join('');
    rulla.observe(t);
  });
}

// E-postuppmaningen på undersidorna. Skiss: skickar inget än.
const lead = document.querySelector('.lead form');
lead?.addEventListener('submit', e => { e.preventDefault(); lead.querySelector('small').textContent = 'Tack! Vi hör av oss inom kort.'; lead.reset(); });
// Loggbandet: en kopia av listan efter originalet, så att bandet rullar utan glapp. Skärmläsare hör bara originalet.
document.querySelectorAll('.loggor .band').forEach(b => { const k = b.firstElementChild.cloneNode(true); k.setAttribute('aria-hidden', ''); b.append(k); });
