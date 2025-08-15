// app.js
// Simple interactive listing that highlights free vs non-free Websim models.
// Uses a small dataset in models.json (fetched). Keeps logic transparent.

const MODEL_SOURCE = 'models.json';

const state = {
  models: [],
  declaredNonFree: false, // whether user declared using 1 non-free model
};

const el = {
  grid: document.getElementById('model-grid'),
  stats: document.getElementById('stats'),
  select: document.getElementById('use-nonfree'),
  declarationArea: document.getElementById('declaration-area')
};

async function loadModels(){
  try {
    const res = await fetch(MODEL_SOURCE);
    const models = await res.json();
    state.models = models;
    render();
  } catch(err){
    el.grid.innerHTML = '<p class="note">Failed to load model list.</p>';
    console.error(err);
  }
}

function calcStats(){
  const total = state.models.length;
  const freeCount = state.models.filter(m => m.allowed === true).length;
  // If user declares using 1 non-free, we add it as used non-free model separately.
  const declaredNonFreeCount = state.declaredNonFree ? 1 : 0;
  // Total used models in project = total + declaredNonFreeCount (we display ratio relative to project)
  const usedTotal = total + declaredNonFreeCount;
  // For contest rule: 90% must be free models. We'll compute current free percentage if declaredNonFree is included.
  const freeUsed = freeCount; // declared non-free is non-free
  const freePct = Math.round((freeUsed / usedTotal) * 100);
  return { total, freeCount, declaredNonFreeCount, usedTotal, freeUsed, freePct };
}

function renderStats(){
  const s = calcStats();
  el.stats.innerHTML = `
    <div><strong>Model pool:</strong> ${s.total} models.</div>
    <div><strong>Free Websim models available:</strong> ${s.freeCount}</div>
    <div><strong>Declared non-free used:</strong> ${s.declaredNonFreeCount}</div>
    <div style="margin-top:6px"><strong>Project free %:</strong> ${s.freePct}%</div>
    <div class="note">${s.freePct >= 90 ? 'OK — 90%+ free models.' : 'Warning — below 90% free models.'}</div>
  `;
}

function renderModels(){
  el.grid.innerHTML = '';
  state.models.forEach(m => {
    const card = document.createElement('article');
    card.className = 'card';
    // colored left border to make highlights obvious
    card.style.borderColor = m.allowed ? 'rgba(11,157,88,0.12)' : 'rgba(243,156,18,0.12)';
    card.innerHTML = `
      <div class="thumb" aria-hidden="true">${m.type || 'Model'}</div>
      <div class="info">
        <div class="model-name">${escapeHtml(m.name)}</div>
        <p class="model-meta">${escapeHtml(m.description || '')}</p>
      </div>
      <div>
        <div class="badge ${m.allowed ? 'free' : 'nonfree'}">${m.allowed ? 'Free (Websim)' : m.licenseLabel || 'Non-free / Limited'}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:8px;text-align:right;">v${m.version}</div>
      </div>
    `;
    el.grid.appendChild(card);
  });
}

function renderDeclaration(){
  // If a non-free model is declared used, show its detail (we use an example entry)
  if(!state.declaredNonFree){
    el.declarationArea.innerHTML = `<p class="note">No non-free model declared. All used models should be free Websim models to comply.</p>`;
    return;
  }

  // Example: we declare one non-free model used for <10% of project.
  // Provide URL and version as required by the contest instruction.
  const declared = {
    name: "ProModelX (example non-free)",
    url: "https://example.com/pro-modelx",
    version: "2.3.1",
    note: "This non-free model is used for a small visual detail (≤10% of project). Main 90%+ content uses Free Websim models listed above."
  };

  el.declarationArea.innerHTML = `
    <div><strong>Declared non-free model (≤10% of project):</strong></div>
    <div class="note">
      Name: <strong>${escapeHtml(declared.name)}</strong><br>
      Version: <strong>${escapeHtml(declared.version)}</strong><br>
      URL: <a href="${escapeAttr(declared.url)}" target="_blank" rel="noopener">${escapeHtml(declared.url)}</a><br>
      Note: ${escapeHtml(declared.note)}
    </div>
  `;
}

function render(){
  renderStats();
  renderModels();
  renderDeclaration();
}

// small helpers
function escapeHtml(s){
  if(!s) return '';
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function escapeAttr(s){
  return s.replaceAll('"','%22');
}

el.select.addEventListener('change', e => {
  state.declaredNonFree = e.target.value === 'one';
  render();
});

// initial load
loadModels();

