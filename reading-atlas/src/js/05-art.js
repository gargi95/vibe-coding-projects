/* ---------- art ---------- */
const cover = (b) => {
  const c = COL[b.color],
    u = coverUrl(b);
  if (u)
    return `<div class="cover photo"><img src="${esc(u)}" alt="Cover of ${esc(b.title)}" draggable="false"></div>`;
  return `<div class="cover" style="--c:${c[0]};--t:${c[1]}"><b>${esc(b.title)}</b>${use('m-' + b.motif)}<small>${esc(b.author)}</small></div>`;
};
const mini = (b) => {
  const c = COL[b.color],
    u = coverUrl(b);
  if (u) return `<span class="mini"><img src="${esc(u)}" alt=""></span>`;
  return `<span class="mini" style="background:${c[0]};color:${c[1]}">${use('m-' + b.motif)}</span>`;
};
const berries = (r) =>
  `<span class="berries" role="img" aria-label="${n(r, 'strawberry', 'strawberries')} out of 5">${[1, 2, 3, 4, 5].map((i) => `<svg viewBox="0 0 24 24" class="${i <= r ? 'on' : ''}"><use href="#i-berry"/></svg>`).join('')}</span>`;
const deco = {
  plant: [
    92,
    `<svg class="deco" width="92" height="170" viewBox="0 0 92 170"><g class="sway"><path d="M46 78C20 70 14 100 10 150M46 78c30-10 34 20 36 56M46 78C38 60 22 52 14 38M46 78c4-24 18-34 28-44M46 78C46 50 44 34 44 14" fill="none" stroke="#6F8B6E" stroke-width="2.500"/><g fill="#A8C3A0"><path d="M44 14c-9-3-9-10-2-14 8 3 9 10 2 14ZM14 38C4 40 0 33 4 26c8-1 13 5 10 12ZM74 34c0-9 7-13 14-9 1 8-6 13-14 9ZM26 54c-9 4-14-1-14-8 7-4 14 0 14 8ZM60 50c-2-9 4-14 11-13 3 7-2 14-11 13Z"/><path d="M45 44c-9 2-13-4-10-11 8-1 12 5 10 11ZM46 34c8 2 13-3 11-10-8-2-13 4-11 10Z"/></g><g fill="#6F8B6E"><path d="M12 112c-10-2-13-10-7-16 8 2 12 9 7 16ZM11 134c9-1 13-9 8-16-8 1-13 8-8 16ZM10 154c-8-3-9-10-4-15 7 3 9 9 4 15ZM80 104c9-2 12-9 7-15-8 2-11 8-7 15ZM81 124c-9-1-12-8-7-15 8 1 12 8 7 15ZM82 140c7-3 8-9 4-14-7 3-8 8-4 14Z"/></g></g><path d="M26 82h44l-6 82q0 6-6 6H38q-6 0-6-6Z" fill="#C9B6E4"/><path d="M22 76h52v15H22Z" fill="#b29bd6"/><path d="M48 120c4-7 14 0 0 11-14-11-4-18 0-11Z" fill="#FFF8F1"/></svg>`,
  ],
  candle: [
    62,
    `<svg class="deco" width="62" height="128" viewBox="0 0 62 128"><circle class="twk" cx="31" cy="28" r="62" fill="url(#glow)"/><g class="flick"><path d="M31 4c9 13 11 19 8 27-3 7-13 7-16 0-3-8 0-13 8-27Z" fill="#f2b95e"/><path d="M31 17c5 7 5 11 3 15-2 3-5 3-7 0-2-5 1-9 4-15Z" fill="#fff3cf"/></g><path d="M31 34v10" stroke="#5d4334" stroke-width="2"/><path d="M18 44q13-7 26 0v66H18Z" fill="#FFF8F1"/><path d="M18 44q13-7 26 0v8c-4 10-7-3-10 4-2 8-6 2-8-2s-5 6-8 1Z" fill="#f3e3d4"/><path d="M4 108h54q-3 18-17 18H21Q7 126 4 108Z" fill="#D8B36A"/><path d="M4 108h54l-1 5H5Z" fill="#e9cd92"/></svg>`,
  ],
  milk: [
    70,
    `<svg class="deco" width="70" height="132" viewBox="0 0 70 132"><path d="m40 2 8 2-8 40-7-2Z" fill="#EFA3C8"/><path d="M22 24h26v16c0 9 12 14 12 28v54q0 8-8 8H18q-8 0-8-8V68c0-14 12-19 12-28Z" fill="#fff" opacity=".6"/><path d="M14 62h42q4 4 4 10v50q0 8-8 8H18q-8 0-8-8V72q0-6 4-10Z" fill="#f3a9cb"/><path d="M10 92h50v40H10Z" fill="#FFF8F1" opacity="0"/><path d="M19 20h32v9H19Z" fill="#FFF8F1"/><circle cx="35" cy="97" r="20" fill="#FFF8F1"/><use href="#s-strawberry" x="17" y="78" width="36" height="36"/><path d="M17 72v42" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"/></svg>`,
  ],
  globe: [
    104,
    `<svg class="deco" width="104" height="146" viewBox="0 0 104 146"><path d="M80 15a51 51 0 0 1-39 93" fill="none" stroke="#D8B36A" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="54" r="41" fill="#C9B6E4"/><g fill="#A8C3A0"><path d="M22 26c10-12 24-12 30-7 3 7-5 8-8 14 4 7-6 12-9 21-9-4-18-14-13-28Z"/><path d="M58 47c9-6 20-3 26 5 0 13-7 22-14 28-9-2-5-12-11-17-6-4-7-11-1-16Z"/><path d="M34 70c7 0 11 6 9 14l-5 7c-5-6-9-13-4-21Z"/></g><path d="M18 37a37 37 0 0 1 20-19" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M50 108h8v18h-8Z" fill="#D8B36A"/><path d="M26 138q2-14 28-14t28 14v8H26Z" fill="#8d6b54"/></svg>`,
  ],
  flowers: [
    78,
    `<svg class="deco" width="78" height="150" viewBox="0 0 78 150"><g class="sway" style="transform-origin:50% 100%"><path d="M38 100C36 70 22 54 18 34M40 100c0-40 0-50 2-76M42 100c2-30 12-40 20-54" fill="none" stroke="#6F8B6E" stroke-width="2.500"/><use href="#s-flower" x="-4" y="6" width="44" height="44"/><use href="#s-flower" x="22" y="-8" width="42" height="42"/><use href="#s-flower" x="42" y="22" width="40" height="40"/></g><path d="M20 90h38c-2 8 8 14 8 30 0 18-10 30-27 30s-27-12-27-30c0-16 10-22 8-30Z" fill="#C9B6E4"/><path d="M17 86h44v9H17Z" fill="#b29bd6"/><path d="M20 120q19 10 38 0" fill="none" stroke="#FFF8F1" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/></svg>`,
  ],
  tea: [
    78,
    `<svg class="deco" width="78" height="78" viewBox="0 0 64 64"><use href="#s-teacup"/></svg>`,
  ],
};
const windowArt = `<svg viewBox="0 0 290 372" aria-hidden="true"><defs><clipPath id="wc"><path d="M22 340V145a123 123 0 0 1 246 0v195Z"/></clipPath><linearGradient id="sd" x2="0" y2="1"><stop stop-color="#cfe3ee"/><stop offset=".55" stop-color="#fbe3ea"/><stop offset="1" stop-color="#fff3d6"/></linearGradient><linearGradient id="sn" x2="0" y2="1"><stop stop-color="#1f2742"/><stop offset=".6" stop-color="#4A3B5F"/><stop offset="1" stop-color="#8a6c9b"/></linearGradient></defs>
<path d="M4 344V145a141 141 0 0 1 282 0v199Z" fill="var(--wood)"/><path d="M13 344V145a132 132 0 0 1 264 0v199Z" fill="var(--wood2)"/>
<g clip-path="url(#wc)" class="pane"><g class="day"><rect width="290" height="350" fill="url(#sd)"/><g fill="#fff" opacity=".85"><path d="M48 120q4-16 20-12 8-14 24-6 16-2 16 18Z"/><path d="M178 78q4-12 16-9 8-11 20-4 13 0 13 13Z"/></g></g>
<g class="night"><rect width="290" height="350" fill="url(#sn)"/><g fill="#fff3cf"><circle class="twk" cx="60" cy="96" r="1.800"/><circle cx="92" cy="60" r="1.400"/><circle class="twk" cx="130" cy="38" r="2" style="animation-delay:-1.200s"/><circle cx="52" cy="150" r="1.300"/><circle cx="168" cy="120" r="1.500"/><circle class="twk" cx="110" cy="128" r="1.700" style="animation-delay:-2s"/><circle cx="240" cy="160" r="1.500"/><circle cx="84" cy="182" r="1.200"/><circle class="twk" cx="222" cy="56" r="1.400"/></g></g>
<g class="sunny"><circle cx="196" cy="126" r="44" fill="#fff3d6" opacity=".7"/><circle cx="196" cy="126" r="28" fill="#f6d489"/></g>
<g class="moony"><circle cx="190" cy="98" r="46" fill="#F3D69A" opacity=".16"/><path d="M196 68a31 31 0 1 0 27 44 25 25 0 0 1-27-44Z" fill="#F3D69A"/></g>
<g class="day"><path d="M0 236q70-46 150-12t150-20v150H0Z" fill="#cfe0c8"/><path d="M0 276q90-38 170-8t130-12v100H0Z" fill="#A8C3A0"/><path d="M0 310q90-22 290 0v50H0Z" fill="#86a583"/></g>
<g class="night"><path d="M0 236q70-46 150-12t150-20v150H0Z" fill="#54507c"/><path d="M0 276q90-38 170-8t130-12v100H0Z" fill="#3f4064"/><path d="M0 310q90-22 290 0v50H0Z" fill="#313553"/></g>
<g><path d="M68 232h48v38H68Z" fill="#FFF1E0"/><path d="m58 236 34-30 34 30Z" fill="#b98494"/><path d="M106 208h8v16l-8-7Z" fill="#8d6b54"/><path d="M86 252a6 6 0 0 1 12 0v18H86Z" fill="#7A5A46"/><path d="M73 243h9v9h-9ZM102 243h9v9h-9Z" fill="#c8dbe0"/></g><g class="night"><path d="M68 236h48v34H68ZM58 236l34-30 14 12v-10h8v17l12 11Z" fill="#2C3550" opacity=".42"/><path d="M73 243h9v9h-9ZM102 243h9v9h-9Z" fill="#ffdf94"/><circle class="twk" cx="92" cy="248" r="52" fill="url(#glow)"/></g></g>
<g fill="none" stroke="var(--wood2)" stroke-width="8"><path d="M145 22v318M22 196h246M145 145 58 58M145 145l87-87"/><path d="M68 145a77 77 0 0 1 154 0" stroke-width="6"/></g>
<path d="M-8 340h306v18q0 6-6 6H-2q-6 0-6-6Z" fill="var(--wood)"/><path d="M-8 340h306v7H-8Z" fill="var(--wood2)"/></svg>`;
const bunny = `<svg viewBox="0 0 150 172" aria-hidden="true"><ellipse cx="75" cy="166" rx="66" ry="8" fill="#EFA3C8"/><g class="breathe"><g class="ear" style="transform-origin:60% 100%"><path d="M55 62C36 32 37 4 48 3s22 24 21 54Z" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/><path d="M56 50C46 30 45 14 49 13s12 18 13 36Z" fill="#F6C6DC"/></g><path d="M95 62c19-30 18-58 7-59S80 27 81 57Z" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/><path d="M94 50c10-20 11-36 7-37S89 31 88 49Z" fill="#F6C6DC"/>
<path d="M30 164c-6-40 14-64 45-64s51 24 45 64Z" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/><path d="M42 112c18 12 48 12 66 0l4 13c-22 13-52 13-74 0Z" fill="#C9B6E4"/><path d="M97 120l13 3-4 25-12-3Z" fill="#b29bd6"/>
<ellipse cx="75" cy="80" rx="39" ry="34" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/><circle cx="48" cy="93" r="7" fill="#F6C6DC"/><circle cx="102" cy="93" r="7" fill="#F6C6DC"/>
<g class="blink" fill="#4A3B5F"><circle cx="60" cy="83" r="4.200"/><circle cx="90" cy="83" r="4.200"/><circle cx="61.500" cy="81.500" r="1.300" fill="#fff"/><circle cx="91.500" cy="81.500" r="1.300" fill="#fff"/></g><g fill="none" stroke="#D8B36A" stroke-width="2.500"><circle cx="60" cy="83" r="12"/><circle cx="90" cy="83" r="12"/><path d="M72 81q3-3 6 0"/></g><path d="M71.500 93h7L75 97Z" fill="#EFA3C8"/><path d="M69 100q3 3 6 0 3 3 6 0" fill="none" stroke="#b77995" stroke-width="1.600" stroke-linecap="round"/></g>
<path d="M75 134c-13-9-29-10-43-6v34c14-4 30-3 43 5 13-8 29-9 43-5v-34c-14-4-30-3-43 6Z" fill="#4A3B5F"/><path d="M75 136c-12-8-26-9-39-6v29c13-3 27-2 39 5 12-7 26-8 39-5v-29c-13-3-27-2-39 6Z" fill="#6a4f86"/><path d="M75 136v28" stroke="#D8B36A" stroke-width="2"/><use href="#m-moon" x="44" y="137" width="18" height="18" fill="#F3D69A"/><use href="#m-star" x="88" y="137" width="17" height="17" fill="#F3D69A"/><ellipse cx="36" cy="147" rx="9" ry="7" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/><ellipse cx="114" cy="147" rx="9" ry="7" fill="#FFF8F1" stroke="#dfc3ce" stroke-width="1.500"/></svg>`;
const ball = `<svg viewBox="0 0 46 62" aria-hidden="true"><path d="M23 1c13 0 21 9 21 20 0 10-10 16-13 24H15C12 37 2 31 2 21 2 10 10 1 23 1Z" fill="#EFA3C8"/><path d="M23 1c6 0 9 9 9 20 0 10-4 16-5 24h-8c-1-8-5-14-5-24 0-11 3-20 9-20Z" fill="#FFF8F1"/><path d="M16 45l2 7M30 45l-2 7" stroke="#7A5A46" stroke-width="1.500"/><path d="M16 52h14l-2 9H18Z" fill="#7A5A46"/></svg>`;
function stampSvg(r) {
  const c = r.code,
    h = hash(c),
    sh = h % 5,
    ink = `var(--ink-${'abcde'[(h >> 3) % 5]})`,
    nm = name(c).toUpperCase(),
    cap = C[c][1].toUpperCase(),
    dt = r.date
      ? fdate(r.date, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
      : 'UNDATED',
    m = 'm-' + r.first.motif,
    id = 'p' + c;
  const fs = (s, w, max) => Math.min(max, w / (s.length * 0.66)).toFixed(1);
  const t = (y, s, z, x = 70) =>
    `<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle">${esc(s)}</text>`;
  let g;
  if (sh === 0)
    g = `<circle cx="70" cy="70" r="60" stroke-width="3"/><circle cx="70" cy="70" r="39" stroke-width="1.500"/><path id="${id}a" d="M22.500 70a47.500 47.500 0 0 1 95 0" stroke="none"/><path id="${id}b" d="M15.500 70a54.500 54.500 0 0 0 109 0" stroke="none"/><g class="f"><text font-size="${fs(nm, 132, 14)}" text-anchor="middle"><textPath href="#${id}a" startOffset="50%">${esc(nm)}</textPath></text><text font-size="${fs(cap, 120, 11)}" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">${esc(cap)}</textPath></text><use href="#${m}" x="54" y="36" width="32" height="32"/>${t(87, dt, 9.5)}</g>`;
  else if (sh === 1)
    g = `<rect x="8" y="28" width="124" height="84" rx="6" stroke-width="3"/><rect x="14" y="34" width="112" height="72" rx="3" stroke-width="1.200"/><g class="f">${t(53, nm, fs(nm, 104, 16))}<use href="#${m}" x="22" y="61" width="28" height="28"/>${t(79, dt, 10.5, 88)}${t(100, cap, fs(cap, 100, 10))}</g>`;
  else if (sh === 2)
    g = `<ellipse cx="70" cy="70" rx="63" ry="46" stroke-width="3"/><ellipse cx="70" cy="70" rx="57" ry="40" stroke-width="1.200" stroke-dasharray="3 3"/><g class="f"><use href="#${m}" x="57" y="33" width="25" height="25"/>${t(75, nm, fs(nm, 100, 17))}${t(88, dt, 9.5)}${t(101, cap, fs(cap, 66, 9.5))}</g>`;
  else if (sh === 3) {
    let p = '';
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10,
        x = 70 + 57 * Math.cos(a),
        y = 70 + 57 * Math.sin(a);
      p +=
        (i ? '' : `M${x} ${y}`) +
        `A9.500 9.500 0 0 1 ${70 + 57 * Math.cos(a + Math.PI / 10)} ${70 + 57 * Math.sin(a + Math.PI / 10)}`;
    }
    g = `<path d="${p}Z" stroke-width="3"/><circle cx="70" cy="70" r="50" stroke-width="1.200"/><g class="f"><use href="#${m}" x="55" y="27" width="30" height="30"/>${t(76, nm, fs(nm, 88, 16))}${t(90, dt, 9.5)}${t(104, cap, fs(cap, 60, 9))}</g>`;
  } else
    g = `<path d="M38 12h64l32 58-32 58H38L6 70Z" stroke-width="3" stroke-linejoin="round"/><path d="M42 19h56l28 51-28 51H42L14 70Z" stroke-width="1.200"/><g class="f"><use href="#${m}" x="55" y="26" width="30" height="30"/>${t(77, nm, fs(nm, 98, 16))}${t(92, dt, 9.5)}${t(109, cap, fs(cap, 62, 9.5))}</g>`;
  return `<svg viewBox="0 0 140 140" aria-hidden="true" style="color:${ink}"><g fill="none" stroke="currentColor" opacity=".9">${g.replaceAll('class="f"', 'fill="currentColor" stroke="none" font-family="var(--body)" font-weight="700" letter-spacing=".4"')}</g></svg>`;
}
const stampBtn = (r) =>
  `<button class="stamp" style="--a:${(hash(r.code) % 17) - 8}deg" data-act="country" data-code="${r.code}" data-fk="st${r.code}" aria-label="${esc(name(r.code))}, stamped ${r.date ? fdate(r.date) : 'without a date'}. Show on the map">${stampSvg(r)}</button>`;
