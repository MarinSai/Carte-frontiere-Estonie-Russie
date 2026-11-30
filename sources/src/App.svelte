<script>
  import D from './data.json';
  import G from './globe.json';
  import { T, nombre } from './textes.js';

  /* ------------------------------------------------------------------
     Projection (identique à celle du script de préparation des données)
     ------------------------------------------------------------------ */
  const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180 / Math.PI;
  const P = (lon, lat) => [(lon - D.lon0) * D.K, (D.mercLat0 - merc(lat)) * D.K];
  const boite = (lonO, lonE, latS, latN) => {
    const [x0, y1] = P(lonO, latS), [x1, y0] = P(lonE, latN);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  // cadre fixe : sud de la Finlande, Estonie, est de la Lettonie
  const CADRE_LARGE = boite(20.6, 34.2, 56.12, 61.45);
  const CADRE_ETROIT = boite(23.55, 31.05, 55.98, 61.45);
  const KM = 100 / 111.32; // unités carte par kilomètre vers 58,5° N

  let cw = 0;
  $: etroit = cw > 0 && cw < 600;
  $: ratio = etroit ? 7 / 10 : 7 / 5;
  function cadrer(b, r) {
    let { x, y, w, h } = b;
    if (w / h < r) { const nw = h * r; x -= (nw - w) / 2; w = nw; }
    else { const nh = w / r; y -= (nh - h) / 2; h = nh; }
    return { x, y, w, h };
  }
  $: vb = cadrer(etroit ? CADRE_ETROIT : CADRE_LARGE, ratio);
  $: upp = cw > 0 ? vb.w / cw : 1; // unités carte par pixel
  $: vbTxt = `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`;

  /* ------------------------------------------------------------------
     Points de passage. k : 'ferme' (1er décembre 2026), 'avant' (fermé auparavant), 'ouvert'.
     mode : 'route' (rond) ou 'rail' (carré). Les points proches sont regroupés en colonnes
     (marqueur décalé + filet vers l'emplacement réel).
     ------------------------------------------------------------------ */
  const PTS = D.pts;
  const I = T.items;
  const item = (id, k, mode, sous, majeur = true, cacheEtroit = false) =>
    ({ id, k, mode, nom: Array.isArray(I[id]) ? I[id][0] : I[id], sous: sous ?? (Array.isArray(I[id]) ? I[id][1] : null), majeur, cacheEtroit, vrai: PTS[id].p });
  const COLONNES = [
    { id: 'narva', cote: 'g', large: [27.72, 60.3], etroit: [27.62, 60.12], tete: T.tetes.narva,
      items: [item('narva1', 'ferme', 'route'), item('narva2', 'avant', 'route', null, false), item('narvaRail', 'ouvert', 'rail', null, false)] },
    { id: 'sudest', cote: 'g', large: [26.75, 58.2], etroit: [26.9, 58.22], tete: T.tetes.sudest,
      items: [item('saatse', 'ferme', 'route'), item('koidulaRail', 'avant', 'rail', null, false, false), item('koidula', 'ferme', 'route'),
              item('luhamaa', 'ferme', 'route')] },
    { id: 'lettonie', cote: 'd', large: [28.95, 57.58], etroit: [28.85, 57.47], sansSousEtroit: true, tete: T.tetes.lettonie,
      items: [item('pededze', 'avant', 'route', null, false), item('vientuli', 'avant', 'route', null, false), item('karsavaRail', 'avant', 'rail', null, false, true),
              item('grebneva', 'ouvert', 'route'), item('zilupeRail', 'ouvert', 'rail', null, false, true), item('terehova', 'ouvert', 'route')] }
  ];
  // points finlandais : marqueurs à leur place, nom à côté
  const FINLANDE = [
    { id: 'vaalimaa', k: 'avant', mode: 'route', a: 'd', aE: 'g', fin: true },
    { id: 'vainikkala', k: 'ouvert', mode: 'rail', a: 'g', aE: 'g', dyE: 6, fin: true },
    { id: 'nuijamaa', k: 'avant', mode: 'route', a: 'd', aE: 'g', dxE: -8, dyE: -2, fin: true },
    { id: 'imatra', k: 'avant', mode: 'route', a: 'd', aE: 'g', dyE: -3, fin: true }
  ].map((e) => ({ ...e, nom: I[e.id], p: PTS[e.id].p }));
  const TETE_FIN = { large: [24.15, 61.24], etroit: [23.72, 61.13] };

  // hauteurs en pixels écran
  const DX = 11;
  function disposer(etroit, upp, vb) {
    const H_TETE = etroit ? 19 : 21, H_MAJ = etroit ? 29 : 32, H_MIN = etroit ? 17.5 : 19;
    const out = [];
    for (const c of COLONNES) {
      const items = c.items.filter((it) => !(etroit && it.cacheEtroit));
      const [x, y] = P(...(etroit ? c.etroit : c.large));
      const th = { x, y: y + 14 * upp };
      let cur = y + H_TETE * upp;
      const pos = items.map((it) => {
        const sous = etroit && c.sansSousEtroit ? null : it.sous;
        const h = it.majeur && sous ? H_MAJ : H_MIN;
        const m = { ...it, sous, x, y: cur + 8 * upp };
        cur += h * upp;
        return m;
      });
      // la colonne reste dans le cadre (marge de 34 px en bas, 12 px en haut)
      let dy = 0;
      const basMax = vb.y + vb.h - 34 * upp, hautMin = vb.y + 12 * upp;
      if (cur > basMax) dy = basMax - cur;
      if (y + dy < hautMin) dy = hautMin - y;
      if (dy) { th.y += dy; pos.forEach((m) => (m.y += dy)); }
      out.push({ ...c, th, pos });
    }
    return out;
  }
  $: COLS = disposer(etroit, upp, vb);

  // pictogrammes (en pixels, centrés sur 0,0)
  const R = 5.6;
  const COUL = { ferme: '#dd203c', avant: '#8d8d92', ouvert: '#141414' };

  /* ------------------------------------------------------------------
     Étiquettes
     ------------------------------------------------------------------ */
  const PAYS_NOMS = [
    { t: T.pays.est, p: [25.35, 58.78], etroit: [25.25, 58.82] },
    { t: T.pays.lva, p: [25.6, 56.72], etroit: [26.0, 56.47] },
    { t: T.pays.rus, p: [31.6, 58.3], etroit: [29.75, 58.75] }
  ].map((e) => ({ ...e, xy: P(...e.p), xyE: P(...(e.etroit || e.p)) }));
  const MERS = [
    { t: T.mers.finlande, p: [23.55, 59.86], large: true },
    { t: T.mers.riga, p: [22.9, 57.62], etroit: [24.05, 57.72] },
    { t: T.mers.baltique, p: [20.75, 58.1], large: true },
    { t: T.mers.ladoga, p: [31.45, 60.95], large: true }
  ].map((e) => ({ ...e, xy: P(...e.p), xyE: P(...(e.etroit || e.p)) }));
  const LAC = { t: T.mers.peipous, xy: P(27.17, 58.8) };
  const VILLES = [
    { t: T.villes.tallinn, p: [24.75, 59.44], a: 'b', cap: true },
    { t: T.villes.helsinki, p: [24.94, 60.17], a: 'h', cap: true },
    { t: T.villes.riga, p: [24.11, 56.95], a: 'g', cap: true, large: true },
    { t: T.villes.spb, p: [30.31, 59.94], a: 'b', aE: 'bg', grand: true },
    { t: T.villes.pskov, p: [28.33, 57.82], a: 'h', moyen: true },
    { t: T.villes.tartu, p: [26.72, 58.38], a: 'g' }
  ].map((e) => ({ ...e, xy: P(...e.p) }));
  const etoile = (r) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(3) + ',' + (Math.sin(a) * q).toFixed(3); }
    return d + 'Z';
  };

  /* ------------------------------------------------------------------
     Fond précalculé en image (SVG autonome)
     ------------------------------------------------------------------ */
  const NS = 'vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"';
  const flou = (id, sd, m = 40) => `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%"><feGaussianBlur stdDeviation="${sd.toFixed(3)}"/></filter>`;
  const cuire = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  let fond = null, generation = 0, minuteur = 0, cleImg = '';
  async function preparer(W, Hh, vb, u) {
    const vbS = `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`;
    const ma = ++generation;
    const ligne = (d, coul, op, ep) => `<path d="${d}" fill="none" stroke="${coul}" stroke-opacity="${op}" stroke-width="${ep}" ${NS}/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="${vbS}" preserveAspectRatio="xMidYMid slice"><defs>${flou('r', 11 * u, 5)}${flou('l', 5 * u, 20)}</defs>` +
      `<path d="${D.land}" fill="#b9d6d3" filter="url(#r)"/><path d="${D.land}" fill="#fff"/><path d="${D.rus}" fill="#f1eee9"/>` +
      `<path d="${D.lakes}" fill="#cfe3e1" filter="url(#l)"/><path d="${D.lakes}" fill="#e7f1f0"/>` +
      `<path d="${D.urban}" fill="#e9e3dc"/>` +
      ligne(D.roads, '#ebe6e0', 1, 0.8) +
      ligne(D.estRus, '#dd203c', 0.06, 9) + ligne(D.estRus, '#dd203c', 0.12, 5) +
      ligne(D.borders, '#8c8c90', 0.12, 4) + ligne(D.borders, '#7b7b80', 1, 0.8) +
      `</svg>`;
    const src = cuire(svg);
    const im = new Image(); im.src = src;
    if (im.decode) await im.decode().catch(() => {});
    if (ma === generation) fond = src;
  }
  $: if (cw > 0) {
    const cle = cw + (etroit ? 'e' : 'l');
    if (cle !== cleImg) {
      cleImg = cle; clearTimeout(minuteur);
      const W = cw, Hh = Math.round(cw / ratio), v = vb, u = upp;
      minuteur = setTimeout(() => preparer(W, Hh, v, u), fond ? 180 : 0);
    }
  }
  const f = (v) => v.toFixed(3);
