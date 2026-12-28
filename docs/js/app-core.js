function getCanonicalApiUrl(url) {
  const fallback = 'https://script.google.com/macros/s/AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg/exec';
  const target = url || (typeof API_URL !== 'undefined' ? API_URL : '') || fallback;
  return target.replace(/script\.google\.com\/a\/[^\/]+\/macros\/s\//i, 'script.google.com/macros/s/');
}
if (typeof API_URL === 'undefined' || !API_URL || API_URL.includes('/a/')) {
  var API_URL = 'https://script.google.com/macros/s/AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg/exec';
} else {
  API_URL = getCanonicalApiUrl(API_URL);
}
const PREANALISIS=[1,2,3,4,5,18,19];
const ALL_REV_TYPES = [
  { value: 'termo', label: '🌡️ Temp. Ambiental' },
  { value: 'centrifugas', label: '⚙️ Centrífugas' },
  { value: 'mesones', label: '🧽 Mesones' },
  { value: 'refriTemp', label: '🧊 Temp. Refrigeradores' },
  { value: 'limpRefri', label: '🧹 Limp. Refrigeradores' },
  { value: 'conductividad', label: '💧 Conductividad' },
  { value: 'cobas', label: '🔬 Mantención Cobas' },
  { value: 'hematologia', label: '🩸 Hematología y Coagulación' },
  { value: 'tecEspeciales', label: '🧬 Técnicas Especiales y Fertilidad' },
  { value: 'elimMuestras', label: '🗑️ Eliminación Muestras' }
];

const ELIM_SECTORES_DEF = [
  { nombre: 'Suero (Química)', almacenamiento: '7 días (congelada)', dias: 7, meses: 0, nota: '' },
  { nombre: 'Sangre con EDTA (Hematología)', almacenamiento: '72 horas (refrigerada)', dias: 3, meses: 0, nota: '' },
  { nombre: 'Sangre con EDTA (Hb. Glicada)', almacenamiento: '72 horas (refrigerada)', dias: 3, meses: 0, nota: '' },
  { nombre: 'Sangre con EDTA (Citometría de flujo)', almacenamiento: '48 horas (refrigerada)', dias: 2, meses: 0, nota: '' },
  { nombre: 'Líquidos biológicos', almacenamiento: '14 días (refrigerada)', dias: 14, meses: 0, nota: '' },
  { nombre: 'Suero (Hanta)', almacenamiento: '45 días (refrigerada)', dias: 45, meses: 0, nota: '' },
  { nombre: 'Suero (VDRL)', almacenamiento: '48 horas (refrigerada)', dias: 2, meses: 0, nota: '' },
  { nombre: 'Sangre con EDTA (VIH)', almacenamiento: '48 horas (refrigerada)', dias: 2, meses: 0, nota: '' },
  { nombre: 'Sangre con EDTA (Hepatitis)', almacenamiento: '24 horas (refrigerada)', dias: 1, meses: 0, nota: '' },
  { nombre: 'Orinas (Urocultivo)', almacenamiento: '24 horas (refrigerada)', dias: 1, meses: 0, nota: '' },
  { nombre: 'Secreciones', almacenamiento: '5 días (refrigerada)', dias: 5, meses: 0, nota: '' },
  { nombre: 'Muestras virus respiratorios', almacenamiento: '5 días (refrigerada)', dias: 5, meses: 0, nota: '' },
  { nombre: 'Orinas (Química)', almacenamiento: '24 horas (refrigerada)', dias: 1, meses: 0, nota: '' },
  { nombre: 'Orinas (Screenings positivos)', almacenamiento: '7 días (refrigerada)', dias: 7, meses: 0, nota: '' },
  { nombre: 'Autoinmunidad (suero/plasma/orina/deposición/LCE)', almacenamiento: '1 mes congeladas/refrigeradas', dias: 0, meses: 1, nota: 'Las muestras del mes anterior se congelan y la del mes en curso se encuentran refrigeradas.' },
  { nombre: 'Semen', almacenamiento: '7 días (T° ambiente)', dias: 7, meses: 0, nota: '' },
  { nombre: 'Expectoración (Bacteriología)', almacenamiento: '7 días (refrigerada)', dias: 7, meses: 0, nota: '' },
  { nombre: 'Expectoración (TBC)', almacenamiento: '2 días (refrigerada)', dias: 2, meses: 0, nota: '' },
  { nombre: 'Muestras rechazadas', almacenamiento: '3 días (refrigerada)', dias: 3, meses: 0, nota: '' },
  { nombre: 'Muestras repetidas', almacenamiento: '3 días (refrigerada)', dias: 3, meses: 0, nota: '' },
  { nombre: 'Líquido Broncoalveolar (Técnicas especiales)', almacenamiento: '3 semanas (refrigerada)', dias: 21, meses: 0, nota: '' }
];

const MULTISELECT_CONFIGS = {
  'cent-chips': {
    icon: '⚙️',
    singular: 'centrífuga',
    plural: 'centrífugas',
    gender: 'f',
    placeholder: 'Seleccionar centrífugas…',
    hasPreanalisis: true
  },
  'meson-chips': {
    icon: '🧽',
    singular: 'sala',
    plural: 'salas',
    gender: 'f',
    placeholder: 'Seleccionar salas…'
  },
  'limp-refri-chips': {
    icon: '🧹',
    singular: 'equipo',
    plural: 'equipos',
    gender: 'm',
    placeholder: 'Seleccionar equipos de refrigeración…'
  },
  'rev-chips': {
    icon: '📋',
    singular: 'registro',
    plural: 'registros',
    gender: 'm',
    placeholder: 'Seleccionar registros a revisar…'
  }
};
const state={
  areas:[],centrifugas:[],salas:[],acciones:[],refrigeradores:[],refriLimpieza:[],
  personal:[],personalMap:{},personalByNameMap:{},
  cobasObs:[],ampm:'AM',ampmRefri:'AM',ampmConduct:'AM',
  qrInstance:null,qrTab:'areas',
  dashMes:new Date().getMonth()+1,dashAnio:new Date().getFullYear(),
  dashTab:'diario',dashData:null,dashMaestros:null,dashCache:null,
  maestrosPromise:null,modulosActivos:null,serverTimeOffset:0,
  selectedRefri:'',refriSubTab:'temp',refriVidaFilter:'activos',refriTurnoApagado:false,refriHistCache:{}
};

function debounce(fn, delay = 200) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function rebuildPersonalIndex() {
  state.personalMap = {};
  state.personalByNameMap = {};
  if (Array.isArray(state.personal)) {
    state.personal.forEach(p => {
      if (p.iniciales) {
        state.personalMap[p.iniciales.toUpperCase().trim()] = p;
      }
      if (p.nombre) {
        state.personalByNameMap[p.nombre.toUpperCase().trim()] = p;
      }
    });
  }
}

function getServerNow() {
  return new Date(Date.now() + (state.serverTimeOffset || 0));
}

function today() {
  const d = getServerNow();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function updateServerTimeOffset(st) {
  if (!st || !st.timestamp) return;
  state.serverTimeOffset = st.timestamp - Date.now();
  enforceMaxDateInputs();
}

function enforceMaxDateInputs() {
  const maxDate = today();
  document.querySelectorAll('input[type="date"]').forEach(inp => {
    inp.setAttribute('max', maxDate);
  });
}

function validateDateInputNotFuture(inputEl) {
  if (!inputEl || !inputEl.value) return true;
  const maxDate = today();
  if (inputEl.value > maxDate) {
    showToast('❌ No es posible seleccionar fechas futuras.', 'error');
    inputEl.value = maxDate;
    return false;
  }
  return true;
}

function isPmAllowedForDate(fechaVal) {
  const serverToday = today();
  if (!fechaVal || fechaVal < serverToday) return true;
  if (fechaVal === serverToday) {
    return getServerNow().getHours() >= 12;
  }
  return false;
}

function formatDDMMYYYY(val) {
  if (!val) return '';
  const strVal = String(val).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(strVal)) return strVal;
  const isoMatch = strVal.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[3].padStart(2, '0')}/${isoMatch[2].padStart(2, '0')}/${isoMatch[1]}`;
  }
  const cleaned = strVal.replace(/\s*\(.*\)\s*/g, '').trim();
  const d = new Date(cleaned);
  if (!isNaN(d.getTime())) {
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const anio = d.getFullYear();
    return `${dia}/${mes}/${anio}`;
  }
  return strVal;
}
function showToast(m,t='success'){const el=document.getElementById('toast');if(el){el.textContent=m;el.className=`show toast-${t}`;setTimeout(()=>{el.className=''},3200)}}
function setLoading(b,s,t,l){const btn=document.getElementById(b);if(btn)btn.disabled=l;const spin=document.getElementById(s);if(spin)spin.classList.toggle('visible',l);const txt=document.getElementById(t);if(txt)txt.style.display=l?'none':''}
async function fetchWithTimeout(url, options = {}, timeout = 45000, maxRetries = 2) {
  let lastError;
  const isPost = (options.method || 'GET').toUpperCase() === 'POST';
  const retries = isPost ? 0 : maxRetries;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const id = setTimeout(() => {
      try {
        controller.abort(new Error(`Timeout de red (${Math.round(timeout / 1000)}s)`));
      } catch (e) {
        controller.abort();
      }
    }, timeout);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(id);
      if (response.ok) return response;
      if (!isPost && attempt < retries && (response.status >= 500 || response.status === 404)) {
        await new Promise(res => setTimeout(res, 1000 * (attempt + 1)));
        continue;
      }
      return response;
    } catch (error) {
      clearTimeout(id);
      lastError = error;
      if (attempt < retries) {
        await new Promise(res => setTimeout(res, 1200 * (attempt + 1)));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

function canUseGoogleScriptRun() {
  return typeof google !== 'undefined' &&
         typeof google.script !== 'undefined' &&
         typeof google.script.run !== 'undefined';
}

function callGoogleScriptRun(action, payload) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Timeout RPC google.script.run para '${action}'`));
      }
    }, 35000);

    try {
      google.script.run
        .withSuccessHandler(res => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            if (typeof res === 'string') {
              try {
                return resolve(JSON.parse(res));
              } catch (e) {
                return resolve(res);
              }
            }
            resolve(res);
          }
        })
        .withFailureHandler(err => {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            const msg = (err && err.message) ? err.message : String(err);
            reject(new Error(msg));
          }
        })
        .apiRun(action, payload);
    } catch (e) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(e);
      }
    }
  });
}

const inFlightApiGets = new Map();

