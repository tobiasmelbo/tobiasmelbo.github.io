const el = (id) => document.getElementById(id);

// Lys og mørk modus. Følger enheten til den besøkende velger selv.
const morkEnhet = matchMedia('(prefers-color-scheme: dark)');
const erMork = () => (document.documentElement.dataset.modus || (morkEnhet.matches ? 'mork' : 'lys')) === 'mork';

function visModusnavn() {
  const navn = erMork() ? 'Bytt til lys modus' : 'Bytt til mørk modus';
  el('tema').title = navn;
  el('tema').setAttribute('aria-label', navn);
}

el('tema').addEventListener('click', () => {
  const modus = erMork() ? 'lys' : 'mork';
  document.documentElement.dataset.modus = modus;
  try { localStorage.setItem('forside-modus', modus); } catch {}
  visModusnavn();
});
morkEnhet.addEventListener('change', visModusnavn);
visModusnavn();

// Karusellen
const rad = el('rad');
const antall = rad.children.length;
let naa = 0;

const steg = () => rad.children[1].offsetLeft - rad.children[0].offsetLeft;

function gaTil(n) {
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mal = Math.max(0, Math.min(antall - 1, n));
  rad.scrollTo({ left: mal * steg(), behavior: rolig ? 'auto' : 'smooth' });
}

function oppdater() {
  if (!steg()) return; // karusellen er ikke tegnet akkurat nå
  naa = Math.round(rad.scrollLeft / steg());
  const tekst = `${naa + 1} av ${antall}`;
  if (el('teller').textContent !== tekst) el('teller').textContent = tekst;
  el('forrige').disabled = naa === 0;
  el('neste').disabled = naa === antall - 1;
}

rad.addEventListener('scroll', oppdater, { passive: true });
rad.addEventListener('keydown', (e) => {
  const retning = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!retning || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  gaTil(naa + retning);
});
el('forrige').addEventListener('click', () => gaTil(naa - 1));
el('neste').addEventListener('click', () => gaTil(naa + 1));
new ResizeObserver(oppdater).observe(rad);
oppdater();