</script>

<main class="bloc">
  <header class="tete">
    <h1>{T.titre}</h1>
  </header>

  <ul class="cle" aria-label="Clé de lecture">
    <li><svg width="18" height="14" viewBox="-9 -7 18 14" aria-hidden="true"><circle r="5.6" fill="#dd203c" stroke="#fff" stroke-width="1.2"/><path d="M-2.2-2.2L2.2 2.2M2.2-2.2L-2.2 2.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>{T.cle[0]}</li>
    <li><svg width="18" height="14" viewBox="-9 -7 18 14" aria-hidden="true"><circle r="5.6" fill="#8d8d92" stroke="#fff" stroke-width="1.2"/><path d="M-2.2-2.2L2.2 2.2M2.2-2.2L-2.2 2.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>{T.cle[1]}</li>
    <li><svg width="18" height="14" viewBox="-9 -7 18 14" aria-hidden="true"><circle r="4.6" fill="#fff" stroke="#141414" stroke-width="2.2"/></svg>{T.cle[2]}</li>
    <li><svg width="18" height="14" viewBox="-9 -7 18 14" aria-hidden="true"><rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="1.6" fill="#fff" stroke="#6e6e73" stroke-width="1.6"/></svg>{T.cle[3]}</li>
  </ul>

  <div class="scene" bind:clientWidth={cw} style="aspect-ratio:{etroit ? '7 / 10' : '7 / 5'}" role="img" aria-label={T.carte}>
    {#if cw > 0}
    {#if fond}<img class="couche" src={fond} alt="" />{/if}
    <div class="voile"></div>

    <svg class="couche textes" viewBox={vbTxt} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {#each PAYS_NOMS as e}
        {#if !(e.large && etroit)}
          <text class="pays" x={(etroit ? e.xyE : e.xy)[0]} y={(etroit ? e.xyE : e.xy)[1]} font-size={f(10.5 * upp)} letter-spacing={f(2.4 * upp)} text-anchor="middle">{e.t.toUpperCase()}</text>
        {/if}
      {/each}
      {#each MERS as e}
        {#if !(e.large && etroit)}
          <text class="mer" font-size={f(12.5 * upp)} text-anchor="middle">
            {#each e.t as l, j}<tspan x={(etroit ? e.xyE : e.xy)[0]} y={(etroit ? e.xyE : e.xy)[1] + j * 15 * upp}>{l}</tspan>{/each}
          </text>
        {/if}
      {/each}
      <text class="mer" font-size={f(10.5 * upp)} text-anchor="middle">
        {#each LAC.t as l, j}<tspan x={LAC.xy[0]} y={LAC.xy[1] + j * 12.5 * upp}>{l}</tspan>{/each}
      </text>

      {#each VILLES.filter((v) => !(etroit && v.large) && !(v.moyen && !etroit && cw < 900)) as e}
        {@const a = etroit && e.aE ? e.aE : e.a}
        <g transform="translate({e.xy[0].toFixed(2)} {e.xy[1].toFixed(2)})">
          {#if e.cap}<path d={etoile(5.2 * upp)} class="point" />{:else}<circle r={(e.grand ? 3.2 : 2.5) * upp} class="point" />{/if}
          <text class="ville" font-size={f(13 * upp)} stroke-width={f(3.2 * upp)}
                text-anchor={a === 'd' ? 'start' : a === 'g' || a === 'bg' ? 'end' : 'middle'}
                x={(a === 'd' ? 7 : a === 'g' ? -7 : a === 'bg' ? 12 : 0) * upp} y={(a === 'h' ? -8 : a === 'b' || a === 'bg' ? 15.5 : 4.4) * upp}>{e.t}</text>
        </g>
      {/each}

      <!-- Finlande : points à leur place -->
      {#each FINLANDE as e}
        {@const a = etroit ? e.aE : e.a}
        <g transform="translate({e.p[0].toFixed(2)} {e.p[1].toFixed(2)})">
          <text class="nom-fin" font-size={f(12 * upp)} stroke-width={f(3.2 * upp)} text-anchor={a === 'd' ? 'start' : a === 'g' ? 'end' : 'middle'}
                x={((a === 'd' ? 9 : a === 'g' ? -9 : 0) + (etroit ? e.dxE || 0 : 0)) * upp} y={((a === 'b' ? 18 : 4.2) + (etroit ? e.dyE || 0 : 0)) * upp}>{e.nom}</text>
        </g>
      {/each}
      <g>
        {#each [etroit ? TETE_FIN.etroit : TETE_FIN.large] as tp}
          {@const xy = P(...tp)}
          <text class="tete-col" x={xy[0]} y={xy[1]} font-size={f(14.5 * upp)} stroke-width={f(3.4 * upp)}>{T.tetes.finlande}</text>
          {#each cw < 900 ? T.tetes.finlandeSousE : [T.tetes.finlandeSous] as l, j}
            <text class="sous" x={xy[0]} y={xy[1] + (15 + 13.5 * j) * upp} font-size={f(11.5 * upp)} stroke-width={f(3.2 * upp)}>{l}</text>
          {/each}
        {/each}
      </g>

      <!-- colonnes : filets vers l'emplacement réel, puis marqueurs et noms -->
      {#each COLS as c}
        {#each c.pos as m}
          {@const sx = m.x + (c.cote === 'g' ? 1 : -1) * 0 * upp}
          <polyline class="filet fond" points="{sx},{m.y} {m.vrai[0]},{m.vrai[1]}" />
          <polyline class="filet" points="{sx},{m.y} {m.vrai[0]},{m.vrai[1]}" />
        {/each}
      {/each}
      {#each COLS as c}
        {#each c.pos as m}<circle class="bout" cx={m.vrai[0]} cy={m.vrai[1]} r={1.9 * upp} />{/each}
      {/each}
      {#each COLS as c}
        {@const g = c.cote === 'g'}
        <text class="tete-col" x={c.th.x + (g ? 7 : -7) * upp} y={c.th.y} text-anchor={g ? 'end' : 'start'} font-size={f((cw < 400 ? 13.5 : 14.5) * upp)} stroke-width={f(3.4 * upp)}>{c.tete}</text>
        {#each c.pos as m}
          {@const tx = m.x + (g ? -DX : DX) * upp}
          <text class="nom" x={tx} y={m.y + 4.4 * upp} text-anchor={g ? 'end' : 'start'} font-size={f(13 * upp)} stroke-width={f(3.4 * upp)}>{m.nom}{#if !m.majeur && m.sous && cw >= 720}<tspan class="suffixe" font-size={f(11.5 * upp)} dx={f(5 * upp)}>{m.sous}</tspan>{/if}</text>
          {#if m.majeur && m.sous}
            <text class="sous" x={tx} y={m.y + 18.5 * upp} text-anchor={g ? 'end' : 'start'} font-size={f(11.5 * upp)} stroke-width={f(3.2 * upp)}>{m.sous}</text>
          {/if}
        {/each}
      {/each}

      <!-- marqueurs (taille constante à l'écran) -->
      {#each [...COLS.flatMap((c) => c.pos.map((m) => ({ ...m, p: [m.x, m.y] }))), ...FINLANDE] as m}
        <g transform="translate({m.p[0].toFixed(3)} {m.p[1].toFixed(3)}) scale({(upp * (m.fin ? 0.8 : 1)).toFixed(5)})">
          {#if m.mode === 'rail'}
            {#if m.k === 'ouvert'}<rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="1.6" fill="#fff" stroke="#141414" stroke-width="2.2" />
            {:else}<rect x="-5.4" y="-5.4" width="10.8" height="10.8" rx="1.8" fill={COUL[m.k]} stroke="#fff" stroke-width="1.2" /><path d="M-2.2-2.2L2.2 2.2M2.2-2.2L-2.2 2.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round" />{/if}
          {:else if m.k === 'ouvert'}<circle r="4.8" fill="#fff" stroke="#141414" stroke-width="2.4" />
          {:else}<circle r={R} fill={COUL[m.k]} stroke="#fff" stroke-width="1.2" /><path d="M-2.2-2.2L2.2 2.2M2.2-2.2L-2.2 2.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round" />{/if}
        </g>
      {/each}
    </svg>

    <div class="globe" aria-hidden="true"><svg viewBox="-102 -102 204 204">
      <circle r="100" class="g-mer" /><path d={G.land} class="g-terre" /><path d={G.grille} class="g-grille" /><path d={G.cadre} class="g-cadre" />
    </svg></div>
    <div class="echelle" aria-hidden="true"><span>100 km</span><i style="width:{(100 * KM / upp).toFixed(1)}px"></i></div>
    {/if}
  </div>

  <p class="source">{T.source}</p>
</main>

<style>
  .bloc{max-width:1040px;margin:0 auto;padding:6px var(--marge) 10px;display:flex;flex-direction:column;gap:14px}
  .tete{display:flex;flex-direction:column;gap:6px}
  h1{font-family:var(--titre);font-weight:700;font-size:clamp(21px,3.3vw,28px);line-height:1.16;text-wrap:balance}
  .chapo{font-size:15px;line-height:1.4;color:var(--gris);max-width:72ch}
  .cle{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;line-height:1.3;color:#3b3b40}
  .cle li{display:flex;align-items:center;gap:6px;white-space:nowrap}
  .cle svg{flex:none;display:block}

  .scene{position:relative;line-height:0;overflow:hidden;background:#e7f1f0}
  .voile{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 18px 10px #fff}
  .couche{position:absolute;inset:0;display:block;width:100%;height:100%}
  img.couche{object-fit:fill;pointer-events:none;user-select:none}

  .textes text{font-family:var(--texte);fill:var(--encre)}
  text.pays{font-weight:500;fill:#2a2a2d}
  text.mer{font-style:italic;fill:#86aeab}
  text.ville{font-weight:400;paint-order:stroke;stroke:#fff;stroke-opacity:.85;stroke-linejoin:round}
  text.nom-fin{font-weight:500;fill:#4a4a4f;paint-order:stroke;stroke:#fff;stroke-opacity:.9;stroke-linejoin:round}
  .point{fill:#141414}
  .filet{fill:none;stroke:#141414;stroke-width:.8;vector-effect:non-scaling-stroke;stroke-linejoin:round}
  .filet.fond{stroke:#fff;stroke-opacity:.85;stroke-width:3}
  .bout{fill:#141414;stroke:#fff;stroke-width:1;vector-effect:non-scaling-stroke}
  .textes text.tete-col{font-family:var(--titre);font-weight:700;paint-order:stroke;stroke:#fff;stroke-opacity:.92;stroke-linejoin:round}
  text.nom{font-weight:600;paint-order:stroke;stroke:#fff;stroke-opacity:.92;stroke-linejoin:round}
  .textes tspan.suffixe{font-weight:400;fill:var(--gris)}
  text.sous{font-weight:400;fill:#55555a;paint-order:stroke;stroke:#fff;stroke-opacity:.92;stroke-linejoin:round;font-variant-numeric:lining-nums}

  .globe{position:absolute;top:12px;right:12px;width:86px;height:86px;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.22)}
  .globe svg{display:block;width:100%;height:100%}
  .g-mer{fill:#fff}
  .g-terre{fill:#d9d9d9}
  .g-grille{fill:none;stroke:#fff;stroke-width:1.1;stroke-opacity:.9}
  .g-cadre{fill:none;stroke:#dd203c;stroke-width:4.5;stroke-linejoin:miter}
  .echelle{position:absolute;left:12px;bottom:12px;display:flex;flex-direction:column;gap:3px;font-size:11.5px;line-height:1;color:#5a5a5e}
  .echelle i{display:block;height:1px;background:#5a5a5e}

  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .globe{width:70px;height:70px;top:10px;right:10px}
  }
</style>