async function apiGet(p) {
  const action = p && p.action ? p.action : 'unknown';
  const dedupeKey = JSON.stringify(p);
  if (inFlightApiGets.has(dedupeKey)) {
    return inFlightApiGets.get(dedupeKey);
  }

  const promise = (async () => {
    try {
      // 1. Si estamos dentro de Google Apps Script iframe, intentar vía google.script.run (sin HTTP, sin CORS)
      if (canUseGoogleScriptRun()) {
        try {
          const res = await callGoogleScriptRun(action, p);
          if (res !== undefined && res !== null) return res;
        } catch (rpcErr) {
          console.warn(`google.script.run (${action}) falló:`, rpcErr);
          if (window.location.hostname.includes('googleusercontent.com') || window.location.hostname.includes('script.google.com')) {
            throw rpcErr;
          }
        }
      }

      // 2. Fallback resiliente HTTP GET con URL universal limpia
      const cleanUrl = getCanonicalApiUrl(API_URL);
      const u = new URL(cleanUrl);
      Object.entries(p).forEach(([k, v]) => u.searchParams.set(k, v));
      u.searchParams.set('_t', Date.now());

      const r = await fetchWithTimeout(u.toString(), { redirect: 'follow' }, 45000, 2);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } finally {
      inFlightApiGets.delete(dedupeKey);
    }
  })();

  inFlightApiGets.set(dedupeKey, promise);
  return promise;
}

let isSubmittingGlobal = false;
let inFlightPostPromise = null;
let lastSubmitPayload = '';
let lastSubmitTime = 0;

async function apiPost(b) {
  const action = b && b.action ? b.action : 'unknown';
  const currentPayload = JSON.stringify(b);
  const now = Date.now();
  // Si la petición idéntica sigue en curso, compartir la promesa real (nunca devolver éxito falso)
  if (inFlightPostPromise && currentPayload === lastSubmitPayload && (now - lastSubmitTime) < 15000) {
    console.warn('Envío duplicado unido a petición en curso:', action);
    return inFlightPostPromise;
  }
  if (isSubmittingGlobal && currentPayload === lastSubmitPayload && (now - lastSubmitTime) < 1200) {
    throw new Error('Envío repetido muy rápido; espere un momento e intente de nuevo.');
  }
  isSubmittingGlobal = true;
  lastSubmitPayload = currentPayload;
  lastSubmitTime = now;

  inFlightPostPromise = (async () => {
    // 1. Si estamos dentro de Google Apps Script iframe, enviar directo vía google.script.run (cero CORS, guardado garantizado)
    if (canUseGoogleScriptRun()) {
      try {
        const res = await callGoogleScriptRun(action, b);
        if (res !== undefined && res !== null) return res;
      } catch (rpcErr) {
        console.warn(`google.script.run POST (${action}) falló:`, rpcErr);
        if (window.location.hostname.includes('googleusercontent.com') || window.location.hostname.includes('script.google.com')) {
          throw rpcErr;
        }
      }
    }

    // 2. Fallback resiliente HTTP POST con URL canónica limpia
    const cleanUrl = getCanonicalApiUrl(API_URL);
    const r = await fetchWithTimeout(cleanUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: currentPayload
    }, 45000, 0);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  })();

  try {
    return await inFlightPostPromise;
  } finally {
    inFlightPostPromise = null;
    setTimeout(() => {
      isSubmittingGlobal = false;
    }, 500);
  }
}

// Clock
function updateClock(){
  const n=getServerNow(),h=n.getHours(),m=n.getMinutes(),ap=h<12?'AM':'PM';
  const elTime=document.getElementById('clock-time');if(elTime)elTime.textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  const b=document.getElementById('header-ampm-badge');if(b){b.textContent=ap;b.className=`ampm-${ap}`}
  const d=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],ms=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const elDate=document.getElementById('clock-date');if(elDate)elDate.textContent=`${d[n.getDay()]} ${n.getDate()} ${ms[n.getMonth()]} ${n.getFullYear()}`;
}
setInterval(updateClock,1000);updateClock();

