// Forms — Termo
const formTermo = document.getElementById('form-termo');
if (formTermo) {
  formTermo.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('termo-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    if (fechaEl.value === today() && state.ampm === 'PM' && getServerNow().getHours() < 12) {
      showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
      return;
    }
    const respVal = document.getElementById('termo-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;

    setLoading('btn-termo-submit','spinner-termo','btn-termo-text',true);
    try{
      let dup = null;
      try { dup = await checkDuplicateTermo(); } catch(e){}
      if (dup) {
        setLoading('btn-termo-submit','spinner-termo','btn-termo-text',false);
        const confirmed = await showDuplicateConfirmModal(dup);
        if (!confirmed) return;
        setLoading('btn-termo-submit','spinner-termo','btn-termo-text',true);
      }
      const obsVal = document.getElementById('termo-obs').value;
      const issues=isOutOfRange();
      if(issues){
        const ac=document.getElementById('termo-accion').value;
        if(!ac){
          setLoading('btn-termo-submit','spinner-termo','btn-termo-text',false);
          showOutOfRangePopup(issues);
          return;
        }
      }
      const r=await apiPost({action:'saveTermo',fecha:document.getElementById('termo-fecha').value,ampm:state.ampm,area:document.getElementById('termo-area').value,temperatura:document.getElementById('termo-temp').value,humedad:document.getElementById('termo-hum').value,responsable:document.getElementById('termo-resp').value,observaciones:obsVal,accion_correctiva:document.getElementById('termo-accion').value||''});
      if(r.success){
        addDatalistOption('list-termo-obs', obsVal);showToast('✅ '+r.message);e.target.reset();document.getElementById('termo-fecha').value=today();resetRangos();autoSetAmPm();checkUrlParams();
        clearRecordsMonthCache();
        prefetchDashboard();
        checkDuplicateTermo();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentTermoCache=r.recentRecords;renderRecentTermoTable(recentTermoCache);}
        else if(typeof loadRecentTermo==='function')loadRecentTermo();
      }
      else showToast('❌ '+r.error,'error');
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-termo-submit','spinner-termo','btn-termo-text',false);
  });
}

// Forms — Centrífugas
const formCentrifugas = document.getElementById('form-centrifugas');
if (formCentrifugas) {
  formCentrifugas.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('cent-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    const obsVal=document.getElementById('cent-obs').value;
    const sel=getSelectedChips('cent-chips');
    if(!sel.length){showToast('Seleccione al menos una centrífuga','error');return}
    const respVal = document.getElementById('cent-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;

    setLoading('btn-cent-submit','spinner-cent','btn-cent-text',true);
    try{
      let dup = null;
      try { dup = await checkDuplicateCentrifugas(); } catch(e){}
      if (dup) {
        setLoading('btn-cent-submit','spinner-cent','btn-cent-text',false);
        const confirmed = await showDuplicateConfirmModal(dup);
        if (!confirmed) return;
        setLoading('btn-cent-submit','spinner-cent','btn-cent-text',true);
      }
      const r=await apiPost({action:'saveCentrifuga',fecha:document.getElementById('cent-fecha').value,centrifugas:sel,responsable:document.getElementById('cent-resp').value,tipo_mantencion:document.getElementById('cent-tipo').value,observaciones:obsVal});
      if(r.success){
        addDatalistOption('list-cent-obs',obsVal);showToast('✅ '+r.message);e.target.reset();document.getElementById('cent-fecha').value=today();document.getElementById('cent-tipo').value='Diaria';updateInfoCentrifuga();document.querySelectorAll('#cent-chips .chip-item').forEach(c=>c.classList.remove('selected'));const btnPre=document.getElementById('btn-grupo-preanalisis');if(btnPre)btnPre.classList.remove('active');if(typeof closeMultiSelect==='function')closeMultiSelect('cent-chips');if(typeof clearMultiSelectSearch==='function')clearMultiSelectSearch('cent-chips');if(typeof updateMultiSelectUI==='function')updateMultiSelectUI('cent-chips');
        clearRecordsMonthCache();
        prefetchDashboard();
        checkDuplicateCentrifugas();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentCentrifugasCache=r.recentRecords;renderRecentCentrifugasTable(recentCentrifugasCache);}
        else if(typeof loadRecentCentrifugas==='function')loadRecentCentrifugas();
      }
      else showToast('❌ '+r.error,'error')
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-cent-submit','spinner-cent','btn-cent-text',false)
  });
}

// Forms — Mesones
const formMesones = document.getElementById('form-mesones');
if (formMesones) {
  formMesones.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('meson-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    const obsVal=document.getElementById('meson-obs').value;
    const sel=getSelectedChips('meson-chips');
    if(!sel.length){showToast('Seleccione al menos una sala','error');return}
    const respVal = document.getElementById('meson-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;

    setLoading('btn-meson-submit','spinner-meson','btn-meson-text',true);
    try{
      let dup = null;
      try { dup = await checkDuplicateMesones(); } catch(e){}
      if (dup) {
        setLoading('btn-meson-submit','spinner-meson','btn-meson-text',false);
        const confirmed = await showDuplicateConfirmModal(dup);
        if (!confirmed) return;
        setLoading('btn-meson-submit','spinner-meson','btn-meson-text',true);
      }
      const r=await apiPost({action:'saveMesones',fecha:document.getElementById('meson-fecha').value,salas:sel,responsable:document.getElementById('meson-resp').value,observaciones:obsVal});
      if(r.success){
        addDatalistOption('list-meson-obs',obsVal);showToast('✅ '+r.message);e.target.reset();document.getElementById('meson-fecha').value=today();document.querySelectorAll('#meson-chips .chip-item').forEach(c=>c.classList.remove('selected'));if(typeof closeMultiSelect==='function')closeMultiSelect('meson-chips');if(typeof clearMultiSelectSearch==='function')clearMultiSelectSearch('meson-chips');if(typeof updateMultiSelectUI==='function')updateMultiSelectUI('meson-chips');
        clearRecordsMonthCache();
        prefetchDashboard();
        checkDuplicateMesones();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentMesonesCache=r.recentRecords;renderRecentMesonesTable(recentMesonesCache);}
        else if(typeof loadRecentMesones==='function')loadRecentMesones();
      }
      else showToast('❌ '+r.error,'error')
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-meson-submit','spinner-meson','btn-meson-text',false)
  });
}

// Forms — Temp Refrigeradores
const formRefriTemp = document.getElementById('form-refri-temp');
if (formRefriTemp) {
  formRefriTemp.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('refri-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    if (fechaEl.value === today() && state.ampmRefri === 'PM' && getServerNow().getHours() < 12) {
      showToast('⚠️ No es posible registrar el turno Noche (PM) antes de las 12:00 hrs del día de hoy.', 'error');
      return;
    }
    const eqVal = document.getElementById('refri-equipo').value;
    if (!eqVal) { showToast('Seleccione un equipo.', 'error'); return; }
    const respVal = document.getElementById('refri-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;
    const obsVal = document.getElementById('refri-obs').value;
    const isApagado = !!state.refriTurnoApagado;
    const estadoTurno = isApagado ? (document.getElementById('refri-estado-turno-tipo').value || 'APAGADO') : '';
    if (!isApagado) {
      const issues=isOutOfRangeRefri();
      if(issues){const ac=document.getElementById('refri-accion').value;if(!ac){showOutOfRangePopup(issues);return}}
    }
    setLoading('btn-refri-submit','spinner-refri','btn-refri-text',true);
    try{
      const r=await apiPost({
        action:'saveRefriTemp',
        fecha:document.getElementById('refri-fecha').value,
        ampm:state.ampmRefri,
        equipo:eqVal,
        estado_turno:estadoTurno,
        temperatura:isApagado ? estadoTurno : document.getElementById('refri-temp-input').value,
        responsable:document.getElementById('refri-resp').value,
        observaciones:obsVal,
        accion_correctiva:isApagado ? '' : (document.getElementById('refri-accion').value||'')
      });
      if(r.success){
        addDatalistOption('list-refri-obs', obsVal);showToast('✅ '+r.message);
        const keepPrefill = document.getElementById('refri-prefill-indicator') && document.getElementById('refri-prefill-indicator').style.display !== 'none';
        e.target.reset();
        document.getElementById('refri-fecha').value=today();
        resetRangoRefri();
        if (keepPrefill && state.selectedRefri) {
          document.getElementById('refri-equipo').value = state.selectedRefri;
          checkRangoRefri();
          renderRefriContextCard();
        }
        autoSetAmPm();
        if(typeof clearRecordsMonthCache==='function')clearRecordsMonthCache();
        prefetchDashboard();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentRefriTempCache=r.recentRecords;renderRecentRefriTempTable(recentRefriTempCache);}
        else if(typeof loadRecentRefriTemp==='function')loadRecentRefriTemp();
      }
      else showToast('❌ '+r.error,'error');
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-refri-submit','spinner-refri','btn-refri-text',false);
  });
}

// Forms — Limpieza Refrigeradores
const formLimpRefri = document.getElementById('form-limp-refri');
if (formLimpRefri) {
  formLimpRefri.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('limp-refri-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    const obsVal=document.getElementById('limp-refri-obs').value;
    const sel=getSelectedChips('limp-refri-chips');
    if(!sel.length){showToast('Seleccione al menos un equipo','error');return}
    const respVal = document.getElementById('limp-refri-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;
    setLoading('btn-limp-refri-submit','spinner-limp-refri','btn-limp-refri-text',true);
    try{
      const r=await apiPost({action:'saveLimpiezaRefri',fecha:document.getElementById('limp-refri-fecha').value,equipos:sel,responsable:document.getElementById('limp-refri-resp').value,tipo_mantencion:document.getElementById('limp-refri-tipo').value,observaciones:obsVal});
      if(r.success){
        addDatalistOption('list-limp-refri-obs',obsVal);showToast('✅ '+r.message);e.target.reset();document.getElementById('limp-refri-fecha').value=today();document.getElementById('limp-refri-tipo').value='Semanal (externa)';updateInfoLimpRefri();document.querySelectorAll('#limp-refri-chips .chip-item').forEach(c=>c.classList.remove('selected'));if(typeof closeMultiSelect==='function')closeMultiSelect('limp-refri-chips');if(typeof clearMultiSelectSearch==='function')clearMultiSelectSearch('limp-refri-chips');if(typeof updateMultiSelectUI==='function')updateMultiSelectUI('limp-refri-chips');if(typeof clearRecordsMonthCache==='function')clearRecordsMonthCache();prefetchDashboard();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentLimpRefriCache=r.recentRecords;renderRecentLimpRefriTable(recentLimpRefriCache);}
        else if(typeof loadRecentLimpRefri==='function')loadRecentLimpRefri();
      }
      else showToast('❌ '+r.error,'error')
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-limp-refri-submit','spinner-limp-refri','btn-limp-refri-text',false)
  });
}

// Forms — Conductividad
const formConductividad = document.getElementById('form-conductividad');
if (formConductividad) {
  formConductividad.addEventListener('submit',async e=>{
    e.preventDefault();
    const fechaEl = document.getElementById('conduct-fecha');
    if (!validateDateInputNotFuture(fechaEl)) return;
    if (fechaEl.value === today() && state.ampmConduct === 'PM' && getServerNow().getHours() < 12) {
      showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
      return;
    }
    const respVal = document.getElementById('conduct-resp').value.trim().toUpperCase();
    if (!(await ensureResponsableRegistered(respVal))) return;
    const obsVal = document.getElementById('conduct-obs').value;
    setLoading('btn-conduct-submit','spinner-conduct','btn-conduct-text',true);
    try{
      const r=await apiPost({action:'saveConductividad',fecha:document.getElementById('conduct-fecha').value,ampm:state.ampmConduct,conductividad:document.getElementById('conduct-valor').value,responsable:document.getElementById('conduct-resp').value,observaciones:obsVal});
      if(r.success){
        addDatalistOption('list-conduct-obs', obsVal);showToast('✅ '+r.message);e.target.reset();document.getElementById('conduct-fecha').value=today();resetRangoConductividad();autoSetAmPm();if(typeof clearRecordsMonthCache==='function')clearRecordsMonthCache();prefetchDashboard();
        if(r.recentRecords && Array.isArray(r.recentRecords)){recentConductividadCache=r.recentRecords;renderRecentConductividadTable(recentConductividadCache);}
        else if(typeof loadRecentConductividad==='function')loadRecentConductividad();
      }
      else showToast('❌ '+r.error,'error');
    }catch(err){showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'),'error')}
    setLoading('btn-conduct-submit','spinner-conduct','btn-conduct-text',false);
  });
}

// ── Cobas Tasks & Setup ─────────────────────────────────────
const COBAS_TASKS = [
  { id: 'd1', name: 'Limpieza pipeta y puertos de vaciado (ISE)', freq: 'Diaria', displayFreq: 'Diaria' },
  { id: 'd2', name: 'Limpieza pipetas y agujas de lavado (c702)', freq: 'Diaria', displayFreq: 'Diaria' },
  { id: 'd3', name: 'Limpieza pipetas, agujas prelavado y sipper (e801)', freq: 'Diaria', displayFreq: 'Diaria' },
  { id: 'd4', name: 'Pipe diario y rack verde', freq: 'Diaria', displayFreq: 'Diaria' },
  
  { id: 'w1', name: 'Limpieza cubiertas de cubetas (c702)', freq: 'Semanal', displayFreq: 'Semanal' },
  { id: 'w2', name: 'Limpieza estaciones de lavado (ISE, c702)', freq: 'Semanal', displayFreq: 'Semanal' },
  { id: 'w3', name: 'Limpieza boca de descarga de tapones (c702)', freq: 'Semanal', displayFreq: 'Semanal' },
  { id: 'w4', name: 'Chequeo gripper (c702)', freq: 'Semanal', displayFreq: 'Semanal' },
  { id: 'w5', name: 'Pipe semanal', freq: 'Semanal', displayFreq: 'Semanal' },
  
  { id: 'f1', name: 'Limpieza conductos aspiración PC y CC (e801)', freq: 'Quincenal', displayFreq: 'Quincenal' },
  { id: 'f2', name: 'Limpieza agujas y sustitución copas PC y CC (e801)', freq: 'Quincenal', displayFreq: 'Quincenal' },
  { id: 'f3', name: 'Limpieza agitadores vortex y estaciones de separación (e801)', freq: 'Quincenal', displayFreq: 'Quincenal' },
  { id: 'f4', name: 'Limpieza disco incubación y agitador micropartículas (e801)', freq: 'Quincenal', displayFreq: 'Quincenal' },
  { id: 'f5', name: 'Limpieza estaciones de lavado (e801)', freq: 'Quincenal', displayFreq: 'Quincenal' },
  { id: 'f6', name: 'Pipe quincenal', freq: 'Quincenal', displayFreq: 'Quincenal' },
  
  { id: 'm1', name: 'Limpieza bidones de agua', freq: 'Mensual', displayFreq: 'Mensual' },
  { id: 'm2', name: 'Chequeo recipiente de dilución y limpieza filtros de aspiración (ISE)', freq: 'Mensual', displayFreq: 'Mensual' },
  { id: 'm3', name: 'Limpieza baño de incubación y cambio de cubetas (c702)', freq: 'Mensual', displayFreq: 'Mensual' },
  { id: 'm4', name: 'Limpieza filtros de aspiración de detergentes (c702)', freq: 'Mensual', displayFreq: 'Mensual' },
  { id: 'm5', name: 'Limpieza filtros de aire (c702/e801)', freq: 'Mensual', displayFreq: 'Mensual' },
  { id: 'm6', name: 'Limpieza pasos de flujo ECL y prelavado (e801)', freq: 'Mensual', displayFreq: 'Mensual' },
  
  { id: 'p1', name: 'Sustitución de electrodos (Na/K/Cl/Ref/ISE)', freq: 'Cada 2 meses', displayFreq: 'Periódica' },
  { id: 'p2', name: 'Lavado paso de flujo ISE', freq: 'Trimestral', displayFreq: 'Periódica' },
  { id: 'p3', name: 'Limpieza agitadores ultrasónicos y filtro de válvula solenoide', freq: 'Semestral', displayFreq: 'Periódica' },
  { id: 'p4', name: 'Sustitución de electrodo de referencia y lámpara fotométrica', freq: 'Semestral', displayFreq: 'Periódica' },
  
  { id: 'n1', name: 'Limpieza de superficies', freq: 'Según sea necesario', displayFreq: 'Según sea necesario' },
  { id: 'n2', name: 'Visita técnica', freq: 'Según sea necesario', displayFreq: 'Según sea necesario' },
  { id: 'n3', name: 'Mantención programada', freq: 'Según sea necesario', displayFreq: 'Según sea necesario' },
  { id: 'n4', name: 'Reparación', freq: 'Según sea necesario', displayFreq: 'Según sea necesario' }
];

window.toggleAccordion = function(header) {
  const item = header.parentElement;
  item.classList.toggle('expanded');
  const chevron = header.querySelector('.accordion-chevron');
  if (chevron) {
    chevron.textContent = item.classList.contains('expanded') ? '▲' : '▼';
  }
};

window.toggleSelectAllAccordion = function(btn) {
  const content = btn.closest('.accordion-content');
  const items = content.querySelectorAll('.checklist-item');
  const allSelected = Array.from(items).every(item => item.classList.contains('selected'));
  
  items.forEach(item => {
    item.classList.toggle('selected', !allSelected);
  });
  
  btn.textContent = allSelected ? '☑️ Marcar todas' : '⬜ Desmarcar todas';
};

function initCobasChecklist() {
  const grids = document.querySelectorAll('#form-cobas .checklist-grid');
  const groupedFreqs = ['Diaria', 'Semanal', 'Quincenal', 'Mensual'];
  const pluralMap = {
    'Diaria': 'diarias',
    'Semanal': 'semanales',
    'Quincenal': 'quincenales',
    'Mensual': 'mensuales'
  };
  grids.forEach(grid => {
    const freq = grid.dataset.frecuencia;
    const tasks = COBAS_TASKS.filter(t => t.displayFreq === freq);
    
    if (groupedFreqs.includes(freq)) {
      const listItemsHtml = tasks.map(t => `<li style="margin-bottom: 4px;">${t.name}</li>`).join('');
      const pluralTxt = pluralMap[freq] || freq.toLowerCase();
      grid.innerHTML = `
        <div class="checklist-item group-item" data-group-freq="${freq}" data-freq="${freq}" onclick="this.classList.toggle('selected')">
          <div class="checkbox-box"></div>
          <div class="checklist-label" style="font-weight: 600;">Realizar todas las actividades ${pluralTxt}</div>
        </div>
        <div style="margin-top: 8px; padding-left: 12px; font-size: 13px; color: var(--text-dim);">
          <ul style="margin: 0; padding-left: 16px; list-style-type: disc;">
            ${listItemsHtml}
          </ul>
        </div>
      `;
    } else {
      grid.innerHTML = tasks.map(t => `
        <div class="checklist-item" data-id="${t.id}" data-freq="${t.freq}" onclick="this.classList.toggle('selected')">
          <div class="checkbox-box"></div>
          <div class="checklist-label">${t.name}</div>
        </div>
      `).join('');
    }
  });
}

function autoPrecheckCobasDiaria(resetOthers) {
  const formEl = document.getElementById('form-cobas');
  if (!formEl) return;
  if (resetOthers) {
    formEl.querySelectorAll('.checklist-item.selected').forEach(c => c.classList.remove('selected'));
  }
  const diariaGroup = formEl.querySelector('.checklist-item[data-group-freq="Diaria"], .checklist-item[data-freq="Diaria"]');
  if (diariaGroup) {
    diariaGroup.classList.add('selected');
  }
}

function getSelectedCobasTasks() {
  const selected = [];
  
  // 1. Grouped frequencies
  document.querySelectorAll('#form-cobas .checklist-item.group-item.selected').forEach(el => {
    const freq = el.dataset.groupFreq;
    const tasks = COBAS_TASKS.filter(t => t.displayFreq === freq);
    const concatenatedNames = tasks.map(t => t.name).join(', ');
    selected.push({ nombre: concatenatedNames, frecuencia: freq });
  });
  
  // 2. Individual frequencies
  document.querySelectorAll('#form-cobas .checklist-item.selected:not(.group-item)').forEach(el => {
    const id = el.dataset.id;
    const task = COBAS_TASKS.find(t => t.id === id);
    if (task) {
      selected.push({ nombre: task.name, frecuencia: task.freq });
    }
  });
  
  return selected;
}

// Forms — Cobas
const formCobas = document.getElementById('form-cobas');
if (formCobas) {
  formCobas.addEventListener('submit', async e => {
    e.preventDefault();
    const fechaEl = document.getElementById('cobas-fecha');
    if (fechaEl && !validateDateInputNotFuture(fechaEl)) return;
    const obsVal = document.getElementById('cobas-obs').value;
    const respVal = document.getElementById('cobas-resp').value.trim().toUpperCase();
    
    if (!respVal) {
      showToast('Responsable es obligatorio.', 'error');
      return;
    }
    if (!(await ensureResponsableRegistered(respVal))) return;
    
    const sel = getSelectedCobasTasks();
    if (!sel.length) {
      showToast('Seleccione al menos una actividad', 'error');
      return;
    }
    
    setLoading('btn-cobas-submit', 'spinner-cobas', 'btn-cobas-text', true);
    try {
      const r = await apiPost({
        action: 'saveCobas',
        fecha: document.getElementById('cobas-fecha').value,
        equipo: document.getElementById('cobas-equipo').value,
        responsable: respVal,
        observaciones: obsVal,
        actividades: sel
      });
      if (r.success) {
        addDatalistOption('list-cobas-obs', obsVal);
        showToast('✅ ' + r.message);
        e.target.reset();
        document.getElementById('cobas-fecha').value = today();
        if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
        prefetchDashboard();
        if (r.recentRecords && Array.isArray(r.recentRecords)) {
          recentCobasCache = r.recentRecords;
          renderRecentCobasTable(recentCobasCache);
        } else if (typeof loadRecentCobas === 'function') {
          loadRecentCobas();
        }
        
        // Reset select-all buttons text
        document.querySelectorAll('#form-cobas .btn-select-all').forEach(btn => {
          btn.textContent = '☑️ Marcar todas';
        });
        
        // Collapse all accordions except the first one
        const accordions = document.querySelectorAll('#form-cobas .accordion-item');
        accordions.forEach((item, idx) => {
          if (idx === 0) {
            item.classList.add('expanded');
            const chevron = item.querySelector('.accordion-chevron');
            if (chevron) chevron.textContent = '▲';
          } else {
            item.classList.remove('expanded');
            const chevron = item.querySelector('.accordion-chevron');
            if (chevron) chevron.textContent = '▼';
          }
        });

        autoPrecheckCobasDiaria(true);
      } else {
        showToast('❌ ' + r.error, 'error');
      }
    } catch (err) {
      showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'), 'error');
    }
    setLoading('btn-cobas-submit', 'spinner-cobas', 'btn-cobas-text', false);
  });
}

// Dashboard
function initDashSelectors(){
  const ms=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const elMes=document.getElementById('dash-mes');
  const elAnio=document.getElementById('dash-anio');
  if(!elMes||!elAnio)return;
  elMes.innerHTML=ms.map((m,i)=>`<option value="${i+1}"${i+1===state.dashMes?' selected':''}>${m}</option>`).join('');
  elMes.value=String(state.dashMes);
  const currentY=(typeof getServerNow === 'function' ? getServerNow() : new Date()).getFullYear();
  const yearsSet=new Set([currentY-2,currentY-1,currentY,currentY+1,currentY+2,state.dashAnio]);
  elAnio.innerHTML=Array.from(yearsSet).sort((a,b)=>a-b).map(a=>`<option value="${a}"${a===state.dashAnio?' selected':''}>${a}</option>`).join('');
  elAnio.value=String(state.dashAnio);
}

async function cambiarMes(d){
  const elMes=document.getElementById('dash-mes');
  const elAnio=document.getElementById('dash-anio');
  if(elMes&&elMes.value) state.dashMes=parseInt(elMes.value,10);
  if(elAnio&&elAnio.value) state.dashAnio=parseInt(elAnio.value,10);
  state.dashMes+=d;
  if(state.dashMes>12){state.dashMes=1;state.dashAnio++}
  if(state.dashMes<1){state.dashMes=12;state.dashAnio--}
  initDashSelectors();
  return await loadDashboard(true);
}

function switchDashTab(t){
  state.dashTab=t;
  const tabDiario=document.getElementById('tab-diario');
  const tabMensual=document.getElementById('tab-mensual');
  if(tabDiario)tabDiario.classList.toggle('active',t==='diario');
  if(tabMensual)tabMensual.classList.toggle('active',t==='mensual');
  const ddv=document.getElementById('dash-daily-view');
  const dmv=document.getElementById('dash-monthly-view');
  if(ddv)ddv.style.display=t==='diario'?'':'none';
  if(dmv)dmv.style.display=t==='mensual'?'':'none';
  if(state.dashData)renderDashContent(state.dashData);
}

function getDiasHasta(m,a){
  const h=(typeof getServerNow === 'function' ? getServerNow() : new Date());
  const curY=h.getFullYear(), curM=h.getMonth()+1;
  if(a>curY || (a===curY && m>curM)) return 0;
  const d=new Date(a,m,0).getDate();
  return (a===curY && m===curM) ? h.getDate() : d;
}

function ensureDashMaestrosFallback(){
  if(!state.dashMaestros || !state.dashMaestros.areas || !state.dashMaestros.areas.length){
    try{
      if(window.INITIAL_MAESTROS && window.INITIAL_MAESTROS.areas && window.INITIAL_MAESTROS.areas.length){
        applyMaestrosData(window.INITIAL_MAESTROS);
      } else {
        const cachedStr = sessionStorage.getItem('dashMaestros');
        if(cachedStr){
          const cached = JSON.parse(cachedStr);
          if(cached && cached.areas && cached.areas.length){
            applyMaestrosData(cached);
          }
        }
      }
    }catch(e){}
  }
  if(!state.dashMaestros) state.dashMaestros={};
  if(!state.dashMaestros.areas || !state.dashMaestros.areas.length) state.dashMaestros.areas=state.areas||[];
  if(!state.dashMaestros.areasDetailed || !state.dashMaestros.areasDetailed.length){
    state.dashMaestros.areasDetailed=(state.dashMaestros.areas||[]).map(a=>(typeof a==='string'?{nombre:a,horarioTurno:'si'}:a));
  }
  if(!state.dashMaestros.centrifugas || !state.dashMaestros.centrifugas.length) state.dashMaestros.centrifugas=state.centrifugas||[];
  if(!state.dashMaestros.centrifugasDetailed || !state.dashMaestros.centrifugasDetailed.length){
    state.dashMaestros.centrifugasDetailed=(state.dashMaestros.centrifugas||[]).map(c=>(typeof c==='string'?{nombre:c,horarioTurno:'si'}:c));
  }
  if(!state.dashMaestros.salas || !state.dashMaestros.salas.length) state.dashMaestros.salas=state.salas||[];
  if(!state.dashMaestros.salasDetailed || !state.dashMaestros.salasDetailed.length){
    state.dashMaestros.salasDetailed=(state.dashMaestros.salas||[]).map(s=>(typeof s==='string'?{nombre:s,horarioTurno:'si'}:s));
  }
  if(!state.dashMaestros.refrigeradores || !state.dashMaestros.refrigeradores.length) state.dashMaestros.refrigeradores=state.refrigeradores||[];
  if(!state.dashMaestros.refriLimpieza || !state.dashMaestros.refriLimpieza.length) state.dashMaestros.refriLimpieza=state.refriLimpieza||[];

  // Fallbacks de catálogo estándar si aún faltan datos de maestros
  if(!state.dashMaestros.areas || !state.dashMaestros.areas.length){
    const defaultAreas = ['Microbiología', 'Hematología', 'Química'];
    state.dashMaestros.areas = defaultAreas;
    state.dashMaestros.areasDetailed = defaultAreas.map(a => ({ nombre: a, horarioTurno: 'si' }));
    if(!state.areas || !state.areas.length) state.areas = defaultAreas;
  }
  if(!state.dashMaestros.centrifugas || !state.dashMaestros.centrifugas.length){
    const defaultCent = ['Centrífuga 1','Centrífuga 2','Centrífuga 3','Centrífuga 4','Centrífuga 5','Centrífuga 18','Centrífuga 19'];
    state.dashMaestros.centrifugas = defaultCent;
    state.dashMaestros.centrifugasDetailed = defaultCent.map(c => ({ nombre: c, horarioTurno: 'si' }));
    if(!state.centrifugas || !state.centrifugas.length) state.centrifugas = defaultCent;
  }
  if(!state.dashMaestros.salas || !state.dashMaestros.salas.length){
    const defaultSalas = ['Microbiología', 'Hematología', 'Química'];
    state.dashMaestros.salas = defaultSalas;
    state.dashMaestros.salasDetailed = defaultSalas.map(s => ({ nombre: s, horarioTurno: 'si' }));
    if(!state.salas || !state.salas.length) state.salas = defaultSalas;
  }
  if(!state.dashMaestros.refrigeradores || !state.dashMaestros.refrigeradores.length){
    const defaultRefris = [{equipo:'R1'},{equipo:'R2'},{equipo:'R3'},{equipo:'C1'},{equipo:'C2'},{equipo:'C3'}];
    state.dashMaestros.refrigeradores = defaultRefris;
    if(!state.refrigeradores || !state.refrigeradores.length) state.refrigeradores = defaultRefris;
  }
}

async function loadDashboard(forceReload){
  const elMes=document.getElementById('dash-mes');
  const elAnio=document.getElementById('dash-anio');
  if(elMes&&elMes.value) state.dashMes=parseInt(elMes.value,10);
  if(elAnio&&elAnio.value) state.dashAnio=parseInt(elAnio.value,10);
  if(!state.dashMes || isNaN(state.dashMes) || state.dashMes < 1 || state.dashMes > 12){
    state.dashMes=new Date().getMonth()+1;
  }
  if(!state.dashAnio || isNaN(state.dashAnio) || state.dashAnio < 2000){
    state.dashAnio=new Date().getFullYear();
  }
  initDashSelectors();
  const cacheKey=state.dashMes+'-'+state.dashAnio;

  // 1. Asegurar maestros antes de cualquier renderizado (NUNCA anularlos al recargar)
  if(!state.dashMaestros || !state.dashMaestros.areas || !state.dashMaestros.areas.length){
    if(state.maestrosPromise){
      try{ await state.maestrosPromise; }catch(e){}
    } else if(typeof loadMaestros==='function'){
      try{ await loadMaestros(); }catch(e){}
    }
  }
  ensureDashMaestrosFallback();

  if(forceReload){
    state.dashCache=null;
    try{
      sessionStorage.removeItem('dashCache_'+cacheKey);
    }catch(e){}
  }

  // Stale-While-Revalidate: Hidratación instantánea desde sessionStorage
  if(!forceReload && (!state.dashCache || state.dashCache.key !== cacheKey)){
    try{
      const sessStr=sessionStorage.getItem('dashCache_'+cacheKey);
      if(sessStr){
        const parsed=JSON.parse(sessStr);
        if(parsed && parsed.data){
          state.dashCache=parsed;
          state.dashData=parsed.data;
          applyDashData(parsed.data);
        }
      }
    }catch(e){}
  }

  // Usar caché en memoria si tiene menos de 5 minutos y no se forzó recarga
  if(!forceReload && state.dashCache && state.dashCache.key===cacheKey && getCacheAge()<5){
    const reg=state.dashCache.data;
    state.dashData=reg;
    applyDashData(reg);
    updateCacheIndicator();
    return;
  }

  const hasExistingCurrentData = !forceReload && !!state.dashData && state.dashCache && state.dashCache.key === cacheKey;
  const dl=document.getElementById('dash-loading');
  if(dl) dl.style.display='block';
  const ddv=document.getElementById('dash-daily-view');
  const dmv=document.getElementById('dash-monthly-view');
  const dt=document.getElementById('dash-tables'); if(dt) dt.innerHTML='';
  const dac=document.getElementById('dash-alerts-container');
  if(!hasExistingCurrentData){
    if(ddv) ddv.style.opacity='0.35';
    if(dmv) dmv.style.opacity='0.35';
    if(dac) dac.innerHTML='';
    if(state.dashData && (!state.dashCache || state.dashCache.key !== cacheKey)){
      state.dashData = null;
    }
  }
  const cacheInd=document.getElementById('dash-cache-indicator');
  if(cacheInd){
    cacheInd.style.display='inline-block';
    cacheInd.textContent='⏳ Cargando…';
    cacheInd.className='cache-indicator cache-stale';
  }

  const requestMes=state.dashMes;
  const requestAnio=state.dashAnio;

  try{
    const reg=await apiGet({action:'getRegistros',mes:requestMes,anio:requestAnio});
    let rev=reg ? reg.revisiones : null;
    if(!rev){
      try{
        rev=await apiGet({action:'getRevisiones',mes:requestMes,anio:requestAnio});
      }catch(e){}
    }

    ensureDashMaestrosFallback();

    // Protección de condición de carrera: aplicar solo si el usuario no cambió de mes/año mientras cargaba
    if(state.dashMes===requestMes && state.dashAnio===requestAnio){
      state.dashData=reg;
      state.dashCache={key:cacheKey,data:reg,rev:rev,timestamp:Date.now()};
      try{
        sessionStorage.setItem('dashCache_'+cacheKey, JSON.stringify(state.dashCache));
      }catch(e){}
      applyDashData(reg);
    }
  }catch(err){
    console.warn('Error cargando dashboard:', err);
    ensureDashMaestrosFallback();
    if(state.dashMes===requestMes && state.dashAnio===requestAnio){
      if(!state.dashData || !state.dashCache || state.dashCache.key !== cacheKey){
        const mockReg={mes:requestMes,anio:requestAnio,termo:[],centrifugas:[],mesones:[],refriTemp:[],limpiezaRefri:[],conductividad:[],cobas:[],hematologia:[],tecEspeciales:[],elimMuestras:[],diasNoHabiles:[]};
        state.dashData=mockReg;
        state.dashCache={key:cacheKey,data:mockReg,rev:null,timestamp:Date.now()};
        applyDashData(mockReg);
      }
      if(typeof showToast==='function') showToast('⚠️ La red demoró en responder. Presione 🔄 para reintentar.', 'warning');
    }
  }finally{
    if(state.dashMes===requestMes && state.dashAnio===requestAnio){
      const dlFin=document.getElementById('dash-loading');
      if(dlFin) dlFin.style.display='none';
      const ddvFin=document.getElementById('dash-daily-view');
      const dmvFin=document.getElementById('dash-monthly-view');
      if(ddvFin) ddvFin.style.opacity='1';
      if(dmvFin) dmvFin.style.opacity='1';
      updateCacheIndicator();
    }
  }
}

function applyDashData(reg){
  if(!reg) return;
  try {
    ensureDashMaestrosFallback();
    if(document.getElementById('stat-termo')) document.getElementById('stat-termo').textContent=(reg.termo||[]).length;
    if(document.getElementById('stat-cent')) document.getElementById('stat-cent').textContent=(reg.centrifugas||[]).length;
    if(document.getElementById('stat-limp')) document.getElementById('stat-limp').textContent=(reg.mesones||[]).length;
    if(document.getElementById('stat-refri')) document.getElementById('stat-refri').textContent=(reg.refriTemp||[]).length;
    if(document.getElementById('stat-limp-refri')) document.getElementById('stat-limp-refri').textContent=(reg.limpiezaRefri||[]).length;
    if(document.getElementById('stat-conduct')) document.getElementById('stat-conduct').textContent=(reg.conductividad||[]).length;
    if(document.getElementById('stat-cobas')) document.getElementById('stat-cobas').textContent=(reg.cobas||[]).length;
    renderDashContent(reg);
    renderTables(reg);
  } catch(e) {
    console.error('Error aplicando datos en dashboard:', e);
  }
}


function renderDashContent(reg){
  renderDailyView(reg);
  renderMonthlyView(reg);
}

function renderDailyView(reg){
  if(!reg) return;
  ensureDashMaestrosFallback();
  const now = (typeof getServerNow === 'function') ? getServerNow() : new Date();
  const isCurrentMonth = (state.dashMes === (now.getMonth()+1) && state.dashAnio === now.getFullYear());
  const maxDayInMonth = new Date(state.dashAnio, state.dashMes, 0).getDate();
  const targetDay = isCurrentMonth ? now.getDate() : Math.min(now.getDate(), maxDayInMonth);
  const targetDateObj = new Date(state.dashAnio, state.dashMes - 1, targetDay);
  const m = state.dashMaestros || {};
  const diasNoHabilesSet = new Set((reg.diasNoHabiles || []).map(Number));
  const isHabit = isCurrentMonth ? (m.isTodayHabit !== false) : !isNonWorkingDay(targetDay, state.dashMes, state.dashAnio, diasNoHabilesSet);
  const ms=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const monthName = ms[(state.dashMes||1)-1];
  const dateTitle = isCurrentMonth
    ? `📅 Estado de Hoy (Día ${targetDay} de ${monthName})`
    : `📅 Estado del Día ${targetDay} (${monthName} ${state.dashAnio})`;
  let html=`<div class="card card-sm" style="margin-bottom:12px;"><strong style="font-size:14px;">${dateTitle} ${!isHabit ? '<span style="font-size:12px; font-weight:normal; color:#fbbf24; margin-left:8px;">(Día no hábil / Feriado)</span>' : ''}</strong></div>`;

  if(isModuloActivo('termo')){
    const termoHoy=(reg.termo||[]).filter(r=>parseInt(r.dia)===targetDay);
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🌡️ Temp. Ambiental</div>';
    const list = (m.areasDetailed && m.areasDetailed.length > 0)
      ? m.areasDetailed
      : ((m.areas && m.areas.length > 0 ? m.areas : (state.areas || []))).map(a => (typeof a === 'string' ? { nombre: a, horarioTurno: 'si' } : a));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin áreas configuradas.</div>';
    } else {
      ['Mañana','Tarde'].forEach(turno=>{
        html+=`<div style="font-size:11px;font-weight:600;color:var(--text-dim);margin:6px 0 4px;text-transform:uppercase;">${turno}</div><div class="status-grid">`;
        list.forEach(item=>{
          const a = item.nombre;
          const isNoHabit = !isHabit && item.horarioTurno === 'no';
          const done = termoHoy.some(r=>r.area===a&&r.turno===turno);
          if (isNoHabit && !done) {
            html+=`<div class="status-item opt" style="opacity:0.55;" title="No exigido en días no hábiles"><span class="status-dot gray" style="background:#64748b;"></span><span class="status-item-label">${a} (N/A)</span></div>`;
          } else {
            html+=`<div class="status-item ${done?'done':'miss'}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${a}</span></div>`;
          }
        });
        html+='</div>';
      });
    }
    html+='</div>';
  }

  if(isModuloActivo('centrifugas')){
    const centHoy=(reg.centrifugas||[]).filter(r=>parseInt(r.dia)===targetDay&&(r.tipo_mantencion==='Diaria'||r.tipo_mantencion==='Semanal'));
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">⚙️ Centrífugas (Diaria / Semanal)</div><div class="status-grid">';
    const list = (m.centrifugasDetailed && m.centrifugasDetailed.length > 0)
      ? m.centrifugasDetailed
      : ((m.centrifugas && m.centrifugas.length > 0 ? m.centrifugas : (state.centrifugas || []))).map(c => (typeof c === 'string' ? { nombre: c, horarioTurno: 'si' } : c));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin centrífugas configuradas.</div>';
    } else {
      list.forEach(item=>{
        const c = item.nombre;
        const ubi = item.ubicacion || ((typeof getCentrifugaUbicacion === 'function') ? getCentrifugaUbicacion(c) : '');
        const isNoHabit = !isHabit && item.horarioTurno === 'no';
        const regFound = centHoy.find(r=>r.centrifuga===c && r.tipo_mantencion==='Semanal') || centHoy.find(r=>r.centrifuga===c);
        const done = !!regFound;
        const isSemanal = regFound && regFound.tipo_mantencion === 'Semanal';
        const cShort = c.replace(/Centr[ií]fuga\s*/i, 'C');
        const cDisp = ubi ? `${cShort} · ${ubi}` : cShort;
        const cFull = ubi ? `${c} (${ubi})` : c;
        if (isNoHabit && !done) {
          html+=`<div class="status-item opt" style="opacity:0.55;" title="${escapeHtml(cFull)} — No exigido en días no hábiles"><span class="status-dot gray" style="background:#64748b;"></span><span class="status-item-label">${escapeHtml(cDisp)} (N/A)</span></div>`;
        } else {
          const shortName = cDisp + (isSemanal ? ' (Sem)' : '');
          const tooltip = isSemanal 
            ? `${cFull}: Mantención Semanal realizada (${getInicialesResponsable(regFound.responsable)})` 
            : (done ? `${cFull}: Mantención Diaria realizada (${getInicialesResponsable(regFound.responsable)})` : `${cFull}: Pendiente`);
          html+=`<div class="status-item ${done?'done':'miss'}" title="${escapeHtml(tooltip)}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${escapeHtml(shortName)}</span></div>`;
        }
      });
    }
    html+='</div></div>';
  }

  if(isModuloActivo('mesones')){
    const mesoHoy=(reg.mesones||[]).filter(r=>parseInt(r.dia)===targetDay);
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🧽 Mesones</div><div class="status-grid">';
    const list = (m.salasDetailed && m.salasDetailed.length > 0)
      ? m.salasDetailed
      : ((m.salas && m.salas.length > 0 ? m.salas : (state.salas || []))).map(s => (typeof s === 'string' ? { nombre: s, horarioTurno: 'si' } : s));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin mesones configurados.</div>';
    } else {
      list.forEach(item=>{
        const s = item.nombre;
        const esSoloHabil = (item.horarioTurno || '').toString().trim().toLowerCase() === 'no';
        const isNoHabit = !isHabit && esSoloHabil;
        const done = mesoHoy.some(r=>r.sala===s);
        if (isNoHabit && !done) {
          html+=`<div class="status-item opt" style="opacity:0.55;" title="No exigido en días no hábiles"><span class="status-dot gray" style="background:#64748b;"></span><span class="status-item-label">${s} (N/A)</span></div>`;
        } else {
          html+=`<div class="status-item ${done?'done':'miss'}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${s}</span></div>`;
        }
      });
    }
    html+='</div></div>';
  }

  if(isModuloActivo('refri-temp')){
    const refriHoy=(reg.refriTemp||[]).filter(r=>parseInt(r.dia)===targetDay);
    const allRefris = (m.refrigeradores && m.refrigeradores.length > 0) ? m.refrigeradores : (state.refrigeradores || []);
    const refris = allRefris.filter(function(r) {
      return (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : true;
    });
    if(refris.length){
      html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🧊 Temp. Refrigeradores (Registro Manual: ' + refris.length + ' equipos)</div>';
      ['Mañana','Noche'].forEach(turno=>{
        html+=`<div style="font-size:11px;font-weight:600;color:var(--text-dim);margin:6px 0 4px;text-transform:uppercase;">${turno}</div><div class="status-grid">`;
        refris.forEach(r=>{
          const name = r.equipo || r;
          const matchObj = refriHoy.find(rt => {
            const rtTur = (rt.turno === 'Mañana') ? 'Mañana' : 'Noche';
            return rt.equipo === name && rtTur === turno;
          });
          const done = !!matchObj;
          const rangeTxt = (typeof formatRefriRange === 'function') ? formatRefriRange(r, false) : (r.tempMin + ' a ' + r.tempMax + ' °C');
          const tip = name + (r.ubicacion ? ' — ' + r.ubicacion : '') + (r.puerta ? ' (' + r.puerta + ')' : '') + ' | ' + rangeTxt + (done ? ' | Reg: ' + matchObj.temperatura : '');
          const shortLbl = name + (r.ubicacion ? ' · ' + r.ubicacion : '');
          html+=`<div class="status-item ${done?'done':'miss'}" title="${escapeHtml(tip)}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${escapeHtml(shortLbl)}</span></div>`;
        });
        html+='</div>';
      });
      html+='</div>';
    }
  }

  if(isModuloActivo('conductividad')){
    const condHoy=(reg.conductividad||[]).filter(r=>parseInt(r.dia)===targetDay);
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">💧 Conductividad</div><div class="status-grid">';
    ['Mañana','Tarde'].forEach(turno=>{const done=condHoy.some(r=>r.turno===turno);html+=`<div class="status-item ${done?'done':'miss'}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${turno}</span></div>`});
    html+='</div></div>';
  }

  if(isModuloActivo('cobas')){
    const cobasHoy=(reg.cobas||[]).filter(r=>parseInt(r.dia)===targetDay&&r.frecuencia==='Diaria');
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🔬 Mantención Cobas (Diaria)</div><div class="status-grid">';
    ['Cobas 1','Cobas 2'].forEach(eq=>{const done=cobasHoy.some(r=>r.equipo===eq);html+=`<div class="status-item ${done?'done':'miss'}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${eq}</span></div>`});
    html+='</div></div>';
  }

  if(isModuloActivo('hematologia')){
    html += renderMantAreaDailyCard('hematologia', '🩸 Hematología y Coagulación', reg.hematologia || [], targetDay, targetDateObj, isHabit);
  }
  if(isModuloActivo('tec-especiales')){
    html += renderMantAreaDailyCard('tec-especiales', '🧬 Técnicas Especiales y Fertilidad', reg.tecEspeciales || [], targetDay, targetDateObj, isHabit);
  }

  if(isModuloActivo('elim-muestras')){
    const elimHoy=(reg.elimMuestras||[]).filter(r=>parseInt(r.dia)===targetDay);
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🗑️ Eliminación de Muestras</div><div class="status-grid">';
    const doneElim=elimHoy.length>0;
    const countText = elimHoy.length === 1 
      ? `1 sector (${elimHoy[0].sector || getInicialesResponsable(elimHoy[0].responsable)})` 
      : `${elimHoy.length} registros`;
    html+=`<div class="status-item ${doneElim?'done':'miss'}"><span class="status-dot ${doneElim?'green':'red'}"></span><span class="status-item-label">${doneElim?'Registrado hoy ('+countText+')':'Pendiente del día'}</span></div>`;
    html+='</div></div>';
  }

  document.getElementById('dash-daily-view').innerHTML=html;
}

