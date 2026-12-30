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

// (◔◡◔) Spillene hentes fra om_meg, så nye spill kommer med av seg selv.
const KONSOLL = { PSX: 'PS1', X360: '360', GCN: 'GC', SWITCH: 'Switch', XBOX: 'Xbox', 'GB/GBC': 'GB', NDS: 'DS', ARCADE: 'Arkade' };
let spill;

async function hentSpill() {
  const svar = await fetch('/om_meg/list.csv');
  if (!svar.ok) throw new Error(`list.csv svarte ${svar.status}`);
  const linjer = (await svar.text()).split(/\r?\n/).slice(1).filter((l) => l.trim());
  return linjer.map((l) => {
    const [, tittel, konsoll, tid = ''] = l.split(';');
    const del = (enhet) => Number((tid.match(new RegExp(`(\\d+)\\s*${enhet}`)) || [])[1] || 0);
    return { tittel: tittel.trim(), konsoll: KONSOLL[konsoll] || konsoll, timer: del('h') + del('m') / 60 + del('s') / 3600 };
  });
}

function visSpill(s) {
  const tid = s.timer ? `, ${s.timer.toFixed(1).replace('.', ',')} timer` : '';
  el('egg-tekst').textContent = `h-hei.. du fant meg! Jeg har rundet ${spill.length} spill. Ett av dem er ${s.tittel} (${s.konsoll}${tid}).`;
}

el('fjes').addEventListener('click', async () => {
  const apne = el('egg').hidden;
  el('egg').hidden = !apne;
  el('fjes').setAttribute('aria-expanded', String(apne));
  if (!apne || spill) return;
  try {
    spill = await hentSpill();
    visSpill(spill[spill.length - 1]);
  } catch (feil) {
    console.error(feil);
    el('egg-tekst').textContent = 'h-hei.. du fant meg! Men jeg fant ikke spillene mine akkurat nå.';
  }
});
el('et-til').addEventListener('click', () => {
  if (spill) visSpill(spill[Math.floor(Math.random() * spill.length)]);
});