// Theme
function toggleTheme(){const d=document.documentElement,dark=d.getAttribute('data-theme')==='dark';d.setAttribute('data-theme',dark?'':'dark');const btn=document.getElementById('theme-toggle');if(btn)btn.textContent=dark?'☀️':'🌙';localStorage.setItem('theme',dark?'light':'dark');const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#F0F4F8':'#0B1426'}
(function(){const t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');const btn=document.getElementById('theme-toggle');if(btn)btn.textContent='🌙';const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content='#0B1426'};try{const savedM=localStorage.getItem('modulosActivos');if(savedM){state.modulosActivos=JSON.parse(savedM);setTimeout(applyModulosVisibilidad,0)}}catch(e){}})();

// Modulos Activos Control
function isModuloActivo(k){if(!state.modulosActivos)return true;return state.modulosActivos[k]!==false}
function applyModulosVisibilidad(){
  if(!state.modulosActivos)return;
  try{localStorage.setItem('modulosActivos',JSON.stringify(state.modulosActivos))}catch(e){};
  document.querySelectorAll('.nav-item[data-section]').forEach(function(el){
    var s=el.getAttribute('data-section');
    if(s==='dashboard'||s==='admin'){
      el.style.removeProperty('display');
    }else if(isModuloActivo(s)){
      el.style.removeProperty('display');
    }else{
      el.style.setProperty('display','none','important');
    }
  });
  var statMap={'termo':'stat-termo','centrifugas':'stat-cent','mesones':'stat-limp','refri-temp':'stat-refri','limp-refri':'stat-limp-refri','conductividad':'stat-conduct','cobas':'stat-cobas'};
  Object.keys(statMap).forEach(function(k){
    var id=statMap[k];
    var el=document.getElementById(id);
    if(el){
      var c=el.closest('.stat-card');
      if(c)c.style.display=isModuloActivo(k)?'':'none';
    }
  });
  document.querySelectorAll('.stats-row').forEach(function(row){
    var vis=Array.from(row.querySelectorAll('.stat-card')).filter(function(c){return c.style.display!=='none';});
    row.style.display=vis.length>0?'':'none';
  });
  document.querySelectorAll('.drawer-category').forEach(function(cat){
    var vis=Array.from(cat.querySelectorAll('.drawer-item')).filter(function(c){return c.style.display!=='none';});
    cat.style.display=vis.length>0?'':'none';
  });
  var activeSec=document.querySelector('.section.active');
  if(activeSec){
    var cur=activeSec.id.replace('section-','');
    if(cur!=='dashboard'&&cur!=='admin'&&!isModuloActivo(cur)){
      navigateTo('dashboard');
    }
  }
  if(state.dashData&&typeof renderDashContent==='function'){renderDashContent(state.dashData)}
  if(state.dashData&&typeof renderTables==='function'){renderTables(state.dashData)}
}

// Navigation
function navigateTo(s){
  if (s === 'limp-refri') {
    if (!isModuloActivo('refri-temp')) {
      navigateTo('dashboard');
      return;
    }
    navigateTo('refri-temp');
    switchRefriMainTab('limp');
    return;
  }
  if(s!=='dashboard'&&s!=='admin'&&!isModuloActivo(s)){
    navigateTo('dashboard');
    return;
  }
  document.querySelectorAll('.section').forEach(el=>el.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const sec=document.getElementById('section-'+s);
  if(sec)sec.classList.add('active');
  document.querySelectorAll(`[data-section="${s}"]`).forEach(navBtn=>navBtn.classList.add('active'));
  const moreBtn = document.getElementById('btn-more-modules');
  if (moreBtn) {
    const isPrimary = ['dashboard', 'termo', 'cobas', 'elim-muestras'].includes(s);
    moreBtn.classList.toggle('sub-active', !isPrimary);
  }
  if (typeof closeModuleDrawer === 'function') {
    closeModuleDrawer();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if(s==='dashboard')loadDashboard();
  if(s==='admin'){initRevAdminSelectors();loadNotificacionesAdmin();if(typeof loadModulosAdmin==='function')loadModulosAdmin();if(typeof loadDiasNoHabilesAdmin==='function')loadDiasNoHabilesAdmin();}
  if(s==='dxh900'){loadDxH900HistorialForm()}
  if(s==='elim-muestras'){loadElimMuestrasHistorialForm()}
  if(s==='termo'){if(typeof checkDuplicateTermo==='function')checkDuplicateTermo();if(typeof loadRecentTermo==='function')loadRecentTermo();}
  if(s==='centrifugas'){if(typeof checkDuplicateCentrifugas==='function')checkDuplicateCentrifugas();if(typeof loadRecentCentrifugas==='function')loadRecentCentrifugas();}
  if(s==='mesones'){if(typeof checkDuplicateMesones==='function')checkDuplicateMesones();if(typeof loadRecentMesones==='function')loadRecentMesones();}
  if(s==='refri-temp'){
    if(typeof loadRecentRefriTemp==='function')loadRecentRefriTemp();
    if(state.refriSubTab==='vida' && typeof renderRefriFleetView==='function')renderRefriFleetView();
    if(state.refriSubTab==='limp' && typeof loadRecentLimpRefri==='function')loadRecentLimpRefri();
    if(typeof renderRefriContextCard==='function')renderRefriContextCard();
  }
  if(s==='conductividad'&&typeof loadRecentConductividad==='function')loadRecentConductividad();
  if(s==='cobas'&&typeof loadRecentCobas==='function')loadRecentCobas();
  if(s==='hematologia'){if(typeof loadRecentMantArea==='function')loadRecentMantArea('hematologia');if(typeof renderHaemaT4Matrix==='function')renderHaemaT4Matrix();}
  if(s==='tec-especiales'&&typeof loadRecentMantArea==='function')loadRecentMantArea('tec-especiales');
  if(s==='elim-muestras'&&typeof checkDuplicateElimMuestras==='function')checkDuplicateElimMuestras();
}

function toggleModuleDrawer(e){
  if(e) e.stopPropagation();
  const drawer=document.getElementById('module-drawer');
  if(!drawer) return;
  if(drawer.classList.contains('open')) closeModuleDrawer();
  else openModuleDrawer();
}

function openModuleDrawer(){
  const drawer=document.getElementById('module-drawer');
  const backdrop=document.getElementById('module-drawer-backdrop');
  if(drawer && backdrop){
    backdrop.style.display='block';
    void drawer.offsetHeight;
    backdrop.classList.add('visible');
    drawer.classList.add('open');
  }
}

function closeModuleDrawer(){
  const drawer=document.getElementById('module-drawer');
  const backdrop=document.getElementById('module-drawer-backdrop');
  if(drawer && backdrop){
    drawer.classList.remove('open');
    backdrop.classList.remove('visible');
    setTimeout(()=>{
      if(!drawer.classList.contains('open')) backdrop.style.display='none';
    }, 250);
  }
}

// AM/PM — Termo (ambiental)
function setAmPm(v){
  const fechaEl = document.getElementById('termo-fecha');
  const fechaVal = fechaEl ? fechaEl.value : today();
  if (v === 'PM' && !isPmAllowedForDate(fechaVal)) {
    showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
    v = 'AM';
  }
  state.ampm=v;
  const btnAm = document.getElementById('btn-am');
  const btnPm = document.getElementById('btn-pm');
  if (btnAm) btnAm.className='ampm-btn'+(v==='AM'?' selected-AM':'');
  if (btnPm) btnPm.className='ampm-btn'+(v==='PM'?' selected-PM':'');
  if(typeof checkDuplicateTermo==='function')checkDuplicateTermo();
}
function autoSetAmPm(){
  const ap = getServerNow().getHours() < 12 ? 'AM' : 'PM';
  setAmPm(ap);
  setAmPmRefri(ap);
  setAmPmConduct(ap);
}

// AM/PM — Refrigeradores
function setAmPmRefri(v){
  const fechaEl = document.getElementById('refri-fecha');
  const fechaVal = fechaEl ? fechaEl.value : today();
  if (v === 'PM' && !isPmAllowedForDate(fechaVal)) {
    showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
    v = 'AM';
  }
  state.ampmRefri=v;
  const btnAm = document.getElementById('btn-refri-am');
  const btnPm = document.getElementById('btn-refri-pm');
  if (btnAm) btnAm.className='ampm-btn'+(v==='AM'?' selected-AM':'');
  if (btnPm) btnPm.className='ampm-btn'+(v==='PM'?' selected-PM':'');
}

// AM/PM — Conductividad
function setAmPmConduct(v){
  const fechaEl = document.getElementById('conduct-fecha');
  const fechaVal = fechaEl ? fechaEl.value : today();
  if (v === 'PM' && !isPmAllowedForDate(fechaVal)) {
    showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
    v = 'AM';
  }
  state.ampmConduct=v;
  const btnAm = document.getElementById('btn-conduct-am');
  const btnPm = document.getElementById('btn-conduct-pm');
  if (btnAm) btnAm.className='ampm-btn'+(v==='AM'?' selected-AM':'');
  if (btnPm) btnPm.className='ampm-btn'+(v==='PM'?' selected-PM':'');
}

// ── Range check — Termo (ambiental) ──────────────────────────
function checkRangos(){
  const tEl=document.getElementById('termo-temp'),hEl=document.getElementById('termo-hum');
  if(!tEl||!hEl)return;
  const t=parseFloat(tEl.value);
  const h=parseFloat(hEl.value);
  const a=document.getElementById('alert-rangos');
  const ti=document.getElementById('temp-range-info');
  const hi=document.getElementById('hum-range-info');
  const acGroup=document.getElementById('accion-correctiva-group');
  const acSelect=document.getElementById('termo-accion');
  let out=false;
  if(!isNaN(t)&&ti){const ok=t>=18&&t<=24;ti.className='range-info '+(ok?'range-ok':'range-err');ti.textContent=ok?`✓ ${t} °C — dentro de rango`:`✗ ${t} °C — fuera de rango (18–24 °C)`;if(!ok)out=true}
  if(!isNaN(h)&&hi){const ok=h>=20&&h<=70;hi.className='range-info '+(ok?'range-ok':'range-err');hi.textContent=ok?`✓ ${h}% — dentro de rango`:`✗ ${h}% — fuera de rango (20–70%)`;if(!ok)out=true}
  if(a)a.classList.toggle('visible',out);
  if(acGroup&&acSelect){
    if(out){acGroup.style.display='';acSelect.required=true}
    else{acGroup.style.display='none';acSelect.required=false;acSelect.value=''}
  }
}
function resetRangos(){
  const ti=document.getElementById('temp-range-info');if(ti){ti.className='range-info';ti.textContent='Rango aceptable: 18–24 °C';}
  const hi=document.getElementById('hum-range-info');if(hi){hi.className='range-info';hi.textContent='Rango aceptable: 20–70 %';}
  const al=document.getElementById('alert-rangos');if(al)al.classList.remove('visible');
  const ag=document.getElementById('accion-correctiva-group');if(ag)ag.style.display='none';
  const ta=document.getElementById('termo-accion');if(ta){ta.required=false;ta.value='';}
}
function isOutOfRange(){
  const tEl=document.getElementById('termo-temp'),hEl=document.getElementById('termo-hum');
  const t=tEl?parseFloat(tEl.value):NaN;
  const h=hEl?parseFloat(hEl.value):NaN;
  const issues=[];
  if(!isNaN(t)&&(t<18||t>24))issues.push(`Temperatura: ${t} °C (rango: 18–24 °C)`);
  if(!isNaN(h)&&(h<20||h>70))issues.push(`Humedad: ${h}% (rango: 20–70%)`);
  return issues.length?issues:false;
}
function showOutOfRangePopup(issues){
  const list=document.getElementById('oor-detail');
  if(list)list.innerHTML=issues.map(i=>`<li>${escapeHtml(i)}</li>`).join('');
  document.querySelectorAll('.modal-card').forEach(m=>m.style.display='none');
  const modal=document.getElementById('modal-out-of-range'),ov=document.getElementById('modal-overlay');
  if(modal)modal.style.display='block';
  if(ov)ov.classList.add('active');
}

// ── Range check & Sub-tabs — Refrigeradores (Unified) ────────
function getRefriEstadoBadgeClass(estado) {
  if (estado === 'Operativo') return 'refri-state-ok';
  if (estado === 'En observación') return 'refri-state-warn';
  if (estado === 'Apagado / Descongelación') return 'refri-state-off';
  if (estado === 'Descompuesto / Sin uso') return 'refri-state-down';
  if (estado === 'En desuso') return 'refri-state-off';
  if (estado === 'Dado de baja') return 'refri-state-off';
  return 'refri-state-ok';
}

function switchRefriMainTab(tab) {
  if (!tab) tab = 'temp';
  state.refriSubTab = tab;
  ['temp', 'vida', 'limp'].forEach(function(k) {
    const btn = document.getElementById('refri-tab-btn-' + k);
    const panel = document.getElementById('refri-panel-' + k);
    if (btn) btn.classList.toggle('active', k === tab);
    if (panel) panel.style.display = (k === tab) ? '' : 'none';
  });
  if (tab === 'temp') {
    if (state.selectedRefri) {
      const sel = document.getElementById('refri-equipo');
      if (sel && sel.value !== state.selectedRefri) {
        const exists = Array.from(sel.options).some(function(o) { return o.value === state.selectedRefri; });
        if (exists) {
          sel.value = state.selectedRefri;
          checkRangoRefri();
          renderRefriContextCard();
        }
      }
    }
    if (typeof loadRecentRefriTemp === 'function') loadRecentRefriTemp();
  } else if (tab === 'vida') {
    if (typeof renderRefriFleetView === 'function') renderRefriFleetView();
    if (state.selectedRefri && typeof selectRefriVida === 'function') {
      selectRefriVida(state.selectedRefri, true);
    }
  } else if (tab === 'limp') {
    if (state.selectedRefri) {
      const chips = document.querySelectorAll('#limp-refri-chips .chip-item');
      const alreadyAny = Array.from(chips).some(function(c) { return c.classList.contains('selected'); });
      if (!alreadyAny && chips.length) {
        chips.forEach(function(c) {
          if (c.dataset.value === state.selectedRefri) c.classList.add('selected');
        });
        if (typeof updateMultiSelectUI === 'function') updateMultiSelectUI('limp-refri-chips');
      }
    }
    if (typeof loadRecentLimpRefri === 'function') loadRecentLimpRefri();
  }
}

function getRefriRange(){
  const selEl=document.getElementById('refri-equipo');
  const sel=selEl?selEl.value:'';
  if(!sel)return null;
  return (state.refrigeradores || []).find(r=>r.equipo===sel)||null;
}

function onRefriTempEquipoChange() {
  const selEl = document.getElementById('refri-equipo');
  if (selEl && selEl.value) state.selectedRefri = selEl.value;
  checkRangoRefri();
  renderRefriContextCard();
}

function renderRefriContextCard() {
  const card = document.getElementById('refri-context-card');
  if (!card) return;
  const eq = getRefriRange();
  if (!eq) {
    card.style.display = 'none';
    card.innerHTML = '';
    return;
  }
  const estado = eq.estado || 'Operativo';
  const badgeCls = getRefriEstadoBadgeClass(estado);
  const manualBadge = (String(eq.exigeManual || '').toUpperCase() === 'SI')
    ? '<span class="refri-state-badge refri-state-manual">📝 Manual 24/7</span>'
    : '<span class="refri-state-badge refri-state-off">📡 ' + escapeHtml(eq.receptor || 'TBC') + '</span>';
  const isStopped = (estado === 'Apagado / Descongelación' || estado === 'Descompuesto / Sin uso' || estado === 'En desuso' || estado === 'Dado de baja');
  const warnHtml = isStopped
    ? '<div class="refri-context-warn">⚠️ Este equipo figura como <strong>' + escapeHtml(estado) + '</strong> en su Hoja de Vida.' + (eq.comentario ? ' ' + escapeHtml(eq.comentario) : '') + '</div>'
    : '';
  card.innerHTML =
    '<div class="refri-context-top">' +
      '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
        '<strong>' + escapeHtml(eq.equipo) + '</strong>' +
        '<span class="refri-state-badge ' + badgeCls + '">' + escapeHtml(estado) + '</span>' +
        manualBadge +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" style="width:auto; padding:3px 10px; font-size:11.5px;" onclick="switchRefriMainTab(\'vida\')">📋 Hoja de Vida / Fallos</button>' +
    '</div>' +
    '<div class="refri-context-meta">' +
      '<span>📍 ' + escapeHtml(eq.ubicacion || 'Sin ubicación') + '</span>' +
      '<span>🚪 ' + escapeHtml(eq.puerta || '-') + '</span>' +
      '<span>🏷️ ' + escapeHtml([eq.marca, eq.modelo].filter(Boolean).join(' ') || '-') + '</span>' +
      '<span>🌡️ Rango: <strong>' + escapeHtml((typeof formatRefriRange === 'function') ? formatRefriRange(eq, false) : (eq.tempMin + ' a ' + eq.tempMax + ' °C')) + '</strong></span>' +
    '</div>' +
    warnHtml;
  card.style.display = 'flex';
}

function toggleRefriApagadoTurno() {
  const chk = document.getElementById('refri-chk-apagado');
  const selTipo = document.getElementById('refri-estado-turno-tipo');
  const tempGroup = document.getElementById('refri-temp-input-group');
  const tempInp = document.getElementById('refri-temp-input');
  const alertEl = document.getElementById('alert-refri-rangos');
  const acGroup = document.getElementById('refri-accion-group');
  const acSelect = document.getElementById('refri-accion');
  const isOn = chk ? chk.checked : false;
  state.refriTurnoApagado = isOn;
  if (selTipo) selTipo.style.display = isOn ? '' : 'none';
  if (tempGroup) tempGroup.style.display = isOn ? 'none' : '';
  if (tempInp) {
    tempInp.required = !isOn;
    tempInp.disabled = isOn;
    if (isOn) tempInp.value = '';
  }
  if (isOn) {
    if (alertEl) alertEl.classList.remove('visible');
    if (acGroup) acGroup.style.display = 'none';
    if (acSelect) { acSelect.required = false; acSelect.value = ''; }
  } else {
    checkRangoRefri();
  }
}

function jumpFromVidaToTemp() {
  const eq = document.getElementById('refri-vida-select') ? document.getElementById('refri-vida-select').value : state.selectedRefri;
  if (eq) state.selectedRefri = eq;
  switchRefriMainTab('temp');
}

function checkRangoRefri(){
  const equipo=getRefriRange();
  const ri=document.getElementById('refri-range-info');
  const alert=document.getElementById('alert-refri-rangos');
  const acGroup=document.getElementById('refri-accion-group');
  const acSelect=document.getElementById('refri-accion');
  const inp=document.getElementById('refri-temp-input');
  if(!ri||!alert||!acGroup||!acSelect||!inp)return;
  if (state.refriTurnoApagado) {
    alert.classList.remove('visible');
    acGroup.style.display = 'none';
    acSelect.required = false;
    acSelect.value = '';
    return;
  }
  if(!equipo){ri.className='range-info';ri.textContent='Seleccione un equipo para ver el rango';alert.classList.remove('visible');acGroup.style.display='none';return}
  const hasRange = (typeof hasRefriRange === 'function')
    ? hasRefriRange(equipo)
    : (equipo.tempMin !== null && equipo.tempMin !== undefined && equipo.tempMin !== '' && !isNaN(parseFloat(equipo.tempMin)) && equipo.tempMax !== null && equipo.tempMax !== undefined && equipo.tempMax !== '' && !isNaN(parseFloat(equipo.tempMax)));
  const t=parseFloat(inp.value);
  if (!hasRange) {
    alert.classList.remove('visible');
    acGroup.style.display = 'none';
    acSelect.required = false;
    acSelect.value = '';
    ri.className = 'range-info';
    ri.textContent = isNaN(t)
      ? ('Sin rango definido (' + equipo.tipo + ') — no evalúa alerta fuera de rango')
      : ('ℹ️ ' + t + ' °C — sin rango definido (se registrará sin alerta fuera de rango)');
    return;
  }
  const tMin = parseFloat(equipo.tempMin);
  const tMax = parseFloat(equipo.tempMax);
  ri.textContent=`Rango aceptable: ${tMin} a ${tMax} °C (${equipo.tipo})`;
  if(isNaN(t)){ri.className='range-info';alert.classList.remove('visible');acGroup.style.display='none';return}
  const ok=t>=tMin&&t<=tMax;
  ri.className='range-info '+(ok?'range-ok':'range-err');
  ri.textContent=ok?`✓ ${t} °C — dentro de rango (${tMin} a ${tMax} °C)`:`✗ ${t} °C — fuera de rango (${tMin} a ${tMax} °C)`;
  alert.classList.toggle('visible',!ok);
  if(!ok){acGroup.style.display='';acSelect.required=true}
  else{acGroup.style.display='none';acSelect.required=false;acSelect.value=''}
}
function isOutOfRangeRefri(){
  if (state.refriTurnoApagado) return false;
  const equipo=getRefriRange();
  const inp=document.getElementById('refri-temp-input');
  if(!equipo||!inp)return false;
  const hasRange = (typeof hasRefriRange === 'function')
    ? hasRefriRange(equipo)
    : (equipo.tempMin !== null && equipo.tempMin !== undefined && equipo.tempMin !== '' && !isNaN(parseFloat(equipo.tempMin)) && equipo.tempMax !== null && equipo.tempMax !== undefined && equipo.tempMax !== '' && !isNaN(parseFloat(equipo.tempMax)));
  if(!hasRange)return false;
  const t=parseFloat(inp.value);
  if(isNaN(t))return false;
  const tMin = parseFloat(equipo.tempMin);
  const tMax = parseFloat(equipo.tempMax);
  if(t<tMin||t>tMax)return[`Temperatura: ${t} °C (rango: ${tMin} a ${tMax} °C para ${equipo.equipo})`];
  return false;
}
function resetRangoRefri(){
  state.refriTurnoApagado = false;
  const chk = document.getElementById('refri-chk-apagado'); if (chk) chk.checked = false;
  const selTipo = document.getElementById('refri-estado-turno-tipo'); if (selTipo) selTipo.style.display = 'none';
  const tempGroup = document.getElementById('refri-temp-input-group'); if (tempGroup) tempGroup.style.display = '';
  const tempInp = document.getElementById('refri-temp-input'); if (tempInp) { tempInp.required = true; tempInp.disabled = false; }
  const ri=document.getElementById('refri-range-info');if(ri){ri.className='range-info';ri.textContent='Seleccione un equipo para ver el rango';}
  const al=document.getElementById('alert-refri-rangos');if(al)al.classList.remove('visible');
  const ag=document.getElementById('refri-accion-group');if(ag)ag.style.display='none';
  const ac=document.getElementById('refri-accion');if(ac){ac.required=false;ac.value='';}
  const ctx=document.getElementById('refri-context-card');if(ctx){ctx.style.display='none';ctx.innerHTML='';}
}

// ── Range check — Conductividad ──────────────────────────────
function checkRangoConductividad(){
  const valEl=document.getElementById('conduct-valor');
  const ri=document.getElementById('conduct-range-info');
  const alertD=document.getElementById('alert-conduct-rangos');
  const alertW=document.getElementById('alert-conduct-warning');
  if(!valEl||!ri||!alertD||!alertW)return;
  const v=parseFloat(valEl.value);
  if(isNaN(v)){ri.className='range-info';ri.textContent='Rango permitido: 0–0.8 µS/cm';alertD.classList.remove('visible');alertW.classList.remove('visible');return}
  if(v>0.8){ri.className='range-info range-err';ri.textContent=`✗ ${v} µS/cm — fuera de rango (máx 0.8)`;alertD.classList.add('visible');alertW.classList.remove('visible')}
  else if(v>0.5){ri.className='range-info range-warn';ri.textContent=`⚡ ${v} µS/cm — advertencia (>0.5)`;alertD.classList.remove('visible');alertW.classList.add('visible')}
  else{ri.className='range-info range-ok';ri.textContent=`✓ ${v} µS/cm — dentro de rango`;alertD.classList.remove('visible');alertW.classList.remove('visible')}
}
function resetRangoConductividad(){
  const ri=document.getElementById('conduct-range-info');if(ri){ri.className='range-info';ri.textContent='Rango permitido: 0–0.8 µS/cm';}
  const ad=document.getElementById('alert-conduct-rangos');if(ad)ad.classList.remove('visible');
  const aw=document.getElementById('alert-conduct-warning');if(aw)aw.classList.remove('visible');
}

// ── Limpieza Refri Info ──────────────────────────────────────
const LIMP_REFRI_INFO={
  'Semanal (externa)':{title:'📅 Limpieza Semanal (Externa)',body:'Realizar <strong>limpieza externa</strong> del refrigerador/congelador. Limpiar superficies exteriores, manillas y sellos con paño húmedo.'},
  'Semestral (interna)':{title:'🔧 Limpieza Semestral (Interna)',body:'Realizar <strong>limpieza interna completa</strong>. Retirar contenido, descongelar si aplica, limpiar bandejas, paredes internas y sellos. Verificar temperatura post-limpieza.'},
  'Descongelación manual':{title:'❄️ Descongelación Manual',body:'Realizar <strong>descongelación manual según necesidad</strong>. Retirar contenido, apagar equipo, retirar hielo acumulado. Limpiar y secar antes de reconectar.'}
};
function updateInfoLimpRefri(){const el=document.getElementById('limp-refri-tipo');if(!el)return;const t=el.value;const i=LIMP_REFRI_INFO[t]||LIMP_REFRI_INFO['Semanal (externa)'];const tEl=document.getElementById('info-limp-refri-title'),bEl=document.getElementById('info-limp-refri-body'),box=document.getElementById('info-limp-refri');if(tEl)tEl.textContent=i.title;if(bEl)bEl.innerHTML=i.body;if(box)box.classList.add('visible')}

// Centrifuga info
const CENT_INFO={Diaria:{title:'🔁 Mantención Diaria',body:'Realizar <strong>limpieza de superficie interior y exterior</strong> de la centrífuga con paño húmedo.'},Semanal:{title:'📅 Mantención Semanal',body:'<strong>Lavar capachos</strong> con solución jabonosa. <strong>Desinfectar rotor, capachos y superficies</strong> con alcohol 70% o Cloro 0.5%.'},Anual:{title:'🔧 Mantención Anual / Según Necesidad',body:'<strong>Desenchufar la centrífuga</strong> antes de intervenir. <strong>Engrasar capachos</strong>. Realizar mantención <strong>preventiva y/o reparativa</strong> completa.'}};
function updateInfoCentrifuga(){const el=document.getElementById('cent-tipo');if(!el)return;const t=el.value,i=CENT_INFO[t]||CENT_INFO.Diaria;const tEl=document.getElementById('info-cent-title'),bEl=document.getElementById('info-cent-body'),box=document.getElementById('info-centrifuga');if(tEl)tEl.textContent=i.title;if(bEl)bEl.innerHTML=i.body;if(box)box.classList.add('visible');if(typeof checkDuplicateCentrifugas==='function')checkDuplicateCentrifugas()}

function applyMaestrosData(data) {
  if (!data) return;
  if (data.serverTime) updateServerTimeOffset(data.serverTime);
  enforceMaxDateInputs();
  state.areas = data.areas || [];
  state.centrifugas = data.centrifugas || [];
  state.salas = data.salas || [];
  state.acciones = data.acciones || [];
  state.refrigeradores = data.refrigeradores || [];
  state.refriLimpieza = data.refriLimpieza || [];
  state.etiquetadoras = data.etiquetadoras || [];
  state.personal = data.personal || [];
  state.elimSectores = data.elimSectores || ELIM_SECTORES_DEF;
  rebuildPersonalIndex();
  if (data.modulosActivos) {
    state.modulosActivos = data.modulosActivos;
  }
  applyModulosVisibilidad();
  state.dashMaestros = data;

  populateSelect('termo-area', state.areas, 'Seleccionar área…');
  populateSelect('admin-select', state.areas, '— Seleccionar —');
  populateSelect('elim-sector', (state.elimSectores || ELIM_SECTORES_DEF).map(s => s.nombre), '— Seleccionar Sector —');
  populateChips('cent-chips', (state.centrifugas || []).map(c => ({
    value: c,
    label: (typeof formatCentrifugaConUbicacion === 'function') ? formatCentrifugaConUbicacion(c) : c
  })));
  populateChips('meson-chips', state.salas);

  populateRefriSelectsAndChips();
  populateChips('rev-chips', ALL_REV_TYPES);

  const acOpts = '<option value="">Seleccionar acción…</option>' + state.acciones.map(a => `<option value="${a}">${a}</option>`).join('');
  const tAcc = document.getElementById('termo-accion');
  if (tAcc) tAcc.innerHTML = acOpts;
  const rAcc = document.getElementById('refri-accion');
  if (rAcc) rAcc.innerHTML = acOpts;

  if (typeof renderEtiquetadoraDropdown === 'function') {
    renderEtiquetadoraDropdown();
  }
  if (typeof populateEtiquetadoraModelDropdown === 'function') {
    populateEtiquetadoraModelDropdown();
  }

  if (data.sugerencias) {
    populateDatalist('list-termo-obs', data.sugerencias.termoObs || []);
    populateDatalist('list-cent-obs', data.sugerencias.centObs || []);
    populateDatalist('list-meson-obs', data.sugerencias.mesonObs || []);
    populateDatalist('list-refri-obs', data.sugerencias.refriObs || []);
    populateDatalist('list-refri-bitacora-desc', data.sugerencias.refriBitacoraDesc || []);
    populateDatalist('list-refri-comentario', data.sugerencias.refriComentario || []);
    populateDatalist('list-limp-refri-obs', data.sugerencias.limpRefriObs || []);
    populateDatalist('list-conduct-obs', data.sugerencias.conductObs || []);
    populateDatalist('list-et-comentario', data.sugerencias.etComentario || []);
    populateDatalist('list-et-bitacora-desc', data.sugerencias.etBitacoraDesc || []);
    populateDatalist('list-cobas-obs', data.sugerencias.cobasObs || []);
    populateDatalist('list-hema-obs', data.sugerencias.hemaObs || []);
    populateDatalist('list-tecesp-obs', data.sugerencias.tecEspObs || []);
  }
  const activeInitials = Array.from(new Set((state.personal || []).filter(p => p.activo !== 'NO' && p.iniciales).map(p => String(p.iniciales).trim().toUpperCase())));
  populateDatalist('list-personal-initials', activeInitials);
  setTimeout(bindResponsableLiveFeedback, 50);
  if (!window._qrMaestrosSyncDone) {
    window._qrMaestrosSyncDone = true;
    try { if (typeof checkUrlParams === 'function') checkUrlParams(); } catch (e) {}
  }
}

// Load masters with instant server injection, sessionStorage hydration or resilient API fetch
async function loadMaestros() {
  // 1. Si los datos fueron inyectados directamente por el servidor Apps Script en doGet, usarlos de inmediato (0 ms)
  if (window.INITIAL_MAESTROS && window.INITIAL_MAESTROS.areas && !state.dashMaestros) {
    applyMaestrosData(window.INITIAL_MAESTROS);
    try {
      sessionStorage.setItem('dashMaestros', JSON.stringify(window.INITIAL_MAESTROS));
    } catch (e) {}
    state.maestrosPromise = Promise.resolve(window.INITIAL_MAESTROS);
    return window.INITIAL_MAESTROS;
  }

  // 2. Si hay caché en sessionStorage (visitas previas en la misma sesión), hidratar de inmediato
  if (!state.dashMaestros) {
    try {
      const cachedStr = sessionStorage.getItem('dashMaestros');
      if (cachedStr) {
        const cached = JSON.parse(cachedStr);
        if (cached && cached.areas) {
          applyMaestrosData(cached);
        }
      }
    } catch (e) {}
  }

  if (state.maestrosPromise && state.dashMaestros) {
    return state.maestrosPromise;
  }

  state.maestrosPromise = (async () => {
    try {
      const data = await apiGet({ action: 'getMaestros' });
      if (data && data.areas) {
        try {
          sessionStorage.setItem('dashMaestros', JSON.stringify(data));
        } catch (e) {}
        applyMaestrosData(data);
        return data;
      }
      throw new Error('Respuesta de maestros no contiene estructura válida');
    } catch (e) {
      console.warn('Aviso: problema al cargar maestros de la API:', e);
      if (!state.dashMaestros) {
        showToast('⚠️ Conexión lenta al servidor. Reintentando maestros en segundo plano...', 'warning');
        // Reintentar automáticamente en 3.5 segundos sin envenenar el estado con datos ficticios
        setTimeout(() => {
          state.maestrosPromise = null;
          loadMaestros();
        }, 3500);
      }
    }
  })();
  return state.maestrosPromise;
}

function populateRefriSelectsAndChips() {
  const list = Array.isArray(state.refrigeradores) ? state.refrigeradores : [];
  const active = list.filter(function(r) { return (r.estado || 'Operativo') !== 'Dado de baja'; });
  const manualList = active.filter(function(r) {
    return (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI');
  });
  const otherList = active.filter(function(r) {
    const isM = (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI');
    return !isM;
  });

  const sel = document.getElementById('refri-equipo');
  if (sel) {
    const curVal = sel.value || state.selectedRefri || '';
    let html = '<option value="">Seleccionar equipo…</option>';
    if (manualList.length > 0) {
      html += '<optgroup label="📝 Registro Manual Diario (' + manualList.length + ')">';
      manualList.forEach(function(r) {
        const lbl = r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '') + (r.puerta ? ' (' + r.puerta + ')' : '');
        html += '<option value="' + escapeHtml(r.equipo) + '">' + escapeHtml(lbl) + '</option>';
      });
      html += '</optgroup>';
    }
    if (otherList.length > 0) {
      html += '<optgroup label="📡 Con Telemetría / Otros (' + otherList.length + ')">';
      otherList.forEach(function(r) {
        const tag = (r.estado && r.estado !== 'Operativo') ? (' [' + r.estado + ']') : '';
        const lbl = r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '') + tag;
        html += '<option value="' + escapeHtml(r.equipo) + '">' + escapeHtml(lbl) + '</option>';
      });
      html += '</optgroup>';
    }
    sel.innerHTML = html;
    if (curVal && Array.from(sel.options).some(function(o) { return o.value === curVal; })) {
      sel.value = curVal;
      renderRefriContextCard();
    }
  }

  // Filter select in recent table
  const filtSel = document.getElementById('filter-recent-refri-temp');
  if (filtSel) {
    const prevF = filtSel.value;
    filtSel.innerHTML = '<option value="">Todos los equipos</option>' + active.map(function(r) {
      return '<option value="' + escapeHtml(r.equipo) + '">' + escapeHtml(r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '')) + '</option>';
    }).join('');
    if (prevF) filtSel.value = prevF;
  }

  // Limpieza chips (sync active equipment)
  const limpItems = active.length > 0
    ? active.map(function(r) { return { value: r.equipo, label: r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '') }; })
    : (state.refriLimpieza || []);
  state.refriLimpieza = active.length > 0 ? active.map(function(r) { return r.equipo; }) : (state.refriLimpieza || []);
  populateChips('limp-refri-chips', limpItems);

  if (typeof renderRefriFleetView === 'function') {
    renderRefriFleetView();
  }
}

function populateSelect(id, items, ph) {
  const s = (typeof id === 'string') ? document.getElementById(id) : id;
  if (!s) return;
  const currentVal = s.value;
  const list = items || [];
  let html = `<option value="">${ph}</option>` + list.map(i => {
    const v = (typeof i === 'object' && i !== null) ? (i.value !== undefined ? i.value : (i.nombre || '')) : i;
    const l = (typeof i === 'object' && i !== null) ? (i.label !== undefined ? i.label : (i.nombre || i.value || '')) : i;
    return `<option value="${escapeHtml(String(v))}">${escapeHtml(String(l))}</option>`;
  }).join('');
  s.innerHTML = html;
  if (currentVal) {
    const exists = Array.from(s.options).some(o => o.value === currentVal);
    if (exists) {
      s.value = currentVal;
    } else {
      const opt = document.createElement('option');
      opt.value = currentVal;
      opt.textContent = currentVal;
      s.appendChild(opt);
      s.value = currentVal;
    }
  }
}
function populateDatalist(id,items){const el=document.getElementById(id);if(el){el.innerHTML=(items||[]).map(i=>`<option value="${escapeHtml(i)}">`).join('')}}
// ── Helpers ───────────────────────────────────────────────────
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function normalizeMsText(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// ── Touch Gesture Guard for MultiSelect ──────────────────────
var msTouchStartY = 0;
var msTouchStartX = 0;
var msIsScrolling = false;
var msScrollTimer = null;

document.addEventListener('touchstart', (e) => {
  if (e.touches && e.touches.length > 0) {
    msTouchStartY = e.touches[0].clientY;
    msTouchStartX = e.touches[0].clientX;
    msIsScrolling = false;
  }
}, { passive: true });

document.addEventListener('touchmove', (e) => {
  if (!msIsScrolling && e.touches && e.touches.length > 0) {
    const diffY = Math.abs(e.touches[0].clientY - msTouchStartY);
    const diffX = Math.abs(e.touches[0].clientX - msTouchStartX);
    if (diffY > 10 || diffX > 10) {
      msIsScrolling = true;
    }
  }
}, { passive: true });

document.addEventListener('touchend', () => {
  if (msScrollTimer) clearTimeout(msScrollTimer);
  msScrollTimer = setTimeout(() => {
    msIsScrolling = false;
  }, 250);
}, { passive: true });

document.addEventListener('touchcancel', () => {
  if (msScrollTimer) clearTimeout(msScrollTimer);
  msIsScrolling = false;
}, { passive: true });

function handleOptionClick(el, e) {
  if (msIsScrolling) {
    msIsScrolling = false;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    return false;
  }
  toggleChip(el);
}

function toggleChip(el) {
  el.classList.toggle('selected');
  el.setAttribute('aria-selected', el.classList.contains('selected') ? 'true' : 'false');
  const container = el.closest('.custom-multiselect') || el.closest('#cent-chips, #meson-chips, #limp-refri-chips, #rev-chips') || (el.parentElement ? el.parentElement : null);
  const parentId = container ? container.id : '';
  if (parentId === 'cent-chips' && typeof checkDuplicateCentrifugas === 'function') checkDuplicateCentrifugas();
  else if (parentId === 'meson-chips' && typeof checkDuplicateMesones === 'function') checkDuplicateMesones();
  if (parentId) updateMultiSelectUI(parentId);
}

function centNum(name) {
  const m = String(name || '').match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function getSelectedChips(id) {
  return Array.from(document.querySelectorAll(`#${id} .chip-item.selected`)).map(i => i.dataset.value);
}

function toggleGrupoPreanalisis() {
  if (msIsScrolling) return;
  const btn = document.getElementById('btn-grupo-preanalisis');
  const chips = document.querySelectorAll('#cent-chips .chip-item');
  const preChips = Array.from(chips).filter(c => PREANALISIS.includes(centNum(c.dataset.value)));
  const allPreSelected = preChips.length > 0 && preChips.every(c => c.classList.contains('selected'));
  const willSelect = !allPreSelected;

  if (btn) btn.classList.toggle('active', willSelect);
  preChips.forEach(c => {
    if (willSelect) {
      c.classList.add('selected');
      c.setAttribute('aria-selected', 'true');
    } else {
      c.classList.remove('selected');
      c.setAttribute('aria-selected', 'false');
    }
  });
  if (typeof checkDuplicateCentrifugas === 'function') checkDuplicateCentrifugas();
  updateMultiSelectUI('cent-chips');
}

function toggleMultiSelect(containerId, e) {
  if (msIsScrolling) {
    msIsScrolling = false;
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    return;
  }
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  const panel = document.getElementById(`ms-dropdown-${containerId}`);
  const chevron = document.getElementById(`ms-chevron-${containerId}`);
  const trigger = document.getElementById(`ms-trigger-${containerId}`);
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';
  if (isOpen) {
    closeMultiSelect(containerId);
  } else {
    closeAllMultiSelects();
    panel.style.display = 'block';
    if (chevron) chevron.classList.add('open');
    if (trigger) {
      trigger.classList.add('active');
      trigger.setAttribute('aria-expanded', 'true');
    }
    const searchInp = document.getElementById(`ms-search-${containerId}`);
    if (searchInp && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
      setTimeout(() => searchInp.focus(), 60);
    }
  }
}

function closeMultiSelect(containerId) {
  if (msIsScrolling) return;
  const panel = document.getElementById(`ms-dropdown-${containerId}`);
  const chevron = document.getElementById(`ms-chevron-${containerId}`);
  const trigger = document.getElementById(`ms-trigger-${containerId}`);
  if (panel) panel.style.display = 'none';
  if (chevron) chevron.classList.remove('open');
  if (trigger) {
    trigger.classList.remove('active');
    trigger.setAttribute('aria-expanded', 'false');
  }
}

function closeAllMultiSelects() {
  document.querySelectorAll('.ms-dropdown-panel').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.ms-chevron').forEach(c => c.classList.remove('open'));
  document.querySelectorAll('.ms-trigger').forEach(t => {
    t.classList.remove('active');
    t.setAttribute('aria-expanded', 'false');
  });
}

document.addEventListener('click', (e) => {
  const removeBtn = e.target.closest('.ms-tag-remove');
  if (removeBtn) {
    e.stopPropagation();
    e.preventDefault();
    const cId = removeBtn.dataset.container || (removeBtn.closest('.custom-multiselect') ? removeBtn.closest('.custom-multiselect').id : '');
    removeSelectedItem(cId, removeBtn.dataset.value, e);
    return;
  }
  const clearBtn = e.target.closest('.ms-clear-tray-btn');
  if (clearBtn) {
    e.stopPropagation();
    e.preventDefault();
    const cId = clearBtn.dataset.container || (clearBtn.closest('.custom-multiselect') ? clearBtn.closest('.custom-multiselect').id : '');
    clearAllMultiSelect(cId, e);
    return;
  }
  if (!e.target.closest('.custom-multiselect')) {
    closeAllMultiSelects();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllMultiSelects();
  }
});

function removeSelectedItem(containerId, value, e) {
  msIsScrolling = false;
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  if (value === undefined || value === null) return;
  const container = document.getElementById(containerId);
  if (!container) return;
  const targetVal = String(value);
  const chip = Array.from(container.querySelectorAll('.chip-item')).find(c => String(c.dataset.value) === targetVal);
  if (chip) {
    chip.classList.remove('selected');
    chip.setAttribute('aria-selected', 'false');
    if (containerId === 'cent-chips' && typeof checkDuplicateCentrifugas === 'function') checkDuplicateCentrifugas();
    else if (containerId === 'meson-chips' && typeof checkDuplicateMesones === 'function') checkDuplicateMesones();
    updateMultiSelectUI(containerId);
  }
}

function filterMultiSelect(containerId, query) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const q = normalizeMsText(query);
  const items = container.querySelectorAll('.ms-option-item');
  items.forEach(item => {
    const val = item.dataset.value || '';
    const lbl = item.dataset.label || val;
    const text = normalizeMsText(val + ' ' + lbl);
    if (!q || text.includes(q)) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}

function clearMultiSelectSearch(containerId) {
  msIsScrolling = false;
  const input = document.getElementById(`ms-search-${containerId}`);
  if (input) {
    input.value = '';
    filterMultiSelect(containerId, '');
    input.focus();
  }
}

function selectAllMultiSelect(containerId) {
  msIsScrolling = false;
  const container = document.getElementById(containerId);
  if (!container) return;
  const items = container.querySelectorAll('.ms-option-item');
  items.forEach(item => {
    if (item.style.display !== 'none') {
      item.classList.add('selected');
      item.setAttribute('aria-selected', 'true');
    }
  });
  if (containerId === 'cent-chips' && typeof checkDuplicateCentrifugas === 'function') checkDuplicateCentrifugas();
  else if (containerId === 'meson-chips' && typeof checkDuplicateMesones === 'function') checkDuplicateMesones();
  updateMultiSelectUI(containerId);
}

function clearAllMultiSelect(containerId, e) {
  msIsScrolling = false;
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  const container = document.getElementById(containerId);
  if (!container) return;
  const items = container.querySelectorAll('.chip-item');
  items.forEach(item => {
    item.classList.remove('selected');
    item.setAttribute('aria-selected', 'false');
  });
  if (containerId === 'cent-chips' && typeof checkDuplicateCentrifugas === 'function') checkDuplicateCentrifugas();
  else if (containerId === 'meson-chips' && typeof checkDuplicateMesones === 'function') checkDuplicateMesones();
  updateMultiSelectUI(containerId);
}

function updateMultiSelectUI(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (container._msUpdating) return;
  container._msUpdating = true;

  try {
    const cfg = MULTISELECT_CONFIGS[containerId] || {
      icon: '📌',
      singular: 'elemento',
      plural: 'elementos',
      gender: 'm',
      placeholder: 'Seleccionar elementos…'
    };

    const allChips = container.querySelectorAll('.chip-item');
    const selectedChips = container.querySelectorAll('.chip-item.selected');
    const count = selectedChips.length;

    const textEl = document.getElementById(`ms-text-${containerId}`);
    const badgeEl = document.getElementById(`ms-badge-${containerId}`);

    if (textEl) {
      if (count === 0) {
        textEl.textContent = cfg.placeholder;
        textEl.classList.remove('has-selection');
      } else if (count === 1) {
        const firstChip = selectedChips[0];
        const firstLabel = firstChip.dataset.label || firstChip.dataset.value;
        textEl.textContent = `1 ${cfg.singular}: ${firstLabel}`;
        textEl.classList.add('has-selection');
      } else {
        const selWord = cfg.gender === 'f' ? 'seleccionadas' : 'seleccionados';
        textEl.textContent = `${count} ${cfg.plural} ${selWord}`;
        textEl.classList.add('has-selection');
      }
    }

    if (badgeEl) {
      if (count > 0) {
        badgeEl.textContent = String(count);
        badgeEl.style.display = 'inline-flex';
      } else {
        badgeEl.style.display = 'none';
      }
    }

    const trayEl = document.getElementById(`ms-tags-${containerId}`);
    if (trayEl) {
      if (count > 0) {
        trayEl.style.display = 'flex';
        trayEl.innerHTML = Array.from(selectedChips).map(chip => {
          const val = chip.dataset.value || '';
          const lbl = chip.dataset.label || val;
          return `
          <span class="ms-selected-tag" data-value="${escapeHtml(val)}">
            <span class="ms-tag-text">${escapeHtml(lbl)}</span>
            <button type="button" class="ms-tag-remove" data-container="${containerId}" data-value="${escapeHtml(val)}" onclick="removeSelectedItem('${containerId}', this.dataset.value, event)" title="Quitar ${escapeHtml(lbl)}" aria-label="Quitar ${escapeHtml(lbl)}">✕</button>
          </span>`;
        }).join('') + (count > 1 ? `<button type="button" class="ms-clear-tray-btn" data-container="${containerId}" onclick="clearAllMultiSelect('${containerId}', event)" title="Quitar todas">Limpiar</button>` : '');
      } else {
        trayEl.style.display = 'none';
        trayEl.innerHTML = '';
      }
    }

    if (containerId === 'cent-chips') {
      const preBtn = document.getElementById('btn-grupo-preanalisis');
      const msPreBtn = container.querySelector('.ms-preanalisis-btn');
      const preChips = Array.from(allChips).filter(ch => PREANALISIS.includes(centNum(ch.dataset.value)));
      const allPreSelected = preChips.length > 0 && preChips.every(c => c.classList.contains('selected'));
      if (preBtn) preBtn.classList.toggle('active', allPreSelected);
      if (msPreBtn) msPreBtn.classList.toggle('active', allPreSelected);
    }

    if (containerId === 'rev-chips') {
      const revBtn = document.getElementById('btn-rev-select-all');
      const allSel = allChips.length > 0 && selectedChips.length === allChips.length;
      if (revBtn) revBtn.classList.toggle('active', allSel);
    }
  } finally {
    container._msUpdating = false;
  }
}

function initMultiSelectObserver(containerId) {
  const container = document.getElementById(containerId);
  if (!container || container._msObserverInit) return;
  container._msObserverInit = true;

  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver((mutations) => {
      if (container._msUpdating) return;
      let shouldUpdate = false;
      for (const m of mutations) {
        if (m.type === 'attributes' && m.attributeName === 'class' && m.target && m.target.classList && m.target.classList.contains('chip-item')) {
          shouldUpdate = true;
          break;
        }
      }
      if (shouldUpdate) {
        updateMultiSelectUI(containerId);
      }
    });

    observer.observe(container, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true
    });
  }
}

function populateChips(id, items) {
  const container = document.getElementById(id);
  if (!container) return;

  const cfg = MULTISELECT_CONFIGS[id] || {
    icon: '📌',
    singular: 'elemento',
    plural: 'elementos',
    gender: 'm',
    placeholder: 'Seleccionar elementos…'
  };

  const prevSelected = getSelectedChips(id);

  container.className = 'custom-multiselect';
  container.innerHTML = `
    <button type="button" class="ms-trigger" id="ms-trigger-${id}" onclick="toggleMultiSelect('${id}', event)" aria-haspopup="listbox" aria-expanded="false">
      <div class="ms-trigger-left">
        <span class="ms-trigger-icon">${cfg.icon}</span>
        <span class="ms-trigger-text" id="ms-text-${id}">${cfg.placeholder}</span>
      </div>
      <div class="ms-trigger-right">
        <span class="ms-badge" id="ms-badge-${id}" style="display:none;">0</span>
        <span class="ms-chevron" id="ms-chevron-${id}">▼</span>
      </div>
    </button>

    <div class="ms-tags-tray" id="ms-tags-${id}" style="display:none;"></div>

    <div class="ms-dropdown-panel" id="ms-dropdown-${id}" style="display:none;">
      <div class="ms-panel-header">
        <div class="ms-search-wrap">
          <input type="text" class="ms-search-input" id="ms-search-${id}" placeholder="🔍 Filtrar…" oninput="filterMultiSelect('${id}', this.value)" autocomplete="off" />
          <button type="button" class="ms-search-clear" onclick="clearMultiSelectSearch('${id}')" title="Limpiar filtro" aria-label="Limpiar filtro">✕</button>
        </div>
        <div class="ms-actions-bar">
          <button type="button" class="ms-action-btn" onclick="selectAllMultiSelect('${id}')">✅ Todos</button>
          <button type="button" class="ms-action-btn" onclick="clearAllMultiSelect('${id}')">✕ Ninguno</button>
          ${cfg.hasPreanalisis ? `<button type="button" class="ms-action-btn ms-preanalisis-btn" onclick="toggleGrupoPreanalisis()">🏷️ Preanálisis</button>` : ''}
        </div>
      </div>

      <div class="ms-options-list" id="ms-list-${id}" role="listbox" aria-multiselectable="true">
        ${(items || []).map(item => {
          const val = typeof item === 'object' ? item.value : item;
          const lbl = typeof item === 'object' ? item.label : item;
          const isPrean = cfg.hasPreanalisis && PREANALISIS.includes(centNum(val));
          const isSel = prevSelected.includes(val);
          return `
          <div class="ms-option-item chip-item${isSel ? ' selected' : ''}" data-value="${escapeHtml(val)}" data-label="${escapeHtml(lbl)}" onclick="handleOptionClick(this, event)" role="option" aria-selected="${isSel ? 'true' : 'false'}">
            <div class="ms-checkbox">
              <svg class="ms-check-icon" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <span class="ms-option-text">${escapeHtml(lbl)}</span>
            ${isPrean ? `<span class="ms-tag-pill">Preanálisis</span>` : ''}
          </div>`;
        }).join('')}
      </div>

      <div class="ms-panel-footer">
        <button type="button" class="btn btn-primary btn-sm ms-btn-close" onclick="closeMultiSelect('${id}')">
          ✓ Listo / Confirmar
        </button>
      </div>
    </div>
  `;

  initMultiSelectObserver(id);
  updateMultiSelectUI(id);
}

// ── Personal & Responsables Helpers (Optimized O(1) Hash Map) ─
function getNombreResponsable(rawVal) {
  if (!rawVal) return '';
  const trimmed = String(rawVal).trim();
  const upper = trimmed.toUpperCase();
  if (state.personalMap && state.personalMap[upper]) {
    const p = state.personalMap[upper];
    if (p.activo !== 'NO' && p.nombre) return p.nombre;
  }
  return trimmed;
}

function getInicialesResponsable(val) {
  if (!val) return '';
  const trimmed = String(val).trim();
  const upper = trimmed.toUpperCase();
  if (state.personalMap && state.personalMap[upper]) {
    return state.personalMap[upper].iniciales;
  }
  if (state.personalByNameMap && state.personalByNameMap[upper]) {
    return state.personalByNameMap[upper].iniciales;
  }
  if (trimmed.length <= 4) return upper;
  return trimmed.split(/\s+/).map(w => w[0]).join('').toUpperCase().substring(0, 4);
}

function updateResponsableFeedback(inputEl) {
  if (!inputEl) return;
  const val = inputEl.value.trim().toUpperCase();
  let feedbackEl = inputEl.parentElement.querySelector('.resp-feedback');
  if (!feedbackEl) {
    feedbackEl = document.createElement('div');
    feedbackEl.className = 'resp-feedback';
    inputEl.parentElement.appendChild(feedbackEl);
  }
  if (!val) {
    feedbackEl.textContent = '';
    feedbackEl.className = 'resp-feedback';
    return;
  }
  const match = (state.personal || []).find(p => p.iniciales === val && p.activo !== 'NO');
  if (match && match.nombre) {
    feedbackEl.className = 'resp-feedback found';
    feedbackEl.textContent = '✓ ' + match.nombre + (match.estamento ? ' (' + match.estamento + ')' : '');
  } else if (val.length >= 2) {
    feedbackEl.className = 'resp-feedback unknown';
    feedbackEl.textContent = '👤 Inicial nueva (se registrará al guardar)';
  } else {
    feedbackEl.textContent = '';
    feedbackEl.className = 'resp-feedback';
  }
}

function bindResponsableLiveFeedback() {
  const inputs = document.querySelectorAll('input[id$="-resp"], input[id$="-responsable"], #elim-responsable, #rev-admin-revisor, #edit-termo-resp, #edit-cent-resp, #edit-meson-resp, #edit-refri-resp, #edit-limp-refri-resp, #edit-conduct-resp, #edit-cobas-resp, #edit-mant-area-resp, #rf-bit-resp, #edit-rf-resp');
  inputs.forEach(inp => {
    if (!inp._respBound) {
      inp._respBound = true;
      inp.addEventListener('input', () => updateResponsableFeedback(inp));
      inp.addEventListener('focus', () => updateResponsableFeedback(inp));
    }
  });
}

let nuevoPersonalPromiseResolver = null;

async function ensureResponsableRegistered(rawInitials) {
  if (!rawInitials) return true;
  const val = String(rawInitials).trim().toUpperCase();
  if (!val) return true;

  // Si ya contiene espacios o más de 4 letras, asumir que ya es nombre completo
  if (val.includes(' ') || val.length > 4) return true;

  const match = (state.personal || []).find(p => p.iniciales === val && p.activo !== 'NO');
  if (match && match.nombre) {
    return true; // Ya registrado en maestro
  }

  // Desplegar modal para ingresar nombre
  return new Promise((resolve) => {
    nuevoPersonalPromiseResolver = resolve;
    const modal = document.getElementById('modal-nuevo-personal');
    const initInput = document.getElementById('nuevo-personal-iniciales');
    const nameInput = document.getElementById('nuevo-personal-nombre');
    if (initInput) initInput.value = val;
    if (nameInput) {
      nameInput.value = '';
      setTimeout(() => nameInput.focus(), 150);
    }
    if (modal) {
      const card = modal.querySelector('.modal-card, .nuevo-personal-card') || modal.firstElementChild;
      if (card) card.style.display = 'block';
      modal.style.display = 'flex';
      modal.style.zIndex = '10000';
    }
  });
}

function cerrarModalNuevoPersonal() {
  const modal = document.getElementById('modal-nuevo-personal');
  if (modal) modal.style.display = 'none';
  if (nuevoPersonalPromiseResolver) {
    nuevoPersonalPromiseResolver(false);
    nuevoPersonalPromiseResolver = null;
  }
}

async function handleGuardarNuevoPersonal(e) {
  if (e) e.preventDefault();
  const iniciales = document.getElementById('nuevo-personal-iniciales').value.trim().toUpperCase();
  const nombre = document.getElementById('nuevo-personal-nombre').value.trim().toUpperCase();
  const estamento = document.getElementById('nuevo-personal-estamento').value;

  if (!nombre) {
    showToast('Ingrese su nombre completo', 'warning');
    return;
  }

  const btn = document.getElementById('btn-guardar-nuevo-personal');
  if (btn) btn.disabled = true;

  try {
    const res = await apiPost({
      action: 'savePersonal',
      iniciales: iniciales,
      nombre: nombre,
      estamento: estamento,
      activo: 'SI'
    });

    if (res && res.success) {
      showToast(`✓ Funcionario ${nombre} registrado exitosamente`, 'success');
      if (res.personal) {
        state.personal = res.personal;
      } else {
        state.personal.push({ iniciales, nombre, estamento, activo: 'SI' });
      }
      rebuildPersonalIndex();
      document.querySelectorAll('input[id$="-resp"], input[id$="-responsable"], #elim-responsable').forEach(inp => {
        if (inp.value.trim().toUpperCase() === iniciales) updateResponsableFeedback(inp);
      });
      const modal = document.getElementById('modal-nuevo-personal');
      if (modal) modal.style.display = 'none';
      if (nuevoPersonalPromiseResolver) {
        nuevoPersonalPromiseResolver(true);
        nuevoPersonalPromiseResolver = null;
      }
    } else {
      showToast(res.error || 'Error al registrar funcionario', 'error');
    }
  } catch (err) {
    showToast('Error de conexión: ' + err.toString(), 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// URL params
function setQrTimer(key, timerId) {
  window._qrTimers = window._qrTimers || {};
  if (window._qrTimers[key]) clearInterval(window._qrTimers[key]);
  window._qrTimers[key] = timerId;
}
function clearQrTimer(key) {
  if (window._qrTimers && window._qrTimers[key]) {
    clearInterval(window._qrTimers[key]);
    delete window._qrTimers[key];
  }
}

function checkUrlParams(){
  const p=new URLSearchParams(window.location.search);
  let area=p.get('area'),
      sala=p.get('sala'),
      cent=p.get('centrifuga'),
      grupo=p.get('grupo'),
      refri=p.get('refri'),
      limprefri=p.get('limprefri'),
      modulo=p.get('modulo'),
      etName=p.get('etiquetadora'),
      cobasEq=p.get('cobas'),
      hemaEq=p.get('hema'),
      tecEspEq=p.get('tecesp'),
      elimSector=p.get('sector') || p.get('tipo');
      
  if (window.QR_PARAMS) {
    if (!area) area = window.QR_PARAMS.area;
    if (!sala) sala = window.QR_PARAMS.sala;
    if (!cent) cent = window.QR_PARAMS.centrifuga;
    if (!grupo) grupo = window.QR_PARAMS.grupo;
    if (!refri) refri = window.QR_PARAMS.refri;
    if (!limprefri) limprefri = window.QR_PARAMS.limprefri;
    if (!modulo) modulo = window.QR_PARAMS.modulo;
    if (!etName) etName = window.QR_PARAMS.etiquetadora;
    if (!cobasEq) cobasEq = window.QR_PARAMS.cobas;
    if (!hemaEq) hemaEq = window.QR_PARAMS.hema;
    if (!tecEspEq) tecEspEq = window.QR_PARAMS.tecesp;
    if (!elimSector) elimSector = window.QR_PARAMS.sector || window.QR_PARAMS.tipo;
  }

  if(area){
    const elPrefill = document.getElementById('area-prefill-name'); if(elPrefill) elPrefill.textContent=area;
    const elInd = document.getElementById('area-prefill-indicator'); if(elInd) elInd.style.display='block';
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const s=document.getElementById('termo-area');
      if(s){
        let opt = Array.from(s.options).find(o=>o.value===area);
        if(!opt && attempts > 5) {
          opt = document.createElement('option');
          opt.value = area;
          opt.textContent = area;
          s.appendChild(opt);
        }
        if(opt){
          s.value=area;
          clearQrTimer('area');
        }
      }
      if(attempts > 30) clearQrTimer('area');
    },200);
    setQrTimer('area', w);
    navigateTo('termo');
  }
  if(sala){
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const chips=document.querySelectorAll('#meson-chips .chip-item');
      if(chips.length){
        chips.forEach(c=>{
          if(c.dataset.value===sala) c.classList.add('selected');
        });
        clearQrTimer('sala');
        updateMultiSelectUI('meson-chips');
      }
      if(attempts > 30) clearQrTimer('sala');
    },200);
    setQrTimer('sala', w);
    navigateTo('mesones');
  }
  if(cent){
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const chips=document.querySelectorAll('#cent-chips .chip-item');
      if(chips.length){
        chips.forEach(c=>{
          if(c.dataset.value===cent) c.classList.add('selected');
        });
        clearQrTimer('cent');
        updateMultiSelectUI('cent-chips');
      }
      if(attempts > 30) clearQrTimer('cent');
    },200);
    setQrTimer('cent', w);
    navigateTo('centrifugas');
  }
  if(grupo==='preanalisis'){
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const chips=document.querySelectorAll('#cent-chips .chip-item');
      if(chips.length){
        const btnPre = document.getElementById('btn-grupo-preanalisis');
        if (btnPre) btnPre.classList.add('active');
        chips.forEach(c=>{
          if(PREANALISIS.includes(centNum(c.dataset.value))) c.classList.add('selected');
        });
        clearQrTimer('grupo');
        updateMultiSelectUI('cent-chips');
      }
      if(attempts > 30) clearQrTimer('grupo');
    },200);
    setQrTimer('grupo', w);
    navigateTo('centrifugas');
  }
  if(refri){
    const tabParam = (p.get('tab') || (window.QR_PARAMS && window.QR_PARAMS.tab) || '').toLowerCase();
    const normRefri = String(refri).trim().replace(/[,*]/g, '');
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const s=document.getElementById('refri-equipo');
      if(s && (state.refrigeradores || []).length > 0){
        const matchedObj = (state.refrigeradores || []).find(function(x) { return String(x.equipo).toLowerCase() === normRefri.toLowerCase(); });
        const canonical = matchedObj ? matchedObj.equipo : normRefri;
        state.selectedRefri = canonical;
        const ind = document.getElementById('refri-prefill-indicator');
        const indName = document.getElementById('refri-prefill-name');
        if (ind && indName) {
          indName.textContent = canonical + (matchedObj && matchedObj.ubicacion ? ' — ' + matchedObj.ubicacion : '');
          ind.style.display = 'block';
        }
        let opt = Array.from(s.options).find(o=>o.value===canonical);
        if(!opt && attempts > 5) {
          opt = document.createElement('option');
          opt.value = canonical;
          opt.textContent = canonical;
          s.appendChild(opt);
        }
        if(opt){
          s.value=canonical;
          checkRangoRefri();
          renderRefriContextCard();
          if (tabParam === 'vida' && typeof selectRefriVida === 'function') {
            selectRefriVida(canonical, true);
          }
          clearQrTimer('refri');
        }
      }
      if(attempts > 35) clearQrTimer('refri');
    },180);
    setQrTimer('refri', w);
    navigateTo('refri-temp');
    if (tabParam === 'vida') switchRefriMainTab('vida');
    else if (tabParam === 'limp') switchRefriMainTab('limp');
    else switchRefriMainTab('temp');
  }
  if(limprefri){
    const normLimp = String(limprefri).trim().replace(/[,*]/g, '');
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const chips=document.querySelectorAll('#limp-refri-chips .chip-item');
      if(chips.length){
        const matchedObj = (state.refrigeradores || []).find(function(x) { return String(x.equipo).toLowerCase() === normLimp.toLowerCase(); });
        const canonical = matchedObj ? matchedObj.equipo : normLimp;
        state.selectedRefri = canonical;
        const ind = document.getElementById('refri-prefill-indicator');
        const indName = document.getElementById('refri-prefill-name');
        if (ind && indName) {
          indName.textContent = canonical + (matchedObj && matchedObj.ubicacion ? ' — ' + matchedObj.ubicacion : '') + ' (Limpieza)';
          ind.style.display = 'block';
        }
        chips.forEach(c=>{
          if(c.dataset.value.toLowerCase()===canonical.toLowerCase()) c.classList.add('selected');
        });
        clearQrTimer('limprefri');
        updateMultiSelectUI('limp-refri-chips');
      }
      if(attempts > 35) clearQrTimer('limprefri');
    },180);
    setQrTimer('limprefri', w);
    navigateTo('refri-temp');
    switchRefriMainTab('limp');
  }
  if(modulo==='conductividad'){
    navigateTo('conductividad');
  }
  if(modulo==='dxh900'){
    navigateTo('dxh900');
  }
  if(etName){
    if (window._qrEtInterval) {
      clearInterval(window._qrEtInterval);
      window._qrEtInterval = null;
    }
    const elPrefill = document.getElementById('etiquetadora-prefill-name'); if(elPrefill) elPrefill.textContent=etName;
    const elInd = document.getElementById('etiquetadora-prefill-indicator'); if(elInd) elInd.style.display='block';
    
    const norm = s => String(s || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

    let attempts = 0;
    const checkEt = () => {
      attempts++;
      try {
        if(state.etiquetadoras && state.etiquetadoras.length){
          const raw = String(etName).trim();
          let decoded = raw;
          try { decoded = decodeURIComponent(raw).trim(); } catch(e){}
          const normRaw = norm(decoded);
          const stripped = normRaw.replace(/^(etiquetadora|rotuladora)\s*[-:]*\s*/i, '').trim();

          const found = state.etiquetadoras.find(o => {
            const nReal = norm(o.nombreReal);
            const nPract = norm(o.nombrePractico);
            const nId = norm(o.id);
            const strippedReal = nReal.replace(/^(etiquetadora|rotuladora)\s*[-:]*\s*/i, '').trim();
            const strippedPract = nPract.replace(/^(etiquetadora|rotuladora)\s*[-:]*\s*/i, '').trim();

            return nReal === normRaw ||
                   nReal === stripped ||
                   strippedReal === stripped ||
                   nPract === normRaw ||
                   nPract === stripped ||
                   strippedPract === stripped ||
                   nId === normRaw ||
                   nId === stripped ||
                   (nId.replace(/[^0-9]/g, '') !== '' && normRaw.replace(/[^0-9]/g, '') !== '' && Number(nId.replace(/[^0-9]/g, '')) === Number(normRaw.replace(/[^0-9]/g, '')));
          });

          if(found){
            if (elPrefill) elPrefill.textContent = found.nombreReal;

            const curSel = document.getElementById('etiquetadora-select');
            if (!curSel || curSel.value !== found.nombreReal) {
              if (typeof selectEtiquetadora === 'function') {
                selectEtiquetadora(found.nombreReal);
              } else {
                const displayText = `${found.nombreReal} - ${found.piso || ''} - ${found.ubicacion || ''}`;
                const inp = document.getElementById('etiquetadora-search-input');
                if (inp) inp.value = displayText;
                const clearBtn = document.getElementById('btn-clear-et-search');
                if (clearBtn) clearBtn.style.display = 'flex';
                if (curSel) curSel.value = found.nombreReal;
                if (typeof onEtiquetadoraChange === 'function') {
                  onEtiquetadoraChange();
                }
              }
            }

            if (window.QR_PARAMS && window.QR_PARAMS.etiquetadora) {
              delete window.QR_PARAMS.etiquetadora;
            }
            try {
              if (window.history && window.history.replaceState) {
                const url = new URL(window.location.href);
                if (url.searchParams.has('etiquetadora')) {
                  url.searchParams.delete('etiquetadora');
                  window.history.replaceState({}, '', url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + url.hash);
                }
              }
            } catch(e){}

            if (window._qrEtInterval) {
              clearInterval(window._qrEtInterval);
              window._qrEtInterval = null;
            }
            return true;
          } else if(attempts > 15){
            const inp = document.getElementById('etiquetadora-search-input');
            if (inp && !inp.value) {
              inp.value = decoded;
              if (typeof filterEtiquetadoras === 'function') filterEtiquetadoras();
            }
            if (window._qrEtInterval) {
              clearInterval(window._qrEtInterval);
              window._qrEtInterval = null;
            }
            return true;
          }
        }
      } catch(err) {
        console.error('Error al pre-rellenar etiquetadora por QR:', err);
        if (window._qrEtInterval) {
          clearInterval(window._qrEtInterval);
          window._qrEtInterval = null;
        }
        return true;
      }
      if(attempts > 30) {
        if (window._qrEtInterval) {
          clearInterval(window._qrEtInterval);
          window._qrEtInterval = null;
        }
        return true;
      }
      return false;
    };

    if (!checkEt()) {
      window._qrEtInterval = setInterval(checkEt, 200);
    }
    navigateTo('etiquetadoras');
  }
  if(cobasEq){
    let attempts = 0;
    const w=setInterval(()=>{
      attempts++;
      const s=document.getElementById('cobas-equipo');
      if(s){
        let opt = Array.from(s.options).find(o=>o.value===cobasEq);
        if(!opt && attempts > 5) {
          opt = document.createElement('option');
          opt.value = cobasEq;
          opt.textContent = cobasEq;
          s.appendChild(opt);
        }
        if(opt){
          s.value=cobasEq;
          if(typeof autoPrecheckCobasDiaria==='function')autoPrecheckCobasDiaria();
          clearQrTimer('cobas');
        }
      }
      if(attempts > 30) clearQrTimer('cobas');
    },200);
    setQrTimer('cobas', w);
    navigateTo('cobas');
  }
  if(modulo==='cobas'){
    navigateTo('cobas');
  }
  if(modulo==='hematologia' || hemaEq){
    navigateTo('hematologia');
    if(hemaEq){
      let attempts = 0;
      const trySelectHema = () => {
        if (typeof selectMantEquipoFromQR === 'function' && selectMantEquipoFromQR('hematologia', hemaEq)) {
          clearQrTimer('hema');
          return true;
        }
        return false;
      };
      if (!trySelectHema()) {
        const w = setInterval(() => {
          attempts++;
          if (trySelectHema() || attempts > 30) clearQrTimer('hema');
        }, 150);
        setQrTimer('hema', w);
      }
    }
  }
  if(modulo==='tec-especiales' || tecEspEq){
    navigateTo('tec-especiales');
    if(tecEspEq){
      let attempts = 0;
      const trySelectTecEsp = () => {
        if (typeof selectMantEquipoFromQR === 'function' && selectMantEquipoFromQR('tec-especiales', tecEspEq)) {
          clearQrTimer('tecesp');
          return true;
        }
        return false;
      };
      if (!trySelectTecEsp()) {
        const w = setInterval(() => {
          attempts++;
          if (trySelectTecEsp() || attempts > 30) clearQrTimer('tecesp');
        }, 150);
        setQrTimer('tecesp', w);
      }
    }
  }
  if(modulo==='elim-muestras' || elimSector){
    if(elimSector){
      const decodedSector = decodeURIComponent(elimSector).trim();
      const ind=document.getElementById('elim-sector-prefill-indicator');
      const indName=document.getElementById('elim-sector-prefill-name');
      if(ind && indName){
        indName.textContent=decodedSector;
        ind.style.display='block';
      }
      const setSector = () => {
        const s = document.getElementById('elim-sector');
        if (!s) return false;
        const target = decodedSector.toLowerCase();
        const opt = Array.from(s.options).find(o => o.value.trim().toLowerCase() === target);
        if (opt) {
          s.value = opt.value;
          if (typeof onElimSectorChange === 'function') onElimSectorChange();
          return true;
        }
        return false;
      };
      if (!setSector()) {
        let attempts = 0;
        const w = setInterval(() => {
          attempts++;
          if (setSector() || attempts > 40) clearQrTimer('elim');
        }, 120);
        setQrTimer('elim', w);
      }
    }
    navigateTo('elim-muestras');
  }
}

