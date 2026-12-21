// Lösenordsspärr: sidor som inte är publicerade än (html har klassen last) visar en ruta som inte går att stänga utan rätt lösenord.
// Det är ett hinder för nyfikna, inget riktigt skydd: lösenordet står här och sidan går att läsa i källkoden.
if (document.documentElement.classList.contains('last')) {
  const d = document.createElement('dialog');
  d.className = 'sparr';
  d.setAttribute('aria-labelledby', 'sparr-rubrik');
  d.innerHTML = `<form>
    <p class="ovan">Under uppbyggnad</p>
    <h2 id="sparr-rubrik">Den här sidan är inte klar än</h2>
    <p>Vi bygger fortfarande den här sidan. Har du fått ett lösenord kan du se den redan nu.</p>
    <label for="sparr-losen">Lösenord</label>
    <input id="sparr-losen" type="password" autocomplete="current-password" aria-describedby="sparr-fel" required>
    <small id="sparr-fel" role="alert"></small>
    <button class="btn">Visa sidan</button>
    <a class="tillbaka" href="./">Till startsidan</a>
  </form>`;
  document.body.append(d);
  d.addEventListener('cancel', e => e.preventDefault()); // Esc stänger inte rutan
  const f = d.querySelector('form'), losen = f.querySelector('input');
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (losen.value !== 'welcom') { losen.setAttribute('aria-invalid', 'true'); f.querySelector('small').textContent = 'Fel lösenord. Försök igen.'; losen.select(); return; }
    localStorage.setItem('las', 'oppen');
    document.documentElement.classList.remove('last');
    d.close(); d.remove();
  });
  d.showModal();
}
const topp = document.querySelector('.topp'), meny = topp.querySelector('.meny');
// Esc stänger menyn på smala skärmar, och den ska inte ligga kvar öppen när fönstret blir brett
document.addEventListener('keydown', e => { if (e.key === 'Escape' && meny.open) { meny.open = false; meny.querySelector('summary').focus(); } });
matchMedia('(min-width: 1181px)').addEventListener('change', () => { meny.open = false; });
// Menyn täcker hela skärmen: medan den är öppen går det inte att tabba till sidan bakom
meny.addEventListener('toggle', () => document.querySelectorAll('main, .natt').forEach(d => d.inert = meny.open));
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
// Staden i sidfoten tänds när 200 px av den syns. Räknat i höjd, inte andel: på telefon är bilden bredare än skärmen och når aldrig halva.
nar([document.querySelector('.scen')], { rootMargin: '0px 0px -200px' });
// Bara det som ligger under skärmkanten väntar, så att inget som redan syns försvinner
const under = urval => [...document.querySelectorAll(urval)].filter(d => d.getBoundingClientRect().top > innerHeight && (d.classList.add('vantar'), true));
nar(under('.lag > *, .delad > div > *, .delad > img, .anmal .in > *, .fragor .in > *, .text > *, .puffar a, .lead .in > *, .loggor, .lista li, .bild, .senaste li'));
// Exemplet i e-postfältet följer valet. Skiss: formuläret skickar inget än.
const anmal = document.querySelector('.anmal form');
if (anmal) {
  const not = anmal.querySelector('small'), knapp = anmal.querySelector('.btn'), grund = not.textContent;
  const visa = (text, falt) => {
    not.textContent = text; not.classList.toggle('fel', !!falt);
    anmal.querySelectorAll('[aria-invalid]').forEach(f => f.removeAttribute('aria-invalid'));
    falt?.setAttribute('aria-invalid', 'true'); falt?.focus();
  };
  anmal.noValidate = true; // egna felmeddelanden på svenska i stället för webbläsarens
  anmal.addEventListener('input', e => { if (e.target.dataset.ex) anmal.epost.placeholder = e.target.dataset.ex; visa(grund); });
  anmal.addEventListener('submit', e => {
    e.preventDefault();
    if (anmal.matches('.skickar')) return; // Enter i fältet medan det skickas ska inte ge två tack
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
// Kontakt- och e-postformulären använder webbläsarens kontroll, men med felmeddelanden på svenska
const svenska = f => f.validity.valueMissing ? (f.type === 'radio' ? 'Välj ett av alternativen.' : f.type === 'email' ? 'Skriv din e-postadress.' : 'Fyll i det här fältet.') : f.validity.typeMismatch ? 'Skriv en e-postadress, till exempel namn@foretag.se.' : '';
document.querySelectorAll('.kontakt form, .lead form').forEach(form => {
  form.addEventListener('invalid', e => e.target.setCustomValidity(svenska(e.target)), true);
  form.addEventListener('input', e => form.querySelectorAll(`[name="${e.target.name}"]`).forEach(f => f.setCustomValidity('')));
});
// Kontaktformuläret. Skiss: skickar inget än.
const kontakt = document.querySelector('.kontakt form');
kontakt?.addEventListener('submit', e => { e.preventDefault(); kontakt.querySelector('small').textContent = 'Tack! Vi hör av oss.'; kontakt.reset(); });
// Siffrorna rullar på plats som i en mätare: varje siffra är ett band 0–9 som glider upp, från höger till vänster, ett kort i taget. I årtalet rullar bara de två sista. De väntar tills raden har tonat in.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const matare = new IntersectionObserver(alla => alla.filter(e => e.isIntersecting).forEach(({ target: t }) => {
    matare.unobserve(t);
    const plats = [...t.closest('.fakta').querySelectorAll('strong')].indexOf(t);
    setTimeout(() => [...t.querySelectorAll('.rulle')].reverse().forEach((b, j) => { b.style.transitionDelay = j * 90 + 'ms'; b.style.translate = `0 -${b.dataset.d}em`; }), 500 + plats * 150);
  }), { threshold: 1 });
  document.querySelectorAll('.fakta strong').forEach(t => {
    const tal = t.textContent;
    if (!/^\d+$/.test(tal)) return;
    const band = '0123456789'.replace(/./g, '<span>$&</span>');
    t.innerHTML = `<span class="las">${tal}</span>` + [...tal].map((d, k) => tal > 999 && k < 2 ? `<span aria-hidden="true">${d}</span>` : `<span class="kol" aria-hidden="true"><span>${d}</span><span class="rulle" data-d="${d}">${band}</span></span>`).join('');
    matare.observe(t);
  });
}