function isNonWorkingDay(d, mes, anio, diasNoHabilesSet) {
  if (diasNoHabilesSet && diasNoHabilesSet.has(d)) return true;
  const dt = new Date(anio, mes - 1, d);
  const day = dt.getDay();
  return day === 0 || day === 6;
}

function renderMonthlyView(reg){
  if(!reg) return;
  ensureDashMaestrosFallback();
  const dh=getDiasHasta(state.dashMes,state.dashAnio);
  const m=state.dashMaestros||{};
  const diasNoHabilesSet = new Set((reg.diasNoHabiles || []).map(Number));
  let html='';

  if(isModuloActivo('termo')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🌡️ Temp. Ambiental</div>';
    const list = (m.areasDetailed && m.areasDetailed.length > 0)
      ? m.areasDetailed
      : ((m.areas && m.areas.length > 0 ? m.areas : (state.areas || []))).map(a => (typeof a === 'string' ? { nombre: a, horarioTurno: 'si' } : a));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin áreas configuradas.</div>';
    } else {
      list.forEach(item => {
        const a = item.nombre;
        const esSoloHabil = (item.horarioTurno || '').toString().trim().toLowerCase() === 'no';
        html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${a} ${esSoloHabil ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);">(Solo días hábiles)</span>' : ''}</div>`;
        ['Mañana','Tarde'].forEach(turno=>{
          const diasDone = new Set((reg.termo||[]).filter(r=>r.area===a&&r.turno===turno).map(r=>parseInt(r.dia)));
          let miss=0;
          let chips='';
          for(let d=1; d<=dh; d++){
            const ok = diasDone.has(d);
            const isNonWorking = esSoloHabil && isNonWorkingDay(d, state.dashMes, state.dashAnio, diasNoHabilesSet);
            if (ok) {
              chips += `<span class="day-chip chip-ok">${d}</span>`;
            } else if (isNonWorking) {
              chips += `<span class="day-chip chip-na" title="Día no hábil / No exigido">${d}</span>`;
            } else {
              miss++;
              chips += `<span class="day-chip chip-missing">${d}</span>`;
            }
          }
          html+=`<div style="font-size:11px;color:var(--text-dim);margin:4px 0 2px;">${turno} ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
        });
      });
    }
    html+='</div>';
  }

  if(isModuloActivo('centrifugas')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">⚙️ Centrífugas</div>';
    const list = (m.centrifugasDetailed && m.centrifugasDetailed.length > 0)
      ? m.centrifugasDetailed
      : ((m.centrifugas && m.centrifugas.length > 0 ? m.centrifugas : (state.centrifugas || []))).map(c => (typeof c === 'string' ? { nombre: c, horarioTurno: 'si' } : c));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin centrífugas configuradas.</div>';
    } else {
      list.forEach(item => {
        const c = item.nombre;
        const esSoloHabil = (item.horarioTurno || '').toString().trim().toLowerCase() === 'no';
        const mantPorDia = {};
        (reg.centrifugas||[]).filter(r=>r.centrifuga===c).forEach(r => {
          const d = parseInt(r.dia);
          if (!mantPorDia[d] || r.tipo_mantencion === 'Semanal') {
            mantPorDia[d] = r;
          }
        });
        let miss=0;
        let chips='';
        for(let d=1; d<=dh; d++){
          const rObj = mantPorDia[d];
          const isNonWorking = esSoloHabil && isNonWorkingDay(d, state.dashMes, state.dashAnio, diasNoHabilesSet);
          if (rObj && rObj.tipo_mantencion === 'Semanal') {
            const resp = getInicialesResponsable(rObj.responsable);
            chips += `<span class="day-chip chip-ok chip-semanal" title="Día ${d}: Mantención Semanal (${resp})">${d}<span class="chip-badge-s">S</span></span>`;
          } else if (rObj && rObj.tipo_mantencion === 'Diaria') {
            const resp = getInicialesResponsable(rObj.responsable);
            chips += `<span class="day-chip chip-ok" title="Día ${d}: Mantención Diaria (${resp})">${d}</span>`;
          } else if (isNonWorking) {
            chips += `<span class="day-chip chip-na" title="Día no hábil / No exigido">${d}</span>`;
          } else {
            miss++;
            chips += `<span class="day-chip chip-missing" title="Día ${d}: Sin registro">${d}</span>`;
          }
        }
        const ubi = item.ubicacion || ((typeof getCentrifugaUbicacion === 'function') ? getCentrifugaUbicacion(c) : '');
        html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${escapeHtml(c)}${ubi ? ' <span style="font-weight:normal; font-size:11px; color:var(--text-dim);">· ' + escapeHtml(ubi) + '</span>' : ''} ${esSoloHabil ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);">(Solo días hábiles)</span>' : ''} ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
      });
    }
    html+='</div>';
  }

  if(isModuloActivo('mesones')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🧽 Mesones</div>';
    const list = (m.salasDetailed && m.salasDetailed.length > 0)
      ? m.salasDetailed
      : ((m.salas && m.salas.length > 0 ? m.salas : (state.salas || []))).map(s => (typeof s === 'string' ? { nombre: s, horarioTurno: 'si' } : s));
    if(!list.length){
      html+='<div style="font-size:12px;color:var(--text-dim);padding:4px 0;">Sin mesones configurados.</div>';
    } else {
      list.forEach(item => {
        const s = item.nombre;
        const esSoloHabil = (item.horarioTurno || '').toString().trim().toLowerCase() === 'no';
        const diasDone = new Set((reg.mesones||[]).filter(r=>r.sala===s).map(r=>parseInt(r.dia)));
        let miss=0;
        let chips='';
        for(let d=1; d<=dh; d++){
          const ok = diasDone.has(d);
          const isNonWorking = esSoloHabil && isNonWorkingDay(d, state.dashMes, state.dashAnio, diasNoHabilesSet);
          if (ok) {
            chips += `<span class="day-chip chip-ok">${d}</span>`;
          } else if (isNonWorking) {
            chips += `<span class="day-chip chip-na" title="Día no hábil / No exigido">${d}</span>`;
          } else {
            miss++;
            chips += `<span class="day-chip chip-missing">${d}</span>`;
          }
        }
        html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${s} ${esSoloHabil ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);">(Solo días hábiles)</span>' : ''} ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
      });
    }
    html+='</div>';
  }

  if(isModuloActivo('refri-temp')){
    const allRefris = (m.refrigeradores && m.refrigeradores.length > 0) ? m.refrigeradores : (state.refrigeradores || []);
    const refris = allRefris.filter(function(r) {
      return (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : true;
    });
    if(refris.length){
      html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🧊 Temp. Refrigeradores (Registro Manual: ' + refris.length + ' equipos)</div>';
      refris.forEach(r=>{
        const name=r.equipo||r;
        const rangeTxt = (typeof formatRefriRange === 'function') ? formatRefriRange(r, false) : ((r.tempMin !== undefined && r.tempMin !== null) ? r.tempMin + ' a ' + r.tempMax + ' °C' : 'Sin rango definido');
        const metaTxt = [r.ubicacion, rangeTxt].filter(Boolean).join(' · ');
        html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${escapeHtml(name)}${metaTxt ? ' <span style="font-weight:normal;font-size:11px;color:var(--text-dim);">(' + escapeHtml(metaTxt) + ')</span>' : ''}</div>`;
        ['Mañana','Noche'].forEach(turno=>{
          const dias=new Set((reg.refriTemp||[]).filter(rt=>{
            const rtTur = (rt.turno === 'Mañana') ? 'Mañana' : 'Noche';
            return rt.equipo===name && rtTur===turno;
          }).map(rt=>parseInt(rt.dia)));
          let miss=0;
          let chips='';
          for(let d=1;d<=dh;d++){
            const ok=dias.has(d);
            if(!ok)miss++;
            chips+=`<span class="day-chip ${ok?'chip-ok':'chip-missing'}">${d}</span>`;
          }
          html+=`<div style="font-size:11px;color:var(--text-dim);margin:4px 0 2px;">${turno} ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
        });
      });
      html+='</div>';
    }
  }

  if(isModuloActivo('conductividad')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">💧 Conductividad</div>';
    ['Mañana','Tarde'].forEach(turno=>{
      const dias=new Set((reg.conductividad||[]).filter(r=>r.turno===turno).map(r=>parseInt(r.dia)));
      let miss=0;
      let chips='';
      for(let d=1;d<=dh;d++){
        const ok=dias.has(d);
        if(!ok)miss++;
        chips+=`<span class="day-chip ${ok?'chip-ok':'chip-missing'}">${d}</span>`;
      }
      html+=`<div style="font-size:11px;color:var(--text-dim);margin:4px 0 2px;">${turno} ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
    });
    html+='</div>';
  }

  if(isModuloActivo('cobas')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🔬 Cobas (Días Completos)</div>';
    ['Cobas 1','Cobas 2'].forEach(eq=>{
      let miss=0;
      let chips='';
      for(let d=1;d<=dh;d++){
        const completedToday=(reg.cobas||[]).filter(r=>r.equipo===eq&&parseInt(r.dia)===d&&r.frecuencia==='Diaria');
        const ok=completedToday.length>=1;
        if(!ok)miss++;
        chips+=`<span class="day-chip ${ok?'chip-ok':'chip-missing'}">${d}</span>`;
      }
      html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${eq} ${miss?'('+miss+' días con faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
    });
    html+='</div>';
  }

  const revSet = new Set((reg.revisiones && Array.isArray(reg.revisiones.revisados)) ? reg.revisiones.revisados : []);
  if(isModuloActivo('hematologia')){
    html += renderMantAreaMonthlyCard('hematologia', '🩸 Hematología y Coagulación', reg.hematologia || [], dh, diasNoHabilesSet, revSet.has('hematologia'));
  }
  if(isModuloActivo('tec-especiales')){
    html += renderMantAreaMonthlyCard('tec-especiales', '🧬 Técnicas Especiales y Fertilidad', reg.tecEspeciales || [], dh, diasNoHabilesSet, revSet.has('tecEspeciales'));
  }

  if(isModuloActivo('elim-muestras')){
    html+='<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">🗑️ Eliminación de Muestras</div>';
    const diasDone = new Set((reg.elimMuestras||[]).map(r=>parseInt(r.dia)));
    let miss=0;
    let chips='';
    for(let d=1; d<=dh; d++){
      const ok = diasDone.has(d);
      const isNonWorking = isNonWorkingDay(d, state.dashMes, state.dashAnio, diasNoHabilesSet);
      if (ok) {
        chips += `<span class="day-chip chip-ok">${d}</span>`;
      } else if (isNonWorking) {
        chips += `<span class="day-chip chip-na" title="Día no hábil / No exigido">${d}</span>`;
      } else {
        miss++;
        chips += `<span class="day-chip chip-missing">${d}</span>`;
      }
    }
    html+=`<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">Registro Diario ${miss?'('+miss+' faltantes)':'✓'}</div><div class="missing-grid">${chips}</div>`;
    html+='</div>';
  }

  document.getElementById('dash-monthly-view').innerHTML=html;
}

function renderTables(reg){
  const c=document.getElementById('dash-tables');
  if(!c) return;
  c.innerHTML='';
}
function renderTableCard(title,rows,headers,mapper){if(!rows.length)return`<div class="card card-sm" style="margin-bottom:16px;"><strong>${title}</strong><div style="color:var(--text-dim);font-size:13px;margin-top:8px;">Sin registros en este período.</div></div>`;const thead=`<tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr>`;const tbody=rows.map(r=>`<tr>${mapper(r).map(v=>`<td>${(v !== undefined && v !== null ? v : '')}</td>`).join('')}</tr>`).join('');return`<div class="card" style="margin-bottom:16px;padding:16px 12px;"><strong style="font-family:'Outfit';font-size:15px;">${title}</strong><span style="color:var(--text-dim);font-size:12px;margin-left:8px;">${rows.length} registros</span><div class="records-table-wrap" style="margin-top:12px;"><table class="records-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table></div></div>`}

// Modals
function closeModal(e){if(e&&e.target!==document.getElementById('modal-overlay'))return;document.getElementById('modal-overlay').classList.remove('active')}

// Admin — Revisión granular
function initRevAdminSelectors(){
  const ms=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const mesEl=document.getElementById('rev-admin-mes');
  const anioEl=document.getElementById('rev-admin-anio');
  if(!mesEl||!anioEl)return;

  // Pre-seleccionar mes y año anterior por defecto (revisión retrospectiva)
  const d=new Date();
  d.setDate(1);
  d.setMonth(d.getMonth()-1);
  const defMes=d.getMonth()+1;
  const defAnio=d.getFullYear();

  mesEl.innerHTML=ms.map((m,i)=>`<option value="${i+1}"${i+1===defMes?' selected':''}>${m}</option>`).join('');
  const y=new Date().getFullYear();
  anioEl.innerHTML=[y-1,y,y+1].map(a=>`<option value="${a}"${a===defAnio?' selected':''}>${a}</option>`).join('');
  if(typeof populateChips==='function'&&typeof ALL_REV_TYPES!=='undefined'){
    populateChips('rev-chips', ALL_REV_TYPES);
  }
  loadRevStatus();
}
function toggleAllRevChips(){
  const chips=document.querySelectorAll('#rev-chips .chip-item');
  const allSelected=Array.from(chips).every(c=>c.classList.contains('selected'));
  chips.forEach(c=>{if(allSelected)c.classList.remove('selected');else c.classList.add('selected')});
  const btn=document.getElementById('btn-rev-select-all');
  if(btn) btn.classList.toggle('active',!allSelected);
  if(typeof updateMultiSelectUI==='function') updateMultiSelectUI('rev-chips');
}
async function loadRevStatus(){
  const mes=document.getElementById('rev-admin-mes').value;
  const anio=document.getElementById('rev-admin-anio').value;
  const panel=document.getElementById('rev-status-panel');
  try{
    const rev=await apiGet({action:'getRevisiones',mes:mes,anio:anio});
    const revisados=rev.revisados||[];
    const ALL_TYPES=[{key:'termo',name:'🌡️ Temp. Ambiental'},{key:'centrifugas',name:'⚙️ Centrífugas'},{key:'mesones',name:'🧽 Mesones'},{key:'refriTemp',name:'🧊 Temp. Refri.'},{key:'limpRefri',name:'🧹 Limp. Refri.'},{key:'conductividad',name:'💧 Conductividad'},{key:'cobas',name:'🔬 Mantención Cobas'},{key:'hematologia',name:'🩸 Hematología'},{key:'tecEspeciales',name:'🧬 Téc. Especiales'},{key:'elimMuestras',name:'🗑️ Elim. Muestras'}];
    let html='<div class="rev-status-title">Estado de revisión del mes</div><div class="status-grid">';
    ALL_TYPES.forEach(t=>{
      const done=revisados.indexOf(t.key)!==-1;
      html+=`<div class="status-item ${done?'done':'miss'}"><span class="status-dot ${done?'green':'red'}"></span><span class="status-item-label">${t.name}</span></div>`;
    });
    html+='</div>';
    if(rev.revisiones && rev.revisiones.length > 0){
      const obsList = rev.revisiones.filter(r => r.observacion && r.observacion.trim().length > 0);
      if(obsList.length > 0){
        html+='<div style="margin-top:10px; padding-top:8px; border-top:1px dashed rgba(255,255,255,0.12); font-size:12px;">';
        html+='<strong style="color:var(--text-dim); display:block; margin-bottom:4px;">Observaciones registradas de Jefatura:</strong>';
        obsList.forEach(item => {
          html+=`<div style="margin-top:4px; line-height:1.4; color:var(--text-main); font-size:11.5px;">• <strong>${getInicialesResponsable(item.revisor)}</strong>: ${escapeHtml(item.observacion)}</div>`;
        });
        html+='</div>';
      }
    }
    panel.innerHTML=html;panel.style.display='block';
  }catch(e){panel.style.display='none';}
}
async function submitRevisadoAdmin(){
  const registros=getSelectedChips('rev-chips');
  const revisor=document.getElementById('rev-admin-revisor').value;
  const pwd=document.getElementById('rev-admin-pwd').value;
  const obsEl=document.getElementById('rev-admin-obs');
  const observacion=obsEl ? obsEl.value.trim() : '';
  const mes=document.getElementById('rev-admin-mes').value;
  const anio=document.getElementById('rev-admin-anio').value;
  const err=document.getElementById('rev-admin-error');
  err.classList.remove('visible');
  if(!registros.length){err.textContent='Seleccione al menos un registro.';err.classList.add('visible');return;}
  if(!revisor||revisor.length<2){err.textContent='Ingrese las iniciales del revisor (mín. 2 caracteres).';err.classList.add('visible');return;}
  if (!(await ensureResponsableRegistered(revisor))) return;
  if(!pwd){err.textContent='Ingrese la contraseña.';err.classList.add('visible');return;}
  document.getElementById('spinner-rev-admin').classList.add('visible');
  document.getElementById('btn-rev-admin-text').style.display='none';
  try{
    const r=await apiPost({action:'marcarRevisado',password:pwd,mes:mes,anio:anio,registros:registros,revisor:revisor,observacion:observacion});
    if(r.success){
      showToast('✅ '+r.message);
      document.getElementById('rev-admin-pwd').value='';
      if(obsEl) obsEl.value='';
      document.querySelectorAll('#rev-chips .chip-item').forEach(c=>c.classList.remove('selected'));
      document.getElementById('btn-rev-select-all').classList.remove('active');
      if(typeof closeMultiSelect==='function')closeMultiSelect('rev-chips');
      if(typeof clearMultiSelectSearch==='function')clearMultiSelectSearch('rev-chips');
      if(typeof updateMultiSelectUI==='function')updateMultiSelectUI('rev-chips');
      state.dashCache=null; // invalidate cache
      loadRevStatus();
    } else{err.textContent=r.error;err.classList.add('visible');}
  }catch(e){err.textContent='Error de conexión.';err.classList.add('visible');}
  document.getElementById('spinner-rev-admin').classList.remove('visible');
  document.getElementById('btn-rev-admin-text').style.display='';
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderEmailChips(clave) {
  const input = document.getElementById(`notif-recipients-${clave}`);
  const container = document.getElementById(`notif-chips-${clave}`);
  if (!input || !container) return;
  
  const val = input.value || '';
  const rawList = val.split(/[,;\n]/).map(s => s.trim()).filter(s => s.length > 0);
  
  if (rawList.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  container.innerHTML = rawList.map(email => `
    <span class="notif-email-chip">
      <span>✉️</span>
      <span>${escapeHtml(email)}</span>
    </span>
  `).join('');
}

function updatePauseText(clave) {
  const cb = document.getElementById(`notif-paused-${clave}`);
  const txt = document.getElementById(`notif-pause-txt-${clave}`);
  if (cb && txt) {
    txt.textContent = cb.checked ? '⏸️ Pausado' : '▶️ Activo';
  }
}

async function loadNotificacionesAdmin(){
  const container = document.getElementById('notif-config-container');
  if(!container) return;
  
  // Show spinner
  container.innerHTML = `
    <div style="text-align: center; padding: 20px; color: var(--text-dim);">
      <div class="spinner visible" style="display:inline-block; margin-bottom: 8px;"></div>
      <div>Cargando configuración de notificaciones...</div>
    </div>
  `;
  
  try {
    const list = await apiGet({ action: 'getNotificaciones' });
    if (!list || !list.length) {
      container.innerHTML = `<div class="alert-banner alert-danger visible">No se pudo cargar la configuración de notificaciones o la lista está vacía.</div>`;
      return;
    }
    
    let html = `<div class="notif-cards-wrapper">`;
    
    list.forEach((n) => {
      const isPaused = !!n.pausado;
      html += `
        <div class="notif-card-item" data-clave="${n.clave}" data-registro="${escapeHtml(n.registro)}">
          <div class="notif-card-header">
            <div class="notif-card-title">
              <span>🔔</span>
              <span>${escapeHtml(n.registro)}</span>
            </div>
            <label class="notif-pause-label" title="Pausar o activar el envío de alertas automáticamente">
              <input type="checkbox" 
                     id="notif-paused-${n.clave}" 
                     class="notif-pause-checkbox" 
                     ${isPaused ? 'checked' : ''} 
                     onchange="updatePauseText('${n.clave}')" />
              <span id="notif-pause-txt-${n.clave}">${isPaused ? '⏸️ Pausado' : '▶️ Activo'}</span>
            </label>
          </div>
          
          <div class="notif-card-body">
            <label class="notif-field-label" for="notif-recipients-${n.clave}">
              <span>✉️ Destinatarios</span>
              <span class="notif-field-hint">(correos separados por coma o salto de línea)</span>
            </label>
            <textarea id="notif-recipients-${n.clave}" 
                      class="notif-email-textarea" 
                      rows="2" 
                      placeholder="ej: grivera@hospitaldetalca.cl, laboratorio@hospitaldetalca.cl"
                      oninput="renderEmailChips('${n.clave}')">${escapeHtml(n.destinatarios || '')}</textarea>
            <div id="notif-chips-${n.clave}" class="notif-chips-container"></div>
          </div>
          
          <div class="notif-card-footer">
            <div class="notif-time-group">
              <label class="notif-time-label" for="notif-hour-${n.clave}">⏰ Hora de Envío:</label>
              <input type="time" 
                     id="notif-hour-${n.clave}" 
                     class="notif-time-input" 
                     value="${n.hora || '08:00'}" />
            </div>
            <button class="btn btn-outline notif-test-btn" 
                    id="btn-test-notif-${n.clave}" 
                    onclick="sendTestNotificacionAdmin('${n.clave}', '${escapeHtml(n.registro)}')">
              🧪 Enviar Correo de Prueba
            </button>
          </div>
        </div>
      `;
    });
    
    html += `</div>`;
    
    container.innerHTML = html;
    
    // Render chips for initial load
    list.forEach(n => renderEmailChips(n.clave));
  } catch (e) {
    console.error(e);
    container.innerHTML = `<div class="alert-banner alert-danger visible">Error de conexión al cargar las notificaciones.</div>`;
  }
}

async function sendTestNotificacionAdmin(clave, registro) {
  const pwd = document.getElementById('notif-admin-pwd').value;
  const err = document.getElementById('notif-admin-error');
  const succ = document.getElementById('notif-admin-success');
  
  if (err) err.style.display = 'none';
  if (succ) succ.style.display = 'none';
  
  if (!pwd) {
    if (err) {
      err.textContent = 'Ingrese la contraseña de administrador para enviar prueba.';
      err.style.display = 'block';
    }
    return;
  }
  
  const recipientsInput = document.getElementById(`notif-recipients-${clave}`);
  const destinatarios = recipientsInput ? recipientsInput.value.trim() : '';
  
  if (!destinatarios) {
    if (err) {
      err.textContent = 'Ingrese al menos un correo destinatario para enviar la prueba.';
      err.style.display = 'block';
    }
    return;
  }
  
  const btn = document.getElementById(`btn-test-notif-${clave}`);
  const origText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner visible" style="display:inline-block; width:12px; height:12px;"></div> Enviando...';
  }
  
  try {
    const response = await apiPost({
      action: 'sendTestNotificacion',
      password: pwd,
      clave: clave,
      registro: registro,
      destinatarios: destinatarios
    });
    
    if (response.success) {
      if (succ) {
        succ.textContent = response.message;
        succ.style.display = 'block';
      }
    } else {
      if (err) {
        err.textContent = response.error;
        err.style.display = 'block';
      }
    }
  } catch (e) {
    if (err) {
      err.textContent = 'Error de conexión al enviar el correo de prueba.';
      err.style.display = 'block';
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origText;
    }
  }
}

async function submitNotificacionesAdmin() {
  const pwd = document.getElementById('notif-admin-pwd').value;
  const err = document.getElementById('notif-admin-error');
  const succ = document.getElementById('notif-admin-success');
  
  if (err) err.style.display = 'none';
  if (succ) succ.style.display = 'none';
  
  if (!pwd) {
    if (err) {
      err.textContent = 'Ingrese la contraseña de administrador.';
      err.style.display = 'block';
    }
    return;
  }
  
  const container = document.getElementById('notif-config-container');
  if (!container) return;
  
  const rows = container.querySelectorAll('.notif-card-item');
  const notificaciones = [];
  
  rows.forEach(row => {
    const clave = row.dataset.clave;
    const registro = row.dataset.registro;
    const recipientsInput = document.getElementById(`notif-recipients-${clave}`);
    const hourInput = document.getElementById(`notif-hour-${clave}`);
    const pausedCheckbox = document.getElementById(`notif-paused-${clave}`);
    
    if (recipientsInput && pausedCheckbox) {
      notificaciones.push({
        registro: registro,
        clave: clave,
        destinatarios: recipientsInput.value.trim(),
        pausado: pausedCheckbox.checked,
        hora: hourInput ? hourInput.value : '08:00'
      });
    }
  });
  
  setLoading('btn-save-notif', 'spinner-notif-admin', 'btn-notif-admin-text', true);
  
  try {
    const response = await apiPost({
      action: 'saveNotificaciones',
      password: pwd,
      notificaciones: notificaciones
    });
    
    if (response.success) {
      if (succ) {
        succ.textContent = response.message;
        succ.style.display = 'block';
      }
      document.getElementById('notif-admin-pwd').value = '';
      loadNotificacionesAdmin();
    } else {
      if (err) {
        err.textContent = response.error;
        err.style.display = 'block';
      }
    }
  } catch (e) {
    if (err) {
      err.textContent = 'Error de conexión al guardar.';
      err.style.display = 'block';
    }
  } finally {
    setLoading('btn-save-notif', 'spinner-notif-admin', 'btn-notif-admin-text', false);
  }
}

// Admin — Configuración de Módulos Activos
const MODULOS_LIST = [
  { key: 'termo', label: 'Ambiental (Temperatura / Humedad)', icon: '🌡️' },
  { key: 'centrifugas', label: 'Centrífugas', icon: '⚙️' },
  { key: 'mesones', label: 'Limpieza de Mesones', icon: '🧽' },
  { key: 'refri-temp', label: 'Refrigeradores y Congeladores (Temp., Hoja de Vida y Limpieza)', icon: '🧊' },
  { key: 'conductividad', label: 'Conductividad del Agua', icon: '💧' },
  { key: 'etiquetadoras', label: 'Etiquetadoras (Bitácora)', icon: '🏷️' },
  { key: 'cobas', label: 'Mantención Cobas', icon: '🔬' },
  { key: 'hematologia', label: 'Mantención Hematología y Coagulación', icon: '🩸' },
  { key: 'tec-especiales', label: 'Mantención Técnicas Especiales y Fertilidad', icon: '🧬' },
  { key: 'dxh900', label: 'Reparaciones DxH 900', icon: '🛠️' },
  { key: 'elim-muestras', label: 'Eliminación de Muestras', icon: '🗑️' }
];

async function loadModulosAdmin() {
  const container = document.getElementById('modulos-config-container');
  if (!container) return;

  container.innerHTML = `
    <div style="text-align: center; padding: 20px; color: var(--text-dim);">
      <div class="spinner visible" style="display:inline-block; margin-bottom: 8px;"></div>
      <div>Cargando configuración de módulos...</div>
    </div>
  `;

  try {
    const modulos = await apiGet({ action: 'getModulosActivos' });
    state.modulosActivos = modulos || {};
    applyModulosVisibilidad();

    let html = '<div style="border:1px solid var(--border); border-radius:var(--radius-sm); overflow:hidden;">';
    MODULOS_LIST.forEach(m => {
      const active = isModuloActivo(m.key);
      html += `
        <div class="toggle-item">
          <div class="toggle-label-group">
            <span style="font-size:18px;">${m.icon}</span>
            <span style="color:var(--text); font-size:14px;">${m.label}</span>
          </div>
          <label class="toggle-switch">
            <input type="checkbox" id="modulo-toggle-${m.key}" ${active ? 'checked' : ''} />
            <span class="toggle-slider"></span>
          </label>
        </div>
      `;
    });
    html += '</div>';
    container.innerHTML = html;
  } catch (e) {
    console.error(e);
    container.innerHTML = `<div class="alert-banner alert-danger visible">Error de conexión al cargar módulos.</div>`;
  }
}

async function submitModulosAdmin() {
  const pwd = document.getElementById('modulos-admin-pwd').value;
  const err = document.getElementById('modulos-admin-error');
  const succ = document.getElementById('modulos-admin-success');

  if (err) err.style.display = 'none';
  if (succ) succ.style.display = 'none';

  if (!pwd) {
    if (err) {
      err.textContent = 'Ingrese la contraseña de administrador.';
      err.style.display = 'block';
    }
    return;
  }

  const modulosObj = {};
  MODULOS_LIST.forEach(m => {
    const toggle = document.getElementById(`modulo-toggle-${m.key}`);
    modulosObj[m.key] = toggle ? toggle.checked : true;
  });
  modulosObj['limp-refri'] = modulosObj['refri-temp'];

  setLoading('btn-save-modulos', 'spinner-modulos-admin', 'btn-modulos-admin-text', true);

  try {
    const response = await apiPost({
      action: 'saveModulosActivos',
      password: pwd,
      modulos: modulosObj
    });

    if (response.success) {
      state.modulosActivos = response.modulos || modulosObj;
      applyModulosVisibilidad();
      if (succ) {
        succ.textContent = '✅ ' + response.message;
        succ.style.display = 'block';
      }
      document.getElementById('modulos-admin-pwd').value = '';
    } else {
      if (err) {
        err.textContent = '❌ ' + (response.error || 'Error al guardar.');
        err.style.display = 'block';
      }
    }
  } catch (e) {
    if (err) {
      err.textContent = '❌ Error de conexión al guardar.';
      err.style.display = 'block';
    }
  } finally {
    setLoading('btn-save-modulos', 'spinner-modulos-admin', 'btn-modulos-admin-text', false);
  }
}

function addDatalistOption(id, val) {
  const el = document.getElementById(id);
  if (el && val && val.trim()) {
    const trimmed = val.trim();
    const options = Array.from(el.querySelectorAll('option')).map(o => o.value);
    if (!options.includes(trimmed)) {
      const newOpt = document.createElement('option');
      newOpt.value = trimmed;
      el.insertBefore(newOpt, el.firstChild);
    }
  }
}

// QR
const QR_TABS=['areas','salas','centrifugas','refrigeradores','conductividad','etiquetadoras','cobas','hematologia','tec-especiales','dxh900','elim-muestras'];
function switchQrTab(tab){
  state.qrTab=tab;
  const qrTabsElements = document.querySelectorAll('.qr-tab');
  qrTabsElements.forEach((t,i)=>t.classList.toggle('active',QR_TABS[i]===tab));
  const lbl=document.getElementById('qr-select-label');
  const selGroup=document.getElementById('qr-select-group');
  const btnPrintAll=document.getElementById('btn-print-all-elim');
  const showBatch = (tab !== 'conductividad' && tab !== 'dxh900');
  const batchLabels = {
    'areas': '🖨️ Imprimir Todos en Hoja (Áreas)',
    'salas': '🖨️ Imprimir Todos en Hoja (Salas)',
    'centrifugas': '🖨️ Imprimir Todos en Hoja (Centrífugas)',
    'refrigeradores': '🖨️ Imprimir Todos en Hoja (Refrigeradores)',
    'etiquetadoras': '🖨️ Imprimir Todos en Hoja (Etiquetadoras)',
    'cobas': '🖨️ Imprimir Todos en Hoja (Cobas)',
    'hematologia': '🖨️ Imprimir Todos en Hoja (Hematología)',
    'tec-especiales': '🖨️ Imprimir Todos en Hoja (Téc. Esp.)',
    'elim-muestras': '🖨️ Imprimir Todos en Hoja (Muestras)'
  };
  if(btnPrintAll) {
    btnPrintAll.style.display = showBatch ? 'inline-flex' : 'none';
    btnPrintAll.textContent = batchLabels[tab] || '🖨️ Imprimir Todos en Hoja';
  }
  // Reset QR display
  const wrapEl = document.getElementById('qr-canvas-wrap'); if (wrapEl) wrapEl.classList.remove('visible');
  const lblEl = document.getElementById('qr-label-text'); if (lblEl) lblEl.style.display='none';
  const urlEl = document.getElementById('qr-url-text'); if (urlEl) urlEl.style.display='none';
  const pQrEl = document.getElementById('btn-print-qr'); if (pQrEl) pQrEl.style.display='none';
  const pLblEl = document.getElementById('btn-print-label'); if (pLblEl) pLblEl.style.display='none';
  const testLocalBtn = document.getElementById('btn-test-qr-local'); if (testLocalBtn) testLocalBtn.style.display='none';
  state.lastGeneratedQrQuery = '';

  if(tab==='conductividad'){
    if (selGroup) selGroup.style.display='none';
    generateQR();
  } else if(tab==='dxh900'){
    if (selGroup) selGroup.style.display='none';
    generateQR();
  } else if(tab==='elim-muestras'){
    if (selGroup) selGroup.style.display='';
    if (lbl) lbl.textContent='Selecciona Sector / Tipo de Muestra';
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    populateSelect('admin-select', sectorList.map(s => s.nombre), '— Seleccionar Sector —');
  } else if(tab==='hematologia' || tab==='tec-especiales'){
    if (selGroup) selGroup.style.display='';
    if (lbl) lbl.textContent = (tab === 'hematologia') ? 'Selecciona Equipo de Hematología' : 'Selecciona Equipo de Técnicas Especiales';
    const sel = document.getElementById('admin-select');
    if (sel && typeof getEquiposByArea === 'function') {
      const items = getEquiposByArea(tab);
      let optsHtml = '<option value="">— Seleccionar Equipo —</option>';
      if (tab === 'hematologia') {
        optsHtml += '<option value="microscopios-todos">🔬 Lote: Microscopios 1 al 8 (Todos)</option>';
      }
      const subgrupos = (typeof getSubgruposByArea === 'function') ? getSubgruposByArea(tab) : [];
      subgrupos.forEach(sg => {
        optsHtml += `<optgroup label="${escapeHtml(sg)}">`;
        items.filter(eq => eq.subgrupo === sg).forEach(eq => {
          optsHtml += `<option value="${escapeHtml(eq.id)}">${escapeHtml(eq.nombre)}</option>`;
        });
        optsHtml += '</optgroup>';
      });
      sel.innerHTML = optsHtml;
    }
  } else {
    if (selGroup) selGroup.style.display='';
    if(tab==='areas'){if(lbl)lbl.textContent='Selecciona Área';populateSelect('admin-select',state.areas,'— Seleccionar —')}
    else if(tab==='salas'){if(lbl)lbl.textContent='Selecciona Sala';populateSelect('admin-select',state.salas,'— Seleccionar —')}
    else if(tab==='centrifugas'){if(lbl)lbl.textContent='Selecciona Centrífuga';const items=(state.centrifugas||[]).map(c=>({value:c,label:(typeof formatCentrifugaConUbicacion==='function')?formatCentrifugaConUbicacion(c):c}));items.push({value:'🏷️ Grupo Preanálisis',label:'🏷️ Grupo Preanálisis'});populateSelect('admin-select',items,'— Seleccionar —')}
    else if(tab==='refrigeradores'){
      if(lbl)lbl.textContent='Selecciona Refrigerador / Congelador';
      const sel=document.getElementById('admin-select');
      if(sel){
        const activeR = (state.refrigeradores || []).filter(function(r) { return (r.estado || 'Operativo') !== 'Dado de baja'; });
        const refs = activeR.filter(function(r) { return String(r.tipo || '').toLowerCase().indexOf('congel') === -1; });
        const congs = activeR.filter(function(r) { return String(r.tipo || '').toLowerCase().indexOf('congel') !== -1; });
        let opts = '<option value="">— Seleccionar Equipo —</option>';
        if (refs.length) {
          opts += '<optgroup label="❄️ Refrigeradores (' + refs.length + ')">' + refs.map(function(r) {
            return '<option value="' + escapeHtml(r.equipo) + '">' + escapeHtml(r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '') + (r.puerta ? ' (' + r.puerta + ')' : '')) + '</option>';
          }).join('') + '</optgroup>';
        }
        if (congs.length) {
          opts += '<optgroup label="🧊 Congeladores (' + congs.length + ')">' + congs.map(function(r) {
            const hasR = (typeof hasRefriRange === 'function') ? hasRefriRange(r) : (r.tempMin !== null && r.tempMin !== undefined && r.tempMax !== null && r.tempMax !== undefined);
            const rngLbl = hasR ? (r.tempMin + '..' + r.tempMax + '°C') : 'Sin rango';
            return '<option value="' + escapeHtml(r.equipo) + '">' + escapeHtml(r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : '') + ' [' + rngLbl + ']') + '</option>';
          }).join('') + '</optgroup>';
        }
        sel.innerHTML = opts;
      }
    }
    else if(tab==='cobas'){if(lbl)lbl.textContent='Selecciona Equipo';populateSelect('admin-select',['Cobas 1','Cobas 2'],'— Seleccionar —')}
    else if(tab==='etiquetadoras'){
      if(lbl)lbl.textContent='Selecciona Etiquetadora';
      const sel=document.getElementById('admin-select');
      if(sel){
        sel.innerHTML='<option value="">— Seleccionar —</option>'+state.etiquetadoras.map(e=>{
          const text=`${e.nombreReal} (${e.nombrePractico || '--'} - ${e.ubicacion || '--'})`;
          return `<option value="${escapeHtml(e.nombreReal)}">${escapeHtml(text)}</option>`;
        }).join('');
      }
    }
  }
}

function generateQR(){
  let base = (typeof getCanonicalApiUrl === 'function') ? getCanonicalApiUrl(API_URL) : API_URL;
  if (!base || base.includes('googleusercontent.com') || base.includes('userCodeAppPanel')) {
    base = 'https://script.google.com/macros/s/AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg/exec';
  }
  let url, val, queryPart = '';
  if(state.qrTab==='conductividad'){
    queryPart = 'modulo=conductividad';
    val='Conductividad del Agua';
  } else if(state.qrTab==='dxh900'){
    queryPart = 'modulo=dxh900';
    val='Registro de reparaciones DxH 900 Urgencias';
  } else if(state.qrTab==='elim-muestras'){
    const rawVal=document.getElementById('admin-select').value;
    if(!rawVal)return;
    queryPart = `modulo=elim-muestras&sector=${encodeURIComponent(rawVal)}`;
    val=`Eliminación Muestras - ${rawVal}`;
  } else if(state.qrTab==='hematologia'){
    const rawVal=document.getElementById('admin-select').value;
    if(!rawVal)return;
    queryPart = `hema=${encodeURIComponent(rawVal)}`;
    if (rawVal === 'microscopios-todos') {
      val = 'Hematología - Microscopios 1 al 8 (Lote)';
    } else {
      const eq = (typeof findEquipoMantencion === 'function') ? findEquipoMantencion(rawVal) : null;
      val = `Hematología - ${eq ? eq.nombre : rawVal}`;
    }
  } else if(state.qrTab==='tec-especiales'){
    const rawVal=document.getElementById('admin-select').value;
    if(!rawVal)return;
    queryPart = `tecesp=${encodeURIComponent(rawVal)}`;
    const eq = (typeof findEquipoMantencion === 'function') ? findEquipoMantencion(rawVal) : null;
    val = `Técnicas Especiales - ${eq ? eq.nombre : rawVal}`;
  } else {
    const rawVal=document.getElementById('admin-select').value;
    if(!rawVal)return;
    if(state.qrTab==='areas'){queryPart=`area=${encodeURIComponent(rawVal)}`; val=`Temperatura Ambiental - ${rawVal}`;}
    else if(state.qrTab==='salas'){queryPart=`sala=${encodeURIComponent(rawVal)}`; val=`Limpieza Mesones - ${rawVal}`;}
    else if(state.qrTab==='centrifugas'){if(rawVal.includes('Preanálisis'))queryPart=`grupo=preanalisis`;else queryPart=`centrifuga=${encodeURIComponent(rawVal)}`; val=`Mantención Centrífugas - ${rawVal}`;}
    else if(state.qrTab==='refrigeradores'){
      queryPart=`refri=${encodeURIComponent(rawVal)}`;
      const rObj = (state.refrigeradores || []).find(function(x) { return x.equipo === rawVal; });
      val = rObj ? `${rObj.equipo} — ${rObj.ubicacion || rObj.tipo}` : `Refrigeradores - ${rawVal}`;
    }
    else if(state.qrTab==='cobas'){queryPart=`cobas=${encodeURIComponent(rawVal)}`; val=`Mantenimiento Cobas - ${rawVal}`;}
    else if(state.qrTab==='etiquetadoras'){queryPart=`etiquetadora=${encodeURIComponent(rawVal)}`; val=`Etiquetadora - ${rawVal}`;}
  }
  url = `${base}?${queryPart}`;
  state.lastGeneratedQrQuery = queryPart;
  const wrap=document.getElementById('qr-canvas-wrap');
  const canvas=document.getElementById('qr-canvas');
  if(!canvas) return;
  canvas.innerHTML='';
  if(state.qrInstance)try{state.qrInstance.clear()}catch(e){}
  
  try {
    state.qrInstance=new QRCode(canvas,{text:url,width:220,height:220,colorDark:'#000000',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
  } catch(e) {
    console.warn('Error con la librería local QRCode, usando API qrserver.com como respaldo:', e);
    canvas.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}" style="width:220px;height:220px;display:block;" />`;
  }
  
  if (wrap) wrap.classList.add('visible');
  const lblEl = document.getElementById('qr-label-text'); if (lblEl) { lblEl.textContent=val; lblEl.style.display='block'; }
  const urlEl = document.getElementById('qr-url-text'); if (urlEl) { urlEl.textContent=url; urlEl.style.display='block'; }
  const btnP = document.getElementById('btn-print-qr'); if (btnP) btnP.style.display='inline-flex';
  const btnL = document.getElementById('btn-print-label'); if (btnL) btnL.style.display='inline-flex';
  const btnTest = document.getElementById('btn-test-qr-local'); if (btnTest) btnTest.style.display='inline-flex';
}

function testQrInLocal() {
  if (!state.lastGeneratedQrQuery) {
    showToast('⚠️ Genere un QR primero.', 'error');
    return;
  }
  window.location.href = window.location.pathname + '?' + state.lastGeneratedQrQuery;
}

function printQR(){
  const val=document.getElementById('qr-label-text').textContent;
  const canvas=document.getElementById('qr-canvas');
  const svg=canvas.querySelector('svg');
  const img=canvas.querySelector('img');
  
  let qrContent = '';
  if (svg) {
    qrContent = svg.outerHTML;
  } else if (img && img.src) {
    qrContent = `<img src="${img.src}" style="width:200px;height:200px;display:block;margin:0 auto;"/>`;
  } else {
    showToast('⚠️ No se ha generado la imagen del QR','error');
    return;
  }

  const w=window.open('','_blank');
  if(!w){
    showToast('⚠️ Permita ventanas emergentes para poder imprimir','error');
    return;
  }
  w.document.write(`<!DOCTYPE html><html><head><title>QR - ${val}</title><style>body{font-family:sans-serif;text-align:center;padding:40px;}h2{margin-bottom:16px;}p{color:#555;font-size:13px;margin-top:12px;}.qr-container svg{width:200px;height:200px;display:block;margin:0 auto;}</style></head><body><h2>Registros Unidad de Laboratorio</h2><h3>${val}</h3><div class="qr-container" style="display:flex;justify-content:center;align-items:center;margin:20px auto;width:200px;height:200px;">${qrContent}</div><p>Escanear para registrar</p><script>window.onload=()=>{window.print();}<\/script></body></html>`);
  w.document.close();
}

function printLabel50x30() {
  const val = document.getElementById('qr-label-text').textContent;
  const url = document.getElementById('qr-url-text').textContent;
  const canvas = document.getElementById('qr-canvas');
  const svg = canvas.querySelector('svg');
  const img = canvas.querySelector('img');
  
  let qrContent = '';
  if (svg) {
    qrContent = svg.outerHTML;
  } else if (img && img.src) {
    qrContent = `<img src="${img.src}" />`;
  } else {
    showToast('⚠️ No se ha generado la imagen del QR','error');
    return;
  }

  let category = '';
  let details = '';
  let details2 = '';

  if (state.qrTab === 'etiquetadoras') {
    category = 'Etiquetadora';
    const rawVal = document.getElementById('admin-select').value;
    const et = state.etiquetadoras.find(e => e.nombreReal === rawVal);
    if (et) {
      details = et.nombreReal || '';
      details2 = et.nombrePractico || '';
    } else {
      details = rawVal;
    }
  } else if (state.qrTab === 'elim-muestras') {
    category = 'Eliminación Muestras';
    const rawVal = document.getElementById('admin-select').value;
    details = rawVal;
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    const s = sectorList.find(x => x.nombre === rawVal);
    if (s && s.almacenamiento) {
      details2 = s.almacenamiento;
    }
  } else if (state.qrTab === 'refrigeradores') {
    const rawVal = document.getElementById('admin-select').value;
    const rObj = (state.refrigeradores || []).find(function(x) { return x.equipo === rawVal; });
    const hasR = rObj && ((typeof hasRefriRange === 'function') ? hasRefriRange(rObj) : (rObj.tempMin !== null && rObj.tempMin !== undefined && rObj.tempMax !== null && rObj.tempMax !== undefined));
    category = rObj ? (hasR ? (rObj.tipo + ' (' + rObj.tempMin + ' a ' + rObj.tempMax + '°C)') : rObj.tipo) : 'Refrigerador';
    details = rObj ? (rObj.equipo + (rObj.ubicacion ? ' - ' + rObj.ubicacion : '')) : rawVal;
    details2 = rObj && rObj.puerta ? ('Puerta ' + rObj.puerta) : '';
  } else if (state.qrTab === 'hematologia' || state.qrTab === 'tec-especiales') {
    const rawVal = document.getElementById('admin-select').value;
    if (rawVal === 'microscopios-todos') {
      category = 'Hematología';
      details = 'Microscopios 1 al 8';
      details2 = 'Lote completo';
    } else {
      const eq = (typeof findEquipoMantencion === 'function') ? findEquipoMantencion(rawVal) : null;
      category = eq ? eq.subgrupo : (state.qrTab === 'hematologia' ? 'Hematología' : 'Téc. Especiales');
      details = eq ? eq.nombre : rawVal;
      details2 = '';
    }
  } else {
    const parts = val.split('-');
    category = parts[0] ? parts[0].trim() : '';
    details = parts.slice(1).join('-').trim();
  }

  const removeAccents = (str) => {
    if (!str) return '';
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };

  const cleanText = (str) => {
    if (!str) return '';
    let res = str.replace(/(etiquetadora|rotuladora)/gi, '').replace(/^[\s\-_,.:#|]+|[\s\-_,.:#|]+$/g, '').trim();
    if (res) {
      res = res.charAt(0).toUpperCase() + res.slice(1);
    }
    return res;
  };

  const wrapText = (str, maxChars = 17) => {
    if (!str) return [];
    if (str.length <= maxChars) return [str];
    let splitIdx = str.lastIndexOf(' ', maxChars);
    if (splitIdx === -1 || splitIdx < 5) {
      splitIdx = maxChars;
    }
    const first = str.substring(0, splitIdx).trim();
    const second = str.substring(splitIdx).trim();
    return [first, second];
  };

  const cleanCategory = removeAccents(category);
  const cleanDetails = removeAccents(details);
  
  const slblCategory = cleanCategory;
  const slblDetails = cleanDetails;
  const slblDetails2 = cleanText(removeAccents(details2));

  const htmlCategory = category;
  const htmlDetails = details;
  const htmlDetails2 = cleanText(details2);

  const isElim = (state.qrTab === 'elim-muestras');
  const slblDetails2Lines = wrapText(slblDetails2, 18);

  // 1. Generate SLBL file content (using literal #10 and #13)
  let slbl = '#10N#10';
  slbl += `b35,30,Q,,s3,"${url}"#10#13`;
  slbl += 'A190,30,0,3,1,1,N,"Lab. Clinico HRT"#10#13';
  slbl += 'LO190,55,195,2#10#13';
  slbl += `A190,70,0,1,1,1,N,"${slblCategory.substring(0, 24)}"#10#13`;
  if (isElim) {
    const slblDetailsLines = wrapText(slblDetails, 19);
    slbl += `A190,92,0,2,1,1,N,"${slblDetailsLines[0]}"#10#13`;
    if (slblDetailsLines[1]) {
      slbl += `A190,116,0,2,1,1,N,"${slblDetailsLines[1].substring(0, 20)}"#10#13`;
      if (slblDetails2Lines[0]) {
        slbl += `A190,140,0,1,1,1,N,"${slblDetails2Lines[0].substring(0, 22)}"#10#13`;
      }
    } else {
      if (slblDetails2Lines[0]) {
        slbl += `A190,122,0,2,1,1,N,"${slblDetails2Lines[0]}"#10#13`;
      }
      if (slblDetails2Lines[1]) {
        slbl += `A190,148,0,2,1,1,N,"${slblDetails2Lines[1].substring(0, 20)}"#10#13`;
      }
    }
  } else {
    slbl += `A190,95,0,2,1,1,N,"${slblDetails.substring(0, 20)}"#10#13`;
    if (slblDetails2Lines[0]) {
      slbl += `A190,122,0,2,1,1,N,"${slblDetails2Lines[0]}"#10#13`;
    }
    if (slblDetails2Lines[1]) {
      slbl += `A190,148,0,2,1,1,N,"${slblDetails2Lines[1].substring(0, 20)}"#10#13`;
    }
  }
  slbl += 'A190,195,0,1,1,1,N,"Escanear para registrar"#10#13';
  slbl += 'P1#10#13';

  // Trigger download of the SLBL file
  const blob = new Blob([slbl], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  const cleanName = val.replace(/[^a-zA-Z0-9]/g, '_');
  link.download = `etiqueta_${cleanName}.slbl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // 2. Open Fallback HTML Print window
  const w = window.open('', '_blank');
  if(!w){
    showToast('⚠️ Permita ventanas emergentes para poder imprimir en papel','error');
    return;
  }
  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Etiqueta 50x30 - ${val}</title>
  <style>
    @page {
      size: 50mm 30mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 1.5mm 1mm 1.5mm 4.2mm;
      width: 50mm;
      height: 30mm;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      gap: 1.2mm;
      overflow: hidden;
      background: white;
      color: black;
    }
    .qr-container {
      width: 24mm;
      height: 24mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qr-container img, .qr-container svg {
      width: 23mm;
      height: 23mm;
      display: block;
    }
    .text-container {
      width: 19.8mm;
      height: 26mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding-left: 0.5mm;
    }
    .title {
      font-size: 5pt;
      font-weight: 800;
      text-transform: uppercase;
      margin: 0 0 1mm 0;
      border-bottom: 0.5px solid #000;
      width: 100%;
      padding-bottom: 0.5mm;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .category {
      font-size: 5pt;
      font-weight: 600;
      color: #333;
      margin: 0 0 0.5mm 0;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
    }
    .details {
      font-size: ${isElim ? (details.length > 30 ? '6.5pt' : '7.5pt') : '7.5pt'};
      font-weight: 700;
      line-height: 1.1;
      margin: 0 0 0.5mm 0;
      color: #000;
      word-break: break-word;
      display: -webkit-box;
      -webkit-line-clamp: ${isElim ? '2' : (details2 ? '1' : '2')};
      -webkit-box-orient: vertical;
      overflow: hidden;
      width: 100%;
    }
    .details-secondary {
      font-size: ${isElim ? '5.5pt' : '6.5pt'};
      font-weight: 600;
      line-height: 1.1;
      margin: 0 0 1mm 0;
      color: #444;
      word-break: break-word;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      width: 100%;
    }
    .footer {
      font-size: 4.5pt;
      color: #555;
      margin-top: auto;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <div class="qr-container">
    ${qrContent}
  </div>
  <div class="text-container">
    <div class="title">Lab. Clínico HRT</div>
    <div class="category">${htmlCategory}</div>
    <div class="details">${htmlDetails}</div>
    ${htmlDetails2 ? '<div class="details-secondary">' + htmlDetails2 + '</div>' : ''}
    <div class="footer">Escanear para registrar</div>
  </div>
  <script>
    window.onafterprint = () => {
      window.close();
    };
    window.onload = () => {
      window.print();
    };
  <\/script>
</body>
</html>`);
  w.document.close();
}

function printAllCurrentTabSheet() {
  let base = (typeof getCanonicalApiUrl === 'function') ? getCanonicalApiUrl(API_URL) : API_URL;
  if (!base || base.includes('googleusercontent.com') || base.includes('userCodeAppPanel')) {
    base = 'https://script.google.com/macros/s/AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg/exec';
  }
  const tab = state.qrTab || 'elim-muestras';
  let labelItems = [];
  let sectionTitle = 'Códigos QR';

  if (tab === 'areas') {
    sectionTitle = 'Temperatura Ambiental — Áreas';
    labelItems = (state.areas || []).map(function(a) {
      return {
        url: base + '?area=' + encodeURIComponent(a),
        category: 'Temperatura Ambiental',
        details: a,
        details2: ''
      };
    });
  } else if (tab === 'salas') {
    sectionTitle = 'Limpieza de Mesones — Salas';
    labelItems = (state.salas || []).map(function(s) {
      return {
        url: base + '?sala=' + encodeURIComponent(s),
        category: 'Limpieza de Mesones',
        details: s,
        details2: ''
      };
    });
  } else if (tab === 'centrifugas') {
    sectionTitle = 'Mantención Centrífugas';
    labelItems = (state.centrifugas || []).map(function(c) {
      const ubi = (typeof getCentrifugaUbicacion === 'function') ? getCentrifugaUbicacion(c) : '';
      return {
        url: base + '?centrifuga=' + encodeURIComponent(c),
        category: 'Mantención Centrífugas',
        details: c,
        details2: ubi
      };
    });
    labelItems.push({
      url: base + '?grupo=preanalisis',
      category: 'Mantención Centrífugas',
      details: 'Grupo Preanálisis',
      details2: 'Centrífugas 1–5, 18 y 19'
    });
  } else if (tab === 'refrigeradores') {
    sectionTitle = 'Refrigeradores y Congeladores';
    const activeR = (state.refrigeradores || []).filter(function(r) { return (r.estado || 'Operativo') !== 'Dado de baja'; });
    labelItems = activeR.map(function(r) {
      const hasR = (typeof hasRefriRange === 'function') ? hasRefriRange(r) : (r.tempMin !== null && r.tempMin !== undefined && r.tempMax !== null && r.tempMax !== undefined);
      return {
        url: base + '?refri=' + encodeURIComponent(r.equipo),
        category: hasR ? (r.tipo + ' · ' + r.tempMin + ' a ' + r.tempMax + ' °C') : r.tipo,
        details: r.equipo + (r.ubicacion ? ' — ' + r.ubicacion : ''),
        details2: r.puerta ? ('Puerta ' + r.puerta) : ''
      };
    });
  } else if (tab === 'etiquetadoras') {
    sectionTitle = 'Etiquetadoras';
    labelItems = (state.etiquetadoras || []).map(function(e) {
      return {
        url: base + '?etiquetadora=' + encodeURIComponent(e.nombreReal),
        category: 'Etiquetadora',
        details: e.nombreReal,
        details2: [e.nombrePractico, e.ubicacion].filter(Boolean).join(' · ')
      };
    });
  } else if (tab === 'cobas') {
    sectionTitle = 'Mantención Cobas';
    labelItems = ['Cobas 1', 'Cobas 2'].map(function(eq) {
      return {
        url: base + '?cobas=' + encodeURIComponent(eq),
        category: 'Mantención Cobas',
        details: eq,
        details2: ''
      };
    });
  } else if (tab === 'hematologia' || tab === 'tec-especiales') {
    sectionTitle = (tab === 'hematologia') ? 'Hematología y Coagulación' : 'Técnicas Especiales y Fertilidad';
    const eqs = (typeof getEquiposByArea === 'function') ? getEquiposByArea(tab) : [];
    const qParam = (tab === 'hematologia') ? 'hema' : 'tecesp';
    labelItems = eqs.map(function(eq) {
      return {
        url: base + '?' + qParam + '=' + encodeURIComponent(eq.id),
        category: eq.subgrupo || ((tab === 'hematologia') ? 'Hematología' : 'Técnicas Especiales'),
        details: eq.nombre,
        details2: ''
      };
    });
    if (tab === 'hematologia') {
      labelItems.push({
        url: base + '?hema=microscopios-todos',
        category: 'Microscopios',
        details: 'Microscopios 1 al 8 (Todos)',
        details2: 'Registro por lote'
      });
    }
  } else {
    sectionTitle = 'Eliminación de Muestras';
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    labelItems = (sectorList || []).map(function(s) {
      return {
        url: base + '?modulo=elim-muestras&sector=' + encodeURIComponent(s.nombre),
        category: 'Eliminación de Muestras',
        details: s.nombre,
        details2: s.almacenamiento || ''
      };
    });
  }

  if (!labelItems.length) {
    showToast('⚠️ No hay elementos configurados para imprimir', 'error');
    return;
  }

  const w = window.open('', '_blank');
  if (!w) {
    showToast('⚠️ Permita ventanas emergentes para abrir la hoja de impresión', 'error');
    return;
  }

  const generateQrDataUrl = function(text) {
    try {
      if (typeof QRCode !== 'undefined') {
        const div = document.createElement('div');
        const cl = (typeof QRCode.CorrectLevel !== 'undefined' && typeof QRCode.CorrectLevel.M !== 'undefined')
          ? QRCode.CorrectLevel.M
          : 0;
        new QRCode(div, {
          text: text,
          width: 256,
          height: 256,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: cl
        });
        const img = div.querySelector('img');
        if (img && img.src) return img.src;
        const canvas = div.querySelector('canvas');
        if (canvas && canvas.toDataURL) return canvas.toDataURL('image/png');
        const svg = div.querySelector('svg');
        if (svg) {
          const svgStr = new XMLSerializer().serializeToString(svg);
          return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
        }
      }
    } catch (e) {
      console.warn('Fallback a qrserver para URL:', text, e);
    }
    return 'https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=' + encodeURIComponent(text);
  };

  const preparedItems = labelItems.map(function(item) {
    return {
      qr: generateQrDataUrl(item.url),
      category: String(item.category || ''),
      details: String(item.details || ''),
      details2: String(item.details2 || '')
    };
  });

  const defaultLayout = (preparedItems.length <= 8) ? 'grid-8' : 'grid-12';
  const safeJson = JSON.stringify(preparedItems).replace(/<\//g, '<\\/');
  const safeTitle = escapeHtml(sectionTitle);

  const html = '<!DOCTYPE html>\n' +
    '<html lang="es">\n<head>\n<meta charset="UTF-8" />\n' +
    '<title>Hoja de QR — ' + safeTitle + '</title>\n' +
    '<style id="dynamic-page-style">@page { size: letter portrait; margin: 7mm; }</style>\n' +
    '<style>\n' +
    '  * { box-sizing: border-box; }\n' +
    '  html, body {\n' +
    '    margin: 0; padding: 0;\n' +
    '    background: #e2e8f0; color: #0f172a;\n' +
    '    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;\n' +
    '    -webkit-print-color-adjust: exact; print-color-adjust: exact;\n' +
    '  }\n' +
    '  .toolbar {\n' +
    '    position: sticky; top: 0; z-index: 100;\n' +
    '    background: #0f172a; color: #f8fafc;\n' +
    '    padding: 10px 16px;\n' +
    '    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;\n' +
    '    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);\n' +
    '  }\n' +
    '  .tb-info { display: flex; flex-direction: column; gap: 2px; }\n' +
    '  .tb-title { font-size: 14px; font-weight: 700; }\n' +
    '  .tb-sub { font-size: 11.5px; color: #94a3b8; }\n' +
    '  .tb-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }\n' +
    '  .tb-btn {\n' +
    '    background: #1e293b; color: #e2e8f0;\n' +
    '    border: 1px solid #334155; border-radius: 6px;\n' +
    '    padding: 6px 10px; font-size: 12px; font-weight: 600;\n' +
    '    cursor: pointer; transition: all 0.15s;\n' +
    '  }\n' +
    '  .tb-btn:hover { background: #334155; }\n' +
    '  .tb-btn.active { background: #0284c7; border-color: #38bdf8; color: #ffffff; }\n' +
    '  .tb-btn-print {\n' +
    '    background: #10b981; border-color: #34d399; color: #ffffff;\n' +
    '    padding: 6px 14px; font-weight: 700;\n' +
    '  }\n' +
    '  .tb-btn-print:hover { background: #059669; }\n' +
    '  .tb-check {\n' +
    '    display: inline-flex; align-items: center; gap: 5px;\n' +
    '    font-size: 12px; color: #cbd5e1; cursor: pointer; margin: 0 4px;\n' +
    '  }\n' +
    '  #sheets-root { padding: 14px 0 28px; display: flex; flex-direction: column; align-items: center; gap: 16px; }\n' +
    '  .print-sheet {\n' +
    '    width: 196mm; min-height: 256mm;\n' +
    '    background: #ffffff;\n' +
    '    padding: 3mm;\n' +
    '    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);\n' +
    '    border-radius: 4px;\n' +
    '    display: flex; flex-direction: column;\n' +
    '    page-break-after: always; break-after: page;\n' +
    '  }\n' +
    '  .print-sheet:last-child { page-break-after: auto; break-after: auto; }\n' +
    '  .sheet-head {\n' +
    '    display: flex; justify-content: space-between; align-items: center;\n' +
    '    font-size: 7pt; font-weight: 600; color: #475569;\n' +
    '    border-bottom: 0.6pt solid #cbd5e1;\n' +
    '    padding-bottom: 1.5mm; margin-bottom: 2.5mm;\n' +
    '    height: 5.5mm;\n' +
    '  }\n' +
    '  .sheet-grid { display: grid; gap: 3mm; width: 100%; align-content: start; }\n' +
    '  .layout-grid-8 .sheet-grid { grid-template-columns: repeat(2, 1fr); }\n' +
    '  .layout-grid-12 .sheet-grid { grid-template-columns: repeat(3, 1fr); }\n' +
    '  .layout-grid-20 .sheet-grid { grid-template-columns: repeat(4, 1fr); gap: 2.2mm; }\n' +
    '  .qr-card {\n' +
    '    background: #ffffff;\n' +
    '    border: 1px dashed #94a3b8;\n' +
    '    border-radius: 4px;\n' +
    '    padding: 3mm;\n' +
    '    display: flex;\n' +
    '    break-inside: avoid; page-break-inside: avoid;\n' +
    '    overflow: hidden;\n' +
    '  }\n' +
    '  body.no-cut-lines .qr-card { border-color: #e2e8f0; border-style: solid; }\n' +
    '  .qr-img { display: block; image-rendering: pixelated; flex-shrink: 0; }\n' +
    '  .card-body { display: flex; flex-direction: column; min-width: 0; flex: 1; }\n' +
    '  .c-lab { font-size: 6pt; font-weight: 800; letter-spacing: 0.3px; text-transform: uppercase; color: #0f172a; border-bottom: 0.6pt solid #0f172a; padding-bottom: 0.8mm; margin-bottom: 1mm; }\n' +
    '  .c-cat { font-size: 6.5pt; font-weight: 700; text-transform: uppercase; color: #0369a1; line-height: 1.18; margin-bottom: 1mm; word-wrap: break-word; overflow-wrap: break-word; }\n' +
    '  .c-name { font-size: 10pt; font-weight: 800; color: #0f172a; line-height: 1.15; margin-bottom: 0.8mm; word-wrap: break-word; overflow-wrap: break-word; }\n' +
    '  .c-sub { font-size: 7pt; font-weight: 600; color: #475569; line-height: 1.15; word-wrap: break-word; overflow-wrap: break-word; }\n' +
    '  .c-foot { font-size: 5.8pt; color: #64748b; margin-top: auto; padding-top: 1mm; }\n' +
    '  /* Grande: 8 por hoja (2x4 horizontal) */\n' +
    '  .layout-grid-8 .qr-card { flex-direction: row; align-items: center; gap: 3.5mm; height: 59mm; padding: 3.5mm; }\n' +
    '  .layout-grid-8 .qr-img { width: 41mm; height: 41mm; }\n' +
    '  .layout-grid-8 .card-body { height: 100%; justify-content: center; }\n' +
    '  .layout-grid-8 .c-lab { font-size: 7pt; }\n' +
    '  .layout-grid-8 .c-cat { font-size: 7.5pt; }\n' +
    '  .layout-grid-8 .c-name { font-size: 12pt; }\n' +
    '  .layout-grid-8 .c-sub { font-size: 8pt; }\n' +
    '  .layout-grid-8 .c-foot { font-size: 6.5pt; }\n' +
    '  /* Mediano: 12 por hoja (3x4 vertical) */\n' +
    '  .layout-grid-12 .qr-card { flex-direction: column; align-items: center; text-align: center; gap: 1.6mm; height: 59mm; padding: 2.5mm; }\n' +
    '  .layout-grid-12 .qr-img { width: 31mm; height: 31mm; }\n' +
    '  .layout-grid-12 .card-body { width: 100%; align-items: center; }\n' +
    '  .layout-grid-12 .c-lab { width: 100%; font-size: 5.8pt; margin-bottom: 0.7mm; }\n' +
    '  .layout-grid-12 .c-cat { font-size: 6.2pt; margin-bottom: 0.6mm; }\n' +
    '  .layout-grid-12 .c-name { font-size: 9pt; margin-bottom: 0.5mm; }\n' +
    '  .layout-grid-12 .c-sub { font-size: 6.5pt; }\n' +
    '  .layout-grid-12 .c-foot { font-size: 5.5pt; padding-top: 0.6mm; }\n' +
    '  /* Compacto: 20 por hoja (4x5 vertical) */\n' +
    '  .layout-grid-20 .qr-card { flex-direction: column; align-items: center; text-align: center; gap: 1mm; height: 47.5mm; padding: 1.8mm; }\n' +
    '  .layout-grid-20 .qr-img { width: 24mm; height: 24mm; }\n' +
    '  .layout-grid-20 .card-body { width: 100%; align-items: center; }\n' +
    '  .layout-grid-20 .c-lab { width: 100%; font-size: 5pt; margin-bottom: 0.5mm; padding-bottom: 0.4mm; }\n' +
    '  .layout-grid-20 .c-cat { font-size: 5.3pt; margin-bottom: 0.4mm; }\n' +
    '  .layout-grid-20 .c-name { font-size: 7.4pt; margin-bottom: 0.3mm; }\n' +
    '  .layout-grid-20 .c-sub { font-size: 5.4pt; }\n' +
    '  .layout-grid-20 .c-foot { font-size: 4.8pt; padding-top: 0.4mm; }\n' +
    '  /* Rollo térmico 50x30 mm */\n' +
    '  .layout-label-50x30 .label-page {\n' +
    '    width: 50mm; height: 30mm; padding: 1.5mm 1mm 1.5mm 4.2mm;\n' +
    '    background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.12);\n' +
    '    display: flex; flex-direction: row; align-items: center; gap: 1.2mm;\n' +
    '    overflow: hidden; page-break-after: always; break-inside: avoid;\n' +
    '  }\n' +
    '  .layout-label-50x30 .label-page:last-child { page-break-after: auto; }\n' +
    '  .layout-label-50x30 .qr-img { width: 23mm; height: 23mm; }\n' +
    '  .layout-label-50x30 .text-col { width: 19.8mm; height: 26mm; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }\n' +
    '  .layout-label-50x30 .l-title { font-size: 5pt; font-weight: 800; text-transform: uppercase; border-bottom: 0.5pt solid #000; padding-bottom: 0.4mm; margin-bottom: 0.6mm; }\n' +
    '  .layout-label-50x30 .l-cat { font-size: 4.8pt; font-weight: 700; color: #333; text-transform: uppercase; line-height: 1.1; margin-bottom: 0.5mm; word-wrap: break-word; }\n' +
    '  .layout-label-50x30 .l-det { font-size: 6.8pt; font-weight: 800; color: #000; line-height: 1.08; word-wrap: break-word; margin-bottom: 0.4mm; }\n' +
    '  .layout-label-50x30 .l-sub { font-size: 5.2pt; font-weight: 600; color: #444; line-height: 1.08; word-wrap: break-word; }\n' +
    '  .layout-label-50x30 .l-foot { font-size: 4.3pt; color: #555; margin-top: auto; }\n' +
    '  @media print {\n' +
    '    html, body { background: #ffffff !important; }\n' +
    '    .no-print { display: none !important; }\n' +
    '    #sheets-root { padding: 0 !important; gap: 0 !important; display: block !important; }\n' +
    '    .print-sheet { width: 100% !important; min-height: auto !important; padding: 0 !important; box-shadow: none !important; border-radius: 0 !important; margin: 0 !important; }\n' +
    '    .layout-label-50x30 .label-page { box-shadow: none !important; margin: 0 !important; }\n' +
    '  }\n' +
    '</style>\n</head>\n<body>\n' +
    '<div class="toolbar no-print">\n' +
    '  <div class="tb-info">\n' +
    '    <div class="tb-title">' + safeTitle + '</div>\n' +
    '    <div class="tb-sub" id="tb-summary"></div>\n' +
    '  </div>\n' +
    '  <div class="tb-controls">\n' +
    '    <button type="button" class="tb-btn" data-layout="grid-8" onclick="setLayout(\'grid-8\')">Grande (8/hoja)</button>\n' +
    '    <button type="button" class="tb-btn" data-layout="grid-12" onclick="setLayout(\'grid-12\')">Mediano (12/hoja)</button>\n' +
    '    <button type="button" class="tb-btn" data-layout="grid-20" onclick="setLayout(\'grid-20\')">Compacto (20/hoja)</button>\n' +
    '    <button type="button" class="tb-btn" data-layout="label-50x30" onclick="setLayout(\'label-50x30\')">🏷️ Rollo 50×30 mm</button>\n' +
    '    <label class="tb-check"><input type="checkbox" id="chk-cut" checked onchange="toggleCutLines()" /> Líneas de corte</label>\n' +
    '    <button type="button" class="tb-btn tb-btn-print" onclick="window.print()">🖨️ Imprimir ahora</button>\n' +
    '  </div>\n' +
    '</div>\n' +
    '<div id="sheets-root"></div>\n' +
    '<script>\n' +
    '  var ITEMS = ' + safeJson + ';\n' +
    '  var SECTION_TITLE = ' + JSON.stringify(sectionTitle).replace(/<\//g, '<\\/') + ';\n' +
    '  var CURRENT_LAYOUT = ' + JSON.stringify(defaultLayout) + ';\n' +
    '  function esc(s) {\n' +
    '    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");\n' +
    '  }\n' +
    '  function toggleCutLines() {\n' +
    '    var chk = document.getElementById("chk-cut");\n' +
    '    document.body.classList.toggle("no-cut-lines", chk ? !chk.checked : false);\n' +
    '  }\n' +
    '  function setLayout(mode) {\n' +
    '    CURRENT_LAYOUT = mode;\n' +
    '    var btns = document.querySelectorAll(".tb-btn[data-layout]");\n' +
    '    for (var i = 0; i < btns.length; i++) {\n' +
    '      btns[i].classList.toggle("active", btns[i].getAttribute("data-layout") === mode);\n' +
    '    }\n' +
    '    var ps = document.getElementById("dynamic-page-style");\n' +
    '    var root = document.getElementById("sheets-root");\n' +
    '    var sum = document.getElementById("tb-summary");\n' +
    '    root.className = "layout-" + mode;\n' +
    '    if (mode === "label-50x30") {\n' +
    '      if (ps) ps.textContent = "@page { size: 50mm 30mm; margin: 0; }";\n' +
    '      var outL = "";\n' +
    '      for (var j = 0; j < ITEMS.length; j++) {\n' +
    '        var it = ITEMS[j];\n' +
    '        outL += "<div class=\\"label-page\\">" +\n' +
    '          "<img class=\\"qr-img\\" src=\\"" + esc(it.qr) + "\\" alt=\\"QR\\" />" +\n' +
    '          "<div class=\\"text-col\\">" +\n' +
    '            "<div class=\\"l-title\\">Lab. Clínico HRT</div>" +\n' +
    '            "<div class=\\"l-cat\\">" + esc(it.category) + "</div>" +\n' +
    '            "<div class=\\"l-det\\">" + esc(it.details) + "</div>" +\n' +
    '            (it.details2 ? "<div class=\\"l-sub\\">" + esc(it.details2) + "</div>" : "") +\n' +
    '            "<div class=\\"l-foot\\">Escanear para registrar</div>" +\n' +
    '          "</div></div>";\n' +
    '      }\n' +
    '      root.innerHTML = outL;\n' +
    '      if (sum) sum.textContent = ITEMS.length + " etiquetas térmicas (50×30 mm)";\n' +
    '      return;\n' +
    '    }\n' +
    '    if (ps) ps.textContent = "@page { size: letter portrait; margin: 7mm; }";\n' +
    '    var perPage = (mode === "grid-8") ? 8 : ((mode === "grid-20") ? 20 : 12);\n' +
    '    var totalPages = Math.ceil(ITEMS.length / perPage);\n' +
    '    var out = "";\n' +
    '    for (var p = 0; p < totalPages; p++) {\n' +
    '      var slice = ITEMS.slice(p * perPage, (p + 1) * perPage);\n' +
    '      out += "<div class=\\"print-sheet\\">";\n' +
    '      out += "<div class=\\"sheet-head\\"><span>Registros Unidad de Laboratorio · Hospital Regional de Talca</span><span>" + esc(SECTION_TITLE) + " · Hoja " + (p + 1) + " de " + totalPages + "</span></div>";\n' +
    '      out += "<div class=\\"sheet-grid\\">";\n' +
    '      for (var k = 0; k < slice.length; k++) {\n' +
    '        var c = slice[k];\n' +
    '        out += "<div class=\\"qr-card\\">" +\n' +
    '          "<img class=\\"qr-img\\" src=\\"" + esc(c.qr) + "\\" alt=\\"QR\\" />" +\n' +
    '          "<div class=\\"card-body\\">" +\n' +
    '            "<div class=\\"c-lab\\">Lab. Clínico HRT</div>" +\n' +
    '            "<div class=\\"c-cat\\">" + esc(c.category) + "</div>" +\n' +
    '            "<div class=\\"c-name\\">" + esc(c.details) + "</div>" +\n' +
    '            (c.details2 ? "<div class=\\"c-sub\\">" + esc(c.details2) + "</div>" : "") +\n' +
    '            "<div class=\\"c-foot\\">Escanear para registrar</div>" +\n' +
    '          "</div></div>";\n' +
    '      }\n' +
    '      out += "</div></div>";\n' +
    '    }\n' +
    '    root.innerHTML = out;\n' +
    '    if (sum) sum.textContent = ITEMS.length + " códigos QR · " + totalPages + (totalPages === 1 ? " hoja Carta/A4" : " hojas Carta/A4");\n' +
    '  }\n' +
    '  setLayout(CURRENT_LAYOUT);\n' +
    '<\/script>\n</body>\n</html>';

  w.document.open();
  w.document.write(html);
  w.document.close();
}

function printAllCurrentTabLabels50x30() {
  printAllCurrentTabSheet();
}

function printAllElimLabels50x30() {
  printAllCurrentTabSheet();
}

// ── Etiquetadoras ────────────────────────────────────────────

// ── Población de Modelos de Etiquetadoras ────────────────────
function populateEtiquetadoraModelDropdown() {
  const modelSelect = document.getElementById('edit-et-modelo');
  if (modelSelect && state.etiquetadoras) {
    const modelosUnicos = [...new Set(state.etiquetadoras.map(e => e.modelo).filter(Boolean))];
    modelSelect.innerHTML = modelosUnicos.map(m => `<option value="${m}">${m}</option>`).join('');
  }
}

// ── Buscador Interactivo de Etiquetadoras ────────────────────

// ── Buscador Interactivo de Etiquetadoras ────────────────────

function hideEtiquetadoraDropdown() {
  const dropdown = document.getElementById('etiquetadora-search-dropdown');
  if (dropdown) dropdown.style.display = 'none';
  if (window._etOnClickOutside) {
    document.removeEventListener('click', window._etOnClickOutside);
    window._etOnClickOutside = null;
  }
}

function renderEtiquetadoraDropdown(items) {
  const dropdown = document.getElementById('etiquetadora-search-dropdown');
  if (!dropdown) return;
  const list = items || state.etiquetadoras || [];
  
  if (list.length === 0) {
    dropdown.innerHTML = '<div style="padding:12px; color:var(--text-dim); font-size:13px; text-align:center;">No se encontraron etiquetadoras</div>';
    return;
  }
  
  dropdown.innerHTML = list.map(e => {
    const rawName = e.nombreReal || '';
    const safeNameAttr = (typeof escapeHtml === 'function') ? escapeHtml(rawName) : rawName.replace(/"/g, '&quot;');
    const safeNameText = (typeof escapeHtml === 'function') ? escapeHtml(rawName) : rawName;
    const safePiso = (typeof escapeHtml === 'function') ? escapeHtml(e.piso || '--') : (e.piso || '--');
    const safeUbi = (typeof escapeHtml === 'function') ? escapeHtml(e.ubicacion || '--') : (e.ubicacion || '--');
    const safeId = e.id ? ` <span style="font-size:11px; opacity:0.75;">(${typeof escapeHtml === 'function' ? escapeHtml(e.id) : e.id})</span>` : '';
    
    return `
      <div class="custom-dropdown-item" data-nombre="${safeNameAttr}" onclick="selectEtiquetadora(this.dataset.nombre)">
        <span style="font-weight: 700; font-size: 13.5px; color: var(--text-color);">${safeNameText}${safeId}</span>
        <span style="font-size: 11px; color: var(--text-dim);">📍 ${safePiso} — ${safeUbi}</span>
      </div>
    `;
  }).join('');
}

function showEtiquetadoraDropdown() {
  const dropdown = document.getElementById('etiquetadora-search-dropdown');
  if (!dropdown) return;
  dropdown.style.display = 'block';

  filterEtiquetadoras();

  if (window._etOnClickOutside) {
    document.removeEventListener('click', window._etOnClickOutside);
    window._etOnClickOutside = null;
  }
  window._etOnClickOutside = (event) => {
    const curInput = document.getElementById('etiquetadora-search-input');
    const curClearBtn = document.getElementById('btn-clear-et-search');
    if (dropdown && !dropdown.contains(event.target) && event.target !== curInput && event.target !== curClearBtn && (!curClearBtn || !curClearBtn.contains(event.target))) {
      hideEtiquetadoraDropdown();
    }
  };
  setTimeout(() => {
    if (window._etOnClickOutside) {
      document.addEventListener('click', window._etOnClickOutside);
    }
  }, 10);
}

function filterEtiquetadoras() {
  if (window._qrEtInterval) {
    clearInterval(window._qrEtInterval);
    window._qrEtInterval = null;
  }

  const input = document.getElementById('etiquetadora-search-input');
  const clearBtn = document.getElementById('btn-clear-et-search');
  if (!input) return;
  const rawQuery = input.value;
  const normQuery = rawQuery.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  
  if (rawQuery.trim()) {
    if (clearBtn) clearBtn.style.display = 'flex';
  } else {
    if (clearBtn) clearBtn.style.display = 'none';
  }

  const selectHidden = document.getElementById('etiquetadora-select');
  let isCurrentSelected = false;
  if (selectHidden && selectHidden.value) {
    const currentEt = (state.etiquetadoras || []).find(e => e.nombreReal === selectHidden.value);
    const expectedDisplay = currentEt ? `${currentEt.nombreReal} - ${currentEt.piso || ''} - ${currentEt.ubicacion || ''}`.trim() : selectHidden.value;
    if (rawQuery.trim() === expectedDisplay || rawQuery.trim() === (currentEt ? currentEt.nombreReal : selectHidden.value)) {
      isCurrentSelected = true;
    } else {
      selectHidden.value = '';
      const elInd = document.getElementById('etiquetadora-prefill-indicator');
      if (elInd) elInd.style.display = 'none';
      if (window.QR_PARAMS && window.QR_PARAMS.etiquetadora) {
        delete window.QR_PARAMS.etiquetadora;
      }
      onEtiquetadoraChange();
    }
  }
  
  const list = state.etiquetadoras || [];
  const tokens = normQuery.split(/[\s\-–—,.:]+/).filter(Boolean);

  const filtered = list.filter(e => {
    if (tokens.length === 0 || isCurrentSelected) return true;
    const name = (e.nombreReal || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const practico = (e.nombrePractico || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const piso = (e.piso || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const ubi = (e.ubicacion || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const id = (e.id || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const modelo = (e.modelo || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const fullText = `${name} ${practico} ${piso} ${ubi} ${id} ${modelo}`;

    return tokens.every(t => fullText.includes(t));
  });
  
  const dropdown = document.getElementById('etiquetadora-search-dropdown');
  if (dropdown) dropdown.style.display = 'block';
  renderEtiquetadoraDropdown(filtered);
}

function selectEtiquetadora(nombreReal) {
  const et = (state.etiquetadoras || []).find(e => e.nombreReal === nombreReal);
  if (!et) return;
  
  const displayText = `${et.nombreReal} - ${et.piso || ''} - ${et.ubicacion || ''}`;
  const input = document.getElementById('etiquetadora-search-input');
  if (input) input.value = displayText;
  const clearBtn = document.getElementById('btn-clear-et-search');
  if (clearBtn) clearBtn.style.display = 'flex';
  
  const selectHidden = document.getElementById('etiquetadora-select');
  if (selectHidden) selectHidden.value = nombreReal;
  
  hideEtiquetadoraDropdown();
  onEtiquetadoraChange();
}

function clearEtiquetadoraSearch(e) {
  if (e) {
    try {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    } catch(err){}
  }

  if (window._qrEtInterval) {
    clearInterval(window._qrEtInterval);
    window._qrEtInterval = null;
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
  } catch(err){}

  const input = document.getElementById('etiquetadora-search-input');
  if (input) input.value = '';
  const clearBtn = document.getElementById('btn-clear-et-search');
  if (clearBtn) clearBtn.style.display = 'none';
  
  const selectHidden = document.getElementById('etiquetadora-select');
  if (selectHidden) selectHidden.value = '';
  
  const elInd = document.getElementById('etiquetadora-prefill-indicator');
  if (elInd) elInd.style.display = 'none';

  hideEtiquetadoraDropdown();
  onEtiquetadoraChange();
}

function onEtiquetadoraChange() {
  const selectEl = document.getElementById('etiquetadora-select');
  const name = selectEl ? selectEl.value : '';
  const container = document.getElementById('etiquetadora-details-container');
  if (!container) return;
  if (!name) {
    container.style.display = 'none';
    return;
  }
  
  const et = (state.etiquetadoras || []).find(e => e.nombreReal === name);
  if (!et) {
    container.style.display = 'none';
    return;
  }
  
  // Actualizar campo de búsqueda y botón de borrar
  const input = document.getElementById('etiquetadora-search-input');
  if (input) input.value = `${et.nombreReal} - ${et.piso || ''} - ${et.ubicacion || ''}`;
  const clearBtn = document.getElementById('btn-clear-et-search');
  if (clearBtn) clearBtn.style.display = 'flex';
  
  // Rellenar Ficha Lectura
  const elId = document.getElementById('lbl-et-id'); if (elId) elId.textContent = et.id || '--';
  const elPr = document.getElementById('lbl-et-practico'); if (elPr) elPr.textContent = et.nombrePractico || '--';
  const elMo = document.getElementById('lbl-et-modelo'); if (elMo) elMo.textContent = et.modelo || '--';
  const elCo = document.getElementById('lbl-et-conexion'); if (elCo) elCo.textContent = et.tipoConexion || '--';
  const elIp = document.getElementById('lbl-et-ip'); if (elIp) elIp.textContent = et.direccionIp || '--';
  const elPi = document.getElementById('lbl-et-piso'); if (elPi) elPi.textContent = et.piso || '--';
  const elUb = document.getElementById('lbl-et-ubicacion'); if (elUb) elUb.textContent = et.ubicacion || '--';
  const elCm = document.getElementById('lbl-et-comentario'); if (elCm) elCm.textContent = et.comentario || '--';
  
  // Rellenar Formulario Edición
  document.getElementById('edit-et-id').value = et.id || '';
  document.getElementById('edit-et-practico').value = et.nombrePractico || '';
  document.getElementById('edit-et-modelo').value = et.modelo || '';
  document.getElementById('edit-et-conexion').value = et.tipoConexion || 'USB';
  document.getElementById('edit-et-ip').value = et.direccionIp || 'No aplica';
  document.getElementById('edit-et-piso').value = et.piso || '';
  document.getElementById('edit-et-ubicacion').value = et.ubicacion || '';
  document.getElementById('edit-et-comentario').value = et.comentario || '';
  document.getElementById('edit-et-password').value = '';
  
  onEditConexionChange(); // Asegurar estado del input IP
  
  // Mostrar contenedor y cargar bitácora
  container.style.display = '';
  document.getElementById('et-bitacora-fecha').value = today();
  document.getElementById('et-bitacora-accion').value = '';
  onBitacoraAccionChange();
  
  loadEtiquetadoraBitacora(name);
}

async function loadEtiquetadoraBitacora(name) {
  const loading = document.getElementById('et-bitacora-loading');
  const empty = document.getElementById('et-bitacora-history-empty');
  const list = document.getElementById('et-bitacora-history-list');
  
  loading.style.display = 'block';
  empty.style.display = 'none';
  list.style.display = 'none';
  
  try {
    const data = await apiGet({ action: 'getEtiquetadoraHistorial', etiquetadora: name });
    loading.style.display = 'none';
    if (!data || data.length === 0) {
      empty.style.display = 'block';
    } else {
      list.innerHTML = data.map(r => {
        let fechaFormateada = formatDDMMYYYY(r.fecha);
        return `
        <div style="padding:10px; border-bottom:1px solid rgba(255,255,255,0.04); font-size:13px; line-height:1.4;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:700;">
            <span style="color:var(--primary-color);">${r.accion}</span>
            <span style="color:var(--text-dim); font-size:11px;" title="${getNombreResponsable(r.responsable)}">📅 ${fechaFormateada} — 👤 ${getInicialesResponsable(r.responsable)}</span>
          </div>
          <div style="color:var(--text-color); font-weight:400; font-size:12.5px;">${r.descripcion}</div>
        </div>
      `;
      }).join('');
      list.style.display = 'block';
    }
  } catch (e) {
    loading.style.display = 'none';
    empty.textContent = 'Error cargando historial.';
    empty.style.display = 'block';
  }
}

function toggleEditEtiquetadora() {
  const view = document.getElementById('etiquetadora-view-panel');
  const form = document.getElementById('form-etiquetadora-master');
  const isEditing = form.style.display === '';
  
  if (isEditing) {
    form.style.display = 'none';
    view.style.display = '';
    document.getElementById('btn-edit-etiquetadora').textContent = '✏️ Modificar Parámetros';
  } else {
    view.style.display = 'none';
    form.style.display = '';
    document.getElementById('edit-et-password').value = '';
    document.getElementById('btn-edit-etiquetadora').textContent = '👁️ Ver Parámetros';
  }
}

function onEditConexionChange() {
  const type = document.getElementById('edit-et-conexion').value;
  const ipInput = document.getElementById('edit-et-ip');
  if (type === 'USB') {
    ipInput.value = 'No aplica';
    ipInput.disabled = true;
    ipInput.style.opacity = '0.5';
  } else {
    ipInput.disabled = false;
    ipInput.style.opacity = '1';
    if (ipInput.value === 'No aplica') {
      ipInput.value = '';
    }
  }
}

async function saveEtiquetadoraMaster(e) {
  e.preventDefault();
  const name = document.getElementById('etiquetadora-select').value;
  const password = document.getElementById('edit-et-password').value;
  
  const et = state.etiquetadoras.find(x => x.nombreReal === name);
  const oldPractico = et ? (et.nombrePractico || '') : '';
  const newPractico = document.getElementById('edit-et-practico').value.trim();
  
  let responsable = '';
  if (oldPractico !== newPractico) {
    responsable = prompt('Se detectó un cambio en el Nombre Práctico.\nPor favor, ingrese sus iniciales o usuario responsable:');
    if (!responsable) {
      showToast('Modificación cancelada. Se requiere usuario responsable.', 'error');
      return;
    }
  }
  
  const spinner = document.getElementById('spinner-save-et-master');
  const btnText = document.getElementById('btn-save-et-master-text');
  
  spinner.classList.add('visible');
  btnText.style.display = 'none';
  
  const payload = {
    action: 'updateEtiquetadoraMaestro',
    nombreReal: name,
    id: document.getElementById('edit-et-id').value,
    nombrePractico: document.getElementById('edit-et-practico').value,
    modelo: document.getElementById('edit-et-modelo').value,
    tipoConexion: document.getElementById('edit-et-conexion').value,
    direccionIp: document.getElementById('edit-et-ip').value,
    piso: document.getElementById('edit-et-piso').value,
    ubicacion: document.getElementById('edit-et-ubicacion').value,
    comentario: document.getElementById('edit-et-comentario').value,
    password: password,
    responsable: responsable
  };
  
  try {
    const res = await apiPost(payload);
    spinner.classList.remove('visible');
    btnText.style.display = '';
    
    if (res.success) {
      showToast('Ficha técnica actualizada correctamente ✓', 'success');
      addDatalistOption('list-et-comentario', payload.comentario);
      
      // Actualizar localmente el estado
      const index = state.etiquetadoras.findIndex(x => x.nombreReal === name);
      if (index !== -1) {
        state.etiquetadoras[index] = {
          nombreReal: payload.nombreReal,
          id: payload.id,
          nombrePractico: payload.nombrePractico,
          modelo: payload.modelo,
          tipoConexion: payload.tipoConexion,
          direccionIp: payload.direccionIp,
          piso: payload.piso,
          ubicacion: payload.ubicacion,
          comentario: payload.comentario
        };
      }
      
      populateEtiquetadoraModelDropdown();
      onEtiquetadoraChange();
      toggleEditEtiquetadora();
    } else {
      showToast(res.error || 'Error al actualizar ficha técnica.', 'error');
    }
  } catch (err) {
    spinner.classList.remove('visible');
    btnText.style.display = '';
    showToast('Error de conexión con el servidor.', 'error');
  }
}

function onBitacoraAccionChange() {
  const val = document.getElementById('et-bitacora-accion').value;
  const descGroup = document.getElementById('et-bitacora-desc-group');
  const descInput = document.getElementById('et-bitacora-desc');
  
  if (val === 'Cambio de papel') {
    descGroup.style.display = 'none';
    descInput.required = false;
    descInput.value = 'Recambio de papel realizado';
  } else if (val) {
    descGroup.style.display = '';
    descInput.required = true;
    if (descInput.value === 'Recambio de papel realizado') {
      descInput.value = '';
    }
  } else {
    descGroup.style.display = 'none';
    descInput.required = false;
    descInput.value = '';
  }
}

async function saveEtiquetadoraBitacora(e) {
  e.preventDefault();
  const name = document.getElementById('etiquetadora-select').value;
  const respInput = document.getElementById('et-bitacora-responsable');
  const resp = respInput.value.trim().toUpperCase();
  
  if (!resp) {
    showToast('Debe ingresar las iniciales del responsable.', 'error');
    return;
  }
  if (!(await ensureResponsableRegistered(resp))) return;
  
  const spinner = document.getElementById('spinner-save-et-bitacora');
  const btnText = document.getElementById('btn-save-et-bitacora-text');
  
  spinner.classList.add('visible');
  btnText.style.display = 'none';
  
  const payload = {
    action: 'saveEtiquetadoraRegistro',
    etiquetadora: name,
    fecha: document.getElementById('et-bitacora-fecha').value,
    accion: document.getElementById('et-bitacora-accion').value,
    descripcion: document.getElementById('et-bitacora-desc').value,
    responsable: resp
  };
  
  try {
    const res = await apiPost(payload);
    spinner.classList.remove('visible');
    btnText.style.display = '';
    
    if (res.success) {
      showToast('Registro guardado en bitácora correctamente ✓', 'success');
      addDatalistOption('list-et-bitacora-desc', payload.descripcion);
      
      // Limpiar campos de bitacora (excepto fecha)
      document.getElementById('et-bitacora-accion').value = '';
      document.getElementById('et-bitacora-desc').value = '';
      respInput.value = '';
      onBitacoraAccionChange();
      
      // Recargar historial
      loadEtiquetadoraBitacora(name);
    } else {
      showToast(res.error || 'Error al guardar en bitácora.', 'error');
    }
  } catch (err) {
    spinner.classList.remove('visible');
    btnText.style.display = '';
    showToast('Error de conexión con el servidor.', 'error');
  }
}

// Init
async function init(){
  enforceMaxDateInputs();
  document.addEventListener('change', function(e) {
    if (e.target && e.target.type === 'date') {
      validateDateInputNotFuture(e.target);
    }
  });

  const elTermo = document.getElementById('termo-fecha'); if (elTermo) elTermo.value = today();
  const elCent = document.getElementById('cent-fecha'); if (elCent) elCent.value = today();
  const elMeson = document.getElementById('meson-fecha'); if (elMeson) elMeson.value = today();
  const elRefri = document.getElementById('refri-fecha'); if (elRefri) elRefri.value = today();
  const elLimpRefri = document.getElementById('limp-refri-fecha'); if (elLimpRefri) elLimpRefri.value = today();
  const elConduct = document.getElementById('conduct-fecha'); if (elConduct) elConduct.value = today();
  const elBitacora = document.getElementById('et-bitacora-fecha'); if (elBitacora) elBitacora.value = today();
  const elCobas = document.getElementById('cobas-fecha'); if (elCobas) elCobas.value = today();
  const elHema = document.getElementById('hema-fecha'); if (elHema) elHema.value = today();
  const elTecEsp = document.getElementById('tecesp-fecha'); if (elTecEsp) elTecEsp.value = today();
  const elDxh = document.getElementById('dxh-fecha'); if (elDxh) elDxh.value = today();
  const elRfBit = document.getElementById('rf-bit-fecha'); if (elRfBit) elRfBit.value = today();

  try { autoSetAmPm(); } catch(e){}
  try { updateInfoCentrifuga(); } catch(e){}
  try { updateInfoLimpRefri(); } catch(e){}
  try { initCobasChecklist(); } catch(e){}
  try {
    const cobasEqSel = document.getElementById('cobas-equipo');
    if (cobasEqSel && !cobasEqSel._precheckBound) {
      cobasEqSel._precheckBound = true;
      cobasEqSel.addEventListener('change', () => {
        if (cobasEqSel.value) autoPrecheckCobasDiaria(false);
      });
    }
  } catch(e){}
  try { initMantencionAreaUI('hematologia'); } catch(e){}
  try { initMantencionAreaUI('tec-especiales'); } catch(e){}
  try { initDashSelectors(); } catch(e){}

  // 1. Procesar parámetros de URL / QR de inmediato (0 ms) para navegar a la sección requerida sin esperar la red
  try { checkUrlParams(); } catch(e){}

  // 2. Cargar maestros (0 ms instantáneo si viene inyectado del servidor)
  await loadMaestros();
  enforceMaxDateInputs();
  // Re-evaluar parámetros QR para enlazar chips/selects recién poblados
  try { checkUrlParams(); } catch(e){}

  // 3. Cargar Dashboard solo si el usuario permanece en dashboard (no fue redirigido por QR)
  const activeSecEl = document.querySelector('.section.active');
  const isDashboard = !activeSecEl || activeSecEl.id === 'section-dashboard';
  if (isDashboard) {
    loadDashboard();
  }
}

// ── DxH 900 Urgencias ─────────────────────────────────────────

async function loadDxH900HistorialForm() {
  document.getElementById('dxh-fecha').value = today();
  const loading = document.getElementById('dxh-loading');
  const empty = document.getElementById('dxh-history-empty');
  const list = document.getElementById('dxh-history-list');
  
  loading.style.display = 'block';
  empty.style.display = 'none';
  list.style.display = 'none';
  
  try {
    const data = await apiGet({ action: 'getDxH900Historial' });
    loading.style.display = 'none';
    if (!data || data.length === 0) {
      empty.style.display = 'block';
    } else {
      list.innerHTML = data.map(r => {
        let fechaFormateada = formatDDMMYYYY(r.fecha);
        return `
        <div style="padding:10px; border-bottom:1px solid rgba(255,255,255,0.04); font-size:13px; line-height:1.4;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:700;">
            <span style="color:var(--primary-color);">🔧 Especialista: ${r.especialista}</span>
            <span style="color:var(--text-dim); font-size:11px;" title="${getNombreResponsable(r.usuario_responsable)}">📅 ${fechaFormateada} — 👤 ${getInicialesResponsable(r.usuario_responsable)}</span>
          </div>
          <div style="color:var(--text-color); font-weight:400; font-size:12.5px;">${r.descripcion}</div>
        </div>
      `;
      }).join('');
      list.style.display = 'block';
    }
  } catch (e) {
    loading.style.display = 'none';
    empty.textContent = 'Error cargando historial.';
    empty.style.display = 'block';
  }
}

async function saveDxH900RegistroForm(e) {
  e.preventDefault();
  const respInput = document.getElementById('dxh-usuario');
  const espInput = document.getElementById('dxh-especialista');
  const descInput = document.getElementById('dxh-descripcion');
  const respVal = respInput.value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  
  const spinner = document.getElementById('spinner-dxh');
  const btnText = document.getElementById('btn-dxh-text');
  
  spinner.classList.add('visible');
  btnText.style.display = 'none';
  
  const payload = {
    action: 'saveDxH900Registro',
    fecha: document.getElementById('dxh-fecha').value,
    usuario_responsable: respInput.value.trim(),
    especialista: espInput.value.trim(),
    descripcion: descInput.value.trim()
  };
  
  try {
    const res = await apiPost(payload);
    spinner.classList.remove('visible');
    btnText.style.display = '';
    
    if (res.success) {
      showToast('Registro guardado y correo enviado ✓', 'success');
      
      // Limpiar campos (excepto fecha)
      respInput.value = '';
      espInput.value = '';
      descInput.value = '';
      
      // Recargar historial
      loadDxH900HistorialForm();
    } else {
      showToast(res.error || 'Error al guardar registro.', 'error');
    }
  } catch (err) {
    spinner.classList.remove('visible');
    btnText.style.display = '';
    showToast('Error de conexión con el servidor.', 'error');
  }
}

// ── Eliminación de Muestras ──────────────────────────────────

function parseAlmacenamientoToOffset(almacenamiento) {
  if (!almacenamiento) return null;
  const str = almacenamiento.toLowerCase();
  if (str.includes('mes')) {
    const m = str.match(/(\d+)\s*mes/);
    return { meses: m ? parseInt(m[1], 10) : 1 };
  }
  if (str.includes('semana')) {
    const m = str.match(/(\d+)\s*semana/);
    const semanas = m ? parseInt(m[1], 10) : 1;
    return { dias: semanas * 7 };
  }
  if (str.includes('hora')) {
    const m = str.match(/(\d+)\s*hora/);
    const horas = m ? parseInt(m[1], 10) : 24;
    return { dias: Math.max(1, Math.round(horas / 24)) };
  }
  if (str.includes('día') || str.includes('dia')) {
    const m = str.match(/(\d+)\s*d[íi]a/);
    return { dias: m ? parseInt(m[1], 10) : 1 };
  }
  return null;
}

function calcularFechaCorte(fechaBaseStr, sectorDef) {
  if (!fechaBaseStr || !sectorDef) return '';
  const parts = fechaBaseStr.split('-').map(Number);
  if (parts.length !== 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) return '';
  
  let offset = null;
  if (typeof sectorDef === 'object') {
    if (sectorDef.meses || sectorDef.dias) {
      offset = { meses: sectorDef.meses || 0, dias: sectorDef.dias || 0 };
    } else if (sectorDef.almacenamiento) {
      offset = parseAlmacenamientoToOffset(sectorDef.almacenamiento);
    }
  } else if (typeof sectorDef === 'string') {
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    const found = sectorList.find(s => s.nombre === sectorDef);
    if (found) {
      offset = { meses: found.meses || 0, dias: found.dias || 0 };
      if (!offset.meses && !offset.dias && found.almacenamiento) {
        offset = parseAlmacenamientoToOffset(found.almacenamiento);
      }
    } else {
      offset = parseAlmacenamientoToOffset(sectorDef);
    }
  }

  if (!offset) return '';

  // Use noon (12:00) to be completely immune to DST midnight transitions
  const dt = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  if (offset.meses) {
    const origDay = dt.getDate();
    dt.setMonth(dt.getMonth() - offset.meses);
    if (dt.getDate() !== origDay) {
      dt.setDate(0); // overflow correction
    }
  }
  if (offset.dias) {
    dt.setDate(dt.getDate() - offset.dias);
  }

  const resY = dt.getFullYear();
  const resM = String(dt.getMonth() + 1).padStart(2, '0');
  const resD = String(dt.getDate()).padStart(2, '0');
  return `${resY}-${resM}-${resD}`;
}

function updateMuestrasEliminadasText() {
  const cutoffInput = document.getElementById('elim-fecha-corte');
  const textInput = document.getElementById('elim-muestras-texto');
  if (!cutoffInput || !textInput) return;
  const cutoff = cutoffInput.value;
  if (!cutoff) {
    textInput.value = '';
    return;
  }
  const parts = cutoff.split('-');
  if (parts.length === 3) {
    const yearShort = parts[0].substring(2);
    const formatted = `${parts[2]}/${parts[1]}/${yearShort}`;
    textInput.value = `Se eliminan muestras anteriores al ${formatted}`;
  }
}

function onElimSectorChange() {
  const sectorSel = document.getElementById('elim-sector');
  const infoEl = document.getElementById('elim-almacenamiento-info');
  const descEl = document.getElementById('elim-almacenamiento-desc');
  const fechaInput = document.getElementById('elim-fecha');
  const corteInput = document.getElementById('elim-fecha-corte');
  const textInput = document.getElementById('elim-muestras-texto');
  
  if (!sectorSel) return;
  const val = sectorSel.value;
  if (!val) {
    if (infoEl) infoEl.style.display = 'none';
    if (descEl) descEl.textContent = '';
    if (corteInput) corteInput.value = '';
    if (textInput) textInput.value = '';
    if (typeof checkDuplicateElimMuestras === 'function') {
      checkDuplicateElimMuestras();
    }
    return;
  }

  const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
  const found = sectorList.find(s => s.nombre === val);

  if (found) {
    if (infoEl && descEl) {
      descEl.textContent = found.almacenamiento + (found.nota ? ` (${found.nota})` : '');
      infoEl.style.display = 'block';
    }
    const fechaBase = (fechaInput && fechaInput.value) ? fechaInput.value : today();
    const proposedCutoff = calcularFechaCorte(fechaBase, found);
    if (corteInput && proposedCutoff) {
      corteInput.value = proposedCutoff;
      updateMuestrasEliminadasText();
    }
  } else {
    if (infoEl) infoEl.style.display = 'none';
  }

  if (typeof checkDuplicateElimMuestras === 'function') {
    checkDuplicateElimMuestras();
  }
}

function onElimFechaChange() {
  const sectorSel = document.getElementById('elim-sector');
  const corteInput = document.getElementById('elim-fecha-corte');
  const fechaInput = document.getElementById('elim-fecha');
  if (sectorSel && sectorSel.value) {
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    const found = sectorList.find(s => s.nombre === sectorSel.value);
    if (found && fechaInput && fechaInput.value) {
      const proposedCutoff = calcularFechaCorte(fechaInput.value, found);
      if (corteInput && proposedCutoff) {
        corteInput.value = proposedCutoff;
        updateMuestrasEliminadasText();
      }
    }
  }
  if (typeof checkDuplicateElimMuestras === 'function') {
    checkDuplicateElimMuestras();
  }
}

async function loadElimMuestrasHistorialForm() {
  const sectorSel = document.getElementById('elim-sector');
  if (sectorSel && sectorSel.options.length <= 1) {
    const sectorList = (state.elimSectores && state.elimSectores.length) ? state.elimSectores : ELIM_SECTORES_DEF;
    const currentVal = sectorSel.value;
    sectorSel.innerHTML = '<option value="">— Seleccionar Sector —</option>' + sectorList.map(s => `<option value="${escapeHtml(s.nombre)}">${escapeHtml(s.nombre)}</option>`).join('');
    if (currentVal) sectorSel.value = currentVal;
  }

  if (document.getElementById('elim-fecha') && !document.getElementById('elim-fecha').value) {
    document.getElementById('elim-fecha').value = today();
  }

  if (sectorSel && sectorSel.value) {
    onElimSectorChange();
  } else if (document.getElementById('elim-fecha-corte')) {
    if (!document.getElementById('elim-fecha-corte').value) {
      document.getElementById('elim-fecha-corte').value = today();
    }
    updateMuestrasEliminadasText();
  }
  
  const loading = document.getElementById('elim-loading');
  const empty = document.getElementById('elim-history-empty');
  const list = document.getElementById('elim-history-list');
  if (!loading || !empty || !list) return;
  
  loading.style.display = 'block';
  empty.style.display = 'none';
  list.style.display = 'none';
  
  try {
    const mes = state.dashMes || (new Date().getMonth() + 1);
    const anio = state.dashAnio || new Date().getFullYear();
    let regs = state.dashData;
    if (!regs || !regs.elimMuestras) {
      if (typeof fetchRegistrosForMonth === 'function') {
        regs = await fetchRegistrosForMonth(mes, anio);
      } else {
        regs = await apiGet({ action: 'getRegistros', mes: mes, anio: anio });
      }
    }
    loading.style.display = 'none';
    const data = (regs && regs.elimMuestras) ? regs.elimMuestras : [];
    if (!data || data.length === 0) {
      empty.style.display = 'block';
    } else {
      list.innerHTML = data.map(r => `
        <div style="padding:10px; border-bottom:1px solid rgba(255,255,255,0.04); font-size:13px; line-height:1.4;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-weight:700;">
            <span style="color:var(--primary-color);">🗑️ ${r.sector ? `<strong>${escapeHtml(r.sector)}</strong>: ` : ''}${escapeHtml(r.muestras_eliminadas)}</span>
            <span style="color:var(--text-dim); font-size:11px;" title="${getNombreResponsable(r.responsable)}">📅 ${r.fecha} — 👤 ${getInicialesResponsable(r.responsable)}</span>
          </div>
          ${r.revisado_por ? `<div style="font-size:11px; color:#10B981; margin-top:2px;">✓ Revisado por ${getInicialesResponsable(r.revisado_por)} (${r.fecha_revision})</div>` : ''}
        </div>
      `).join('');
      list.style.display = 'block';
    }
  } catch (e) {
    loading.style.display = 'none';
    empty.textContent = 'Error cargando historial.';
    empty.style.display = 'block';
  }
}

async function saveElimMuestrasForm(e) {
  e.preventDefault();
  updateMuestrasEliminadasText();
  const respInput = document.getElementById('elim-responsable');
  const sectorInput = document.getElementById('elim-sector');
  const textInput = document.getElementById('elim-muestras-texto');
  const fechaInput = document.getElementById('elim-fecha');
  
  const respVal = respInput.value.trim().toUpperCase();
  if (!respVal) {
    showToast('El responsable es obligatorio.', 'error');
    return;
  }
  if (!(await ensureResponsableRegistered(respVal))) return;

  const sectorVal = sectorInput ? sectorInput.value.trim() : '';
  if (!sectorVal) {
    showToast('Debe seleccionar un sector / tipo de muestra.', 'error');
    return;
  }

  if (!textInput.value.trim()) {
    showToast('Debe seleccionar una fecha corte de muestras.', 'error');
    return;
  }

  const corteInput = document.getElementById('elim-fecha-corte');
  if (corteInput && fechaInput && corteInput.value && fechaInput.value && corteInput.value > fechaInput.value) {
    showToast('La fecha de corte no puede ser posterior a la fecha de eliminación.', 'error');
    return;
  }

  const spinner = document.getElementById('spinner-elim');
  const btnText = document.getElementById('btn-elim-text');
  if (spinner) spinner.classList.add('visible');
  if (btnText) btnText.style.display = 'none';

  let dup = null;
  try { dup = await checkDuplicateElimMuestras(); } catch(e){}
  if (dup) {
    if (spinner) spinner.classList.remove('visible');
    if (btnText) btnText.style.display = '';
    const confirmed = await showDuplicateConfirmModal(dup);
    if (!confirmed) return;
    if (spinner) spinner.classList.add('visible');
    if (btnText) btnText.style.display = 'none';
  }
  
  const payload = {
    action: 'saveElimMuestras',
    fecha: fechaInput.value,
    sector: sectorVal,
    responsable: respVal,
    muestras_eliminadas: textInput.value.trim()
  };
  
  try {
    const res = await apiPost(payload);
    if (spinner) spinner.classList.remove('visible');
    if (btnText) btnText.style.display = '';
    
    if (res.success) {
      showToast('Registro de eliminación guardado con éxito ✓', 'success');
      respInput.value = '';
      
      const prefillIndicator = document.getElementById('elim-sector-prefill-indicator');
      const isPrefilled = prefillIndicator && prefillIndicator.style.display !== 'none';
      if (!isPrefilled) {
        if (sectorInput) sectorInput.value = '';
        if (corteInput) corteInput.value = '';
        if (textInput) textInput.value = '';
        const infoEl = document.getElementById('elim-almacenamiento-info');
        if (infoEl) infoEl.style.display = 'none';
      } else {
        onElimSectorChange();
      }

      clearRecordsMonthCache();
      loadElimMuestrasHistorialForm();
      checkDuplicateElimMuestras();
    } else {
      showToast(res.error || 'Error al guardar el registro.', 'error');
    }
  } catch (err) {
    if (spinner) spinner.classList.remove('visible');
    if (btnText) btnText.style.display = '';
    showToast('Error de conexión con el servidor.', 'error');
  }
}

// ══ COMPROBACIÓN DE REGISTROS DUPLICADOS ═════════════════════════════════════

function showDuplicateConfirmModal(dupInfo) {
  return new Promise((resolve) => {
    const modal = document.getElementById('modal-duplicate-confirm');
    const overlay = document.getElementById('modal-overlay');
    const bodyEl = document.getElementById('dup-confirm-body');
    const btnConfirm = document.getElementById('btn-dup-confirm-yes');
    const btnCancel = document.getElementById('btn-dup-confirm-no');

    if (!modal || !overlay || !bodyEl) {
      resolve(confirm(dupInfo.message || '¿Está seguro que desea continuar?'));
      return;
    }

    let detailsHtml = '';
    if (dupInfo.existing) {
      detailsHtml = `
        <div class="dup-detail-card">
          <div class="dup-detail-row">
            <span class="dup-detail-label">👤 Responsable previo:</span>
            <span class="dup-detail-val">"${dupInfo.existing.responsable || 'Desconocido'}"</span>
          </div>
          ${dupInfo.existing.area ? `
          <div class="dup-detail-row">
            <span class="dup-detail-label">📍 Área:</span>
            <span class="dup-detail-val">${dupInfo.existing.area}</span>
          </div>` : ''}
          ${dupInfo.existing.turno ? `
          <div class="dup-detail-row">
            <span class="dup-detail-label">🕒 Turno:</span>
            <span class="dup-detail-val">${dupInfo.existing.turno}</span>
          </div>` : ''}
        </div>
      `;
    } else if (dupInfo.duplicates && dupInfo.duplicates.length > 0) {
      const listItems = dupInfo.duplicates.map(d => `
        <div class="dup-item-badge">
          <span class="dup-item-name">📌 ${d.name}${d.tipo ? ` [${d.tipo}]` : ''}</span>
          <span class="dup-item-resp">Ingresado por <strong>"${d.resp}"</strong></span>
        </div>
      `).join('');
      detailsHtml = `<div class="dup-items-list">${listItems}</div>`;
    }

    let mainText = dupInfo.cleanMessage || dupInfo.message || 'Ya existe un registro realizado para esta fecha.';
    mainText = mainText.replace(/\n\n¿Está seguro que desea continuar\?/gi, '').trim();
    const formattedMainText = mainText.replace(/\n/g, '<br>');

    bodyEl.innerHTML = `
      <div class="dup-modal-msg">
        ${formattedMainText}
      </div>
      ${detailsHtml}
      <div class="dup-modal-question">
        ¿Desea ingresar el registro de todas formas?
      </div>
    `;

    document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
    modal.style.display = 'block';
    overlay.classList.add('active');

    const cleanup = () => {
      overlay.classList.remove('active');
      modal.style.display = 'none';
      btnConfirm.removeEventListener('click', onYes);
      btnCancel.removeEventListener('click', onNo);
    };

    const onYes = () => {
      cleanup();
      resolve(true);
    };

    const onNo = () => {
      cleanup();
      resolve(false);
    };

    btnConfirm.addEventListener('click', onYes);
    btnCancel.addEventListener('click', onNo);
  });
}

async function getRegistrosForMonth(mes, anio) {
  mes = parseInt(mes);
  anio = parseInt(anio);
  const cacheKey = `${mes}-${anio}`;

  if (state.dashData && state.dashMes === mes && state.dashAnio === anio) {
    return state.dashData;
  }
  if (state.dashCache && state.dashCache.key === cacheKey && state.dashCache.data) {
    return state.dashCache.data;
  }
  if (!state.recordsMonthCache) state.recordsMonthCache = {};
  if (state.recordsMonthCache[cacheKey]) {
    return state.recordsMonthCache[cacheKey];
  }

  try {
    const reg = await apiGet({ action: 'getRegistros', mes: mes, anio: anio });
    state.recordsMonthCache[cacheKey] = reg;
    if (mes === state.dashMes && anio === state.dashAnio) {
      state.dashData = reg;
    }
    return reg;
  } catch (e) {
    console.error('Error fetching registros:', e);
    return null;
  }
}

function clearRecordsMonthCache(mes, anio) {
  state.dashCache = null;
  if (!mes || !anio || (parseInt(mes, 10) === state.dashMes && parseInt(anio, 10) === state.dashAnio)) {
    state.dashData = null;
  }
  if (state.recordsMonthCache) {
    if (mes && anio) {
      delete state.recordsMonthCache[`${parseInt(mes, 10)}-${parseInt(anio, 10)}`];
    } else {
      state.recordsMonthCache = {};
    }
  }
  try {
    if (mes && anio) {
      sessionStorage.removeItem(`dashCache_${parseInt(mes, 10)}-${parseInt(anio, 10)}`);
    } else {
      const keysToRemove = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.indexOf('dashCache_') === 0) keysToRemove.push(k);
      }
      keysToRemove.forEach(k => sessionStorage.removeItem(k));
    }
  } catch (e) {}
}

// 1. Check Ambient (Termo)
async function checkDuplicateTermo() {
  const alertEl = document.getElementById('alert-duplicate-termo');
  if (!alertEl) return null;

  const fechaVal = document.getElementById('termo-fecha') ? document.getElementById('termo-fecha').value : today();
  const areaVal = document.getElementById('termo-area') ? document.getElementById('termo-area').value : '';
  const ampmVal = state.ampm || (new Date().getHours() < 12 ? 'AM' : 'PM');

  if (!areaVal || !fechaVal) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }

  const parts = fechaVal.split('-');
  const dia = parseInt(parts[2]);
  const mes = parseInt(parts[1]);
  const anio = parseInt(parts[0]);

  const targetTurnos = ampmVal === 'AM' ? ['AM', 'Mañana'] : ['PM', 'Tarde'];

  if (typeof recentTermoCache !== 'undefined' && Array.isArray(recentTermoCache) && recentTermoCache.length > 0) {
    const foundRecent = recentTermoCache.find(r =>
      parseInt(r.dia) === dia &&
      parseInt(r.mes) === mes &&
      parseInt(r.anio) === anio &&
      String(r.area || '').trim().toLowerCase() === String(areaVal || '').trim().toLowerCase() &&
      targetTurnos.some(t => String(r.turno || '').trim().toUpperCase() === t.toUpperCase())
    );
    if (foundRecent) {
      const respUser = foundRecent.responsable || 'Desconocido';
      const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
      const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Registro para el área <strong>${areaVal}</strong> (${ampmVal}) del <strong>${fechaFmt}</strong> ya realizado por <strong>"${respUser}"</strong>.<br>¿Está seguro que desea continuar?`;
      alertEl.innerHTML = htmlMsg;
      alertEl.classList.add('visible');
      alertEl.style.display = 'block';
      return {
        existing: foundRecent,
        cleanMessage: `Se detectó un registro previo de temperatura y humedad para la fecha <strong>${fechaFmt}</strong>:`,
        message: `El registro de Temperatura Ambiental para el área "${areaVal}" en el turno ${ampmVal} del día ${fechaFmt} ya fue ingresado por "${respUser}".`
      };
    }
  }

  const regs = await getRegistrosForMonth(mes, anio);
  if (!regs || !regs.termo) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    return null;
  }

  const existing = regs.termo.find(r => 
    parseInt(r.dia) === dia &&
    parseInt(r.mes) === mes &&
    parseInt(r.anio) === anio &&
    String(r.area || '').trim().toLowerCase() === String(areaVal || '').trim().toLowerCase() &&
    targetTurnos.some(t => String(r.turno || '').trim().toUpperCase() === t.toUpperCase())
  );

  if (existing) {
    const respUser = existing.responsable || 'Desconocido';
    const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
    const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Registro para el área <strong>${areaVal}</strong> (${ampmVal}) del <strong>${fechaFmt}</strong> ya realizado por <strong>"${respUser}"</strong>.<br>¿Está seguro que desea continuar?`;
    alertEl.innerHTML = htmlMsg;
    alertEl.classList.add('visible');
    alertEl.style.display = 'block';
    return {
      existing,
      cleanMessage: `Se detectó un registro previo de temperatura y humedad para la fecha <strong>${fechaFmt}</strong>:`,
      message: `El registro de Temperatura Ambiental para el área "${areaVal}" en el turno ${ampmVal} del día ${fechaFmt} ya fue ingresado por "${respUser}".`
    };
  } else {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }
}

// 2. Check Centrífugas
async function checkDuplicateCentrifugas() {
  const alertEl = document.getElementById('alert-duplicate-cent');
  if (!alertEl) return null;

  const fechaVal = document.getElementById('cent-fecha') ? document.getElementById('cent-fecha').value : today();
  const tipoVal = document.getElementById('cent-tipo') ? document.getElementById('cent-tipo').value : 'Diaria';
  const selChips = getSelectedChips('cent-chips');

  if (!selChips.length || !fechaVal) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }

  const parts = fechaVal.split('-');
  const dia = parseInt(parts[2]);
  const mes = parseInt(parts[1]);
  const anio = parseInt(parts[0]);

  if (typeof recentCentrifugasCache !== 'undefined' && Array.isArray(recentCentrifugasCache) && recentCentrifugasCache.length > 0) {
    const duplicates = [];
    const currentTipo = String(tipoVal || 'Diaria').trim().toLowerCase();
    selChips.forEach(chipName => {
      const found = recentCentrifugasCache.find(r => {
        if (parseInt(r.dia) !== dia || parseInt(r.mes) !== mes || parseInt(r.anio) !== anio) return false;
        if (String(r.centrifuga || '').trim().toLowerCase() !== String(chipName || '').trim().toLowerCase()) return false;
        const rTipo = String(r.tipo_mantencion || 'Diaria').trim().toLowerCase();
        if (currentTipo === 'diaria') return rTipo === 'diaria' || rTipo === 'semanal';
        if (currentTipo === 'semanal') return rTipo === 'semanal';
        return rTipo === currentTipo;
      });
      if (found) {
        duplicates.push({ 
          name: chipName, 
          resp: found.responsable || 'Desconocido',
          tipo: found.tipo_mantencion || 'Diaria'
        });
      }
    });
    if (duplicates.length > 0) {
      const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
      const dupListStr = duplicates.map(d => `<strong>${d.name}</strong> [${d.tipo}] (por <strong>"${d.resp}"</strong>)`).join(', ');
      const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Se detectó registro previo del <strong>${fechaFmt}</strong>: ${dupListStr}.<br>¿Está seguro que desea continuar?`;
      alertEl.innerHTML = htmlMsg;
      alertEl.classList.add('visible');
      alertEl.style.display = 'block';
      return {
        duplicates,
        cleanMessage: `Se detectó registro previo de mantenimiento de centrífuga para la fecha <strong>${fechaFmt}</strong>:`,
        message: `Centrífuga(s) ya registradas hoy: ${duplicates.map(d=>d.name).join(', ')}.`
      };
    }
  }

  const regs = await getRegistrosForMonth(mes, anio);
  if (!regs || !regs.centrifugas) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    return null;
  }

  const duplicates = [];
  const currentTipo = String(tipoVal || 'Diaria').trim().toLowerCase();

  selChips.forEach(chipName => {
    const found = regs.centrifugas.find(r => {
      if (parseInt(r.dia) !== dia || parseInt(r.mes) !== mes || parseInt(r.anio) !== anio) return false;
      if (String(r.centrifuga || '').trim().toLowerCase() !== String(chipName || '').trim().toLowerCase()) return false;
      
      const rTipo = String(r.tipo_mantencion || 'Diaria').trim().toLowerCase();
      if (currentTipo === 'diaria') {
        return rTipo === 'diaria' || rTipo === 'semanal';
      } else if (currentTipo === 'semanal') {
        return rTipo === 'semanal';
      } else {
        return rTipo === currentTipo;
      }
    });
    if (found) {
      duplicates.push({ 
        name: chipName, 
        resp: found.responsable || 'Desconocido',
        tipo: found.tipo_mantencion || 'Diaria'
      });
    }
  });

  if (duplicates.length > 0) {
    const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
    const dupListStr = duplicates.map(d => `<strong>${d.name}</strong> [${d.tipo}] (por <strong>"${d.resp}"</strong>)`).join(', ');
    const cant = duplicates.length;

    const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Se detectó registro previo del <strong>${fechaFmt}</strong>: ${dupListStr}.<br>¿Está seguro que desea continuar?`;
    alertEl.innerHTML = htmlMsg;
    alertEl.classList.add('visible');
    alertEl.style.display = 'block';

    return {
      duplicates,
      cleanMessage: cant > 1 
        ? `Se detectaron registros de mantención previa para la fecha <strong>${fechaFmt}</strong>:` 
        : `Se detectó un registro de mantención previa para la fecha <strong>${fechaFmt}</strong>:`,
      message: `Ya existe registro de mantención para el día ${fechaFmt}.`
    };
  } else {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }
}

// 3. Check Mesones
async function checkDuplicateMesones() {
  const alertEl = document.getElementById('alert-duplicate-meson');
  if (!alertEl) return null;

  const fechaVal = document.getElementById('meson-fecha') ? document.getElementById('meson-fecha').value : today();
  const selChips = getSelectedChips('meson-chips');

  if (!selChips.length || !fechaVal) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }

  const parts = fechaVal.split('-');
  const dia = parseInt(parts[2]);
  const mes = parseInt(parts[1]);
  const anio = parseInt(parts[0]);

  if (typeof recentMesonesCache !== 'undefined' && Array.isArray(recentMesonesCache) && recentMesonesCache.length > 0) {
    const duplicates = [];
    selChips.forEach(chipName => {
      const found = recentMesonesCache.find(r => 
        parseInt(r.dia) === dia &&
        parseInt(r.mes) === mes &&
        parseInt(r.anio) === anio &&
        String(r.sala || '').trim().toLowerCase() === String(chipName || '').trim().toLowerCase()
      );
      if (found) {
        duplicates.push({ name: chipName, resp: found.responsable || 'Desconocido' });
      }
    });
    if (duplicates.length > 0) {
      const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
      const dupListStr = duplicates.map(d => `<strong>${d.name}</strong> (por <strong>"${d.resp}"</strong>)`).join(', ');
      const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Se detectó limpieza de mesones del <strong>${fechaFmt}</strong> previa: ${dupListStr}.<br>¿Está seguro que desea continuar?`;
      alertEl.innerHTML = htmlMsg;
      alertEl.classList.add('visible');
      alertEl.style.display = 'block';
      return {
        duplicates,
        cleanMessage: duplicates.length > 1 
          ? `Se detectaron registros de limpieza previa para la fecha <strong>${fechaFmt}</strong>:` 
          : `Se detectó un registro de limpieza previa para la fecha <strong>${fechaFmt}</strong>:`,
        message: `Ya existe registro de limpieza para el día ${fechaFmt}.`
      };
    }
  }

  const regs = await getRegistrosForMonth(mes, anio);
  if (!regs || !regs.mesones) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    return null;
  }

  const duplicates = [];
  selChips.forEach(chipName => {
    const found = regs.mesones.find(r => 
      parseInt(r.dia) === dia &&
      parseInt(r.mes) === mes &&
      parseInt(r.anio) === anio &&
      String(r.sala || '').trim().toLowerCase() === String(chipName || '').trim().toLowerCase()
    );
    if (found) {
      duplicates.push({ name: chipName, resp: found.responsable || 'Desconocido' });
    }
  });

  if (duplicates.length > 0) {
    const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
    const dupListStr = duplicates.map(d => `<strong>${d.name}</strong> (por <strong>"${d.resp}"</strong>)`).join(', ');
    const cant = duplicates.length;

    const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> Se detectó limpieza de mesones del <strong>${fechaFmt}</strong> previa: ${dupListStr}.<br>¿Está seguro que desea continuar?`;
    alertEl.innerHTML = htmlMsg;
    alertEl.classList.add('visible');
    alertEl.style.display = 'block';

    return {
      duplicates,
      cleanMessage: cant > 1 
        ? `Se detectaron registros de limpieza previa para la fecha <strong>${fechaFmt}</strong>:` 
        : `Se detectó un registro de limpieza previa para la fecha <strong>${fechaFmt}</strong>:`,
      message: `Ya existe registro de limpieza para el día ${fechaFmt}.`
    };
  } else {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }
}

// 4. Check Eliminación de Muestras
async function checkDuplicateElimMuestras() {
  const alertEl = document.getElementById('alert-duplicate-elim');
  if (!alertEl) return null;

  const fechaVal = document.getElementById('elim-fecha') ? document.getElementById('elim-fecha').value : today();
  if (!fechaVal) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }

  const sectorVal = document.getElementById('elim-sector') ? document.getElementById('elim-sector').value.trim() : '';
  if (!sectorVal) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }

  const parts = fechaVal.split('-');
  const dia = parseInt(parts[2]);
  const mes = parseInt(parts[1]);
  const anio = parseInt(parts[0]);

  const regs = await getRegistrosForMonth(mes, anio);
  if (!regs || !regs.elimMuestras) {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    return null;
  }

  const existing = regs.elimMuestras.find(r => 
    parseInt(r.dia) === dia &&
    parseInt(r.mes) === mes &&
    parseInt(r.anio) === anio &&
    ((r.sector || '').trim().toLowerCase() === sectorVal.toLowerCase())
  );

  if (existing) {
    const respUser = existing.responsable || 'Desconocido';
    const fechaFmt = `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${anio}`;
    const sectorTxt = existing.sector ? ` para <strong>${escapeHtml(existing.sector)}</strong>` : '';
    const sectorTxtPlain = existing.sector ? ` (${existing.sector})` : '';
    const htmlMsg = `⚠️ <strong>Aviso de Duplicidad:</strong> El registro de eliminación de muestras${sectorTxt} para el día <strong>${fechaFmt}</strong> ya fue realizado por <strong>"${escapeHtml(respUser)}"</strong>.<br>¿Está seguro que desea continuar?`;
    alertEl.innerHTML = htmlMsg;
    alertEl.classList.add('visible');
    alertEl.style.display = 'block';

    return {
      existing,
      cleanMessage: `Se detectó un registro previo de eliminación de muestras${sectorTxt} para la fecha <strong>${fechaFmt}</strong>:`,
      message: `El registro de eliminación de muestras${sectorTxtPlain} para el día ${fechaFmt} ya fue realizado por "${respUser}".`
    };
  } else {
    alertEl.classList.remove('visible');
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return null;
  }
}

function initDuplicateCheckListeners() {
  const debouncedTermo = typeof debounce === 'function' ? debounce(checkDuplicateTermo, 150) : checkDuplicateTermo;
  const debouncedCent = typeof debounce === 'function' ? debounce(checkDuplicateCentrifugas, 150) : checkDuplicateCentrifugas;
  const debouncedMeson = typeof debounce === 'function' ? debounce(checkDuplicateMesones, 150) : checkDuplicateMesones;
  const debouncedElim = typeof debounce === 'function' ? debounce(checkDuplicateElimMuestras, 150) : checkDuplicateElimMuestras;

  const termoFecha = document.getElementById('termo-fecha');
  const termoArea = document.getElementById('termo-area');
  if (termoFecha) { termoFecha.addEventListener('change', checkDuplicateTermo); termoFecha.addEventListener('input', debouncedTermo); }
  if (termoArea) termoArea.addEventListener('change', checkDuplicateTermo);

  const centFecha = document.getElementById('cent-fecha');
  const centTipo = document.getElementById('cent-tipo');
  if (centFecha) { centFecha.addEventListener('change', checkDuplicateCentrifugas); centFecha.addEventListener('input', debouncedCent); }
  if (centTipo) centTipo.addEventListener('change', checkDuplicateCentrifugas);

  const mesonFecha = document.getElementById('meson-fecha');
  if (mesonFecha) { mesonFecha.addEventListener('change', checkDuplicateMesones); mesonFecha.addEventListener('input', debouncedMeson); }

  const elimFecha = document.getElementById('elim-fecha');
  const elimSector = document.getElementById('elim-sector');
  if (elimFecha) { elimFecha.addEventListener('change', checkDuplicateElimMuestras); elimFecha.addEventListener('input', debouncedElim); }
  if (elimSector) { elimSector.addEventListener('change', checkDuplicateElimMuestras); }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDuplicateCheckListeners);
} else {
  initDuplicateCheckListeners();
}

// ── Recent Records Helpers & State ─────────────────────────────
const inFlightRecent = {};

function setRecentRefreshBtnLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    if (!btn.getAttribute('data-orig-text')) {
      btn.setAttribute('data-orig-text', btn.innerHTML);
    }
    btn.innerHTML = '<span class="spinner visible" style="display:inline-block; vertical-align:middle; width:13px; height:13px; margin-right:4px;"></span> Actualizando...';
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.getAttribute('data-orig-text') || '🔄 Actualizar Lista';
  }
}

// ── Recent Termo Records (Últimos 20 Registros) ───────────────
let recentTermoCache = [];

async function loadRecentTermo() {
  if (inFlightRecent['termo']) return inFlightRecent['termo'];
  const tbody = document.getElementById('tbody-recent-termo');
  if (!tbody) return;

  if (!recentTermoCache || recentTermoCache.length === 0) {
    try {
      const sess = sessionStorage.getItem('recent_termo');
      if (sess) {
        const parsed = JSON.parse(sess);
        if (Array.isArray(parsed) && parsed.length > 0) recentTermoCache = parsed;
      }
    } catch (e) {}
  }

  const hasCache = Array.isArray(recentTermoCache) && recentTermoCache.length > 0;
  if (hasCache) {
    renderRecentTermoTable(recentTermoCache);
  } else {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-termo', true);

  inFlightRecent['termo'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentTermo', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentTermoCache = res.records;
        try { sessionStorage.setItem('recent_termo', JSON.stringify(res.records)); } catch (e) {}
        renderRecentTermoTable(recentTermoCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.warn('Aviso: problema al cargar últimos termo:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-termo', false);
      delete inFlightRecent['termo'];
    }
  })();

  return inFlightRecent['termo'];
}

function renderRecentTermoTable(records) {
  const tbody = document.getElementById('tbody-recent-termo');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }

  tbody.innerHTML = records.map((r, idx) => {
    const temp = parseFloat(r.temperatura);
    const hum = parseFloat(r.humedad);
    const tempOOR = !isNaN(temp) && (temp < 18 || temp > 24);
    const humOOR = !isNaN(hum) && (hum < 20 || hum > 70);

    const tempBadge = tempOOR
      ? `<span style="color:#dc2626; font-weight:700; background:#fee2e2; padding:2px 5px; border-radius:4px; white-space:nowrap; display:inline-block;">⚠️ ${r.temperatura} °C</span>`
      : `<span style="font-weight:600; color:#16a34a; white-space:nowrap; display:inline-block;">${r.temperatura} °C</span>`;

    const humBadge = humOOR
      ? `<span style="color:#dc2626; font-weight:700; background:#fee2e2; padding:2px 5px; border-radius:4px; white-space:nowrap; display:inline-block;">⚠️ ${r.humedad} %</span>`
      : `<span style="font-weight:600; color:#0284c7; white-space:nowrap; display:inline-block;">${r.humedad} %</span>`;

    const turnoBadge = r.turno === 'Mañana' ? '☀️ AM' : '🌙 PM';

    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong> <span style="font-size:0.75rem; color:#64748b; margin-left:2px;">(${turnoBadge})</span></td>
        <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.area || '-')}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">${tempBadge}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">${humBadge}</td>
        <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
          <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditTermoModal(${idx})" title="Editar registro">✏️ Edit</button>
          <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteTermo(${idx})" title="Eliminar registro">🗑️ Elim</button>
        </td>
      </tr>
    `;
  }).join('');
}

function parseFechaToInput(fechaStr) {
  if (!fechaStr) return '';
  const isoMatch = String(fechaStr).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }
  const parts = String(fechaStr).split('/');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2].length === 2 ? '20' + parts[2] : parts[2];
    return `${year}-${month}-${day}`;
  }
  return String(fechaStr).substring(0, 10);
}

function openEditTermoModal(index) {
  const rec = recentTermoCache[index];
  if (!rec) return;

  document.getElementById('edit-termo-rowindex').value = rec.rowIndex;
  document.getElementById('edit-termo-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-termo-old-mes').value = rec.mes || '';
  document.getElementById('edit-termo-old-anio').value = rec.anio || '';

  document.getElementById('edit-termo-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-termo-turno').value = rec.turno === 'Tarde' ? 'Tarde' : 'Mañana';
  
  // Populate area dropdown
  const areaSelect = document.getElementById('edit-termo-area');
  if (areaSelect && Array.isArray(state.areas)) {
    areaSelect.innerHTML = state.areas.map(a => `<option value="${a}" ${a === rec.area ? 'selected' : ''}>${a}</option>`).join('');
  }

  // Populate accion dropdown
  const accSelect = document.getElementById('edit-termo-accion');
  if (accSelect && Array.isArray(state.acciones)) {
    accSelect.innerHTML = '<option value="">Seleccionar acción…</option>' +
      state.acciones.map(a => `<option value="${a}" ${a === rec.accion_correctiva ? 'selected' : ''}>${a}</option>`).join('');
  }

  document.getElementById('edit-termo-temp').value = rec.temperatura;
  document.getElementById('edit-termo-hum').value = rec.humedad;
  document.getElementById('edit-termo-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-termo-obs').value = rec.observaciones || '';

  checkEditTermoRangos();

  // Show modal
  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modalCard = document.getElementById('modal-edit-termo');
  if (modalCard) modalCard.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

function checkEditTermoRangos() {
  const t = parseFloat(document.getElementById('edit-termo-temp').value);
  const h = parseFloat(document.getElementById('edit-termo-hum').value);
  const alertBanner = document.getElementById('edit-alert-rangos');
  const accGroup = document.getElementById('edit-accion-correctiva-group');
  const accSelect = document.getElementById('edit-termo-accion');

  let out = false;
  if (!isNaN(t) && (t < 18 || t > 24)) out = true;
  if (!isNaN(h) && (h < 20 || h > 70)) out = true;

  if (alertBanner) alertBanner.style.display = out ? 'block' : 'none';
  if (accGroup) accGroup.style.display = out ? 'block' : 'none';
  if (accSelect) accSelect.required = out;
}

async function submitEditTermo(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-termo-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-termo-rowindex').value);
  const fechaReg = document.getElementById('edit-termo-fecha-reg').value;
  const fechaVal = document.getElementById('edit-termo-fecha').value;
  const turnoVal = document.getElementById('edit-termo-turno').value;
  if (fechaVal === today() && (turnoVal === 'Tarde' || turnoVal === 'PM') && getServerNow().getHours() < 12) {
    showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
    return;
  }
  const areaVal = document.getElementById('edit-termo-area').value;
  const tempVal = document.getElementById('edit-termo-temp').value;
  const humVal = document.getElementById('edit-termo-hum').value;
  const respVal = document.getElementById('edit-termo-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const accVal = document.getElementById('edit-termo-accion').value;
  const obsVal = document.getElementById('edit-termo-obs').value;

  const t = parseFloat(tempVal);
  const h = parseFloat(humVal);
  const out = (!isNaN(t) && (t < 18 || t > 24)) || (!isNaN(h) && (h < 20 || h > 70));
  if (out && !accVal) {
    showToast('Debe seleccionar una Acción Correctiva para valores fuera de rango', 'error');
    return;
  }

  setLoading('btn-edit-termo-submit', 'spinner-edit-termo', 'btn-edit-termo-text', true);
  try {
    const res = await apiPost({
      action: 'updateTermo',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      turno: turnoVal,
      area: areaVal,
      temperatura: tempVal,
      humedad: humVal,
      responsable: respVal,
      accion_correctiva: accVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentTermoCache = res.recentRecords;
        renderRecentTermoTable(recentTermoCache);
      } else {
        loadRecentTermo();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    console.error('Error submitEditTermo:', err);
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-termo-submit', 'spinner-edit-termo', 'btn-edit-termo-text', false);
}

let _deletingRowLock = false;

async function confirmDeleteTermo(index) {
  if (_deletingRowLock) return;
  const rec = recentTermoCache[index];
  if (!rec) return;

  if (!confirm(`¿Está seguro de eliminar el registro de Temperatura/Humedad de "${rec.area}" del día ${rec.fecha} (${rec.turno})?`)) {
    return;
  }

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteTermo',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentTermoCache = res.recentRecords;
        renderRecentTermoTable(recentTermoCache);
      } else {
        loadRecentTermo();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    console.error('Error confirmDeleteTermo:', err);
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Admin: Días No Hábiles Excepcionales (HRT) ──────────────

async function loadDiasNoHabilesAdmin() {
  const container = document.getElementById('hrt-list-container');
  if (!container) return;
  
  container.innerHTML = `
    <div style="text-align: center; padding: 12px; color: var(--text-dim);">
      <div class="spinner visible" style="display:inline-block; margin-bottom: 8px;"></div>
      <div>Cargando días no hábiles...</div>
    </div>
  `;

  try {
    const list = await apiGet({ action: 'getDiasNoHabilesHRT' });
    if (!list || !list.length) {
      container.innerHTML = `<div style="font-size:13px; color:var(--text-dim); text-align:center; padding:12px;">No hay fechas excepcionales registradas.</div>`;
      return;
    }

    let html = `
      <div style="overflow-x:auto;">
        <table class="records-table" style="width:100%; font-size:13px;">
          <thead>
            <tr>
              <th>Fecha No Hábil</th>
              <th style="text-align:right;">Acción</th>
            </tr>
          </thead>
          <tbody>
    `;

    list.forEach(item => {
      html += `
        <tr>
          <td><strong>📅 ${escapeHtml(item.fecha)}</strong></td>
          <td style="text-align:right;">
            <button class="btn btn-sm btn-danger" style="padding:4px 10px; font-size:12px;" onclick="deleteDiaNoHabilHRTAdmin('${escapeHtml(item.fecha)}')">
              🗑️ Quitar
            </button>
          </td>
        </tr>
      `;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;
  } catch (err) {
    console.error('Error loadDiasNoHabilesAdmin:', err);
    container.innerHTML = `<div class="alert-banner alert-danger visible">Error al cargar fechas no hábiles.</div>`;
  }
}

async function addDiaNoHabilHRTAdmin() {
  const fechaInput = document.getElementById('hrt-fecha');
  const pwdInput = document.getElementById('hrt-admin-pwd');
  const errDiv = document.getElementById('hrt-admin-error');
  const succDiv = document.getElementById('hrt-admin-success');

  errDiv.style.display = 'none';
  succDiv.style.display = 'none';

  const fecha = fechaInput.value;
  const pwd = pwdInput.value;

  if (!fecha) {
    errDiv.textContent = 'Debe seleccionar una fecha.';
    errDiv.style.display = 'block';
    return;
  }
  if (!pwd) {
    errDiv.textContent = 'Debe ingresar la contraseña de administrador.';
    errDiv.style.display = 'block';
    return;
  }

  setLoading('btn-add-hrt', 'spinner-hrt-admin', null, true);

  try {
    const res = await apiPost({
      action: 'saveDiaNoHabilHRT',
      fecha: fecha,
      pwd: pwd
    });

    if (res && res.success) {
      succDiv.textContent = '✅ ' + res.message;
      succDiv.style.display = 'block';
      fechaInput.value = '';
      pwdInput.value = '';
      loadDiasNoHabilesAdmin();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
    } else {
      errDiv.textContent = '❌ ' + (res.error || 'Error al guardar día no hábil');
      errDiv.style.display = 'block';
    }
  } catch (err) {
    console.error('Error addDiaNoHabilHRTAdmin:', err);
    errDiv.textContent = '❌ Error de conexión al guardar';
    errDiv.style.display = 'block';
  }

  setLoading('btn-add-hrt', 'spinner-hrt-admin', null, false);
}

async function deleteDiaNoHabilHRTAdmin(fechaStr) {
  const pwd = prompt(`Para quitar la fecha ${fechaStr}, ingrese la contraseña de administrador:`);
  if (!pwd) return;

  try {
    const res = await apiPost({
      action: 'deleteDiaNoHabilHRT',
      fecha: fechaStr,
      pwd: pwd
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      loadDiasNoHabilesAdmin();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
    } else {
      showToast('❌ ' + (res.error || 'Error al quitar fecha'), 'error');
    }
  } catch (err) {
    console.error('Error deleteDiaNoHabilHRTAdmin:', err);
    showToast('❌ Error de conexión al quitar fecha', 'error');
  }
}

// ── Recent Centrifugas Records ──────────────────────────
let recentCentrifugasCache = [];

async function loadRecentCentrifugas() {
  if (inFlightRecent['centrifugas']) return inFlightRecent['centrifugas'];
  const tbody = document.getElementById('tbody-recent-centrifugas');
  if (!tbody) return;

  if (!recentCentrifugasCache || recentCentrifugasCache.length === 0) {
    try {
      const sess = sessionStorage.getItem('recent_centrifugas');
      if (sess) {
        const parsed = JSON.parse(sess);
        if (Array.isArray(parsed) && parsed.length > 0) recentCentrifugasCache = parsed;
      }
    } catch (e) {}
  }

  const hasCache = Array.isArray(recentCentrifugasCache) && recentCentrifugasCache.length > 0;
  if (hasCache) {
    renderRecentCentrifugasTable(recentCentrifugasCache);
  } else {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-centrifugas', true);

  inFlightRecent['centrifugas'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentCentrifugas', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentCentrifugasCache = res.records;
        try { sessionStorage.setItem('recent_centrifugas', JSON.stringify(res.records)); } catch (e) {}
        renderRecentCentrifugasTable(recentCentrifugasCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.warn('Aviso: problema al cargar últimos centrífugas:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-centrifugas', false);
      delete inFlightRecent['centrifugas'];
    }
  })();

  return inFlightRecent['centrifugas'];
}

function renderRecentCentrifugasTable(records) {
  const tbody = document.getElementById('tbody-recent-centrifugas');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map((r, idx) => {
    const cName = r.centrifuga || '-';
    const cUbi = (r.centrifuga && typeof getCentrifugaUbicacion === 'function') ? getCentrifugaUbicacion(r.centrifuga) : '';
    return `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong></td>
      <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(cName)}${cUbi ? ' <span style="font-weight:400; font-size:0.75rem; color:var(--text-dim);">· ' + escapeHtml(cUbi) + '</span>' : ''}</td>
      <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;"><span class="chip" style="font-size:0.75rem;">${escapeHtml(r.tipo_mantencion)}</span></td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
        <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditCentrifugaModal(${idx})" title="Editar">✏️ Edit</button>
        <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteCentrifuga(${idx})" title="Eliminar">🗑️ Elim</button>
      </td>
    </tr>
  `;
  }).join('');
}

function openEditCentrifugaModal(idx) {
  const rec = recentCentrifugasCache[idx];
  if (!rec) return;
  document.getElementById('edit-cent-rowindex').value = rec.rowIndex;
  document.getElementById('edit-cent-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-cent-old-mes').value = rec.mes || '';
  document.getElementById('edit-cent-old-anio').value = rec.anio || '';
  document.getElementById('edit-cent-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-cent-tipo').value = rec.tipo_mantencion || 'Diaria';
  document.getElementById('edit-cent-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-cent-obs').value = rec.observaciones || '';

  const selectCent = document.getElementById('edit-cent-nombre');
  if (selectCent && Array.isArray(state.centrifugas)) {
    selectCent.innerHTML = state.centrifugas.map(c => `<option value="${c}" ${c === rec.centrifuga ? 'selected' : ''}>${c}</option>`).join('');
  }

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-centrifugas');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditCentrifuga(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-cent-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-cent-rowindex').value);
  const fechaReg = document.getElementById('edit-cent-fecha-reg').value;
  const fechaVal = document.getElementById('edit-cent-fecha').value;
  const tipoVal = document.getElementById('edit-cent-tipo').value;
  const centVal = document.getElementById('edit-cent-nombre').value;
  const respVal = document.getElementById('edit-cent-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-cent-obs').value;

  setLoading('btn-edit-cent-submit', 'spinner-edit-cent', 'btn-edit-cent-text', true);
  try {
    const res = await apiPost({
      action: 'updateCentrifuga',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      tipo_mantencion: tipoVal,
      centrifuga: centVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentCentrifugasCache = res.recentRecords;
        renderRecentCentrifugasTable(recentCentrifugasCache);
      } else {
        loadRecentCentrifugas();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-cent-submit', 'spinner-edit-cent', 'btn-edit-cent-text', false);
}

async function confirmDeleteCentrifuga(idx) {
  if (_deletingRowLock) return;
  const rec = recentCentrifugasCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de centrífuga "${rec.centrifuga}" del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteCentrifuga',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentCentrifugasCache = res.recentRecords;
        renderRecentCentrifugasTable(recentCentrifugasCache);
      } else {
        loadRecentCentrifugas();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Recent Mesones Records ──────────────────────────
let recentMesonesCache = [];

async function loadRecentMesones() {
  if (inFlightRecent['mesones']) return inFlightRecent['mesones'];
  const tbody = document.getElementById('tbody-recent-mesones');
  if (!tbody) return;
  const hasCache = Array.isArray(recentMesonesCache) && recentMesonesCache.length > 0;
  if (!hasCache) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-mesones', true);

  inFlightRecent['mesones'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentMesones', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentMesonesCache = res.records;
        renderRecentMesonesTable(recentMesonesCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.error('Error cargando últimos mesones:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-mesones', false);
      delete inFlightRecent['mesones'];
    }
  })();

  return inFlightRecent['mesones'];
}

function renderRecentMesonesTable(records) {
  const tbody = document.getElementById('tbody-recent-mesones');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map((r, idx) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong></td>
      <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(r.sala || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
        <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditMesonModal(${idx})" title="Editar">✏️ Edit</button>
        <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteMeson(${idx})" title="Eliminar">🗑️ Elim</button>
      </td>
    </tr>
  `).join('');
}

function openEditMesonModal(idx) {
  const rec = recentMesonesCache[idx];
  if (!rec) return;
  document.getElementById('edit-meson-rowindex').value = rec.rowIndex;
  document.getElementById('edit-meson-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-meson-old-mes').value = rec.mes || '';
  document.getElementById('edit-meson-old-anio').value = rec.anio || '';
  document.getElementById('edit-meson-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-meson-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-meson-obs').value = rec.observaciones || '';

  const selectSala = document.getElementById('edit-meson-sala');
  if (selectSala && Array.isArray(state.salas)) {
    selectSala.innerHTML = state.salas.map(s => `<option value="${s}" ${s === rec.sala ? 'selected' : ''}>${s}</option>`).join('');
  }

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-mesones');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditMeson(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-meson-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-meson-rowindex').value);
  const fechaReg = document.getElementById('edit-meson-fecha-reg').value;
  const fechaVal = document.getElementById('edit-meson-fecha').value;
  const salaVal = document.getElementById('edit-meson-sala').value;
  const respVal = document.getElementById('edit-meson-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-meson-obs').value;

  setLoading('btn-edit-meson-submit', 'spinner-edit-meson', 'btn-edit-meson-text', true);
  try {
    const res = await apiPost({
      action: 'updateMeson',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      sala: salaVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentMesonesCache = res.recentRecords;
        renderRecentMesonesTable(recentMesonesCache);
      } else {
        loadRecentMesones();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-meson-submit', 'spinner-edit-meson', 'btn-edit-meson-text', false);
}

async function confirmDeleteMeson(idx) {
  if (_deletingRowLock) return;
  const rec = recentMesonesCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de mesón de "${rec.sala}" del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteMeson',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentMesonesCache = res.recentRecords;
        renderRecentMesonesTable(recentMesonesCache);
      } else {
        loadRecentMesones();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Recent Refri Temp Records ──────────────────────────
let recentRefriTempCache = [];

async function loadRecentRefriTemp() {
  if (inFlightRecent['refriTemp']) return inFlightRecent['refriTemp'];
  const tbody = document.getElementById('tbody-recent-refri-temp');
  if (!tbody) return;
  const hasCache = Array.isArray(recentRefriTempCache) && recentRefriTempCache.length > 0;
  if (!hasCache) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-refri-temp', true);

  inFlightRecent['refriTemp'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentRefriTemp', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentRefriTempCache = res.records;
        renderRecentRefriTempTable(recentRefriTempCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.error('Error cargando últimos refri temp:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-refri-temp', false);
      delete inFlightRecent['refriTemp'];
    }
  })();

  return inFlightRecent['refriTemp'];
}

function renderRecentRefriTempTable(records) {
  const tbody = document.getElementById('tbody-recent-refri-temp');
  if (!tbody) return;
  const filtEl = document.getElementById('filter-recent-refri-temp');
  const eqFilter = filtEl ? filtEl.value : '';
  const filtered = (records || []).filter(function(r) {
    return !eqFilter || r.equipo === eqFilter;
  });
  if (!filtered || filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map((r) => {
    const origIdx = (records || []).indexOf(r);
    const turnoBadge = r.turno === 'Mañana' ? '☀️ Mañana' : '🌙 Noche';
    const rawT = String(r.temperatura !== undefined && r.temperatura !== null ? r.temperatura : '').trim().toUpperCase();
    const isSpec = (rawT === 'APAGADO' || rawT === 'DESCONGELACIÓN' || rawT === 'DESCONGELACION');
    let tempHtml = '';
    if (isSpec) {
      tempHtml = '<span class="refri-state-badge refri-state-off">' + escapeHtml(rawT === 'APAGADO' ? '⏸️ APAGADO' : '❄️ DESCONG.') + '</span>';
    } else {
      const rObj = (state.refrigeradores || []).find(function(x) { return x.equipo === r.equipo; });
      const tNum = parseFloat(r.temperatura);
      const hasRange = rObj && ((typeof hasRefriRange === 'function') ? hasRefriRange(rObj) : (rObj.tempMin !== null && rObj.tempMin !== undefined && rObj.tempMin !== '' && rObj.tempMax !== null && rObj.tempMax !== undefined && rObj.tempMax !== ''));
      const oor = hasRange && !isNaN(tNum) && (tNum < parseFloat(rObj.tempMin) || tNum > parseFloat(rObj.tempMax));
      if (oor) {
        tempHtml = '<span style="color:#dc2626; font-weight:700; background:#fee2e2; padding:2px 6px; border-radius:4px;">⚠️ ' + escapeHtml(r.temperatura) + ' °C</span>';
      } else if (!hasRange) {
        tempHtml = '<span style="font-weight:700; color:var(--text);">' + escapeHtml(r.temperatura) + ' °C</span>';
      } else {
        tempHtml = '<span style="font-weight:700; color:#16a34a;">' + escapeHtml(r.temperatura) + ' °C</span>';
      }
    }
    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong> <span style="font-size:0.75rem; color:#64748b;">(${turnoBadge})</span></td>
        <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(r.equipo || '-')}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">${tempHtml}</td>
        <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
        <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml([r.accion_correctiva, r.observaciones].filter(Boolean).join(' - ') || '-')}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
          <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditRefriTempModal(${origIdx})" title="Editar">✏️ Edit</button>
          <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteRefriTemp(${origIdx})" title="Eliminar">🗑️ Elim</button>
        </td>
      </tr>
    `;
  }).join('');
}

function toggleEditRefriApagado() {
  const chk = document.getElementById('edit-refri-chk-apagado');
  const selEst = document.getElementById('edit-refri-estado-turno');
  const tGrp = document.getElementById('edit-refri-temp-group');
  const tInp = document.getElementById('edit-refri-temp-val');
  const isOn = chk ? chk.checked : false;
  if (selEst) selEst.style.display = isOn ? '' : 'none';
  if (tGrp) tGrp.style.display = isOn ? 'none' : '';
  if (tInp) tInp.required = !isOn;
}

function openEditRefriTempModal(idx) {
  const rec = recentRefriTempCache[idx];
  if (!rec) return;
  document.getElementById('edit-refri-rowindex').value = rec.rowIndex;
  document.getElementById('edit-refri-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-refri-old-mes').value = rec.mes || '';
  document.getElementById('edit-refri-old-anio').value = rec.anio || '';
  document.getElementById('edit-refri-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-refri-turno').value = rec.turno === 'Mañana' ? 'Mañana' : 'Noche';

  const rawT = String(rec.temperatura !== undefined && rec.temperatura !== null ? rec.temperatura : '').trim().toUpperCase();
  const isSpec = (rawT === 'APAGADO' || rawT === 'DESCONGELACIÓN' || rawT === 'DESCONGELACION');
  const chk = document.getElementById('edit-refri-chk-apagado');
  const selEst = document.getElementById('edit-refri-estado-turno');
  if (chk) chk.checked = isSpec;
  if (selEst) selEst.value = rawT.indexOf('DESCONG') !== -1 ? 'DESCONGELACIÓN' : 'APAGADO';
  toggleEditRefriApagado();
  document.getElementById('edit-refri-temp-val').value = isSpec ? '' : rec.temperatura;

  document.getElementById('edit-refri-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-refri-obs').value = rec.observaciones || '';

  const selectEq = document.getElementById('edit-refri-equipo');
  if (selectEq && Array.isArray(state.refrigeradores)) {
    selectEq.innerHTML = state.refrigeradores.map(e => `<option value="${escapeHtml(e.equipo || e)}" ${(e.equipo || e) === rec.equipo ? 'selected' : ''}>${escapeHtml(e.equipo || e)}</option>`).join('');
  }

  const selectAcc = document.getElementById('edit-refri-accion');
  if (selectAcc && Array.isArray(state.acciones)) {
    selectAcc.innerHTML = '<option value="">Ninguna / Opcional</option>' +
      state.acciones.map(a => `<option value="${escapeHtml(a)}" ${a === rec.accion_correctiva ? 'selected' : ''}>${escapeHtml(a)}</option>`).join('');
  }

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-refri-temp');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditRefriTemp(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-refri-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-refri-rowindex').value);
  const fechaReg = document.getElementById('edit-refri-fecha-reg').value;
  const fechaVal = document.getElementById('edit-refri-fecha').value;
  const turnoVal = document.getElementById('edit-refri-turno').value;
  if (fechaVal === today() && (turnoVal === 'Noche' || turnoVal === 'Tarde' || turnoVal === 'PM') && getServerNow().getHours() < 12) {
    showToast('⚠️ No es posible registrar el turno Noche (PM) antes de las 12:00 hrs del día de hoy.', 'error');
    return;
  }
  const equipoVal = document.getElementById('edit-refri-equipo').value;
  const chk = document.getElementById('edit-refri-chk-apagado');
  const isSpec = chk ? chk.checked : false;
  const estadoTurno = isSpec ? (document.getElementById('edit-refri-estado-turno').value || 'APAGADO') : '';
  const tempVal = isSpec ? estadoTurno : document.getElementById('edit-refri-temp-val').value;
  const accVal = isSpec ? '' : document.getElementById('edit-refri-accion').value;
  const respVal = document.getElementById('edit-refri-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-refri-obs').value;

  setLoading('btn-edit-refri-submit', 'spinner-edit-refri', 'btn-edit-refri-text', true);
  try {
    const res = await apiPost({
      action: 'updateRefriTemp',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      turno: turnoVal,
      equipo: equipoVal,
      estado_turno: estadoTurno,
      temperatura: tempVal,
      accion_correctiva: accVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentRefriTempCache = res.recentRecords;
        renderRecentRefriTempTable(recentRefriTempCache);
      } else {
        loadRecentRefriTemp();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-refri-submit', 'spinner-edit-refri', 'btn-edit-refri-text', false);
}

async function confirmDeleteRefriTemp(idx) {
  if (_deletingRowLock) return;
  const rec = recentRefriTempCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de temp. de "${rec.equipo}" del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteRefriTemp',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentRefriTempCache = res.recentRecords;
        renderRecentRefriTempTable(recentRefriTempCache);
      } else {
        loadRecentRefriTemp();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Recent Limpieza Refri Records ──────────────────────────
let recentLimpRefriCache = [];

async function loadRecentLimpRefri() {
  if (inFlightRecent['limpRefri']) return inFlightRecent['limpRefri'];
  const tbody = document.getElementById('tbody-recent-limp-refri');
  if (!tbody) return;
  const hasCache = Array.isArray(recentLimpRefriCache) && recentLimpRefriCache.length > 0;
  if (!hasCache) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-limp-refri', true);

  inFlightRecent['limpRefri'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentLimpRefri', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentLimpRefriCache = res.records;
        renderRecentLimpRefriTable(recentLimpRefriCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.error('Error cargando últimos limpieza refri:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-limp-refri', false);
      delete inFlightRecent['limpRefri'];
    }
  })();

  return inFlightRecent['limpRefri'];
}

function renderRecentLimpRefriTable(records) {
  const tbody = document.getElementById('tbody-recent-limp-refri');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map((r, idx) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong></td>
      <td style="padding: 8px 4px;"><span class="chip" style="font-size:0.75rem;">${escapeHtml(r.tipo_mantencion)}</span></td>
      <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(r.equipo || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
      <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.observaciones || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
        <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditLimpRefriModal(${idx})" title="Editar">✏️ Edit</button>
        <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteLimpRefri(${idx})" title="Eliminar">🗑️ Elim</button>
      </td>
    </tr>
  `).join('');
}

function openEditLimpRefriModal(idx) {
  const rec = recentLimpRefriCache[idx];
  if (!rec) return;
  document.getElementById('edit-limp-refri-rowindex').value = rec.rowIndex;
  document.getElementById('edit-limp-refri-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-limp-refri-old-mes').value = rec.mes || '';
  document.getElementById('edit-limp-refri-old-anio').value = rec.anio || '';
  document.getElementById('edit-limp-refri-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-limp-refri-tipo').value = rec.tipo_mantencion || 'Semanal (externa)';
  document.getElementById('edit-limp-refri-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-limp-refri-obs').value = rec.observaciones || '';

  const selectEq = document.getElementById('edit-limp-refri-equipo');
  if (selectEq && Array.isArray(state.refriLimpieza)) {
    selectEq.innerHTML = state.refriLimpieza.map(e => `<option value="${e}" ${e === rec.equipo ? 'selected' : ''}>${e}</option>`).join('');
  }

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-limp-refri');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditLimpRefri(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-limp-refri-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-limp-refri-rowindex').value);
  const fechaReg = document.getElementById('edit-limp-refri-fecha-reg').value;
  const fechaVal = document.getElementById('edit-limp-refri-fecha').value;
  const tipoVal = document.getElementById('edit-limp-refri-tipo').value;
  const equipoVal = document.getElementById('edit-limp-refri-equipo').value;
  const respVal = document.getElementById('edit-limp-refri-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-limp-refri-obs').value;

  setLoading('btn-edit-limp-refri-submit', 'spinner-edit-limp-refri', 'btn-edit-limp-refri-text', true);
  try {
    const res = await apiPost({
      action: 'updateLimpRefri',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      tipo_mantencion: tipoVal,
      equipo: equipoVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentLimpRefriCache = res.recentRecords;
        renderRecentLimpRefriTable(recentLimpRefriCache);
      } else {
        loadRecentLimpRefri();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-limp-refri-submit', 'spinner-edit-limp-refri', 'btn-edit-limp-refri-text', false);
}

async function confirmDeleteLimpRefri(idx) {
  if (_deletingRowLock) return;
  const rec = recentLimpRefriCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar la limpieza de "${rec.equipo}" del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteLimpRefri',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentLimpRefriCache = res.recentRecords;
        renderRecentLimpRefriTable(recentLimpRefriCache);
      } else {
        loadRecentLimpRefri();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Recent Conductividad Records ──────────────────────────
let recentConductividadCache = [];

async function loadRecentConductividad() {
  if (inFlightRecent['conductividad']) return inFlightRecent['conductividad'];
  const tbody = document.getElementById('tbody-recent-conductividad');
  if (!tbody) return;
  const hasCache = Array.isArray(recentConductividadCache) && recentConductividadCache.length > 0;
  if (!hasCache) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-conductividad', true);

  inFlightRecent['conductividad'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentConductividad', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentConductividadCache = res.records;
        renderRecentConductividadTable(recentConductividadCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.error('Error cargando últimos conductividad:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-conductividad', false);
      delete inFlightRecent['conductividad'];
    }
  })();

  return inFlightRecent['conductividad'];
}

function renderRecentConductividadTable(records) {
  const tbody = document.getElementById('tbody-recent-conductividad');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map((r, idx) => {
    const val = parseFloat(r.conductividad);
    const oor = !isNaN(val) && val > 0.8;
    const badge = oor
      ? `<span style="color:#dc2626; font-weight:700; background:#fee2e2; padding:2px 5px; border-radius:4px; white-space:nowrap; display:inline-block;">⚠️ ${r.conductividad} µS/cm</span>`
      : `<span style="font-weight:600; color:#0284c7; white-space:nowrap; display:inline-block;">${r.conductividad} µS/cm</span>`;
    const turnoBadge = r.turno === 'Mañana' ? '☀️ AM' : '🌙 PM';
    return `
      <tr style="border-bottom: 1px solid #f1f5f9;">
        <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong> <span style="font-size:0.75rem; color:#64748b;">(${turnoBadge})</span></td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">${badge}</td>
        <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
        <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.observaciones || '-')}</td>
        <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
          <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditConductividadModal(${idx})" title="Editar">✏️ Edit</button>
          <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteConductividad(${idx})" title="Eliminar">🗑️ Elim</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openEditConductividadModal(idx) {
  const rec = recentConductividadCache[idx];
  if (!rec) return;
  document.getElementById('edit-conduct-rowindex').value = rec.rowIndex;
  document.getElementById('edit-conduct-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-conduct-old-mes').value = rec.mes || '';
  document.getElementById('edit-conduct-old-anio').value = rec.anio || '';
  document.getElementById('edit-conduct-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-conduct-turno').value = rec.turno === 'Tarde' ? 'Tarde' : 'Mañana';
  document.getElementById('edit-conduct-valor').value = rec.conductividad;
  document.getElementById('edit-conduct-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-conduct-obs').value = rec.observaciones || '';

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-conductividad');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditConductividad(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-conduct-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-conduct-rowindex').value);
  const fechaReg = document.getElementById('edit-conduct-fecha-reg').value;
  const fechaVal = document.getElementById('edit-conduct-fecha').value;
  const turnoVal = document.getElementById('edit-conduct-turno').value;
  if (fechaVal === today() && (turnoVal === 'Tarde' || turnoVal === 'PM') && getServerNow().getHours() < 12) {
    showToast('⚠️ No es posible registrar el turno PM antes de las 12:00 hrs del día de hoy.', 'error');
    return;
  }
  const valVal = document.getElementById('edit-conduct-valor').value;
  const respVal = document.getElementById('edit-conduct-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-conduct-obs').value;

  setLoading('btn-edit-conduct-submit', 'spinner-edit-conduct', 'btn-edit-conduct-text', true);
  try {
    const res = await apiPost({
      action: 'updateConductividad',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      turno: turnoVal,
      conductividad: valVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentConductividadCache = res.recentRecords;
        renderRecentConductividadTable(recentConductividadCache);
      } else {
        loadRecentConductividad();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-conduct-submit', 'spinner-edit-conduct', 'btn-edit-conduct-text', false);
}

async function confirmDeleteConductividad(idx) {
  if (_deletingRowLock) return;
  const rec = recentConductividadCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de conductividad del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteConductividad',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentConductividadCache = res.recentRecords;
        renderRecentConductividadTable(recentConductividadCache);
      } else {
        loadRecentConductividad();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Recent Cobas Records ──────────────────────────
let recentCobasCache = [];

async function loadRecentCobas() {
  if (inFlightRecent['cobas']) return inFlightRecent['cobas'];
  const tbody = document.getElementById('tbody-recent-cobas');
  if (!tbody) return;
  const hasCache = Array.isArray(recentCobasCache) && recentCobasCache.length > 0;
  if (!hasCache) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading('btn-refresh-recent-cobas', true);

  inFlightRecent['cobas'] = (async () => {
    try {
      const res = await apiGet({ action: 'getRecentCobas', limit: 20 });
      if (res && res.success && Array.isArray(res.records)) {
        recentCobasCache = res.records;
        renderRecentCobasTable(recentCobasCache);
      } else {
        if (hasCache) {
          showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
        } else {
          tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 16px; color: #ef4444;">❌ ${(res && res.error) || 'Error al cargar registros.'}</td></tr>`;
        }
      }
    } catch (err) {
      console.error('Error cargando últimos cobas:', err);
      if (hasCache) {
        showToast('⚠️ No se pudo sincronizar en este momento. Mostrando registros previos.', 'warning');
      } else {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #ef4444;">❌ Error de conexión al cargar registros.</td></tr>';
      }
    } finally {
      setRecentRefreshBtnLoading('btn-refresh-recent-cobas', false);
      delete inFlightRecent['cobas'];
    }
  })();

  return inFlightRecent['cobas'];
}

function renderRecentCobasTable(records) {
  const tbody = document.getElementById('tbody-recent-cobas');
  if (!tbody) return;
  if (!records || records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }
  tbody.innerHTML = records.map((r, idx) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 8px 4px; white-space: nowrap;"><strong>${formatDDMMYYYY(r.fecha)}</strong></td>
      <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(r.equipo || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
      <td style="padding: 8px 4px;"><span class="chip" style="font-size:0.75rem;">${escapeHtml(r.frecuencia || '-')}</span></td>
      <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.actividad || '-')}</td>
      <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.observaciones || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
        <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditCobasModal(${idx})" title="Editar">✏️ Edit</button>
        <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteCobas(${idx})" title="Eliminar">🗑️ Elim</button>
      </td>
    </tr>
  `).join('');
}

function openEditCobasModal(idx) {
  const rec = recentCobasCache[idx];
  if (!rec) return;
  document.getElementById('edit-cobas-rowindex').value = rec.rowIndex;
  document.getElementById('edit-cobas-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-cobas-old-mes').value = rec.mes || '';
  document.getElementById('edit-cobas-old-anio').value = rec.anio || '';
  document.getElementById('edit-cobas-fecha').value = parseFechaToInput(rec.fecha);
  document.getElementById('edit-cobas-equipo').value = rec.equipo || 'Cobas 1';
  document.getElementById('edit-cobas-frecuencia').value = rec.frecuencia || '';
  document.getElementById('edit-cobas-actividad').value = rec.actividad || '';
  document.getElementById('edit-cobas-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-cobas-obs').value = rec.observaciones || '';

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-cobas');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditCobas(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-cobas-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;
  const rowIndex = parseInt(document.getElementById('edit-cobas-rowindex').value);
  const fechaReg = document.getElementById('edit-cobas-fecha-reg').value;
  const fechaVal = document.getElementById('edit-cobas-fecha').value;
  const equipoVal = document.getElementById('edit-cobas-equipo').value;
  const freqVal = document.getElementById('edit-cobas-frecuencia').value;
  const actVal = document.getElementById('edit-cobas-actividad').value;
  const respVal = document.getElementById('edit-cobas-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;
  const obsVal = document.getElementById('edit-cobas-obs').value;

  setLoading('btn-edit-cobas-submit', 'spinner-edit-cobas', 'btn-edit-cobas-text', true);
  try {
    const res = await apiPost({
      action: 'updateCobas',
      rowIndex: rowIndex,
      fecha_registro: fechaReg,
      fecha: fechaVal,
      equipo: equipoVal,
      frecuencia: freqVal,
      actividad: actVal,
      responsable: respVal,
      observaciones: obsVal
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentCobasCache = res.recentRecords;
        renderRecentCobasTable(recentCobasCache);
      } else {
        loadRecentCobas();
      }
    } else {
      showToast('❌ ' + (res.error || 'Error al actualizar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  }
  setLoading('btn-edit-cobas-submit', 'spinner-edit-cobas', 'btn-edit-cobas-text', false);
}

async function confirmDeleteCobas(idx) {
  if (_deletingRowLock) return;
  const rec = recentCobasCache[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de mantención Cobas de "${rec.equipo}" del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteCobas',
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentCobasCache = res.recentRecords;
        renderRecentCobasTable(recentCobasCache);
      } else {
        loadRecentCobas();
      }
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar registro'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

// ── Asistente de Regularización Histórica ────────────────────────

function openAsistenteModal() {
  const ms = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const mesEl = document.getElementById('asistente-mes');
  const anioEl = document.getElementById('asistente-anio');
  
  if (mesEl && anioEl) {
    const d = new Date();
    // Default to previous month
    d.setDate(1);
    d.setMonth(d.getMonth() - 1);
    const defMes = d.getMonth() + 1;
    const defAnio = d.getFullYear();

    mesEl.innerHTML = ms.map((m, i) => `<option value="${i+1}"${i+1 === defMes ? ' selected' : ''}>${m}</option>`).join('');
    const curYear = new Date().getFullYear();
    anioEl.innerHTML = [curYear - 2, curYear - 1, curYear, curYear + 1].map(a => `<option value="${a}"${a === defAnio ? ' selected' : ''}>${a}</option>`).join('');
  }

  const pwdEl = document.getElementById('asistente-pwd');
  if (pwdEl) pwdEl.value = '';

  const err1 = document.getElementById('asistente-error-step1');
  if (err1) { err1.style.display = 'none'; err1.textContent = ''; }
  const err2 = document.getElementById('asistente-error-step2');
  if (err2) { err2.style.display = 'none'; err2.textContent = ''; }

  document.getElementById('asistente-step-1').style.display = 'block';
  document.getElementById('asistente-step-2').style.display = 'none';
  document.getElementById('asistente-step-3').style.display = 'none';

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modalCard = document.getElementById('modal-asistente');
  if (modalCard) modalCard.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

function closeAsistenteModal() {
  const modalCard = document.getElementById('modal-asistente');
  if (modalCard) modalCard.style.display = 'none';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.remove('active');
}

function volverPaso1Asistente() {
  document.getElementById('asistente-step-1').style.display = 'block';
  document.getElementById('asistente-step-2').style.display = 'none';
  document.getElementById('asistente-step-3').style.display = 'none';
}

state._asistenteData = null;

async function ejecutarDiagnosticoAsistente() {
  const mes = parseInt(document.getElementById('asistente-mes').value, 10);
  const anio = parseInt(document.getElementById('asistente-anio').value, 10);
  const pwd = (document.getElementById('asistente-pwd').value || '').trim();
  const obs = (document.getElementById('asistente-obs').value || '').trim();

  const errEl = document.getElementById('asistente-error-step1');
  errEl.style.display = 'none';
  errEl.textContent = '';

  if (!pwd) {
    errEl.textContent = 'Ingrese la contraseña de administrador.';
    errEl.style.display = 'block';
    return;
  }

  const spin = document.getElementById('spinner-asistente-diag');
  const btnTxt = document.getElementById('btn-asistente-diag-text');
  if (spin) spin.style.display = 'inline-block';
  if (btnTxt) btnTxt.textContent = 'Analizando registros...';

  try {
    const res = await apiPost({
      action: 'diagnosticarFaltantesMes',
      mes: mes,
      anio: anio,
      password: pwd
    });

    if (!res || !res.success) {
      errEl.textContent = res ? res.error : 'Error de comunicación con el servidor.';
      errEl.style.display = 'block';
    } else {
      state._asistenteData = {
        diag: res,
        mes: mes,
        anio: anio,
        password: pwd,
        observacion: obs
      };
      renderDiagnosticoAsistente(res);
      document.getElementById('asistente-step-1').style.display = 'none';
      document.getElementById('asistente-step-2').style.display = 'block';
      document.getElementById('asistente-step-3').style.display = 'none';
    }
  } catch (e) {
    errEl.textContent = 'Error al ejecutar diagnóstico: ' + e.toString();
    errEl.style.display = 'block';
  } finally {
    if (spin) spin.style.display = 'none';
    if (btnTxt) btnTxt.textContent = '🔍 Diagnosticar Pendientes';
  }
}

function aplicarSiglasGlobales(val) {
  const upper = (val || '').trim().toUpperCase();
  document.querySelectorAll('.asistente-sigla-subitem').forEach(inp => {
    inp.value = upper;
  });
}

function toggleGrupoAsistente(module) {
  const chks = document.querySelectorAll(`.asistente-check-subitem[data-module="${module}"]`);
  if (!chks.length) return;
  const anyUnchecked = Array.from(chks).some(c => !c.checked);
  chks.forEach(c => c.checked = anyUnchecked);
  actualizarTotalAsistente();
}

function renderDiagnosticoAsistente(diag) {
  const banner = document.getElementById('asistente-diag-banner');
  const container = document.getElementById('asistente-diag-content');
  const execBtn = document.getElementById('btn-asistente-ejecutar');
  const globalRespInput = document.getElementById('asistente-resp-global');

  const ms = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const mesNombre = ms[diag.mes - 1] || diag.mes;

  // Pre-fill global initials
  const defaultResp = localStorage.getItem('last_user_initials') || '';
  if (globalRespInput) {
    globalRespInput.value = defaultResp;
  }

  if (diag.totales.total === 0) {
    banner.className = 'alert-banner alert-info';
    banner.innerHTML = `✨ <strong>¡Mes 100% al día!</strong> No se detectaron registros pendientes en <strong>${mesNombre} ${diag.anio}</strong> según las configuraciones activas.`;
    container.innerHTML = '<div style="text-align:center; padding:24px 12px; color:var(--text-dim); font-size:14px;">Todos los formularios activos cuentan con su registro completo para este período.</div>';
    const globalBox = document.getElementById('asistente-resp-global-box');
    if (globalBox) globalBox.style.display = 'none';
    if (execBtn) execBtn.style.display = 'none';
    return;
  }

  const globalBox = document.getElementById('asistente-resp-global-box');
  if (globalBox) globalBox.style.display = 'block';
  if (execBtn) execBtn.style.display = 'inline-flex';

  banner.className = 'alert-banner alert-info';
  banner.innerHTML = `📊 Se detectaron <strong>${diag.totales.total} registros pendientes</strong> en <strong>${mesNombre} ${diag.anio}</strong>. Active o desactive cada ítem y asigne las siglas correspondientes:`;

  let html = '';

  // 1. Termo (Temperatura y Humedad Ambiental)
  if (diag.faltantes.termo && diag.faltantes.termo.length > 0) {
    const areasMap = {};
    diag.faltantes.termo.forEach(it => {
      areasMap[it.area] = (areasMap[it.area] || 0) + 1;
    });

    let itemsHtml = Object.entries(areasMap).map(([area, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="termo" data-entity="${encodeURIComponent(area)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>${area} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} turnos)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');

    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🌡️ Temp. y Humedad Ambiental</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.termo.length} registros</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('termo')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div style="margin-bottom:8px;">
          ${itemsHtml}
        </div>
        <div class="form-row" style="margin-bottom:0; background:rgba(255,255,255,0.03); padding:8px; border-radius:6px;">
          <div class="form-group" style="margin-bottom:0; flex:1;">
            <label class="form-label" style="font-size:11px;">Temp. Nominal (°C)</label>
            <input type="number" id="asistente-termo-temp" class="form-control form-control-sm" value="21.5" step="0.1" style="height:30px; font-size:12px;" />
          </div>
          <div class="form-group" style="margin-bottom:0; flex:1;">
            <label class="form-label" style="font-size:11px;">Humedad Nominal (%)</label>
            <input type="number" id="asistente-termo-hum" class="form-control form-control-sm" value="45" step="1" style="height:30px; font-size:12px;" />
          </div>
        </div>
      </div>
    `;
  }

  // 2. Centrífugas
  if (diag.faltantes.centrifugas && diag.faltantes.centrifugas.length > 0) {
    const centMap = {};
    diag.faltantes.centrifugas.forEach(it => {
      centMap[it.centrifuga] = (centMap[it.centrifuga] || 0) + 1;
    });

    let itemsHtml = Object.entries(centMap).map(([cent, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="centrifugas" data-entity="${encodeURIComponent(cent)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>⚙️ ${escapeHtml((typeof formatCentrifugaConUbicacion === 'function') ? formatCentrifugaConUbicacion(cent) : cent)} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} días)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');

    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">⚙️ Mantención Centrífugas</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.centrifugas.length} registros</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('centrifugas')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsHtml}</div>
      </div>
    `;
  }

  // 3. Mesones
  if (diag.faltantes.mesones && diag.faltantes.mesones.length > 0) {
    const salaMap = {};
    diag.faltantes.mesones.forEach(it => {
      salaMap[it.sala] = (salaMap[it.sala] || 0) + 1;
    });

    let itemsHtml = Object.entries(salaMap).map(([sala, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="mesones" data-entity="${encodeURIComponent(sala)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>🧽 ${sala} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} días)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');

    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🧽 Limpieza Mesones</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.mesones.length} registros</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('mesones')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsHtml}</div>
      </div>
    `;
  }

  // 4. Temp Refrigeradores
  if (diag.faltantes.refriTemp && diag.faltantes.refriTemp.length > 0) {
    const refriMap = {};
    diag.faltantes.refriTemp.forEach(it => {
      refriMap[it.equipo] = (refriMap[it.equipo] || 0) + 1;
    });

    let itemsHtml = Object.entries(refriMap).map(([equipo, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="refriTemp" data-entity="${encodeURIComponent(equipo)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>🧊 ${equipo} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} turnos)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');

    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🧊 Temp. Refrigeradores</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.refriTemp.length} registros</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('refriTemp')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsHtml}</div>
      </div>
    `;
  }

  // 5. Conductividad
  if (diag.faltantes.conductividad && diag.faltantes.conductividad.length > 0) {
    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">💧 Conductividad del Agua</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.conductividad.length} registros</span>
          </div>
        </div>
        <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; gap:8px; margin-bottom:8px;">
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
            <input type="checkbox" class="asistente-check-subitem" data-module="conductividad" data-entity="conductividad" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
            <span>Medición Mañana y Tarde <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${diag.faltantes.conductividad.length} turnos)</span></span>
          </label>
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
            <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0; background:rgba(255,255,255,0.03); padding:8px; border-radius:6px;">
          <label class="form-label" style="font-size:11px;">Conductividad Nominal (µS/cm)</label>
          <input type="number" id="asistente-conduct-val" class="form-control form-control-sm" value="0.42" step="0.01" style="height:30px; font-size:12px;" />
        </div>
      </div>
    `;
  }

  // 6. Cobas
  if (diag.faltantes.cobas && diag.faltantes.cobas.length > 0) {
    const cobasMap = {};
    diag.faltantes.cobas.forEach(it => {
      cobasMap[it.equipo] = (cobasMap[it.equipo] || 0) + 1;
    });

    let itemsHtml = Object.entries(cobasMap).map(([eq, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="cobas" data-entity="${encodeURIComponent(eq)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>🔬 ${eq} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} días)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');

    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🔬 Mantención Cobas</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.cobas.length} días</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('cobas')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsHtml}</div>
      </div>
    `;
  }

  // 7. Eliminación de Muestras
  if (diag.faltantes.elimMuestras && diag.faltantes.elimMuestras.length > 0) {
    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🗑️ Eliminación de Muestras</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.elimMuestras.length} registros</span>
          </div>
        </div>
        <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; gap:8px;">
          <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
            <input type="checkbox" class="asistente-check-subitem" data-module="elimMuestras" data-entity="elimMuestras" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
            <span>Eliminación diaria requerida en días hábiles</span>
          </label>
          <div style="display:flex; align-items:center; gap:6px;">
            <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
            <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
          </div>
        </div>
      </div>
    `;
  }

  // 8. Hematología y Coagulación
  if (diag.faltantes.hematologia && diag.faltantes.hematologia.length > 0) {
    const hemaMap = {};
    diag.faltantes.hematologia.forEach(it => {
      hemaMap[it.equipo] = (hemaMap[it.equipo] || 0) + 1;
    });
    const itemsHemaHtml = Object.entries(hemaMap).map(([eq, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="hematologia" data-entity="${encodeURIComponent(eq)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>🩸 ${escapeHtml(eq)} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} días)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');
    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🩸 Hematología y Coagulación</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.hematologia.length} días</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('hematologia')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsHemaHtml}</div>
      </div>
    `;
  }

  // 9. Técnicas Especiales y Fertilidad
  if (diag.faltantes.tecEspeciales && diag.faltantes.tecEspeciales.length > 0) {
    const tecMap = {};
    diag.faltantes.tecEspeciales.forEach(it => {
      tecMap[it.equipo] = (tecMap[it.equipo] || 0) + 1;
    });
    const itemsTecHtml = Object.entries(tecMap).map(([eq, count]) => `
      <div class="asistente-subitem" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; padding:6px 8px; border-bottom:1px solid rgba(255,255,255,0.05); gap:8px;">
        <label style="display:flex; align-items:center; gap:8px; font-size:13px; font-weight:600; cursor:pointer; margin:0; flex:1; min-width:180px;">
          <input type="checkbox" class="asistente-check-subitem" data-module="tecEspeciales" data-entity="${encodeURIComponent(eq)}" checked onchange="actualizarTotalAsistente()" style="width:16px; height:16px; cursor:pointer;" />
          <span>🧬 ${escapeHtml(eq)} <span style="font-size:11px; font-weight:normal; color:var(--text-dim);">(${count} días)</span></span>
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Sigla:</label>
          <input type="text" class="asistente-sigla-subitem form-control" value="${defaultResp}" placeholder="Ej: GRC" maxlength="4" style="width:65px; height:28px; text-transform:uppercase; font-weight:700; text-align:center; font-size:11px; padding:2px 4px;" list="list-personal-initials" />
        </div>
      </div>
    `).join('');
    html += `
      <div class="asistente-module-card card card-sm" style="margin-bottom:12px; border:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-weight:700; font-size:14px;">🧬 Técnicas Especiales y Fertilidad</span>
            <span class="badge-pill" style="font-size:11px; background:rgba(0,102,255,0.15); color:var(--primary-color); padding:2px 8px; border-radius:10px;">${diag.faltantes.tecEspeciales.length} días</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="toggleGrupoAsistente('tecEspeciales')" style="padding:2px 8px; font-size:11px; height:24px;">Seleccionar / Deseleccionar</button>
        </div>
        <div>${itemsTecHtml}</div>
      </div>
    `;
  }

  container.innerHTML = html;
  actualizarTotalAsistente();
}

function actualizarTotalAsistente() {
  if (!state._asistenteData || !state._asistenteData.diag) return;
  const diag = state._asistenteData.diag;
  let count = 0;

  const checkedEntities = {};
  document.querySelectorAll('.asistente-check-subitem').forEach(chk => {
    if (chk.checked) {
      const mod = chk.getAttribute('data-module');
      const ent = decodeURIComponent(chk.getAttribute('data-entity'));
      if (!checkedEntities[mod]) checkedEntities[mod] = new Set();
      checkedEntities[mod].add(ent);
    }
  });

  if (diag.faltantes.termo && checkedEntities.termo) {
    count += diag.faltantes.termo.filter(it => checkedEntities.termo.has(it.area)).length;
  }
  if (diag.faltantes.centrifugas && checkedEntities.centrifugas) {
    count += diag.faltantes.centrifugas.filter(it => checkedEntities.centrifugas.has(it.centrifuga)).length;
  }
  if (diag.faltantes.mesones && checkedEntities.mesones) {
    count += diag.faltantes.mesones.filter(it => checkedEntities.mesones.has(it.sala)).length;
  }
  if (diag.faltantes.refriTemp && checkedEntities.refriTemp) {
    count += diag.faltantes.refriTemp.filter(it => checkedEntities.refriTemp.has(it.equipo)).length;
  }
  if (diag.faltantes.conductividad && checkedEntities.conductividad && checkedEntities.conductividad.has('conductividad')) {
    count += diag.faltantes.conductividad.length;
  }
  if (diag.faltantes.cobas && checkedEntities.cobas) {
    count += diag.faltantes.cobas.filter(it => checkedEntities.cobas.has(it.equipo)).length;
  }
  if (diag.faltantes.elimMuestras && checkedEntities.elimMuestras && checkedEntities.elimMuestras.has('elimMuestras')) {
    count += diag.faltantes.elimMuestras.length;
  }
  if (diag.faltantes.hematologia && checkedEntities.hematologia) {
    count += diag.faltantes.hematologia.filter(it => checkedEntities.hematologia.has(it.equipo)).length;
  }
  if (diag.faltantes.tecEspeciales && checkedEntities.tecEspeciales) {
    count += diag.faltantes.tecEspeciales.filter(it => checkedEntities.tecEspeciales.has(it.equipo)).length;
  }

  const btnTxt = document.getElementById('btn-asistente-exec-text');
  const btnExec = document.getElementById('btn-asistente-ejecutar');
  if (btnTxt) btnTxt.textContent = `⚡ Regularizar ${count} Registro(s)`;
  if (btnExec) btnExec.disabled = (count === 0);
}

async function ejecutarRegularizacionMasiva() {
  if (!state._asistenteData || !state._asistenteData.diag) return;
  const data = state._asistenteData;
  const diag = data.diag;

  const errEl = document.getElementById('asistente-error-step2');
  errEl.style.display = 'none';
  errEl.textContent = '';

  const checkedEntities = {};
  const entitySiglas = {};
  let missingSiglaFound = false;

  document.querySelectorAll('.asistente-check-subitem').forEach(chk => {
    if (chk.checked) {
      const mod = chk.getAttribute('data-module');
      const ent = decodeURIComponent(chk.getAttribute('data-entity'));
      if (!checkedEntities[mod]) checkedEntities[mod] = new Set();
      checkedEntities[mod].add(ent);

      const parentSubitem = chk.closest('.asistente-subitem');
      const siglaInp = parentSubitem ? parentSubitem.querySelector('.asistente-sigla-subitem') : null;
      const sigla = (siglaInp ? siglaInp.value : '').trim().toUpperCase();
      if (!sigla || sigla.length < 2) {
        missingSiglaFound = true;
      }
      if (!entitySiglas[mod]) entitySiglas[mod] = {};
      entitySiglas[mod][ent] = sigla;
    }
  });

  if (Object.keys(checkedEntities).length === 0) {
    errEl.textContent = 'No ha seleccionado ningún ítem para regularizar.';
    errEl.style.display = 'block';
    return;
  }

  if (missingSiglaFound) {
    errEl.textContent = 'Debe indicar las iniciales del responsable (mín. 2 caracteres) para cada ítem seleccionado.';
    errEl.style.display = 'block';
    return;
  }

  // Validate all unique initials in Personal Maestro
  const allSiglas = new Set();
  Object.values(entitySiglas).forEach(entMap => {
    Object.values(entMap).forEach(s => allSiglas.add(s));
  });

  if (typeof ensureResponsableRegistered === 'function') {
    for (const s of allSiglas) {
      const ok = await ensureResponsableRegistered(s);
      if (!ok) return;
    }
  }

  // Save last used global initials
  const globalRespInput = document.getElementById('asistente-resp-global');
  const globalResp = globalRespInput && globalRespInput.value.trim().length >= 2
    ? globalRespInput.value.trim().toUpperCase()
    : Array.from(allSiglas)[0];

  if (globalResp) {
    try { localStorage.setItem('last_user_initials', globalResp); } catch(e){}
  }

  // Build payload
  const payload = {};

  if (diag.faltantes.termo && checkedEntities.termo) {
    const tempInput = parseFloat(document.getElementById('asistente-termo-temp').value) || 21.5;
    const humInput = parseFloat(document.getElementById('asistente-termo-hum').value) || 45;
    payload.termo = diag.faltantes.termo
      .filter(it => checkedEntities.termo.has(it.area))
      .map(it => ({
        ...it,
        temp: tempInput,
        hum: humInput,
        responsable: entitySiglas.termo[it.area] || globalResp
      }));
  }

  if (diag.faltantes.centrifugas && checkedEntities.centrifugas) {
    payload.centrifugas = diag.faltantes.centrifugas
      .filter(it => checkedEntities.centrifugas.has(it.centrifuga))
      .map(it => ({
        ...it,
        responsable: entitySiglas.centrifugas[it.centrifuga] || globalResp
      }));
  }

  if (diag.faltantes.mesones && checkedEntities.mesones) {
    payload.mesones = diag.faltantes.mesones
      .filter(it => checkedEntities.mesones.has(it.sala))
      .map(it => ({
        ...it,
        responsable: entitySiglas.mesones[it.sala] || globalResp
      }));
  }

  if (diag.faltantes.refriTemp && checkedEntities.refriTemp) {
    payload.refriTemp = diag.faltantes.refriTemp
      .filter(it => checkedEntities.refriTemp.has(it.equipo))
      .map(it => ({
        ...it,
        responsable: entitySiglas.refriTemp[it.equipo] || globalResp
      }));
  }

  if (diag.faltantes.conductividad && checkedEntities.conductividad && checkedEntities.conductividad.has('conductividad')) {
    const condRaw = parseFloat(document.getElementById('asistente-conduct-val').value);
    const condInput = (!isNaN(condRaw)) ? condRaw : 0.42;
    payload.conductividad = diag.faltantes.conductividad.map(it => ({
      ...it,
      conductividad: condInput,
      responsable: entitySiglas.conductividad['conductividad'] || globalResp
    }));
  }

  if (diag.faltantes.cobas && checkedEntities.cobas) {
    payload.cobas = diag.faltantes.cobas
      .filter(it => checkedEntities.cobas.has(it.equipo))
      .map(it => ({
        ...it,
        responsable: entitySiglas.cobas[it.equipo] || globalResp
      }));
  }

  if (diag.faltantes.elimMuestras && checkedEntities.elimMuestras && checkedEntities.elimMuestras.has('elimMuestras')) {
    payload.elimMuestras = diag.faltantes.elimMuestras.map(it => ({
      ...it,
      responsable: entitySiglas.elimMuestras['elimMuestras'] || globalResp
    }));
  }

  if (diag.faltantes.hematologia && checkedEntities.hematologia) {
    payload.hematologia = diag.faltantes.hematologia
      .filter(it => checkedEntities.hematologia.has(it.equipo))
      .map(it => ({
        ...it,
        responsable: entitySiglas.hematologia[it.equipo] || globalResp
      }));
  }

  if (diag.faltantes.tecEspeciales && checkedEntities.tecEspeciales) {
    payload.tecEspeciales = diag.faltantes.tecEspeciales
      .filter(it => checkedEntities.tecEspeciales.has(it.equipo))
      .map(it => ({
        ...it,
        responsable: entitySiglas.tecEspeciales[it.equipo] || globalResp
      }));
  }

  const spin = document.getElementById('spinner-asistente-exec');
  const btnTxt = document.getElementById('btn-asistente-exec-text');
  if (spin) spin.style.display = 'inline-block';
  if (btnTxt) btnTxt.textContent = 'Guardando registros por lotes...';

  try {
    const res = await apiPost({
      action: 'ejecutarRegularizacionBatch',
      mes: data.mes,
      anio: data.anio,
      responsable: globalResp,
      password: data.password,
      observacion: data.observacion,
      payload: payload
    });

    if (!res || !res.success) {
      errEl.textContent = res ? res.error : 'Error al guardar regularización.';
      errEl.style.display = 'block';
    } else {
      showToast('✅ ' + res.message);
      state.dashCache = null;
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();

      document.getElementById('asistente-step-1').style.display = 'none';
      document.getElementById('asistente-step-2').style.display = 'none';
      document.getElementById('asistente-step-3').style.display = 'block';

      const descEl = document.getElementById('asistente-success-desc');
      if (descEl) descEl.textContent = res.message;

      const statsEl = document.getElementById('asistente-success-stats');
      if (statsEl && res.stats) {
        let statsHtml = '<strong style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-color);">Detalle de registros creados:</strong>';
        if (res.stats.termo) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🌡️ Temp. Ambiental: <strong>${res.stats.termo}</strong></div>`;
        if (res.stats.centrifugas) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• ⚙️ Centrífugas: <strong>${res.stats.centrifugas}</strong></div>`;
        if (res.stats.mesones) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🧽 Mesones: <strong>${res.stats.mesones}</strong></div>`;
        if (res.stats.refriTemp) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🧊 Refrigeradores: <strong>${res.stats.refriTemp}</strong></div>`;
        if (res.stats.conductividad) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 💧 Conductividad: <strong>${res.stats.conductividad}</strong></div>`;
        if (res.stats.cobas) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🔬 Cobas: <strong>${res.stats.cobas}</strong> tareas</div>`;
        if (res.stats.hematologia) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🩸 Hematología: <strong>${res.stats.hematologia}</strong> registros</div>`;
        if (res.stats.tecEspeciales) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🧬 Téc. Especiales: <strong>${res.stats.tecEspeciales}</strong> registros</div>`;
        if (res.stats.elimMuestras) statsHtml += `<div style="font-size:12px; color:var(--text-dim); margin-bottom:3px;">• 🗑️ Eliminación Muestras: <strong>${res.stats.elimMuestras}</strong></div>`;
        statsEl.innerHTML = statsHtml;
      }
    }
  } catch (e) {
    errEl.textContent = 'Error al ejecutar regularización: ' + e.toString();
    errEl.style.display = 'block';
  } finally {
    if (spin) spin.style.display = 'none';
    if (btnTxt) btnTxt.textContent = '⚡ Regularizar Todo Ahora';
  }
}

function finalizarAsistente() {
  closeAsistenteModal();
  if (state._asistenteData) {
    state.dashMes = state._asistenteData.mes;
    state.dashAnio = state._asistenteData.anio;
    const mesEl = document.getElementById('dash-mes');
    const anioEl = document.getElementById('dash-anio');
    if (mesEl) mesEl.value = state.dashMes;
    if (anioEl) anioEl.value = state.dashAnio;
  }
  navigateTo('dashboard');
}

// ── Módulos: Hematología & Técnicas Especiales ───────────────────
const MANT_AREA_CFG = {
  'hematologia': {
    prefix: 'hema',
    tbodyId: 'tbody-recent-hematologia',
    refreshBtnId: 'btn-refresh-recent-hematologia',
    filterId: 'filter-recent-hema',
    recentAction: 'getRecentHematologia',
    dashKey: 'hematologia',
    obsListId: 'list-hema-obs',
    label: 'Hematología'
  },
  'tec-especiales': {
    prefix: 'tecesp',
    tbodyId: 'tbody-recent-tecesp',
    refreshBtnId: 'btn-refresh-recent-tecesp',
    filterId: 'filter-recent-tecesp',
    recentAction: 'getRecentTecEspeciales',
    dashKey: 'tecEspeciales',
    obsListId: 'list-tecesp-obs',
    label: 'Técnicas Especiales'
  }
};

const recentMantAreaCache = {
  'hematologia': [],
  'tec-especiales': []
};

function _getMantCfg(area) {
  return MANT_AREA_CFG[area] || MANT_AREA_CFG['hematologia'];
}

function initMantencionAreaUI(area) {
  const cfg = _getMantCfg(area);
  if (typeof getEquiposByArea !== 'function') return;
  const items = getEquiposByArea(area);
  const subgrupos = (typeof getSubgruposByArea === 'function') ? getSubgruposByArea(area) : [];

  const sgBar = document.getElementById(`${cfg.prefix}-subgroup-filters`);
  if (sgBar) {
    let pillsHtml = `<button type="button" class="subgroup-pill active" data-sg="" onclick="filterMantSubgrupo('${area}', '')">Todos</button>`;
    subgrupos.forEach(sg => {
      pillsHtml += `<button type="button" class="subgroup-pill" data-sg="${escapeHtml(sg)}" onclick="filterMantSubgrupo('${area}', '${escapeHtml(sg).replace(/'/g, "\\'")}')">${escapeHtml(sg)}</button>`;
    });
    sgBar.innerHTML = pillsHtml;
  }

  filterMantSubgrupo(area, '');

  const recentFilter = document.getElementById(cfg.filterId);
  if (recentFilter) {
    recentFilter.innerHTML = '<option value="">Todos los equipos</option>' +
      items.map(eq => `<option value="${escapeHtml(eq.nombre)}">${escapeHtml(eq.nombre)}</option>`).join('');
  }

  if (area === 'hematologia') {
    const chipsBox = document.getElementById('hema-microscopios-chips');
    if (chipsBox) {
      const micros = items.filter(eq => eq.modoEspecial === 'lote_microscopios');
      chipsBox.innerHTML = micros.map(eq => {
        const shortLbl = eq.nombre.replace(/^Microscopio\s+/i, '');
        return `<button type="button" class="micro-chip" data-eq-id="${escapeHtml(eq.id)}" onclick="toggleMicroscopioChip('${escapeHtml(eq.id)}')"><span>🔬</span><span class="micro-chip-label">${escapeHtml(shortLbl)}</span></button>`;
      }).join('');
    }
  }
}

function filterMantSubgrupo(area, subgrupo) {
  const cfg = _getMantCfg(area);
  const sgBar = document.getElementById(`${cfg.prefix}-subgroup-filters`);
  if (sgBar) {
    sgBar.querySelectorAll('.subgroup-pill').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset.sg || '') === (subgrupo || ''));
    });
  }

  const sel = document.getElementById(`${cfg.prefix}-equipo`);
  if (!sel || typeof getEquiposByArea !== 'function') return;
  const prevVal = sel.value;
  const allItems = getEquiposByArea(area);
  const items = subgrupo ? allItems.filter(eq => eq.subgrupo === subgrupo) : allItems;
  const sgs = subgrupo ? [subgrupo] : ((typeof getSubgruposByArea === 'function') ? getSubgruposByArea(area) : []);

  let opts = '<option value="">Seleccionar equipo…</option>';
  sgs.forEach(sg => {
    const groupEqs = items.filter(eq => eq.subgrupo === sg);
    if (!groupEqs.length) return;
    opts += `<optgroup label="${escapeHtml(sg)}">`;
    groupEqs.forEach(eq => {
      opts += `<option value="${escapeHtml(eq.id)}">${escapeHtml(eq.nombre)}</option>`;
    });
    opts += '</optgroup>';
  });
  sel.innerHTML = opts;

  if (prevVal && items.some(eq => eq.id === prevVal)) {
    sel.value = prevVal;
  } else if (subgrupo && items.length === 1) {
    sel.value = items[0].id;
    onSelectMantEquipo(area);
  } else {
    onSelectMantEquipo(area);
  }
}

function selectMantEquipoFromQR(area, rawVal) {
  const cfg = _getMantCfg(area);
  const sel = document.getElementById(`${cfg.prefix}-equipo`);
  if (!sel || typeof findEquipoMantencion !== 'function') return false;

  let decoded = String(rawVal || '').trim();
  try { decoded = decodeURIComponent(decoded).trim(); } catch (e) {}
  filterMantSubgrupo(area, '');

  const ind = document.getElementById(`${cfg.prefix}-prefill-indicator`);
  const indName = document.getElementById(`${cfg.prefix}-prefill-name`);

  if (area === 'hematologia' && decoded.toLowerCase() === 'microscopios-todos') {
    sel.value = 'microscopio-1';
    onSelectMantEquipo(area);
    selectAllMicroscopios(true);
    if (ind && indName) {
      indName.textContent = 'Microscopios 1 al 8 (Todos)';
      ind.style.display = 'block';
    }
    return true;
  }

  const eq = findEquipoMantencion(decoded);
  if (!eq || eq.area !== area) return false;
  sel.value = eq.id;
  onSelectMantEquipo(area);
  if (ind && indName) {
    indName.textContent = eq.nombre;
    ind.style.display = 'block';
  }
  return true;
}

function toggleMicroscopioChip(eqId) {
  const chipsBox = document.getElementById('hema-microscopios-chips');
  if (!chipsBox) return;
  const chip = chipsBox.querySelector(`.micro-chip[data-eq-id="${eqId}"]`);
  if (chip) chip.classList.toggle('selected');
}

function selectAllMicroscopios(all) {
  const chipsBox = document.getElementById('hema-microscopios-chips');
  const selEl = document.getElementById('hema-equipo');
  if (!chipsBox) return;
  const currentId = selEl ? selEl.value : '';
  chipsBox.querySelectorAll('.micro-chip').forEach(ch => {
    if (all) {
      ch.classList.add('selected');
    } else {
      ch.classList.toggle('selected', ch.dataset.eqId === currentId);
    }
  });
}

window.toggleMantFreqAll = function(btn, containerId, freq) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const items = box.querySelectorAll(`.checklist-item[data-freq="${freq}"]`);
  if (!items.length) return;
  const allSel = Array.from(items).every(el => el.classList.contains('selected'));
  items.forEach(el => el.classList.toggle('selected', !allSel));
  btn.textContent = allSel ? '☑️ Marcar todas' : '⬜ Desmarcar todas';
};

window.setHaemaPair = function(mode) {
  const chks = [];
  for (let c = 1; c <= 4; c++) {
    const chk = document.getElementById(`haema-chk-${c}`);
    if (chk) chks.push({ idx: c, el: chk });
  }
  chks.forEach(item => {
    if (mode === '1-2') item.el.checked = (item.idx === 1 || item.idx === 2);
    else if (mode === '3-4') item.el.checked = (item.idx === 3 || item.idx === 4);
    else if (mode === 'all') item.el.checked = true;
    else if (mode === 'none') item.el.checked = false;
  });
};

function onSelectMantEquipo(area) {
  const cfg = _getMantCfg(area);
  const sel = document.getElementById(`${cfg.prefix}-equipo`);
  const eqId = sel ? sel.value : '';
  const eq = (eqId && typeof findEquipoMantencion === 'function') ? findEquipoMantencion(eqId) : null;

  const noteEl = document.getElementById(`${cfg.prefix}-note-box`);
  const tasksGroup = document.getElementById(`${cfg.prefix}-tasks-group`);
  const tasksLabel = document.getElementById(`${cfg.prefix}-tasks-label`);
  const tasksCont = document.getElementById(`${cfg.prefix}-tasks-container`);

  const microLote = document.getElementById('hema-microscopios-lote');
  const serieGrp = document.getElementById('hema-serie-group');
  const solGrp = document.getElementById('tecesp-soluciona-group');
  const haemaCard = document.getElementById('card-haema-matrix');

  if (!eq) {
    if (noteEl) noteEl.style.display = 'none';
    if (tasksGroup) tasksGroup.style.display = 'none';
    if (tasksCont) tasksCont.innerHTML = '';
    if (area === 'hematologia' && microLote) microLote.style.display = 'none';
    if (area === 'hematologia' && serieGrp) serieGrp.style.display = 'none';
    if (area === 'tec-especiales' && solGrp) solGrp.style.display = 'none';
    return;
  }

  if (noteEl) {
    if (eq.notaTecnica) {
      noteEl.innerHTML = `<div class="note-box-title">📌 Nota de Registro</div>${eq.notaTecnica}`;
      noteEl.style.display = 'block';
    } else {
      noteEl.style.display = 'none';
    }
  }
  if (area === 'hematologia' && microLote) {
    const isMicro = eq.modoEspecial === 'lote_microscopios';
    microLote.style.display = isMicro ? 'block' : 'none';
    if (isMicro) selectAllMicroscopios(false);
  }
  if (area === 'hematologia' && serieGrp) {
    serieGrp.style.display = (eq.campoExtra === 'serie') ? 'block' : 'none';
  }
  if (area === 'tec-especiales' && solGrp) {
    solGrp.style.display = (eq.campoExtra === 'se_soluciona') ? 'block' : 'none';
  }
  if (area === 'hematologia' && haemaCard && eq.id === 'haema-t4') {
    haemaCard.style.display = 'block';
    renderHaemaT4Matrix();
  }

  if (!tasksGroup || !tasksCont) return;
  tasksGroup.style.display = 'block';

  if (eq.modoEspecial === 'canales_haema') {
    if (tasksLabel) tasksLabel.textContent = 'Canales Controlados y Hora de Ejecución';
    const now = (typeof getServerNow === 'function') ? getServerNow() : new Date();
    const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const canalPauta = (eq.pautas && eq.pautas[0]) ? eq.pautas[0] : { items: [] };
    const canales = (canalPauta.items && canalPauta.items.length)
      ? canalPauta.items.map(it => it.nombre)
      : ['Canal 1', 'Canal 2', 'Canal 3', 'Canal 4'];
    tasksCont.innerHTML = `
      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:10px;">
        <label class="form-label" for="haema-hora" style="margin:0;">🕐 Hora Control:</label>
        <input type="time" id="haema-hora" class="form-control" value="${hhmm}" style="width:auto; min-width:130px;" required />
        <button type="button" class="chip-group-btn" onclick="setHaemaPair('1-2')">⚡ Par 1–2</button>
        <button type="button" class="chip-group-btn" onclick="setHaemaPair('3-4')">⚡ Par 3–4</button>
        <button type="button" class="chip-group-btn" onclick="setHaemaPair('all')">✅ Todos</button>
        <button type="button" class="chip-group-btn" onclick="setHaemaPair('none')">🧹 Limpiar</button>
      </div>
      <div class="haema-channels-grid">
        ${canales.map((cName, idx) => {
          const num = idx + 1;
          return `
            <div class="haema-channel-card">
              <label style="display:flex; align-items:center; gap:8px; font-weight:700; cursor:pointer; margin-bottom:6px;">
                <input type="checkbox" id="haema-chk-${num}" checked style="width:18px; height:18px; cursor:pointer;" />
                <span>${escapeHtml(cName)}</span>
              </label>
              <select id="haema-est-${num}" class="form-control" style="padding:6px 8px; font-size:0.85rem;">
                <option value="OK" selected>✓ OK / Dentro de Rango</option>
                <option value="Fuera de rango">⚠️ Fuera de Rango</option>
                <option value="No usado">— No usado</option>
              </select>
            </div>
          `;
        }).join('')}
      </div>
    `;
    return;
  }

  if (tasksLabel) tasksLabel.textContent = 'Actividades Realizadas';
  const contId = `${cfg.prefix}-tasks-container`;
  let html = '';
  const grupos = eq.pautas || [];

  grupos.forEach((grp) => {
    const tareas = grp.items || [];
    const hasExplicitPrecheck = tareas.some(t => t.premarcadoItem === true || t.premarcadoItem === false);
    const shouldPrecheckGroup = (!hasExplicitPrecheck && (grp.premarcado === true || grp.frecuencia === 'Diaria'));

    const freqEsc = escapeHtml(grp.frecuencia);
    const displayLabel = escapeHtml(grp.displayFreq || grp.frecuencia);
    html += `
      <div class="mant-freq-block" style="margin-bottom:12px; border:1px solid var(--border); border-radius:10px; padding:10px 12px; background:var(--card-bg-alt, rgba(255,255,255,0.03));">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
          <strong style="font-size:0.9rem;">${displayLabel}${grp.alertaDias ? ' <span style="font-size:11px; color:var(--text-dim); font-weight:normal;">(alerta c/' + grp.alertaDias + 'd)</span>' : ''}</strong>
          <button type="button" class="btn btn-secondary btn-sm" style="width:auto; padding:3px 9px; font-size:11px;" onclick="toggleMantFreqAll(this, '${contId}', '${freqEsc.replace(/'/g, "\\'")}')">☑️ Marcar / Desmarcar</button>
        </div>
        <div class="checklist-grid">
          ${tareas.map(t => {
            const checked = hasExplicitPrecheck ? (t.premarcadoItem === true) : shouldPrecheckGroup;
            return `
              <div class="checklist-item${checked ? ' selected' : ''}" data-freq="${freqEsc}" data-task-name="${escapeHtml(t.nombre)}" onclick="this.classList.toggle('selected')">
                <div class="checkbox-box"></div>
                <div class="checklist-label">${escapeHtml(t.nombre)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  });

  tasksCont.innerHTML = html;
}

async function submitMantencionArea(area, e) {
  if (e) e.preventDefault();
  const cfg = _getMantCfg(area);
  const fechaEl = document.getElementById(`${cfg.prefix}-fecha`);
  if (fechaEl && !validateDateInputNotFuture(fechaEl)) return;

  const selEl = document.getElementById(`${cfg.prefix}-equipo`);
  const eqId = selEl ? selEl.value : '';
  const eq = (eqId && typeof findEquipoMantencion === 'function') ? findEquipoMantencion(eqId) : null;
  if (!eq) {
    showToast('Seleccione un equipo.', 'error');
    return;
  }

  const respEl = document.getElementById(`${cfg.prefix}-resp`);
  const respVal = respEl ? respEl.value.trim().toUpperCase() : '';
  if (!respVal) {
    showToast('Responsable es obligatorio.', 'error');
    return;
  }
  if (!(await ensureResponsableRegistered(respVal))) return;

  let equiposPayload = [eq.nombre];
  if (area === 'hematologia' && eq.modoEspecial === 'lote_microscopios') {
    const selectedChips = Array.from(document.querySelectorAll('#hema-microscopios-chips .micro-chip.selected'));
    if (!selectedChips.length) {
      showToast('Seleccione al menos un microscopio.', 'error');
      return;
    }
    equiposPayload = selectedChips.map(ch => {
      const mEq = findEquipoMantencion(ch.dataset.eqId);
      return mEq ? mEq.nombre : ch.dataset.eqId;
    });
  }

  let actividades = [];

  if (eq.modoEspecial === 'canales_haema') {
    const horaEl = document.getElementById('haema-hora');
    const hora = horaEl && horaEl.value ? horaEl.value : '08:00';
    for (let c = 1; c <= 4; c++) {
      const chk = document.getElementById(`haema-chk-${c}`);
      const est = document.getElementById(`haema-est-${c}`);
      if (chk && chk.checked) {
        const estVal = est ? est.value : 'OK';
        actividades.push({
          frecuencia: 'Control Canal',
          nombre: `Canal ${c}: ${estVal} (${hora})`
        });
      }
    }
    if (!actividades.length) {
      showToast('Seleccione al menos un canal de Haema T4.', 'error');
      return;
    }
  } else {
    const checkedItems = Array.from(document.querySelectorAll(`#${cfg.prefix}-tasks-container .checklist-item.selected`));
    if (!checkedItems.length) {
      showToast('Seleccione al menos una actividad.', 'error');
      return;
    }
    actividades = checkedItems.map(el => ({
      frecuencia: el.dataset.freq || 'Diaria',
      nombre: el.dataset.taskName || el.textContent.trim()
    }));
  }

  const obsEl = document.getElementById(`${cfg.prefix}-obs`);
  const obsVal = obsEl ? obsEl.value.trim() : '';
  const serieEl = document.getElementById('hema-serie');
  const serieVal = (area === 'hematologia' && eq.campoExtra === 'serie' && serieEl) ? serieEl.value.trim() : '';
  const solEl = document.getElementById('tecesp-soluciona');
  const solVal = (area === 'tec-especiales' && eq.campoExtra === 'se_soluciona' && solEl) ? solEl.value : '';

  setLoading(`btn-${cfg.prefix}-submit`, `spinner-${cfg.prefix}`, `btn-${cfg.prefix}-text`, true);
  try {
    const r = await apiPost({
      action: 'saveMantencionArea',
      area: area,
      fecha: fechaEl ? fechaEl.value : today(),
      subgrupo: eq.subgrupo,
      equipo: eq.nombre,
      equipos: equiposPayload,
      responsable: respVal,
      actividades: actividades,
      observaciones: obsVal,
      serie: serieVal,
      se_soluciona: solVal
    });

    if (r && r.success) {
      try { localStorage.setItem('last_user_initials', respVal); } catch (ex) {}
      addDatalistOption(cfg.obsListId, obsVal);
      showToast('✅ ' + r.message);
      if (obsEl) obsEl.value = '';
      if (serieEl) serieEl.value = '';
      if (solEl) solEl.value = 'No aplica';
      if (fechaEl) fechaEl.value = today();
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      prefetchDashboard();
      if (r.recentRecords && Array.isArray(r.recentRecords)) {
        recentMantAreaCache[area] = r.recentRecords;
        renderRecentMantAreaTable(area, recentMantAreaCache[area]);
      } else {
        loadRecentMantArea(area);
      }
      if (area === 'hematologia' && eq.id === 'haema-t4') {
        renderHaemaT4Matrix();
      }
      onSelectMantEquipo(area);
    } else {
      showToast('❌ ' + (r && r.error ? r.error : 'Error al guardar'), 'error');
    }
  } catch (err) {
    showToast('❌ Error al guardar: ' + (err.message || 'Error de conexión'), 'error');
  } finally {
    setLoading(`btn-${cfg.prefix}-submit`, `spinner-${cfg.prefix}`, `btn-${cfg.prefix}-text`, false);
  }
}

async function renderHaemaT4Matrix(forceFresh) {
  const card = document.getElementById('card-haema-matrix');
  const box = document.getElementById('haema-matrix-content');
  if (!card || !box) return;

  const now = (typeof getServerNow === 'function') ? getServerNow() : new Date();
  const mes = state.dashMes || (now.getMonth() + 1);
  const anio = state.dashAnio || now.getFullYear();

  try {
    if (forceFresh && typeof clearRecordsMonthCache === 'function') {
      clearRecordsMonthCache(mes, anio);
    }
    const reg = await getRegistrosForMonth(mes, anio);
    const list = ((reg && reg.hematologia) ? reg.hematologia : []).filter(r => r.equipo === 'Canal Controlado Haema T4');

    const selHema = document.getElementById('hema-equipo');
    const isHaemaSelected = selHema && selHema.value === 'haema-t4';
    if (!list.length && !isHaemaSelected) {
      card.style.display = 'none';
      return;
    }
    card.style.display = 'block';

    if (!list.length) {
      box.innerHTML = '<div style="padding:12px; text-align:center; color:var(--text-dim); font-size:0.85rem;">Sin controles de canales registrados este mes.</div>';
      return;
    }

    const byDateHora = {};
    list.forEach(r => {
      const act = String(r.actividad || '');
      const mTime = act.match(/\((\d{1,2}:\d{2})\)/);
      const hora = mTime ? mTime[1] : '--:--';
      const key = `${r.fecha}|${hora}`;
      if (!byDateHora[key]) {
        byDateHora[key] = { fecha: r.fecha, dia: parseInt(r.dia, 10) || 0, hora: hora, ch: {}, resp: r.responsable };
      }
      const mCh = act.match(/Canal\s*([1-4]):\s*([^()]+)/i);
      if (mCh) {
        byDateHora[key].ch[mCh[1]] = mCh[2].trim();
      }
    });

    const rows = Object.values(byDateHora).sort((a, b) => {
      if (b.dia !== a.dia) return b.dia - a.dia;
      return b.hora > a.hora ? 1 : (b.hora < a.hora ? -1 : 0);
    });
    const renderCell = (val) => {
      if (!val) return '<span style="color:var(--text-dim);">—</span>';
      if (val.toUpperCase() === 'OK') return '<span class="chip-ok" style="padding:2px 6px; border-radius:6px; font-size:0.75rem;">✓ OK</span>';
      if (val.indexOf('Fuera') !== -1) return '<span class="chip-missing" style="padding:2px 6px; border-radius:6px; font-size:0.75rem;">⚠️ F/R</span>';
      return `<span class="chip-na" style="padding:2px 6px; border-radius:6px; font-size:0.75rem;">${escapeHtml(val)}</span>`;
    };

    box.innerHTML = `
      <table class="haema-matrix-table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Canal 1</th>
            <th>Canal 2</th>
            <th>Canal 3</th>
            <th>Canal 4</th>
            <th>Resp</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(rw => `
            <tr>
              <td><strong>${escapeHtml(formatDDMMYYYY(rw.fecha))}</strong></td>
              <td>${escapeHtml(rw.hora)}</td>
              <td>${renderCell(rw.ch['1'])}</td>
              <td>${renderCell(rw.ch['2'])}</td>
              <td>${renderCell(rw.ch['3'])}</td>
              <td>${renderCell(rw.ch['4'])}</td>
              <td><strong>${escapeHtml(getInicialesResponsable(rw.resp))}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    box.innerHTML = '<div style="padding:10px; color:var(--text-dim);">No se pudo cargar la matriz.</div>';
  }
}

async function loadRecentMantArea(area) {
  const cfg = _getMantCfg(area);
  const lockKey = 'mant_' + area;
  if (inFlightRecent[lockKey]) return inFlightRecent[lockKey];
  const tbody = document.getElementById(cfg.tbodyId);
  if (!tbody) return;
  const cacheArr = recentMantAreaCache[area] || [];
  if (!cacheArr.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #94a3b8;">🔄 Cargando registros recientes...</td></tr>';
  }
  setRecentRefreshBtnLoading(cfg.refreshBtnId, true);

  inFlightRecent[lockKey] = (async () => {
    try {
      const r = await apiGet({ action: cfg.recentAction, limit: 25 });
      if (r && r.success && Array.isArray(r.records)) {
        recentMantAreaCache[area] = r.records;
        renderRecentMantAreaTable(area, r.records);
      } else {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #ef4444;">Error cargando registros</td></tr>';
      }
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #ef4444;">Error de conexión</td></tr>';
    } finally {
      delete inFlightRecent[lockKey];
      setRecentRefreshBtnLoading(cfg.refreshBtnId, false);
    }
  })();
  return inFlightRecent[lockKey];
}

function renderRecentMantAreaTable(area, records) {
  const cfg = _getMantCfg(area);
  const list = records || recentMantAreaCache[area] || [];
  const tbody = document.getElementById(cfg.tbodyId);
  if (!tbody) return;
  const filterEl = document.getElementById(cfg.filterId);
  const filterVal = filterEl ? filterEl.value : '';

  const indexed = list.map((r, idx) => ({ r, idx })).filter(item => !filterVal || item.r.equipo === filterVal);
  if (!indexed.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 16px; color: #94a3b8;">No hay registros recientes.</td></tr>';
    return;
  }

  tbody.innerHTML = indexed.map(({ r, idx }) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 8px 4px; white-space: nowrap;"><strong>${escapeHtml(formatDDMMYYYY(r.fecha))}</strong></td>
      <td style="padding: 8px 4px; font-weight:600;">${escapeHtml(r.equipo || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; font-weight:700; letter-spacing:1px; white-space: nowrap;" title="${escapeHtml(getNombreResponsable(r.responsable))}">${escapeHtml(getInicialesResponsable(r.responsable))}</td>
      <td style="padding: 8px 4px;"><span class="chip" style="font-size:0.75rem;">${escapeHtml(r.frecuencia || '-')}</span></td>
      <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.actividad || '-')}</td>
      <td style="padding: 8px 4px; font-size: 0.82rem;">${escapeHtml(r.observaciones || '-')}</td>
      <td style="padding: 8px 4px; text-align: center; white-space: nowrap;">
        <button type="button" class="btn btn-secondary" style="padding: 4px 6px; font-size: 0.75rem;" onclick="openEditMantAreaModal('${area}', ${idx})" title="Editar">✏️ Edit</button>
        <button type="button" class="btn btn-danger" style="padding: 4px 6px; font-size: 0.75rem; margin-left: 2px;" onclick="confirmDeleteMantArea('${area}', ${idx})" title="Eliminar">🗑️ Elim</button>
      </td>
    </tr>
  `).join('');
}

function openEditMantAreaModal(area, idx) {
  const rec = (recentMantAreaCache[area] || [])[idx];
  if (!rec) return;
  const cfg = _getMantCfg(area);

  document.getElementById('edit-mant-area-key').value = area;
  document.getElementById('edit-mant-area-rowindex').value = rec.rowIndex;
  document.getElementById('edit-mant-area-fecha-reg').value = rec.fecha_registro || '';
  document.getElementById('edit-mant-area-old-mes').value = rec.mes || '';
  document.getElementById('edit-mant-area-old-anio').value = rec.anio || '';
  document.getElementById('edit-mant-area-fecha').value = parseFechaToInput(rec.fecha);

  const eqSel = document.getElementById('edit-mant-area-equipo');
  if (eqSel && typeof getEquiposByArea === 'function') {
    const eqs = getEquiposByArea(area);
    eqSel.innerHTML = eqs.map(eq => `<option value="${escapeHtml(eq.nombre)}">${escapeHtml(eq.nombre)}</option>`).join('');
    if (!eqs.some(eq => eq.nombre === rec.equipo) && rec.equipo) {
      eqSel.innerHTML += `<option value="${escapeHtml(rec.equipo)}">${escapeHtml(rec.equipo)}</option>`;
    }
    eqSel.value = rec.equipo || '';
  }

  document.getElementById('edit-mant-area-frecuencia').value = rec.frecuencia || 'Diaria';
  document.getElementById('edit-mant-area-resp').value = getInicialesResponsable(rec.responsable);
  document.getElementById('edit-mant-area-actividad').value = rec.actividad || '';
  document.getElementById('edit-mant-area-obs').value = rec.observaciones || '';

  const titleEl = document.getElementById('modal-edit-mant-area-title');
  if (titleEl) titleEl.textContent = `✏️ Editar Mantención — ${cfg.label}`;

  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  const modal = document.getElementById('modal-edit-mant-area');
  if (modal) modal.style.display = 'block';
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('active');
}

async function submitEditMantArea(e) {
  e.preventDefault();
  const fechaInput = document.getElementById('edit-mant-area-fecha');
  if (!validateDateInputNotFuture(fechaInput)) return;

  const area = document.getElementById('edit-mant-area-key').value || 'hematologia';
  const respVal = document.getElementById('edit-mant-area-resp').value.trim().toUpperCase();
  if (!(await ensureResponsableRegistered(respVal))) return;

  setLoading('btn-edit-mant-area-submit', 'spinner-edit-mant-area', 'btn-edit-mant-area-text', true);
  try {
    const res = await apiPost({
      action: 'updateMantencionArea',
      area: area,
      rowIndex: parseInt(document.getElementById('edit-mant-area-rowindex').value, 10),
      fecha_registro: document.getElementById('edit-mant-area-fecha-reg').value,
      fecha: fechaInput.value,
      equipo: document.getElementById('edit-mant-area-equipo').value,
      frecuencia: document.getElementById('edit-mant-area-frecuencia').value,
      actividad: document.getElementById('edit-mant-area-actividad').value,
      responsable: respVal,
      observaciones: document.getElementById('edit-mant-area-obs').value
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      closeModal({ target: document.getElementById('modal-overlay') });
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentMantAreaCache[area] = res.recentRecords;
        renderRecentMantAreaTable(area, res.recentRecords);
      } else {
        loadRecentMantArea(area);
      }
      if (area === 'hematologia') renderHaemaT4Matrix();
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al actualizar'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al actualizar', 'error');
  } finally {
    setLoading('btn-edit-mant-area-submit', 'spinner-edit-mant-area', 'btn-edit-mant-area-text', false);
  }
}

async function confirmDeleteMantArea(area, idx) {
  if (_deletingRowLock) return;
  const rec = (recentMantAreaCache[area] || [])[idx];
  if (!rec) return;
  if (!confirm(`¿Está seguro de eliminar el registro de "${rec.equipo}" (${rec.actividad}) del día ${rec.fecha}?`)) return;

  _deletingRowLock = true;
  try {
    const res = await apiPost({
      action: 'deleteMantencionArea',
      area: area,
      rowIndex: rec.rowIndex,
      fecha_registro: rec.fecha_registro,
      mes: rec.mes,
      anio: rec.anio
    });

    if (res && res.success) {
      showToast('✅ ' + res.message);
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      if (typeof prefetchDashboard === 'function') prefetchDashboard();
      if (res.recentRecords && Array.isArray(res.recentRecords)) {
        recentMantAreaCache[area] = res.recentRecords;
        renderRecentMantAreaTable(area, res.recentRecords);
      } else {
        loadRecentMantArea(area);
      }
      if (area === 'hematologia') renderHaemaT4Matrix();
    } else {
      showToast('❌ ' + (res && res.error ? res.error : 'Error al eliminar'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al eliminar', 'error');
  } finally {
    _deletingRowLock = false;
  }
}

function indexMantRecordsByEquipoAndDay(records) {
  const byEq = {};
  (records || []).forEach(r => {
    const eq = r.equipo || '';
    const d = parseInt(r.dia, 10);
    if (!eq || !d) return;
    if (!byEq[eq]) byEq[eq] = {};
    if (!byEq[eq][d]) byEq[eq][d] = [];
    byEq[eq][d].push(r);
  });
  return byEq;
}

function renderMantAreaDailyCard(areaKey, title, records, targetDay, targetDateObj, isHabit) {
  if (typeof getEquiposByArea !== 'function') return '';
  const items = getEquiposByArea(areaKey);
  const subgrupos = getSubgruposByArea(areaKey);
  const byEq = indexMantRecordsByEquipoAndDay(records);

  let html = `<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">${title}</div>`;
  subgrupos.forEach(sg => {
    const eqs = items.filter(e => e.subgrupo === sg);
    html += `<details class="dash-subgroup-details" open><summary style="font-size:12px; font-weight:700; color:var(--text-dim); margin:6px 0; cursor:pointer;">${escapeHtml(sg)} (${eqs.length})</summary><div class="status-grid">`;
    eqs.forEach(eq => {
      const dayRecs = (byEq[eq.nombre] && byEq[eq.nombre][targetDay]) ? byEq[eq.nombre][targetDay] : [];
      if (eq.regimen === 'sin_alerta') {
        const doneCnt = dayRecs.length;
        html += `<div class="status-item ${doneCnt ? 'done' : 'opt'}" style="${doneCnt ? '' : 'opacity:0.7;'}" title="Registro por uso / demanda (sin alerta)">` +
                `<span class="status-dot ${doneCnt ? 'green' : 'gray'}" style="${doneCnt ? '' : 'background:#64748b;'}"></span>` +
                `<span class="status-item-label">${escapeHtml(eq.nombre)}${doneCnt ? ' (' + doneCnt + ')' : ' (s/uso)'}</span></div>`;
        return;
      }
      const done = dayRecs.length > 0;
      const exigible = (typeof esDiaExigibleEquipo === 'function') ? esDiaExigibleEquipo(eq, targetDateObj, isHabit) : isHabit;
      if (done) {
        html += `<div class="status-item done"><span class="status-dot green"></span><span class="status-item-label">${escapeHtml(eq.nombre)}</span></div>`;
      } else if (!exigible) {
        html += `<div class="status-item opt" style="opacity:0.55;" title="No exigido hoy"><span class="status-dot gray" style="background:#64748b;"></span><span class="status-item-label">${escapeHtml(eq.nombre)} (N/A)</span></div>`;
      } else {
        html += `<div class="status-item miss"><span class="status-dot red"></span><span class="status-item-label">${escapeHtml(eq.nombre)}</span></div>`;
      }
    });
    html += '</div></details>';
  });
  html += '</div>';
  return html;
}

function renderMantAreaMonthlyCard(areaKey, title, records, dh, diasNoHabilesSet, isReviewed) {
  if (typeof getEquiposByArea !== 'function') return '';
  const items = getEquiposByArea(areaKey);
  const subgrupos = getSubgruposByArea(areaKey);
  const byEq = indexMantRecordsByEquipoAndDay(records);
  const revTag = isReviewed
    ? ' <span class="badge-pill" style="font-size:11px; background:rgba(22,163,74,0.18); color:#22c55e; padding:2px 8px; border-radius:10px; margin-left:8px;">✓ Revisado</span>'
    : ' <span class="badge-pill" style="font-size:11px; background:rgba(148,163,184,0.15); color:var(--text-dim); padding:2px 8px; border-radius:10px; margin-left:8px;">Pendiente rev.</span>';

  let html = `<div class="card card-sm" style="margin-bottom:12px;"><div class="status-section-title">${title}${revTag}</div>`;
  subgrupos.forEach(sg => {
    const eqs = items.filter(e => e.subgrupo === sg);
    html += `<details class="dash-subgroup-details" open><summary style="font-size:12px; font-weight:700; color:var(--text-dim); margin:8px 0 4px; cursor:pointer;">${escapeHtml(sg)}</summary>`;
    eqs.forEach(eq => {
      const eqMap = byEq[eq.nombre] || {};
      let miss = 0;
      let chips = '';
      for (let d = 1; d <= dh; d++) {
        const dayRecs = eqMap[d] || [];
        if (eq.regimen === 'sin_alerta') {
          if (dayRecs.length > 0) {
            chips += `<span class="day-chip chip-ok" title="Día ${d}: ${dayRecs.length} registro(s)">${d}</span>`;
          } else {
            chips += `<span class="day-chip chip-na" title="Día ${d}: Registro opcional">${d}</span>`;
          }
          continue;
        }
        const perRec = dayRecs.find(r => r.frecuencia === 'Semanal' || r.frecuencia === 'Quincenal' || r.frecuencia === 'Mensual');
        const hasDaily = dayRecs.length > 0;
        const esHabil = !isNonWorkingDay(d, state.dashMes, state.dashAnio, diasNoHabilesSet);
        const dt = new Date(state.dashAnio, state.dashMes - 1, d);
        const exigible = (typeof esDiaExigibleEquipo === 'function') ? esDiaExigibleEquipo(eq, dt, esHabil) : esHabil;

        if (perRec) {
          const letter = perRec.frecuencia === 'Quincenal' ? 'Q' : (perRec.frecuencia === 'Mensual' ? 'M' : 'S');
          chips += `<span class="day-chip chip-ok chip-semanal" title="Día ${d}: ${perRec.frecuencia}">${d}<span class="chip-badge-s">${letter}</span></span>`;
        } else if (hasDaily) {
          chips += `<span class="day-chip chip-ok" title="Día ${d}: Registrado">${d}</span>`;
        } else if (!exigible) {
          chips += `<span class="day-chip chip-na" title="Día ${d}: No exigido">${d}</span>`;
        } else {
          miss++;
          chips += `<span class="day-chip chip-missing" title="Día ${d}: Faltante">${d}</span>`;
        }
      }
      const regHint = eq.regimen === '24_7'
        ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);"> (24/7)</span>'
        : (eq.regimen === 'mar_mie_habil'
          ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);"> (Mar/Mié hábiles)</span>'
          : (eq.regimen === 'sin_alerta' ? '<span style="font-weight:normal; font-size:11px; color:var(--text-dim);"> (Sin alerta)</span>' : ''));
      html += `<div style="font-size:12px;font-weight:600;margin:8px 0 4px;">${escapeHtml(eq.nombre)}${regHint} ${eq.regimen === 'sin_alerta' ? '' : (miss ? '(' + miss + ' faltantes)' : '✓')}</div><div class="missing-grid">${chips}</div>`;
    });
    html += '</details>';
  });
  html += '</div>';
  return html;
}

// ── Refrigeradores y Congeladores — Hoja de Vida, Inventario y Fallos ──
let _refriCurrentBitacora = [];

function _normRefriText(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function getFilteredRefriList() {
  const all = Array.isArray(state.refrigeradores) ? state.refrigeradores : [];
  const f = state.refriVidaFilter || 'activos';
  const inp = document.getElementById('refri-vida-search-input');
  const rawQ = inp ? inp.value : '';
  const tokens = _normRefriText(rawQ).split(/[\s\-–—,.:/]+/).filter(Boolean);

  return all.filter(function(r) {
    const estado = r.estado || 'Operativo';
    const isBaja = (estado === 'Dado de baja');
    if (f === 'baja') {
      if (!isBaja) return false;
    } else {
      if (isBaja) return false;
      if (f === 'refrigeradores' && String(r.tipo || '').toLowerCase().indexOf('congel') !== -1) return false;
      if (f === 'congeladores' && String(r.tipo || '').toLowerCase().indexOf('congel') === -1) return false;
      if (f === 'manual' && !((typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI'))) return false;
      if (f === 'alerta' && estado === 'Operativo') return false;
    }
    if (!tokens.length) return true;
    const blob = _normRefriText([r.equipo, r.tipo, r.marca, r.modelo, r.serie, r.inventario, r.puerta, r.ubicacion, r.receptor, r.estado, r.comentario].join(' '));
    return tokens.every(function(tok) { return blob.indexOf(tok) !== -1; });
  });
}

function renderRefriFleetView() {
  const all = Array.isArray(state.refrigeradores) ? state.refrigeradores : [];
  const activos = all.filter(function(r) { return (r.estado || 'Operativo') !== 'Dado de baja'; });
  const operativos = activos.filter(function(r) { return (r.estado || 'Operativo') === 'Operativo'; });
  const conFalla = activos.filter(function(r) { return (r.estado || 'Operativo') !== 'Operativo'; });
  const manuales = activos.filter(function(r) {
    return (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI');
  });

  const kpiBox = document.getElementById('refri-vida-kpis');
  if (kpiBox) {
    kpiBox.innerHTML =
      '<div class="refri-kpi-card"><span class="refri-kpi-val">' + activos.length + '</span><span class="refri-kpi-lbl">🧊 Equipos activos</span></div>' +
      '<div class="refri-kpi-card"><span class="refri-kpi-val" style="color:var(--success);">' + operativos.length + '</span><span class="refri-kpi-lbl">✅ Operativos</span></div>' +
      '<div class="refri-kpi-card"><span class="refri-kpi-val" style="color:' + (conFalla.length ? '#d97706' : 'var(--text)') + ';">' + conFalla.length + '</span><span class="refri-kpi-lbl">⚠️ Obs. / Apagado / Falla</span></div>' +
      '<div class="refri-kpi-card"><span class="refri-kpi-val" style="color:var(--primary);">' + manuales.length + '</span><span class="refri-kpi-lbl">📝 Temp. manual 24/7</span></div>';
  }

  // Sync active filter pill
  document.querySelectorAll('#refri-vida-filters .subgroup-pill').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.filter === (state.refriVidaFilter || 'activos'));
  });

  const grid = document.getElementById('refri-fleet-grid');
  if (!grid) return;
  const filtered = getFilteredRefriList();
  if (!filtered.length) {
    grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:16px; color:var(--text-dim); font-size:13px;">Sin equipos que coincidan con el filtro actual.</div>';
    return;
  }

  const selCode = (document.getElementById('refri-vida-select') ? document.getElementById('refri-vida-select').value : '') || state.selectedRefri;
  grid.innerHTML = filtered.map(function(r) {
    const isCong = String(r.tipo || '').toLowerCase().indexOf('congel') !== -1;
    const icon = isCong ? '🧊' : '❄️';
    const estado = r.estado || 'Operativo';
    const badgeCls = (typeof getRefriEstadoBadgeClass === 'function') ? getRefriEstadoBadgeClass(estado) : 'refri-state-ok';
    const isManual = (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI');
    const isSel = (selCode === r.equipo);
    const shortEst = estado === 'Apagado / Descongelación' ? 'Apagado' : (estado === 'Descompuesto / Sin uso' ? 'Sin uso' : estado);
    return (
      '<button type="button" class="refri-fleet-card' + (isSel ? ' selected' : '') + '" onclick="selectRefriVida(\'' + escapeHtml(r.equipo).replace(/'/g, '&#039;') + '\')">' +
        '<div class="refri-fleet-card-head">' +
          '<span class="refri-fleet-code">' + icon + ' ' + escapeHtml(r.equipo) + '</span>' +
          '<span class="refri-state-badge ' + badgeCls + '" style="font-size:10px; padding:1px 6px;">' + escapeHtml(shortEst) + '</span>' +
        '</div>' +
        '<div class="refri-fleet-ubi">' + escapeHtml(r.ubicacion || '-') + (r.puerta && r.puerta !== 'No aplica' ? ' · ' + escapeHtml(r.puerta) : '') + '</div>' +
        '<div class="refri-fleet-foot">' +
          '<span>' + escapeHtml((typeof formatRefriRange === 'function') ? formatRefriRange(r, true) : (r.tempMin + ' a ' + r.tempMax + '°C')) + '</span>' +
          '<span>' + (isManual ? '📝 Manual' : ('📡 ' + escapeHtml(r.receptor || '-'))) + '</span>' +
        '</div>' +
      '</button>'
    );
  }).join('');
}

function setRefriVidaFilter(filterKey) {
  state.refriVidaFilter = filterKey || 'activos';
  renderRefriFleetView();
}

function showRefriVidaDropdown() {
  const dd = document.getElementById('refri-vida-search-dropdown');
  if (!dd) return;
  dd.style.display = 'block';
  renderRefriVidaDropdown(getFilteredRefriList());
  if (window._rfOnClickOutside) {
    document.removeEventListener('click', window._rfOnClickOutside);
  }
  window._rfOnClickOutside = function(ev) {
    const inp = document.getElementById('refri-vida-search-input');
    const clr = document.getElementById('btn-clear-refri-search');
    if (dd && !dd.contains(ev.target) && ev.target !== inp && ev.target !== clr) {
      hideRefriVidaDropdown();
    }
  };
  setTimeout(function() {
    if (window._rfOnClickOutside) document.addEventListener('click', window._rfOnClickOutside);
  }, 10);
}

function hideRefriVidaDropdown() {
  const dd = document.getElementById('refri-vida-search-dropdown');
  if (dd) dd.style.display = 'none';
  if (window._rfOnClickOutside) {
    document.removeEventListener('click', window._rfOnClickOutside);
    window._rfOnClickOutside = null;
  }
}

function renderRefriVidaDropdown(items) {
  const dd = document.getElementById('refri-vida-search-dropdown');
  if (!dd) return;
  if (!items || !items.length) {
    dd.innerHTML = '<div style="padding:12px; color:var(--text-dim); font-size:13px; text-align:center;">Sin resultados.</div>';
    return;
  }
  dd.innerHTML = items.map(function(r) {
    return (
      '<div class="custom-dropdown-item" data-eq="' + escapeHtml(r.equipo) + '" onclick="selectRefriVida(this.dataset.eq)">' +
        '<span style="font-weight:600; font-size:13.5px; color:var(--text);">' + escapeHtml(r.equipo) + ' — ' + escapeHtml(r.marca || '') + ' ' + escapeHtml(r.modelo || '') + '</span>' +
        '<span style="font-size:11px; color:var(--text-dim);">📍 ' + escapeHtml(r.ubicacion || '-') + ' · Puerta: ' + escapeHtml(r.puerta || '-') + ' · S/N: ' + escapeHtml(r.serie || '-') + '</span>' +
      '</div>'
    );
  }).join('');
}

function filterRefriVidaSearch() {
  const inp = document.getElementById('refri-vida-search-input');
  const clr = document.getElementById('btn-clear-refri-search');
  if (clr) clr.style.display = (inp && inp.value.trim()) ? 'flex' : 'none';
  const filtered = getFilteredRefriList();
  renderRefriFleetView();
  const dd = document.getElementById('refri-vida-search-dropdown');
  if (dd && dd.style.display !== 'none') {
    renderRefriVidaDropdown(filtered);
  }
}

function clearRefriVidaSearch(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const inp = document.getElementById('refri-vida-search-input');
  if (inp) inp.value = '';
  const clr = document.getElementById('btn-clear-refri-search');
  if (clr) clr.style.display = 'none';
  hideRefriVidaDropdown();
  renderRefriFleetView();
}

function selectRefriVida(code, skipScroll) {
  const r = (state.refrigeradores || []).find(function(x) { return x.equipo === code; });
  if (!r) return;
  state.selectedRefri = r.equipo;
  const hidden = document.getElementById('refri-vida-select');
  if (hidden) hidden.value = r.equipo;
  hideRefriVidaDropdown();
  renderRefriFleetView();

  const cont = document.getElementById('refri-details-container');
  if (cont) cont.style.display = '';
  const view = document.getElementById('refri-view-panel');
  const form = document.getElementById('form-refri-master');
  if (view) view.style.display = '';
  if (form) form.style.display = 'none';
  const btnEdit = document.getElementById('btn-edit-refri-master');
  if (btnEdit) btnEdit.textContent = '✏️ Modificar Parámetros';
  const btnTemp = document.getElementById('btn-refri-go-temp');
  if (btnTemp) btnTemp.style.display = (r.estado === 'Dado de baja') ? 'none' : '';
  const fTitle = document.getElementById('refri-ficha-title');
  if (fTitle) fTitle.textContent = '📋 Ficha Técnica — ' + r.equipo;

  const bitCard = document.getElementById('refri-bitacora-form-card');
  if (bitCard) bitCard.style.display = '';
  const histCard = document.getElementById('refri-bitacora-history-card');
  if (histCard) histCard.style.display = '';

  const estado = r.estado || 'Operativo';
  const badgeCls = (typeof getRefriEstadoBadgeClass === 'function') ? getRefriEstadoBadgeClass(estado) : 'refri-state-ok';
  const isManual = (typeof esRefriExigibleManual === 'function') ? esRefriExigibleManual(r) : (String(r.exigeManual || '').toUpperCase() === 'SI');
  const badgesEl = document.getElementById('refri-ficha-badges');
  if (badgesEl) {
    badgesEl.innerHTML =
      '<span class="refri-state-badge ' + badgeCls + '">' + escapeHtml(estado) + '</span>' +
      (isManual
        ? '<span class="refri-state-badge refri-state-manual">📝 Exige Temperatura Manual 24/7</span>'
        : '<span class="refri-state-badge refri-state-off">📡 Monitoreo: ' + escapeHtml(r.receptor || 'Sin alerta manual') + '</span>');
  }

  const setTxt = function(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = (val !== undefined && val !== null && String(val).trim() !== '') ? String(val) : '—';
  };
  setTxt('lbl-rf-equipo', r.equipo);
  const hasR = (typeof hasRefriRange === 'function') ? hasRefriRange(r) : (r.tempMin !== null && r.tempMin !== undefined && r.tempMin !== '' && r.tempMax !== null && r.tempMax !== undefined && r.tempMax !== '');
  setTxt('lbl-rf-tipo-rango', hasR ? (r.tipo + ' (' + r.tempMin + ' a ' + r.tempMax + ' °C)') : (r.tipo + ' — Sin rango definido'));
  setTxt('lbl-rf-marca', r.marca);
  setTxt('lbl-rf-modelo', r.modelo);
  setTxt('lbl-rf-serie', r.serie);
  setTxt('lbl-rf-inv', r.inventario);
  setTxt('lbl-rf-puerta', r.puerta);
  setTxt('lbl-rf-ubicacion', r.ubicacion);
  setTxt('lbl-rf-receptor', r.receptor);
  setTxt('lbl-rf-exige', String(r.exigeManual || 'NO').toUpperCase() === 'SI' ? 'SI (Alerta diaria 20:00)' : 'NO');
  setTxt('lbl-rf-comentario', r.comentario);

  // Fill edit form
  document.getElementById('edit-rf-is-new').value = '0';
  const eqInp = document.getElementById('edit-rf-equipo');
  if (eqInp) { eqInp.value = r.equipo; eqInp.readOnly = true; }
  document.getElementById('edit-rf-tipo').value = r.tipo || 'Refrigerador';
  document.getElementById('edit-rf-tmin').value = (r.tempMin !== null && r.tempMin !== undefined && r.tempMin !== '') ? r.tempMin : '';
  document.getElementById('edit-rf-tmax').value = (r.tempMax !== null && r.tempMax !== undefined && r.tempMax !== '') ? r.tempMax : '';
  document.getElementById('edit-rf-marca').value = r.marca || '';
  document.getElementById('edit-rf-modelo').value = r.modelo || '';
  document.getElementById('edit-rf-serie').value = r.serie || '';
  document.getElementById('edit-rf-inv').value = r.inventario || 'Sin número';
  document.getElementById('edit-rf-puerta').value = r.puerta || '';
  document.getElementById('edit-rf-ubicacion').value = r.ubicacion || '';
  document.getElementById('edit-rf-receptor').value = (r.receptor === 'TBC' || r.receptor === 'URG' || r.receptor === 'Manual') ? r.receptor : 'Manual';
  document.getElementById('edit-rf-exige').value = String(r.exigeManual || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO';
  document.getElementById('edit-rf-estado').value = estado;
  document.getElementById('edit-rf-comentario').value = r.comentario || '';
  document.getElementById('edit-rf-password').value = '';

  const bitFecha = document.getElementById('rf-bit-fecha');
  if (bitFecha) bitFecha.value = today();

  loadRefriBitacora(r.equipo);
  if (!skipScroll && cont && typeof cont.scrollIntoView === 'function') {
    cont.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function openNewRefriMasterForm() {
  const cont = document.getElementById('refri-details-container');
  if (cont) cont.style.display = '';
  const view = document.getElementById('refri-view-panel');
  const form = document.getElementById('form-refri-master');
  if (view) view.style.display = 'none';
  if (form) form.style.display = '';
  document.getElementById('refri-bitacora-form-card').style.display = 'none';
  document.getElementById('refri-bitacora-history-card').style.display = 'none';
  document.getElementById('btn-refri-go-temp').style.display = 'none';
  document.getElementById('btn-edit-refri-master').textContent = '✕ Cerrar';
  document.getElementById('refri-ficha-title').textContent = '➕ Agregar Nuevo Refrigerador / Congelador';
  document.getElementById('edit-rf-is-new').value = '1';
  const eqInp = document.getElementById('edit-rf-equipo');
  if (eqInp) { eqInp.value = ''; eqInp.readOnly = false; }
  document.getElementById('edit-rf-tipo').value = 'Refrigerador';
  onRefriTipoPresetChange();
  document.getElementById('edit-rf-marca').value = '';
  document.getElementById('edit-rf-modelo').value = '';
  document.getElementById('edit-rf-serie').value = '';
  document.getElementById('edit-rf-inv').value = 'Sin número';
  document.getElementById('edit-rf-puerta').value = '';
  document.getElementById('edit-rf-ubicacion').value = '';
  document.getElementById('edit-rf-receptor').value = 'TBC';
  document.getElementById('edit-rf-exige').value = 'NO';
  document.getElementById('edit-rf-estado').value = 'Operativo';
  document.getElementById('edit-rf-comentario').value = '';
  document.getElementById('edit-rf-resp').value = '';
  document.getElementById('edit-rf-password').value = '';
  if (cont && typeof cont.scrollIntoView === 'function') cont.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function toggleEditRefriMaster() {
  const isNew = document.getElementById('edit-rf-is-new').value === '1';
  const view = document.getElementById('refri-view-panel');
  const form = document.getElementById('form-refri-master');
  const btn = document.getElementById('btn-edit-refri-master');
  if (isNew) {
    document.getElementById('refri-details-container').style.display = 'none';
    document.getElementById('edit-rf-is-new').value = '0';
    return;
  }
  const editing = form.style.display === '';
  if (editing) {
    form.style.display = 'none';
    view.style.display = '';
    if (btn) btn.textContent = '✏️ Modificar Parámetros';
  } else {
    view.style.display = 'none';
    form.style.display = '';
    document.getElementById('edit-rf-password').value = '';
    if (btn) btn.textContent = '👁️ Ver Ficha';
  }
}

function onRefriTipoPresetChange() {
  const tipo = document.getElementById('edit-rf-tipo').value;
  const tMin = document.getElementById('edit-rf-tmin');
  const tMax = document.getElementById('edit-rf-tmax');
  if (!tMin || !tMax) return;
  if (tipo === 'Congelador (-70°C)') { tMin.value = -80; tMax.value = -50; }
  else if (tipo === 'Congelador (-40°C)') { tMin.value = -45; tMax.value = -30; }
  else if (tipo === 'Congelador (-20°C)') { tMin.value = -30; tMax.value = -15; }
  else if (tipo === 'Congelador (sin rango)') { tMin.value = ''; tMax.value = ''; }
  else { tMin.value = 2; tMax.value = 8; }
}

async function saveRefriMasterForm(e) {
  e.preventDefault();
  const respVal = document.getElementById('edit-rf-resp').value.trim().toUpperCase();
  if (!respVal) { showToast('Ingrese las iniciales del responsable.', 'error'); return; }
  if (!(await ensureResponsableRegistered(respVal))) return;

  const payload = {
    action: 'saveOrUpdateRefriMaestro',
    equipo: document.getElementById('edit-rf-equipo').value.trim(),
    tipo: document.getElementById('edit-rf-tipo').value,
    tempMin: document.getElementById('edit-rf-tmin').value,
    tempMax: document.getElementById('edit-rf-tmax').value,
    marca: document.getElementById('edit-rf-marca').value.trim(),
    modelo: document.getElementById('edit-rf-modelo').value.trim(),
    serie: document.getElementById('edit-rf-serie').value.trim(),
    inventario: document.getElementById('edit-rf-inv').value.trim() || 'Sin número',
    puerta: document.getElementById('edit-rf-puerta').value.trim(),
    ubicacion: document.getElementById('edit-rf-ubicacion').value.trim(),
    receptor: document.getElementById('edit-rf-receptor').value,
    exigeManual: document.getElementById('edit-rf-exige').value,
    estado: document.getElementById('edit-rf-estado').value,
    comentario: document.getElementById('edit-rf-comentario').value.trim(),
    responsable: respVal,
    password: document.getElementById('edit-rf-password').value
  };

  setLoading('btn-save-rf-master', 'spinner-save-rf-master', 'btn-save-rf-master-text', true);
  try {
    const res = await apiPost(payload);
    if (res && res.success) {
      showToast('✅ ' + res.message, 'success');
      if (Array.isArray(res.refrigeradores)) {
        state.refrigeradores = res.refrigeradores;
        if (state.dashMaestros) state.dashMaestros.refrigeradores = res.refrigeradores;
      }
      addDatalistOption('list-refri-comentario', payload.comentario);
      if (typeof populateRefriSelectsAndChips === 'function') populateRefriSelectsAndChips();
      if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
      prefetchDashboard();
      selectRefriVida(payload.equipo, true);
    } else {
      showToast('❌ ' + ((res && res.error) || 'Error al guardar ficha'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al guardar ficha', 'error');
  }
  setLoading('btn-save-rf-master', 'spinner-save-rf-master', 'btn-save-rf-master-text', false);
}

async function loadRefriBitacora(equipo) {
  const loading = document.getElementById('refri-bitacora-loading');
  const empty = document.getElementById('refri-bitacora-history-empty');
  const list = document.getElementById('refri-bitacora-history-list');
  if (!loading || !empty || !list) return;
  loading.style.display = 'block';
  empty.style.display = 'none';
  list.style.display = 'none';
  try {
    const data = await apiGet({ action: 'getRefriHistorial', equipo: equipo });
    _refriCurrentBitacora = Array.isArray(data) ? data : [];
    loading.style.display = 'none';
    renderRefriBitacoraList();
  } catch (e) {
    loading.style.display = 'none';
    empty.textContent = 'Error cargando historial.';
    empty.style.display = 'block';
  }
}

function renderRefriBitacoraList() {
  const empty = document.getElementById('refri-bitacora-history-empty');
  const list = document.getElementById('refri-bitacora-history-list');
  const filtEl = document.getElementById('filter-refri-bitacora-anio');
  const mode = filtEl ? filtEl.value : 'todos';
  if (!empty || !list) return;

  const filtered = (_refriCurrentBitacora || []).filter(function(ev) {
    if (mode === '2026') return parseInt(ev.anio, 10) === 2026;
    if (mode === '2025') return parseInt(ev.anio, 10) === 2025;
    if (mode === 'fallos') {
      const t = String(ev.tipo_evento || '').toLowerCase();
      return t.indexOf('fallo') !== -1 || t.indexOf('alerta') !== -1;
    }
    if (mode === 'mantenciones') {
      const t = String(ev.tipo_evento || '').toLowerCase();
      return t.indexOf('mantención') !== -1 || t.indexOf('reparación') !== -1 || t.indexOf('batería') !== -1;
    }
    return true;
  });

  if (!filtered.length) {
    empty.textContent = 'Sin eventos registrados para el filtro seleccionado.';
    empty.style.display = 'block';
    list.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = filtered.map(function(ev) {
    const fStr = formatDDMMYYYY(ev.fecha);
    const estBadge = ev.estado_resultante
      ? ' <span class="refri-state-badge ' + ((typeof getRefriEstadoBadgeClass === 'function') ? getRefriEstadoBadgeClass(ev.estado_resultante) : 'refri-state-off') + '" style="font-size:10px; padding:1px 6px;">→ ' + escapeHtml(ev.estado_resultante) + '</span>'
      : '';
    const otUrl = (ev.enlace_ot && /^https?:\/\//i.test(ev.enlace_ot)) ? ev.enlace_ot : '';
    const otBtn = otUrl
      ? '<div><a href="' + escapeHtml(otUrl) + '" target="_blank" rel="noopener noreferrer" class="btn-drive-ot">📄 Ver Informe / OT ↗</a></div>'
      : '';
    return (
      '<div class="refri-timeline-item">' +
        '<div class="refri-timeline-head">' +
          '<span class="refri-timeline-type">' + escapeHtml(ev.tipo_evento || 'Evento') + estBadge + '</span>' +
          '<span class="refri-timeline-meta" title="' + escapeHtml(getNombreResponsable(ev.responsable)) + '">📅 ' + escapeHtml(fStr) + ' · 👤 ' + escapeHtml(ev.responsable === 'Histórico Planilla' ? 'Histórico' : getInicialesResponsable(ev.responsable)) + '</span>' +
        '</div>' +
        '<div class="refri-timeline-desc">' + escapeHtml(ev.descripcion || '') + '</div>' +
        otBtn +
      '</div>'
    );
  }).join('');
  list.style.display = 'block';
}

async function saveRefriBitacoraForm(e) {
  e.preventDefault();
  const eq = document.getElementById('refri-vida-select').value;
  if (!eq) { showToast('Seleccione un equipo primero.', 'error'); return; }
  const fechaEl = document.getElementById('rf-bit-fecha');
  if (!validateDateInputNotFuture(fechaEl)) return;
  const respVal = document.getElementById('rf-bit-resp').value.trim().toUpperCase();
  if (!respVal) { showToast('Ingrese las iniciales del responsable.', 'error'); return; }
  if (!(await ensureResponsableRegistered(respVal))) return;

  const payload = {
    action: 'saveRefriBitacora',
    equipo: eq,
    fecha: fechaEl.value,
    tipo_evento: document.getElementById('rf-bit-tipo').value,
    descripcion: document.getElementById('rf-bit-desc').value.trim(),
    enlace_ot: document.getElementById('rf-bit-ot').value.trim(),
    nuevo_estado: document.getElementById('rf-bit-nuevo-estado').value,
    responsable: respVal
  };

  setLoading('btn-save-rf-bitacora', 'spinner-save-rf-bitacora', 'btn-save-rf-bitacora-text', true);
  try {
    const res = await apiPost(payload);
    if (res && res.success) {
      showToast('✅ ' + res.message, 'success');
      addDatalistOption('list-refri-bitacora-desc', payload.descripcion);
      document.getElementById('rf-bit-tipo').value = '';
      document.getElementById('rf-bit-desc').value = '';
      document.getElementById('rf-bit-ot').value = '';
      document.getElementById('rf-bit-nuevo-estado').value = '';
      document.getElementById('rf-bit-resp').value = '';
      if (Array.isArray(res.refrigeradores)) {
        state.refrigeradores = res.refrigeradores;
        if (state.dashMaestros) state.dashMaestros.refrigeradores = res.refrigeradores;
        if (typeof populateRefriSelectsAndChips === 'function') populateRefriSelectsAndChips();
        if (typeof clearRecordsMonthCache === 'function') clearRecordsMonthCache();
        prefetchDashboard();
        selectRefriVida(eq, true);
      } else {
        loadRefriBitacora(eq);
      }
    } else {
      showToast('❌ ' + ((res && res.error) || 'Error al guardar evento'), 'error');
    }
  } catch (err) {
    showToast('❌ Error de conexión al guardar evento', 'error');
  }
  setLoading('btn-save-rf-bitacora', 'spinner-save-rf-bitacora', 'btn-save-rf-bitacora-text', false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
