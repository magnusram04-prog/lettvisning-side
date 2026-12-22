// Eksempelboligen på forsiden: «Prøv 3D» laster /eksempel/ rett i bildet. Stillbildet står til visningen melder at den er klar.
// Romknappene under bildet starter visningen i det rommet, og bytter rom når den går. Fullskjerm viser romlinje og plankart.
// Uten JavaScript går lenken til /eksempel/.
(function () {
  const boks = document.getElementById('tre-d'), lenke = boks && boks.querySelector('.start-3d');
  if (!lenke) return;
  const tekst = lenke.querySelector('span'), foer = tekst.textContent, rom = [...document.querySelectorAll('.rom-valg button')];
  const status = document.createElement('p');
  status.className = 'tre-d-status'; status.setAttribute('role', 'status');
  let f = null, klar = false, onsket = null, frist = 0;
  const send = d => f && f.contentWindow.postMessage(d, location.origin);
  const merk = b => rom.forEach(x => x.setAttribute('aria-pressed', x === b));
  const velg = b => send(b.dataset.rom === 'oversikt' ? { oversikt: true } : { rom: b.dataset.rom });

  function start() {
    if (f) return;
    f = document.createElement('iframe');
    f.title = '3D-visning av eksempelboligen';
    f.allow = 'fullscreen';
    f.style.opacity = '0';
    f.src = lenke.getAttribute('href') + '?v=2&ren=1';
    tekst.textContent = 'Laster 3D-visningen …';
    lenke.classList.add('laster'); lenke.setAttribute('aria-disabled', 'true');
    status.textContent = '';
    boks.append(f, status);
    frist = setTimeout(feil, 45000);
  }
  function feil() {
    f.remove(); f = null; onsket = null; merk(null);
    tekst.textContent = foer; lenke.classList.remove('laster'); lenke.removeAttribute('aria-disabled');
    status.innerHTML = '3D-visningen startet ikke. Prøv igjen, eller <a href="' + lenke.getAttribute('href') + '">åpne den i eget vindu</a>.';
  }
  addEventListener('message', e => {
    if (e.origin !== location.origin || !f || e.source !== f.contentWindow || !e.data || e.data.lv !== 'klar') return;
    clearTimeout(frist); klar = true;
    if (onsket) velg(onsket); else merk(rom[0]);
    const hadde = document.activeElement === lenke;
    f.style.opacity = '1'; f.style.zIndex = '1';
    setTimeout(() => { lenke.remove(); boks.append(knapp); if (hadde) f.focus(); }, 400);
    status.textContent = 'Dra i bildet for å se deg rundt. Gå med joysticken.';
    setTimeout(() => status.remove(), 6000);
  });
  lenke.addEventListener('click', e => { e.preventDefault(); start(); });
  for (const b of rom) b.addEventListener('click', () => { onsket = b; merk(b); if (klar) velg(b); else start(); });

  const knapp = document.createElement('button');
  knapp.type = 'button';
  knapp.className = 'fullskjerm-knapp';
  const INN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const UT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  // Ekte fullskjerm der nettleseren kan (ikke iPhone); ellers dekker boksen hele vinduet.
  const erFull = () => document.fullscreenElement === boks || boks.classList.contains('full');
  function vis() { const v = erFull(); knapp.innerHTML = v ? UT : INN; knapp.title = v ? 'Avslutt fullskjerm' : 'Fullskjerm'; knapp.setAttribute('aria-label', knapp.title); send({ full: v }); }
  const dekk = v => { boks.classList.toggle('full', v); document.documentElement.style.overflow = v ? 'hidden' : ''; vis(); };
  knapp.onclick = () => {
    if (document.fullscreenElement) return void document.exitFullscreen().catch(() => {});
    if (erFull()) return dekk(false);
    if (!boks.requestFullscreen) return dekk(true);
    boks.requestFullscreen().catch(() => dekk(true));
    setTimeout(() => { if (!erFull()) dekk(true); }, 700); // noen innebygde nettlesere svarer aldri
  };
  vis();
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) boks.classList.remove('full'); document.documentElement.style.overflow = ''; vis(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && boks.classList.contains('full')) dekk(false); });
})();
