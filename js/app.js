(() => {
const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const known = new Set(load('known', []));
let cat = 'All', recall = false, weak = false, order = QB.map((_, i) => i);

const btn = (target, label, style) =>
  `<button class="btn btn-sm btn-outline-${style}" data-bs-toggle="collapse" data-bs-target="#${target}" aria-expanded="false">${label}</button>`;

function card(i, n) {
  const x = QB[i], k = known.has(x.q);
  return `<div class="card qcard mb-3 ${k ? 'known' : ''}"><div class="card-body">
  <div class="mb-1"><span class="badge text-bg-primary">${x.c}</span> <span class="badge text-bg-secondary">${esc(x.t)}</span></div>
  <h2 class="card-title">${n}. ${esc(x.q)}</h2>
  <div id="a${i}" class="collapse ${recall ? '' : 'show'}">
    <p class="mb-2">${esc(x.a)}</p><div class="trick small mb-2"><b>Recall:</b> ${esc(x.r)}</div></div>
  <div class="d-flex gap-2 flex-wrap">
    ${recall ? btn('a' + i, 'Answer', 'success') : ''}
    ${x.code ? btn('c' + i, 'Code', 'dark-emphasis').replace('outline-dark-emphasis', 'outline-secondary') : ''}
    ${btn('f' + i, `Follow-up (${x.f.length})`, 'primary')}
    <button class="btn btn-sm ms-auto ${k ? 'btn-success' : 'btn-outline-success'}" data-known="${i}">${k ? '✓ Known' : 'Mark known'}</button>
  </div>
  ${x.code ? `<div id="c${i}" class="collapse"><pre class="mt-3 mb-0"><code>${esc(x.code)}</code></pre></div>` : ''}
  <div id="f${i}" class="collapse"><ul class="list-group mt-3">${x.f.map((f, j) => `<li class="list-group-item">
    <div class="d-flex justify-content-between gap-2"><b>${esc(f[0])}</b>${btn(`f${i}_${j}`, 'Show', 'secondary')}</div>
    <div id="f${i}_${j}" class="collapse"><div class="pt-2">${esc(f[1])}</div></div></li>`).join('')}</ul></div>
  </div></div>`;
}

function render() {
  const s = $('search').value.trim().toLowerCase();
  const ids = order.filter(i => {
    const x = QB[i];
    return (cat === 'All' || x.c === cat) && (!weak || !known.has(x.q)) &&
      (!s || JSON.stringify(x).toLowerCase().includes(s));
  });
  $('list').innerHTML = ids.map((i, n) => card(i, n + 1)).join('') || '<p class="text-center py-5">No questions found.</p>';
  const done = QB.filter(x => known.has(x.q)).length;
  $('count').textContent = `Showing ${ids.length} · Known ${done}/${QB.length}`;
  $('bar').style.width = (100 * done / QB.length) + '%';
  $('cats').innerHTML = ['All', ...new Set(QB.map(x => x.c))].map(c =>
    `<button class="btn btn-sm ${c === cat ? 'btn-primary' : 'btn-outline-primary'}" data-cat="${c}">${c}</button>`).join('');
}

document.addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.cat) { cat = d.cat; render(); }
  if (d.known !== undefined) {
    const q = QB[d.known].q;
    known.has(q) ? known.delete(q) : known.add(q);
    save('known', [...known]);
    if (weak) return render();
    const on = known.has(q);
    e.target.className = `btn btn-sm ms-auto ${on ? 'btn-success' : 'btn-outline-success'}`;
    e.target.textContent = on ? '✓ Known' : 'Mark known';
    e.target.closest('.qcard').classList.toggle('known', on);
    const done = QB.filter(x => known.has(x.q)).length;
    $('count').textContent = $('count').textContent.replace(/Known \d+/, 'Known ' + done);
    $('bar').style.width = (100 * done / QB.length) + '%';
  }
});
$('search').addEventListener('input', render);
$('recall').onclick = e => { recall = !recall; e.target.textContent = 'Recall mode: ' + (recall ? 'On' : 'Off'); render(); };
$('weak').onclick = e => { weak = !weak; e.target.classList.toggle('active', weak); render(); };
$('shuffle').onclick = () => {
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  render();
};
const setTheme = t => { document.documentElement.dataset.bsTheme = t; save('theme', t); };
setTheme(load('theme', 'light'));
$('theme').onclick = () => setTheme(document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark');
render();
})();