// E-postuppmaningen på undersidorna. Skiss: skickar inget än.
const lead = document.querySelector('.lead form');
lead?.addEventListener('submit', e => { e.preventDefault(); lead.querySelector('small').textContent = 'Tack! Vi hör av oss inom kort.'; lead.reset(); });
// Loggbandet: kopior av listan efter originalet tills bandet är fullt en lista bortom kanten, så att det rullar utan glapp även på breda skärmar. Skärmläsare hör bara originalet.
// Bandet står still när det inte syns (klassen av).
document.querySelectorAll('.loggband').forEach(b => {
  const fyll = () => {
    const w = b.firstElementChild.offsetWidth;
    while (w && b.children.length * w < b.clientWidth + w) { const k = b.firstElementChild.cloneNode(true); k.setAttribute('aria-hidden', 'true'); b.append(k); }
    // Nya kopior börjar sin animation från noll en bildruta senare: när alla har startat ställs de i takt med originalet, annars hoppar bandet
    const anim = [...b.children].flatMap(l => l.getAnimations());
    Promise.all(anim.map(a => a.ready)).then(() => { const t = anim[0]?.currentTime; anim.forEach(a => a.currentTime = t); });
  };
  fyll(); addEventListener('resize', fyll);
  new IntersectionObserver(([e]) => b.classList.toggle('av', !e.isIntersecting)).observe(b);
});
// På pekskärm går bandet med skript i stället för CSS, så att det kan dras åt båda hållen med fingret. Efter ett svep glider det ut och går sedan tillbaka till sin takt.
const band = document.querySelector('.loggband');
if (band && matchMedia('(pointer: coarse)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  band.classList.add('dra');
  let x = 0, fart = 0, drar = null, forra = 0;
  const steg = t => {
    const dt = Math.min(t - (forra || t), 50), w = band.firstElementChild.offsetWidth, takt = -w / 40000; // en lista på 40 s, som i CSS
    forra = t;
    if (band.classList.contains('av')) return requestAnimationFrame(steg);
    if (!drar) { fart += (takt - fart) * Math.min(1, dt / 600); x += fart * dt; }
    x = ((x % w) - w) % w; // alltid inom en lista, så att kopian fyller på
    [...band.children].forEach(l => l.style.translate = `${x}px 0`);
    requestAnimationFrame(steg);
  };
  band.addEventListener('pointerdown', e => { drar = { x: e.clientX, t: e.timeStamp }; band.setPointerCapture(e.pointerId); });
  band.addEventListener('pointermove', e => {
    if (!drar) return;
    const dx = e.clientX - drar.x;
    x += dx; fart = dx / Math.max(e.timeStamp - drar.t, 8);
    drar = { x: e.clientX, t: e.timeStamp };
  });
  ['pointerup', 'pointercancel'].forEach(h => band.addEventListener(h, () => { drar = null; }));
  requestAnimationFrame(steg);
}
// Raderna man sveper i på telefon (heron och vägarna vidare): prickarna visar vilket kort som syns, ett tryck sveper dit
document.querySelectorAll('.hero .kort, .vagar .lista').forEach(rad => {
  if (rad.children.length < 2) return;
  const kort = [...rad.children], prickar = document.createElement('div');
  prickar.className = 'prickar';
  prickar.innerHTML = kort.map(() => '<button type="button"></button>').join('');
  const knappar = [...prickar.children], steg = () => kort[1].offsetLeft - kort[0].offsetLeft;
  knappar.forEach((b, i) => {
    b.setAttribute('aria-label', `Visa ${kort[i].querySelector('h2, h3').textContent.replace(/\u00AD/g, '')}`);
    b.onclick = () => rad.scrollTo({ left: i * steg(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  const markera = () => {
    const i = rad.scrollLeft >= rad.scrollWidth - rad.clientWidth - 2 ? kort.length - 1 : Math.round(rad.scrollLeft / steg());
    knappar.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  rad.addEventListener('scroll', markera, { passive: true });
  rad.after(prickar); markera();
});
// Filtret i Aktuellt: skärmläsare får höra hur många nyheter som visas efter ett byte
const filter = document.querySelector('.filter');
filter?.addEventListener('change', () => {
  const n = [...document.querySelectorAll('.lista li')].filter(li => li.offsetParent).length;
  document.querySelector('.antal').textContent = n ? `Visar ${n} ${n === 1 ? 'nyhet' : 'nyheter'}.` : 'Inga nyheter här än.';
});