// Dashboard cache & prefetch (decoupled with debounce)
let _prefetchDashboardTimer = null;
function prefetchDashboard(delay = 2000){
  if (_prefetchDashboardTimer) clearTimeout(_prefetchDashboardTimer);
  _prefetchDashboardTimer = setTimeout(() => {
    const mes=state.dashMes,anio=state.dashAnio;
    const key=mes+'-'+anio;
    apiGet({action:'getRegistros',mes:mes,anio:anio}).then(function(reg){
      const rev = reg.revisiones || null;
      state.dashCache={key:key,data:reg,rev:rev,timestamp:Date.now()};
    }).catch(function(){/* silent fail */});
  }, delay);
}
function getCacheAge(){
  if(!state.dashCache)return Infinity;
  return(Date.now()-state.dashCache.timestamp)/1000/60; // minutes
}
function updateCacheIndicator(){
  const el=document.getElementById('dash-cache-indicator');
  if(!el)return;
  if(!state.dashCache){el.style.display='none';return;}
  const mins=Math.round(getCacheAge());
  if(mins<1){el.textContent='✓ Actualizado';el.className='cache-indicator cache-fresh'}
  else if(mins<5){el.textContent='hace '+mins+' min';el.className='cache-indicator cache-fresh'}
  else{el.textContent='hace '+mins+' min';el.className='cache-indicator cache-stale'}
  el.style.display='inline-block';
}
