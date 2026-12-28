// ============================================================
// PROYECTO RM — Motor Sandbox Local (Desarrollo / Validación)
// Intercepta apiGet y apiPost en localhost / 127.0.0.1 / ?mock=1
// Persistido en localStorage — ZERO peticiones a Google Sheets productivo
// Compatible con navegadores institucionales (sin ?. ni ??)
// ============================================================

(function() {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isLocalHost = window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1' ||
                    window.location.protocol === 'file:';
  var forceMock = params.get('mock') === '1';
  var forceLive = params.get('live') === '1';

  if ((!isLocalHost && !forceMock) || forceLive) {
    return;
  }

  window.IS_LOCAL_SANDBOX = true;
  var STORAGE_KEY = 'proyecto_rm_sandbox_db_v1';

  function pad2(n) { return String(n).padStart(2, '0'); }

  function parseDateISO(fechaStr) {
    var p = String(fechaStr || '').split('-');
    return { dia: parseInt(p[2], 10), mes: parseInt(p[1], 10), anio: parseInt(p[0], 10) };
  }

  function fmtDDMMYYYY(f) {
    return pad2(f.dia) + '/' + pad2(f.mes) + '/' + f.anio;
  }

  function nowISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function makeTs(idx) {
    var d = new Date();
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + String(d.getFullYear()).substring(2) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()) +
      (idx !== undefined ? ' #' + (idx + 1) : '');
  }

  function createInitialDb() {
    var now = new Date();
    var m = now.getMonth() + 1;
    var y = now.getFullYear();
    var dHoy = now.getDate();
    var d1 = Math.max(1, dHoy - 1);
    var d2 = Math.max(1, dHoy - 2);
    var fHoy = pad2(dHoy) + '/' + pad2(m) + '/' + y;
    var f1 = pad2(d1) + '/' + pad2(m) + '/' + y;
    var f2 = pad2(d2) + '/' + pad2(m) + '/' + y;

    return {
      _refriCatalogVersion: 2,
      maestros: {
        areas: ['Parasitología','Química','Hematología (2)','Urocultivos','TBC','VDRL','Bacteriología (2)','Preanálisis','Autoinmunidad','Biología Molecular','Fertilidad','Otros exámenes','Química (2)','Bacteriología (1)','Toma de Muestras','Hematología (1)','VIH'],
        areasDetailed: [
          {nombre:'Parasitología',horarioTurno:'si'},{nombre:'Química',horarioTurno:'si'},{nombre:'Hematología (2)',horarioTurno:'si'},
          {nombre:'Urocultivos',horarioTurno:'si'},{nombre:'TBC',horarioTurno:'si'},{nombre:'VDRL',horarioTurno:'si'},
          {nombre:'Bacteriología (2)',horarioTurno:'si'},{nombre:'Preanálisis',horarioTurno:'si'},{nombre:'Autoinmunidad',horarioTurno:'si'},
          {nombre:'Biología Molecular',horarioTurno:'si'},{nombre:'Fertilidad',horarioTurno:'si'},{nombre:'Otros exámenes',horarioTurno:'no'},
          {nombre:'Química (2)',horarioTurno:'si'},{nombre:'Bacteriología (1)',horarioTurno:'si'},{nombre:'Toma de Muestras',horarioTurno:'no'},
          {nombre:'Hematología (1)',horarioTurno:'si'},{nombre:'VIH',horarioTurno:'si'}
        ],
        centrifugas: ['Centrífuga 1','Centrífuga 2','Centrífuga 3','Centrífuga 4','Centrífuga 5','Centrífuga 18','Centrífuga 14','Centrífuga 9','Centrífuga 6','Centrífuga 8','Centrífuga 12','Centrífuga 11','Centrífuga 13','Centrífuga 19','Centrifuga 10'],
        centrifugasDetailed: [
          {nombre:'Centrífuga 1',horarioTurno:'si'},{nombre:'Centrífuga 2',horarioTurno:'si'},{nombre:'Centrífuga 3',horarioTurno:'si'},
          {nombre:'Centrífuga 4',horarioTurno:'si'},{nombre:'Centrífuga 5',horarioTurno:'no'},{nombre:'Centrífuga 18',horarioTurno:'si'},
          {nombre:'Centrífuga 14',horarioTurno:'no'},{nombre:'Centrífuga 9',horarioTurno:'no'},{nombre:'Centrífuga 6',horarioTurno:'no'},
          {nombre:'Centrífuga 8',horarioTurno:'no'},{nombre:'Centrífuga 12',horarioTurno:'no'},{nombre:'Centrífuga 11',horarioTurno:'no'},
          {nombre:'Centrífuga 13',horarioTurno:'si'},{nombre:'Centrífuga 19',horarioTurno:'no'},{nombre:'Centrifuga 10',horarioTurno:'no'}
        ],
        salas: ['Otros exámenes','Urgencias','Fertilidad','VDRL','Preanálisis - Sección Ambulatorio','Preanálisis','Preanálisis - Recepción','Bacteriología','Biología Molecular','Parasitología','TBC','Hematología','Autoinmunidad','Química','Toma de Muestras','VIH','Preparacion muestras de orina y multiproposito'],
        salasDetailed: [
          {nombre:'Otros exámenes',horarioTurno:'no'},{nombre:'Urgencias',horarioTurno:'si'},{nombre:'Fertilidad',horarioTurno:'no'},
          {nombre:'VDRL',horarioTurno:'no'},{nombre:'Preanálisis - Sección Ambulatorio',horarioTurno:'no'},{nombre:'Preanálisis',horarioTurno:'si'},
          {nombre:'Preanálisis - Recepción',horarioTurno:'si'},{nombre:'Bacteriología',horarioTurno:'si'},{nombre:'Biología Molecular',horarioTurno:'si'},
          {nombre:'Parasitología',horarioTurno:'no'},{nombre:'TBC',horarioTurno:'no'},{nombre:'Hematología',horarioTurno:'no'},
          {nombre:'Autoinmunidad',horarioTurno:'no'},{nombre:'Química',horarioTurno:'no'},{nombre:'Toma de Muestras',horarioTurno:'no'},
          {nombre:'VIH',horarioTurno:'no'},{nombre:'Preparacion muestras de orina y multiproposito',horarioTurno:'no'}
        ],
        acciones: ['En observación', 'Aviso a Mantención', 'Revisión de puerta/sellos'],
        refrigeradores: (typeof DEFAULT_REFRIGERADORES_CATALOG !== 'undefined' ? DEFAULT_REFRIGERADORES_CATALOG.map(function(x) { return Object.assign({}, x); }) : [
          {equipo:'R1',tipo:'Refrigerador',tempMin:2,tempMax:8,exigeManual:'NO',estado:'Operativo'},{equipo:'R2',tipo:'Refrigerador',tempMin:2,tempMax:8,exigeManual:'SI',estado:'Operativo'},
          {equipo:'R3',tipo:'Refrigerador',tempMin:2,tempMax:8,exigeManual:'SI',estado:'Operativo'},{equipo:'C1',tipo:'Congelador (-70°C)',tempMin:-80,tempMax:-50,exigeManual:'SI',estado:'Operativo'},
          {equipo:'C4',tipo:'Congelador (-20°C)',tempMin:-30,tempMax:-15,exigeManual:'SI',estado:'Operativo'},{equipo:'C8',tipo:'Congelador (sin rango)',tempMin:null,tempMax:null,exigeManual:'SI',estado:'Operativo'}
        ]),
        refriLimpieza: (typeof DEFAULT_REFRIGERADORES_CATALOG !== 'undefined'
          ? DEFAULT_REFRIGERADORES_CATALOG.filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; })
          : ['R1','R2','R3','C1','C4','C8']),
        etiquetadoras: [
          {nombreReal:'Etiquetadora 1',id:'EQ-01',nombrePractico:'Etiquetadora 01',modelo:'ZD220',tipoConexion:'USB',direccionIp:'No aplica',piso:'1er Piso',ubicacion:'Toma de Muestras',comentario:'Operativa'},
          {nombreReal:'Etiquetadora 2',id:'EQ-02',nombrePractico:'Etiquetadora 02',modelo:'ZD220',tipoConexion:'Ethernet',direccionIp:'10.10.20.12',piso:'2do Piso',ubicacion:'Hematología',comentario:'--'}
        ],
        personal: [
          {iniciales:'GRC',nombre:'GABRIEL RIVERA CONCHA',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'DRV',nombre:'DANIELA ROJAS VALDES',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'CAJ',nombre:'CAROLINA ARIAS JARA',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'AVV',nombre:'ANDREA VARGAS VEGA',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'MEH',nombre:'MARIA EUGENIA HERRERA',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'ORC',nombre:'OSCAR RIOS CASTRO',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'},
          {iniciales:'PMR',nombre:'PAULA MENDEZ ROJAS',estamento:'Tecnólogo Médico',activo:'SI',fecha:'01/01/2026'}
        ],
        elimSectores: typeof ELIM_SECTORES_DEF !== 'undefined' ? ELIM_SECTORES_DEF : [],
        sugerencias: {
          termoObs: ['Todo normal'], centObs: [], mesonObs: [], refriObs: ['Equipo operando normal', 'Puerta bien cerrada'],
          refriBitacoraDesc: ['Cambio de batería del sensor', 'ST realiza mantenimiento preventivo', 'Equipo fuera de servicio por falla'],
          refriComentario: ['Revisión pendiente por Equipos Médicos'],
          limpRefriObs: ['Limpieza externa sin observaciones'], conductObs: [], etComentario: [], etBitacoraDesc: [],
          cobasObs: ['Sin novedades'], hemaObs: ['Operativo'], tecEspObs: ['Equipo operativo']
        }
      },
      modulosActivos: {
        'termo': true, 'centrifugas': true, 'mesones': true, 'refri-temp': true,
        'limp-refri': true, 'conductividad': false, 'etiquetadoras': true,
        'cobas': true, 'hematologia': true, 'tec-especiales': true,
        'dxh900': true, 'elim-muestras': true
      },
      notificaciones: [
        {registro:'Temperatura Ambiental',clave:'termo',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'23:00'},
        {registro:'Mantenimiento Centrífugas',clave:'centrifugas',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'23:00'},
        {registro:'Limpieza Mesones',clave:'mesones',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'23:00'},
        {registro:'Temperatura Refrigeradores',clave:'refriTemp',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'20:00'},
        {registro:'Limpieza Refrigeradores',clave:'limpRefri',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'09:00'},
        {registro:'Conductividad del Agua',clave:'conductividad',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'20:00'},
        {registro:'Mantención Cobas',clave:'cobas',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'09:00'},
        {registro:'Mantención Hematología y Coagulación',clave:'hematologia',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'20:00'},
        {registro:'Mantención DxH 900 Urgencias',clave:'dxh900MantUrg',destinatarios:'urgencias.lab@hospitaldetalca.cl',pausado:false,hora:'20:00'},
        {registro:'Mantención Técnicas Especiales y Fertilidad',clave:'tecEspeciales',destinatarios:'tecesp.lab@hospitaldetalca.cl',pausado:false,hora:'20:00'},
        {registro:'Reparaciones DxH 900 Urgencias',clave:'dxh900',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'08:00'},
        {registro:'Registro de eliminación de muestras',clave:'elimMuestras',destinatarios:'grivera@hospitaldetalca.cl',pausado:false,hora:'08:00'}
      ],
      diasNoHabilesHRT: [],
      revisiones: [],
      dxh900: [],
      etiquetadorasReg: [],
      refriBitacoraReg: (typeof DEFAULT_REFRI_BITACORA_2025_2026 !== 'undefined' ? DEFAULT_REFRI_BITACORA_2025_2026.map(function(x) { return Object.assign({}, x); }) : []),
      regs: {
        termo: [
          {fecha:fHoy,dia:dHoy,mes:m,anio:y,responsable:'GABRIEL RIVERA CONCHA',temperatura:21.4,humedad:46,turno:'Mañana',area:'Química',accion_correctiva:'',observaciones:'',fecha_registro:makeTs(0)}
        ],
        centrifugas: [],
        mesones: [],
        refriTemp: [
          {fecha:fHoy,dia:dHoy,mes:m,anio:y,responsable:'GABRIEL RIVERA CONCHA',temperatura:4.2,turno:'Mañana',equipo:'R2',tipo:'Refrigerador',accion_correctiva:'',observaciones:'',fecha_registro:makeTs(0)},
          {fecha:fHoy,dia:dHoy,mes:m,anio:y,responsable:'GABRIEL RIVERA CONCHA',temperatura:-39.8,turno:'Mañana',equipo:'C8',tipo:'Congelador (sin rango)',accion_correctiva:'',observaciones:'Lectura estable',fecha_registro:makeTs(1)},
          {fecha:f1,dia:d1,mes:m,anio:y,responsable:'DANIELA ROJAS VALDES',temperatura:-20.4,turno:'Noche',equipo:'C4',tipo:'Congelador (-20°C)',accion_correctiva:'',observaciones:'',fecha_registro:makeTs(2)}
        ],
        limpiezaRefri: [],
        conductividad: [],
        cobas: [
          {fecha:fHoy,dia:dHoy,mes:m,anio:y,equipo:'Cobas 1',responsable:'GABRIEL RIVERA CONCHA',frecuencia:'Diaria',actividad:'Limpieza pipeta y puertos de vaciado (ISE), Limpieza pipetas y agujas de lavado (c702), Limpieza pipetas, agujas prelavado y sipper (e801), Pipe diario y rack verde',observaciones:'Prueba local',fecha_registro:makeTs(0)}
        ],
        hematologia: [
          {fecha:fHoy,dia:dHoy,mes:m,anio:y,subgrupo:'Analizadores Hematológicos',equipo:'DxH-900 1',responsable:'MEH',frecuencia:'Diaria',actividad:'Shutdown (30 min), Chequeos diarios (Control diario), Procesar Latron y CCI',observaciones:'',fecha_registro:makeTs(0)},
          {fecha:f1,dia:d1,mes:m,anio:y,subgrupo:'Coagulación',equipo:'STA R Max 3 - 1',responsable:'ORC',frecuencia:'Diaria',actividad:'Limpieza aguja perforación (10 minutos)',observaciones:'',fecha_registro:makeTs(1)},
          {fecha:f1,dia:d1,mes:m,anio:y,subgrupo:'Coagulación',equipo:'Canal Controlado Haema T4',responsable:'PMR',frecuencia:'Control Canal',actividad:'Canales: Canal 1, Canal 2 | Hora: 11:30',observaciones:'',fecha_registro:makeTs(2)},
          {fecha:f2,dia:d2,mes:m,anio:y,subgrupo:'Coagulación',equipo:'Canal Controlado Haema T4',responsable:'ORC',frecuencia:'Control Canal',actividad:'Canales: Canal 3, Canal 4 | Hora: 22:14',observaciones:'',fecha_registro:makeTs(3)}
        ],
        tecEspeciales: [
          {fecha:f1,dia:d1,mes:m,anio:y,subgrupo:'Autoinmunidad y Proteínas',equipo:'Hydrasys 2',responsable:'AVV',frecuencia:'Diaria',actividad:'Limpieza de superficie externa, Limpieza de superficie gel',observaciones:'',fecha_registro:makeTs(0)},
          {fecha:f1,dia:d1,mes:m,anio:y,subgrupo:'Autoinmunidad y Proteínas',equipo:'Alegria 1',responsable:'CAJ',frecuencia:'Diaria',actividad:'Limpieza de cabezal de la pipeta, Chequeo de contenedores',observaciones:'',fecha_registro:makeTs(1)}
        ],
        elimMuestras: []
      }
    };
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.maestros && parsed.regs) {
          if (!parsed.regs.hematologia) parsed.regs.hematologia = [];
          if (!parsed.regs.tecEspeciales) parsed.regs.tecEspeciales = [];
          parsed.regs.hematologia = parsed.regs.hematologia.filter(function(r) { return r && r.frecuencia !== 'Sin uso'; });
          parsed.regs.tecEspeciales = parsed.regs.tecEspeciales.filter(function(r) { return r && r.frecuencia !== 'Sin uso'; });
          var upgraded = false;
          if ((!parsed._refriCatalogVersion || parsed._refriCatalogVersion < 2) && typeof DEFAULT_REFRIGERADORES_CATALOG !== 'undefined') {
            parsed.maestros.refrigeradores = DEFAULT_REFRIGERADORES_CATALOG.map(function(x) { return Object.assign({}, x); });
            parsed.maestros.refriLimpieza = parsed.maestros.refrigeradores.filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; });
            if (typeof DEFAULT_REFRI_BITACORA_2025_2026 !== 'undefined') {
              parsed.refriBitacoraReg = DEFAULT_REFRI_BITACORA_2025_2026.map(function(x) { return Object.assign({}, x); });
            }
            if (parsed.regs && Array.isArray(parsed.regs.refriTemp)) {
              parsed.regs.refriTemp.forEach(function(rt) {
                if (rt && rt.equipo === 'C8' && rt.tipo === 'Congelador (-40°C)') {
                  rt.tipo = 'Congelador (sin rango)';
                }
              });
            }
            parsed._refriCatalogVersion = 2;
            upgraded = true;
          } else {
            if ((!parsed.maestros.refrigeradores || parsed.maestros.refrigeradores.length <= 6) && typeof DEFAULT_REFRIGERADORES_CATALOG !== 'undefined') {
              parsed.maestros.refrigeradores = DEFAULT_REFRIGERADORES_CATALOG.map(function(x) { return Object.assign({}, x); });
              parsed.maestros.refriLimpieza = parsed.maestros.refrigeradores.filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; });
              upgraded = true;
            }
            if (!parsed.refriBitacoraReg && typeof DEFAULT_REFRI_BITACORA_2025_2026 !== 'undefined') {
              parsed.refriBitacoraReg = DEFAULT_REFRI_BITACORA_2025_2026.map(function(x) { return Object.assign({}, x); });
              upgraded = true;
            }
          }
          if (parsed.modulosActivos && parsed.modulosActivos['limp-refri'] === false && parsed.modulosActivos['refri-temp'] !== false) {
            parsed.modulosActivos['limp-refri'] = true;
            upgraded = true;
          }
          if (upgraded) saveDb(parsed);
          return parsed;
        }
      }
    } catch (e) {}
    var fresh = createInitialDb();
    saveDb(fresh);
    return fresh;
  }

  function saveDb(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function resolveResp(db, raw) {
    var s = String(raw || '').trim();
    var up = s.toUpperCase();
    var found = (db.maestros.personal || []).find(function(p) {
      return p.iniciales === up && p.activo !== 'NO' && p.nombre;
    });
    return found ? found.nombre : s;
  }

  function getDiasNoHabilesSet(db, mes, anio) {
    var set = {};
    var days = new Date(anio, mes, 0).getDate();
    for (var d = 1; d <= days; d++) {
      var dt = new Date(anio, mes - 1, d);
      if (dt.getDay() === 0 || dt.getDay() === 6) set[d] = true;
    }
    (db.diasNoHabilesHRT || []).forEach(function(it) {
      var parts = String(it.fecha || '').split('/');
      if (parts.length === 3 && parseInt(parts[1], 10) === mes && parseInt(parts[2], 10) === anio) {
        set[parseInt(parts[0], 10)] = true;
      }
    });
    return Object.keys(set).map(Number);
  }

  function withRowIndex(arr, limit) {
    var lim = parseInt(limit, 10) || 20;
    return (arr || []).slice(0, lim).map(function(item, idx) {
      var copy = Object.assign({}, item);
      copy.rowIndex = 2 + idx;
      return copy;
    });
  }

  function handleSandboxAction(action, payload) {
    var db = loadDb();
    payload = payload || {};
    var now = new Date();
    var st = {
      dateStr: nowISO(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      timestamp: now.getTime(),
      timezone: 'America/Santiago'
    };

    switch (action) {
      case 'getServerTime': return st;
      case 'getMaestros': {
        var m = Object.assign({}, db.maestros);
        m.modulosActivos = db.modulosActivos;
        m.serverTime = st;
        var dow = now.getDay();
        m.isTodayHabit = (dow !== 0 && dow !== 6);
        return m;
      }
      case 'getModulosActivos': return Object.assign({}, db.modulosActivos);
      case 'saveModulosActivos': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        db.modulosActivos = Object.assign({}, db.modulosActivos, payload.modulos || {});
        saveDb(db);
        return { success: true, message: 'Módulos actualizados en Sandbox Local.', modulos: db.modulosActivos };
      }
      case 'getNotificaciones': return db.notificaciones.slice();
      case 'saveNotificaciones': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        db.notificaciones = (payload.notificaciones || []).slice();
        saveDb(db);
        return { success: true, message: 'Notificaciones guardadas en Sandbox Local.' };
      }
      case 'sendTestNotificacion': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        return { success: true, message: '🧪 [Sandbox] Correo de prueba simulado para: ' + (payload.destinatarios || 'destinatario') };
      }
      case 'getDiasNoHabilesHRT': return db.diasNoHabilesHRT.slice();
      case 'saveDiaNoHabilHRT': {
        var p = payload.pwd || payload.password;
        if (p !== 'HRT123') return { success: false, error: 'Contraseña de administrador incorrecta.' };
        var pts = String(payload.fecha || '').split('-');
        var fStr = pts.length === 3 ? (pts[2] + '/' + pts[1] + '/' + pts[0]) : payload.fecha;
        db.diasNoHabilesHRT.push({ fecha: fStr, motivo: payload.motivo || 'Día no hábil HRT', registradoPor: payload.registradoPor || 'Admin' });
        saveDb(db);
        return { success: true, message: 'Día no hábil agregado en Sandbox.' };
      }
      case 'deleteDiaNoHabilHRT': {
        var p2 = payload.pwd || payload.password;
        if (p2 !== 'HRT123') return { success: false, error: 'Contraseña de administrador incorrecta.' };
        db.diasNoHabilesHRT = db.diasNoHabilesHRT.filter(function(x) { return x.fecha !== payload.fecha; });
        saveDb(db);
        return { success: true, message: 'Día no hábil eliminado en Sandbox.' };
      }
      case 'getPersonal': return db.maestros.personal.slice();
      case 'savePersonal': {
        var ini = String(payload.iniciales || '').trim().toUpperCase();
        var nom = String(payload.nombre || '').trim().toUpperCase();
        var est = payload.estamento || 'Tecnólogo Médico';
        var existing = db.maestros.personal.find(function(x) { return x.iniciales === ini; });
        if (existing) { existing.nombre = nom; existing.estamento = est; existing.activo = 'SI'; }
        else db.maestros.personal.push({ iniciales: ini, nombre: nom, estamento: est, activo: 'SI', fecha: fmtDDMMYYYY(parseDateISO(nowISO())) });
        saveDb(db);
        return { success: true, message: 'Funcionario registrado en Sandbox.', personal: db.maestros.personal };
      }
      case 'getRegistros': {
        var mes = parseInt(payload.mes, 10) || (now.getMonth() + 1);
        var anio = parseInt(payload.anio, 10) || now.getFullYear();
        var filterMY = function(arr) {
          return (arr || []).filter(function(r) { return parseInt(r.mes, 10) === mes && parseInt(r.anio, 10) === anio; });
        };
        var revs = (db.revisiones || []).filter(function(rv) { return parseInt(rv.mes, 10) === mes && parseInt(rv.anio, 10) === anio; });
        var revSet = {};
        revs.forEach(function(rv) { (rv.registros || []).forEach(function(k) { revSet[k] = true; }); });
        return {
          mes: mes, anio: anio,
          diasNoHabiles: getDiasNoHabilesSet(db, mes, anio),
          revisiones: { revisiones: revs, revisados: Object.keys(revSet) },
          termo: filterMY(db.regs.termo),
          centrifugas: filterMY(db.regs.centrifugas),
          mesones: filterMY(db.regs.mesones),
          refriTemp: filterMY(db.regs.refriTemp),
          limpiezaRefri: filterMY(db.regs.limpiezaRefri),
          conductividad: filterMY(db.regs.conductividad),
          cobas: filterMY(db.regs.cobas),
          hematologia: filterMY(db.regs.hematologia),
          tecEspeciales: filterMY(db.regs.tecEspeciales),
          elimMuestras: filterMY(db.regs.elimMuestras)
        };
      }
      case 'getRevisiones': {
        var rm = parseInt(payload.mes, 10);
        var ra = parseInt(payload.anio, 10);
        var rvs = (db.revisiones || []).filter(function(rv) { return parseInt(rv.mes, 10) === rm && parseInt(rv.anio, 10) === ra; });
        var rSet = {};
        rvs.forEach(function(rv) { (rv.registros || []).forEach(function(k) { rSet[k] = true; }); });
        return { revisiones: rvs, revisados: Object.keys(rSet) };
      }
      case 'marcarRevisado': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        var revMes = parseInt(payload.mes, 10);
        var revAnio = parseInt(payload.anio, 10);
        var revRegs = payload.registros || [];
        var revName = resolveResp(db, payload.revisor || 'REV');
        var revFecha = fmtDDMMYYYY(parseDateISO(nowISO()));
        db.revisiones.push({
          mes: revMes, anio: revAnio,
          registros: revRegs, revisor: revName,
          timestamp: makeTs(), observacion: payload.observacion || ''
        });
        var regKeyMap = {
          termo: 'termo',
          centrifugas: 'centrifugas',
          mesones: 'mesones',
          refriTemp: 'refriTemp',
          limpRefri: 'limpiezaRefri',
          conductividad: 'conductividad',
          cobas: 'cobas',
          hematologia: 'hematologia',
          tecEspeciales: 'tecEspeciales',
          elimMuestras: 'elimMuestras'
        };
        revRegs.forEach(function(k) {
          var targetKey = regKeyMap[k];
          var arr = (targetKey && db.regs && Array.isArray(db.regs[targetKey])) ? db.regs[targetKey] : [];
          arr.forEach(function(row) {
            if (row && parseInt(row.mes, 10) === revMes && parseInt(row.anio, 10) === revAnio) {
              row.revisado_por = revName;
              row.fecha_revision = revFecha;
            }
          });
        });
        saveDb(db);
        return { success: true, message: 'Revisión confirmada en Sandbox Local.' };
      }
      case 'getRecentTermo': return { success: true, records: withRowIndex(db.regs.termo, payload.limit) };
      case 'getRecentCentrifugas': return { success: true, records: withRowIndex(db.regs.centrifugas, payload.limit) };
      case 'getRecentMesones': return { success: true, records: withRowIndex(db.regs.mesones, payload.limit) };
      case 'getRecentRefriTemp': return { success: true, records: withRowIndex(db.regs.refriTemp, payload.limit) };
      case 'getRecentLimpRefri': return { success: true, records: withRowIndex(db.regs.limpiezaRefri, payload.limit) };
      case 'getRecentConductividad': return { success: true, records: withRowIndex(db.regs.conductividad, payload.limit) };
      case 'getRecentCobas': return { success: true, records: withRowIndex(db.regs.cobas, payload.limit) };
      case 'getRecentHematologia': return { success: true, records: withRowIndex(db.regs.hematologia, payload.limit || 25) };
      case 'getRecentTecEspeciales': return { success: true, records: withRowIndex(db.regs.tecEspeciales, payload.limit || 25) };
      case 'getRecentMantencionArea': {
        var rk = payload.area === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
        return { success: true, records: withRowIndex(db.regs[rk], payload.limit || 25) };
      }
      case 'saveTermo': {
        var fT = parseDateISO(payload.fecha);
        var recT = {
          fecha: fmtDDMMYYYY(fT), dia: fT.dia, mes: fT.mes, anio: fT.anio,
          responsable: resolveResp(db, payload.responsable),
          temperatura: parseFloat(payload.temperatura), humedad: parseFloat(payload.humedad),
          turno: payload.ampm === 'PM' ? 'Tarde' : 'Mañana', area: payload.area,
          accion_correctiva: payload.accion_correctiva || '', observaciones: payload.observaciones || '',
          fecha_registro: makeTs(0)
        };
        db.regs.termo.unshift(recT);
        saveDb(db);
        return { success: true, message: 'Temperatura/Humedad guardada (Local).', recentRecords: withRowIndex(db.regs.termo, 20) };
      }
      case 'saveCentrifuga': {
        var fC = parseDateISO(payload.fecha);
        var cens = payload.centrifugas || [];
        cens.forEach(function(c, idx) {
          db.regs.centrifugas.unshift({
            fecha: fmtDDMMYYYY(fC), dia: fC.dia, mes: fC.mes, anio: fC.anio,
            centrifuga: c, responsable: resolveResp(db, payload.responsable),
            tipo_mantencion: payload.tipo_mantencion || 'Diaria', observaciones: payload.observaciones || '',
            fecha_registro: makeTs(idx)
          });
        });
        saveDb(db);
        return { success: true, message: cens.length + ' registro(s) de Centrífuga guardados (Local).', recentRecords: withRowIndex(db.regs.centrifugas, 20) };
      }
      case 'saveMesones': {
        var fM = parseDateISO(payload.fecha);
        var sals = payload.salas || [];
        sals.forEach(function(s, idx) {
          db.regs.mesones.unshift({
            fecha: fmtDDMMYYYY(fM), dia: fM.dia, mes: fM.mes, anio: fM.anio,
            sala: s, responsable: resolveResp(db, payload.responsable),
            observaciones: payload.observaciones || '', fecha_registro: makeTs(idx)
          });
        });
        saveDb(db);
        return { success: true, message: sals.length + ' registro(s) de Mesones guardados (Local).', recentRecords: withRowIndex(db.regs.mesones, 20) };
      }
      case 'getRefrigeradores': return (db.maestros.refrigeradores || []).slice();
      case 'getRefriLimpieza': return (db.maestros.refrigeradores || []).filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; });
      case 'getRefriHistorial': {
        var eqHist = payload.equipo ? String(payload.equipo).trim() : '';
        return (db.refriBitacoraReg || []).filter(function(x) { return !eqHist || String(x.equipo).trim() === eqHist; });
      }
      case 'saveRefriBitacora': {
        if (!payload.equipo || !payload.tipo_evento || !payload.descripcion || !payload.responsable) {
          return { success: false, error: 'Faltan campos obligatorios en la hoja de vida.' };
        }
        if (payload.nuevo_estado === 'Dado de baja' && payload.password !== 'HRT123') {
          return { success: false, error: 'Se requiere contraseña de administrador para dar de baja un equipo.' };
        }
        var fRb = parseDateISO(payload.fecha || nowISO());
        var nuevoEst = payload.nuevo_estado ? String(payload.nuevo_estado).trim() : '';
        if (!db.refriBitacoraReg) db.refriBitacoraReg = [];
        db.refriBitacoraReg.unshift({
          fecha: fmtDDMMYYYY(fRb), dia: fRb.dia, mes: fRb.mes, anio: fRb.anio,
          equipo: String(payload.equipo).trim(),
          tipo_evento: String(payload.tipo_evento).trim(),
          descripcion: String(payload.descripcion).trim(),
          enlace_ot: String(payload.enlace_ot || '').trim(),
          estado_resultante: nuevoEst,
          responsable: resolveResp(db, payload.responsable),
          fecha_registro: makeTs(0)
        });
        if (nuevoEst) {
          var targetEq = (db.maestros.refrigeradores || []).find(function(x) { return x.equipo === payload.equipo; });
          if (targetEq) {
            targetEq.estado = nuevoEst;
            if (nuevoEst === 'Dado de baja' || nuevoEst === 'Descompuesto / Sin uso' || nuevoEst === 'Apagado / Descongelación' || nuevoEst === 'En desuso') {
              targetEq.exigeManual = 'NO';
            }
          }
          db.maestros.refriLimpieza = (db.maestros.refrigeradores || []).filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; });
        }
        saveDb(db);
        return { success: true, message: 'Evento registrado en la hoja de vida de ' + payload.equipo + ' (Local).', refrigeradores: db.maestros.refrigeradores };
      }
      case 'saveOrUpdateRefriMaestro': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña de administrador incorrecta.' };
        var eqCode = String(payload.equipo || '').trim();
        var rawMin = (payload.tempMin !== undefined && payload.tempMin !== null) ? String(payload.tempMin).trim() : '';
        var rawMax = (payload.tempMax !== undefined && payload.tempMax !== null) ? String(payload.tempMax).trim() : '';
        if (!eqCode) return { success: false, error: 'El código del equipo es obligatorio.' };
        if ((rawMin === '') !== (rawMax === '')) {
          return { success: false, error: 'Debe ingresar T° Min y T° Max, o dejar ambos vacíos si el equipo no tiene rango definido.' };
        }
        var tMin = null;
        var tMax = null;
        if (rawMin !== '' && rawMax !== '') {
          tMin = parseFloat(rawMin);
          tMax = parseFloat(rawMax);
          if (isNaN(tMin) || isNaN(tMax) || tMin >= tMax) return { success: false, error: 'Rango inválido: T° Min debe ser menor que T° Max.' };
        }
        if (!payload.responsable) return { success: false, error: 'Ingrese iniciales del responsable.' };
        var fmtRngMock = function(obj) {
          var hMin = (obj.tempMin !== null && obj.tempMin !== undefined && obj.tempMin !== '' && !isNaN(parseFloat(obj.tempMin)));
          var hMax = (obj.tempMax !== null && obj.tempMax !== undefined && obj.tempMax !== '' && !isNaN(parseFloat(obj.tempMax)));
          return (hMin && hMax) ? (obj.tempMin + '..' + obj.tempMax + ' °C') : 'Sin rango';
        };
        var idxRM = (db.maestros.refrigeradores || []).findIndex(function(x) { return String(x.equipo).toLowerCase() === eqCode.toLowerCase(); });
        var newRec = {
          equipo: eqCode,
          tipo: payload.tipo || 'Refrigerador',
          tempMin: tMin,
          tempMax: tMax,
          marca: payload.marca || '',
          modelo: payload.modelo || '',
          serie: payload.serie || '',
          inventario: payload.inventario || 'Sin número',
          puerta: payload.puerta || '',
          ubicacion: payload.ubicacion || '',
          receptor: payload.receptor || 'Manual',
          exigeManual: String(payload.exigeManual || 'NO').toUpperCase() === 'SI' ? 'SI' : 'NO',
          estado: payload.estado || 'Operativo',
          comentario: payload.comentario || ''
        };
        var fRM = parseDateISO(nowISO());
        if (!db.refriBitacoraReg) db.refriBitacoraReg = [];
        if (idxRM !== -1) {
          var oldRM = db.maestros.refrigeradores[idxRM];
          var oldMinNorm = (oldRM.tempMin !== null && oldRM.tempMin !== undefined && oldRM.tempMin !== '' && !isNaN(parseFloat(oldRM.tempMin))) ? parseFloat(oldRM.tempMin) : null;
          var oldMaxNorm = (oldRM.tempMax !== null && oldRM.tempMax !== undefined && oldRM.tempMax !== '' && !isNaN(parseFloat(oldRM.tempMax))) ? parseFloat(oldRM.tempMax) : null;
          var diffs = [];
          if (oldRM.estado !== newRec.estado) diffs.push('Estado: ' + oldRM.estado + ' -> ' + newRec.estado);
          if (oldRM.ubicacion !== newRec.ubicacion) diffs.push('Ubicación: ' + (oldRM.ubicacion || '-') + ' -> ' + newRec.ubicacion);
          if (oldRM.puerta !== newRec.puerta) diffs.push('Puerta: ' + (oldRM.puerta || '-') + ' -> ' + newRec.puerta);
          if (oldRM.receptor !== newRec.receptor) diffs.push('Receptor: ' + (oldRM.receptor || '-') + ' -> ' + newRec.receptor);
          if (oldRM.exigeManual !== newRec.exigeManual) diffs.push('Temp. Manual: ' + oldRM.exigeManual + ' -> ' + newRec.exigeManual);
          if (oldMinNorm !== tMin || oldMaxNorm !== tMax) diffs.push('Rango: ' + fmtRngMock({ tempMin: oldMinNorm, tempMax: oldMaxNorm }) + ' -> ' + fmtRngMock(newRec));
          db.maestros.refrigeradores[idxRM] = newRec;
          db.refriBitacoraReg.unshift({
            fecha: fmtDDMMYYYY(fRM), dia: fRM.dia, mes: fRM.mes, anio: fRM.anio,
            equipo: eqCode, tipo_evento: '🔄 Traslado / Cambio de Estado',
            descripcion: diffs.length ? ('Actualización de Ficha Técnica: ' + diffs.join(' | ')) : 'Actualización de parámetros en Ficha Técnica',
            enlace_ot: '', estado_resultante: newRec.estado, responsable: resolveResp(db, payload.responsable), fecha_registro: makeTs(0)
          });
        } else {
          db.maestros.refrigeradores.push(newRec);
          db.refriBitacoraReg.unshift({
            fecha: fmtDDMMYYYY(fRM), dia: fRM.dia, mes: fRM.mes, anio: fRM.anio,
            equipo: eqCode, tipo_evento: '🔄 Traslado / Cambio de Estado',
            descripcion: 'Alta de nuevo equipo en inventario: ' + newRec.marca + ' ' + newRec.modelo + ' (' + newRec.ubicacion + ', ' + fmtRngMock(newRec) + ').',
            enlace_ot: '', estado_resultante: newRec.estado, responsable: resolveResp(db, payload.responsable), fecha_registro: makeTs(0)
          });
        }
        db.maestros.refriLimpieza = db.maestros.refrigeradores.filter(function(x) { return x.estado !== 'Dado de baja'; }).map(function(x) { return x.equipo; });
        saveDb(db);
        return {
          success: true,
          message: idxRM !== -1 ? ('Ficha de ' + eqCode + ' actualizada (Local).') : ('Equipo ' + eqCode + ' agregado al inventario (Local).'),
          refrigeradores: db.maestros.refrigeradores
        };
      }
      case 'saveRefriTemp': {
        var fR = parseDateISO(payload.fecha);
        var rawEstTurno = String(payload.estado_turno || '').trim().toUpperCase();
        var isEspTurno = (rawEstTurno === 'APAGADO' || rawEstTurno === 'DESCONGELACIÓN' || rawEstTurno === 'DESCONGELACION');
        var valTemp = isEspTurno ? (rawEstTurno.indexOf('DESCONG') !== -1 ? 'DESCONGELACIÓN' : 'APAGADO') : parseFloat(payload.temperatura);
        var metaR = (db.maestros.refrigeradores || []).find(function(x) { return x.equipo === payload.equipo; });
        db.regs.refriTemp.unshift({
          fecha: fmtDDMMYYYY(fR), dia: fR.dia, mes: fR.mes, anio: fR.anio,
          responsable: resolveResp(db, payload.responsable), temperatura: valTemp,
          turno: payload.ampm === 'PM' ? 'Noche' : 'Mañana', equipo: payload.equipo,
          tipo: metaR ? metaR.tipo : 'Refrigerador',
          accion_correctiva: isEspTurno ? '' : (payload.accion_correctiva || ''),
          observaciones: payload.observaciones || '', fecha_registro: makeTs(0)
        });
        saveDb(db);
        return { success: true, message: 'Temperatura de ' + payload.equipo + ' guardada (Local).', recentRecords: withRowIndex(db.regs.refriTemp, 20) };
      }
      case 'saveLimpiezaRefri': {
        var fLR = parseDateISO(payload.fecha);
        var eqs = payload.equipos || [];
        eqs.forEach(function(eq, idx) {
          db.regs.limpiezaRefri.unshift({
            fecha: fmtDDMMYYYY(fLR), dia: fLR.dia, mes: fLR.mes, anio: fLR.anio,
            tipo_mantencion: payload.tipo_mantencion, equipo: eq,
            responsable: resolveResp(db, payload.responsable), observaciones: payload.observaciones || '',
            fecha_registro: makeTs(idx)
          });
        });
        saveDb(db);
        return { success: true, message: eqs.length + ' limpieza(s) guardada(s) (Local).', recentRecords: withRowIndex(db.regs.limpiezaRefri, 20) };
      }
      case 'saveConductividad': {
        var fCo = parseDateISO(payload.fecha);
        db.regs.conductividad.unshift({
          fecha: fmtDDMMYYYY(fCo), dia: fCo.dia, mes: fCo.mes, anio: fCo.anio,
          responsable: resolveResp(db, payload.responsable), conductividad: parseFloat(payload.conductividad),
          turno: payload.ampm === 'PM' ? 'Tarde' : 'Mañana', observaciones: payload.observaciones || '',
          fecha_registro: makeTs(0)
        });
        saveDb(db);
        return { success: true, message: 'Conductividad guardada (Local).', recentRecords: withRowIndex(db.regs.conductividad, 20) };
      }
      case 'saveCobas': {
        var fCb = parseDateISO(payload.fecha);
        var acts = payload.actividades || [];
        for (var i = acts.length - 1; i >= 0; i--) {
          var a = acts[i];
          db.regs.cobas.unshift({
            fecha: fmtDDMMYYYY(fCb), dia: fCb.dia, mes: fCb.mes, anio: fCb.anio,
            equipo: payload.equipo, responsable: resolveResp(db, payload.responsable),
            frecuencia: a.frecuencia, actividad: a.nombre,
            observaciones: payload.observaciones || '', fecha_registro: makeTs(i)
          });
        }
        saveDb(db);
        return { success: true, message: acts.length + ' tarea(s) de Cobas guardada(s) (Local).', recentRecords: withRowIndex(db.regs.cobas, 20) };
      }
      case 'saveMantencionArea': {
        var areaKey = payload.area === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
        var fMa = parseDateISO(payload.fecha);
        var eqList = (Array.isArray(payload.equipos) && payload.equipos.length) ? payload.equipos : [payload.equipo];
        var actList = payload.actividades || [];
        var obsFull = payload.observaciones ? String(payload.observaciones).trim() : '';
        if (payload.serie && String(payload.serie).trim()) obsFull = (obsFull ? obsFull + ' | ' : '') + 'Serie: ' + String(payload.serie).trim();
        if (payload.se_soluciona && String(payload.se_soluciona).trim() !== 'No aplica') obsFull = (obsFull ? obsFull + ' | ' : '') + 'Se soluciona: ' + payload.se_soluciona;
        var count = 0;
        var toInsert = [];
        eqList.forEach(function(eqN) {
          var eqMeta = (typeof findEquipoMantencion === 'function') ? findEquipoMantencion(eqN) : null;
          actList.forEach(function(act) {
            toInsert.push({
              fecha: fmtDDMMYYYY(fMa), dia: fMa.dia, mes: fMa.mes, anio: fMa.anio,
              subgrupo: (eqMeta ? eqMeta.subgrupo : '') || payload.subgrupo || '',
              equipo: eqMeta ? eqMeta.nombre : eqN,
              responsable: resolveResp(db, payload.responsable),
              frecuencia: act.frecuencia || 'Diaria',
              actividad: act.nombre || String(act),
              observaciones: obsFull,
              fecha_registro: makeTs(count)
            });
            count++;
          });
        });
        for (var j = toInsert.length - 1; j >= 0; j--) {
          db.regs[areaKey].unshift(toInsert[j]);
        }
        saveDb(db);
        return { success: true, message: count + ' registro(s) guardados (Sandbox Local).', recentRecords: withRowIndex(db.regs[areaKey], 25) };
      }
      case 'updateMantencionArea': {
        var uKey = payload.area === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
        var arrU = db.regs[uKey] || [];
        var idxU = arrU.findIndex(function(r, i) {
          return (payload.fecha_registro && r.fecha_registro === payload.fecha_registro) || ((2 + i) === parseInt(payload.rowIndex, 10));
        });
        if (idxU === -1) return { success: false, error: 'Registro no encontrado en Sandbox.' };
        var fU = parseDateISO(payload.fecha);
        arrU[idxU].fecha = fmtDDMMYYYY(fU);
        arrU[idxU].dia = fU.dia; arrU[idxU].mes = fU.mes; arrU[idxU].anio = fU.anio;
        arrU[idxU].equipo = payload.equipo;
        arrU[idxU].responsable = resolveResp(db, payload.responsable);
        arrU[idxU].frecuencia = payload.frecuencia || 'Diaria';
        arrU[idxU].actividad = payload.actividad || '';
        arrU[idxU].observaciones = payload.observaciones || '';
        saveDb(db);
        return { success: true, message: 'Registro actualizado (Sandbox Local).', recentRecords: withRowIndex(arrU, 25) };
      }
      case 'deleteMantencionArea': {
        var dKey = payload.area === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
        var arrD = db.regs[dKey] || [];
        var idxD = arrD.findIndex(function(r, i) {
          return (payload.fecha_registro && r.fecha_registro === payload.fecha_registro) || ((2 + i) === parseInt(payload.rowIndex, 10));
        });
        if (idxD === -1) return { success: false, error: 'Registro no encontrado en Sandbox.' };
        arrD.splice(idxD, 1);
        saveDb(db);
        return { success: true, message: 'Registro eliminado (Sandbox Local).', recentRecords: withRowIndex(arrD, 25) };
      }
      case 'updateCobas':
      case 'updateTermo':
      case 'updateCentrifuga':
      case 'updateMeson':
      case 'updateRefriTemp':
      case 'updateLimpRefri':
      case 'updateConductividad': {
        var mapUpd = {
          updateCobas: 'cobas', updateTermo: 'termo', updateCentrifuga: 'centrifugas',
          updateMeson: 'mesones', updateRefriTemp: 'refriTemp', updateLimpRefri: 'limpiezaRefri',
          updateConductividad: 'conductividad'
        };
        var kU = mapUpd[action];
        var listU = db.regs[kU] || [];
        var posU = listU.findIndex(function(r, i) {
          return (payload.fecha_registro && r.fecha_registro === payload.fecha_registro) || ((2 + i) === parseInt(payload.rowIndex, 10));
        });
        if (posU === -1) return { success: false, error: 'Registro no encontrado en Sandbox.' };
        var fUp = parseDateISO(payload.fecha);
        var patchObj = Object.assign({}, payload, {
          fecha: fmtDDMMYYYY(fUp), dia: fUp.dia, mes: fUp.mes, anio: fUp.anio,
          responsable: resolveResp(db, payload.responsable)
        });
        if (action === 'updateRefriTemp') {
          var upEst = String(payload.estado_turno || '').trim().toUpperCase();
          var upRawT = String(payload.temperatura || '').trim().toUpperCase();
          if (upEst === 'APAGADO' || upEst === 'DESCONGELACIÓN' || upEst === 'DESCONGELACION' || upRawT === 'APAGADO' || upRawT === 'DESCONGELACIÓN' || upRawT === 'DESCONGELACION') {
            patchObj.temperatura = (upEst.indexOf('DESCONG') !== -1 || upRawT.indexOf('DESCONG') !== -1) ? 'DESCONGELACIÓN' : 'APAGADO';
            patchObj.accion_correctiva = '';
          } else {
            patchObj.temperatura = parseFloat(payload.temperatura);
          }
        }
        Object.assign(listU[posU], patchObj);
        saveDb(db);
        return { success: true, message: 'Registro actualizado (Sandbox Local).', recentRecords: withRowIndex(listU, 20) };
      }
      case 'deleteCobas':
      case 'deleteTermo':
      case 'deleteCentrifuga':
      case 'deleteMeson':
      case 'deleteRefriTemp':
      case 'deleteLimpRefri':
      case 'deleteConductividad': {
        var mapDel = {
          deleteCobas: 'cobas', deleteTermo: 'termo', deleteCentrifuga: 'centrifugas',
          deleteMeson: 'mesones', deleteRefriTemp: 'refriTemp', deleteLimpRefri: 'limpiezaRefri',
          deleteConductividad: 'conductividad'
        };
        var kD = mapDel[action];
        var listD = db.regs[kD] || [];
        var posD = listD.findIndex(function(r, i) {
          return (payload.fecha_registro && r.fecha_registro === payload.fecha_registro) || ((2 + i) === parseInt(payload.rowIndex, 10));
        });
        if (posD === -1) return { success: false, error: 'Registro no encontrado en Sandbox.' };
        listD.splice(posD, 1);
        saveDb(db);
        return { success: true, message: 'Registro eliminado (Sandbox Local).', recentRecords: withRowIndex(listD, 20) };
      }
      case 'getEtiquetadoraHistorial': {
        var etN = payload.etiquetadora;
        return (db.etiquetadorasReg || []).filter(function(x) { return !etN || x.etiquetadora === etN; });
      }
      case 'saveEtiquetadoraRegistro': {
        var fEt = parseDateISO(payload.fecha || nowISO());
        db.etiquetadorasReg.unshift({
          fecha: fmtDDMMYYYY(fEt), etiquetadora: payload.etiquetadora,
          nombrePractico: payload.nombrePractico || '', accion: payload.accion,
          descripcion: payload.descripcion, responsable: resolveResp(db, payload.responsable)
        });
        saveDb(db);
        return { success: true, message: 'Bitácora de etiquetadora guardada (Local).' };
      }
      case 'updateEtiquetadoraMaestro': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        var foundEt = db.maestros.etiquetadoras.find(function(x) { return x.nombreReal === payload.nombreReal; });
        if (foundEt) Object.assign(foundEt, payload);
        saveDb(db);
        return { success: true, message: 'Ficha actualizada (Local).' };
      }
      case 'getDxH900Historial': return (db.dxh900 || []).slice();
      case 'saveDxH900Registro': {
        var fDx = parseDateISO(payload.fecha || nowISO());
        db.dxh900.unshift({
          fecha: fmtDDMMYYYY(fDx),
          usuario_responsable: resolveResp(db, payload.usuario_responsable),
          descripcion: payload.descripcion,
          especialista: payload.especialista
        });
        saveDb(db);
        return { success: true, message: 'Reparación DxH 900 Urgencias guardada (Local).' };
      }
      case 'saveElimMuestras': {
        var fEl = parseDateISO(payload.fecha);
        db.regs.elimMuestras.unshift({
          fecha: fmtDDMMYYYY(fEl), dia: fEl.dia, mes: fEl.mes, anio: fEl.anio,
          sector: payload.sector || 'General',
          responsable: resolveResp(db, payload.responsable),
          muestras_eliminadas: payload.muestras_eliminadas,
          fecha_registro: makeTs(0)
        });
        saveDb(db);
        return { success: true, message: 'Eliminación de muestras guardada (Local).' };
      }
      case 'diagnosticarFaltantesMes': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        var dMes = parseInt(payload.mes, 10);
        var dAnio = parseInt(payload.anio, 10);
        var daysInM = new Date(dAnio, dMes, 0).getDate();
        var maxD = (dAnio === now.getFullYear() && dMes === (now.getMonth() + 1)) ? now.getDate() : daysInM;
        var nonHabSet = new Set(getDiasNoHabilesSet(db, dMes, dAnio));
        var regsMes = handleSandboxAction('getRegistros', { mes: dMes, anio: dAnio });
        var faltantes = { termo: [], centrifugas: [], mesones: [], refriTemp: [], conductividad: [], cobas: [], hematologia: [], tecEspeciales: [], elimMuestras: [] };
        if (db.modulosActivos['refri-temp'] !== false && typeof esRefriExigibleManual === 'function') {
          (db.maestros.refrigeradores || []).filter(esRefriExigibleManual).forEach(function(rf) {
            var hasR = (typeof hasRefriRange === 'function') ? hasRefriRange(rf) : (rf.tempMin !== null && rf.tempMin !== undefined && rf.tempMin !== '' && !isNaN(parseFloat(rf.tempMin)) && rf.tempMax !== null && rf.tempMax !== undefined && rf.tempMax !== '' && !isNaN(parseFloat(rf.tempMax)));
            var tSugg = 4.5;
            if (hasR) {
              tSugg = parseFloat(((parseFloat(rf.tempMin) + parseFloat(rf.tempMax)) / 2).toFixed(1));
            } else if (String(rf.tipo || '').toLowerCase().indexOf('congel') !== -1) {
              tSugg = (rf.equipo === 'C8') ? -40.0 : -20.0;
            }
            for (var dr = 1; dr <= maxD; dr++) {
              ['Mañana', 'Noche'].forEach(function(tur) {
                if (dAnio === now.getFullYear() && dMes === (now.getMonth() + 1) && dr === maxD && tur === 'Noche' && now.getHours() < 12) return;
                var exR = (regsMes.refriTemp || []).some(function(rt) {
                  var rtTurno = (rt.turno === 'Mañana') ? 'Mañana' : 'Noche';
                  return rt.equipo === rf.equipo && parseInt(rt.dia, 10) === dr && rtTurno === tur;
                });
                if (!exR) faltantes.refriTemp.push({ dia: dr, turno: tur, equipo: rf.equipo, tipo: rf.tipo || '', temperatura: tSugg });
              });
            }
          });
        }
        if (typeof EQUIPOS_MANTENCION_CATALOG !== 'undefined') {
          EQUIPOS_MANTENCION_CATALOG.forEach(function(eq) {
            if (db.modulosActivos[eq.area] === false || eq.regimen === 'sin_alerta') return;
            var rKey = eq.area === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
            for (var d = 1; d <= maxD; d++) {
              var esH = !nonHabSet.has(d);
              var dt = new Date(dAnio, dMes - 1, d);
              if (!esDiaExigibleEquipo(eq, dt, esH)) continue;
              var done = (regsMes[rKey] || []).some(function(r) { return r.equipo === eq.nombre && parseInt(r.dia, 10) === d && r.frecuencia === 'Diaria'; });
              if (!done) faltantes[rKey].push({ dia: d, subgrupo: eq.subgrupo, equipo: eq.nombre, frecuencia: 'Diaria', actividad: 'Mantención diaria ' + eq.nombre });
            }
          });
        }
        var tot = {
          termo: 0, centrifugas: 0, mesones: 0, refriTemp: faltantes.refriTemp.length, conductividad: 0, cobas: 0,
          hematologia: faltantes.hematologia.length, tecEspeciales: faltantes.tecEspeciales.length, elimMuestras: 0
        };
        tot.total = tot.refriTemp + tot.hematologia + tot.tecEspeciales;
        return { success: true, mes: dMes, anio: dAnio, maxDia: maxD, diasNoHabiles: Array.from(nonHabSet), modulosActivos: db.modulosActivos, faltantes: faltantes, totales: tot };
      }
      case 'ejecutarRegularizacionBatch': {
        if (payload.password !== 'HRT123') return { success: false, error: 'Contraseña incorrecta.' };
        var rMes = parseInt(payload.mes, 10);
        var rAnio = parseInt(payload.anio, 10);
        var pld = payload.payload || {};
        var stBatch = { termo: 0, centrifugas: 0, mesones: 0, refriTemp: 0, conductividad: 0, cobas: 0, hematologia: 0, tecEspeciales: 0, elimMuestras: 0, total: 0 };
        if (Array.isArray(pld.refriTemp) && pld.refriTemp.length) {
          pld.refriTemp.forEach(function(it, idx) {
            db.regs.refriTemp.unshift({
              fecha: pad2(it.dia) + '/' + pad2(rMes) + '/' + rAnio,
              dia: it.dia, mes: rMes, anio: rAnio,
              responsable: resolveResp(db, it.responsable || payload.responsable || 'GRC'),
              temperatura: parseFloat(it.temperatura !== undefined ? it.temperatura : 4.5),
              turno: it.turno || 'Mañana', equipo: it.equipo, tipo: it.tipo || '',
              accion_correctiva: it.accion || '', observaciones: payload.observacion || 'Regularización local',
              fecha_registro: makeTs(idx)
            });
          });
          stBatch.refriTemp = pld.refriTemp.length;
          stBatch.total += pld.refriTemp.length;
        }
        ['hematologia', 'tecEspeciales'].forEach(function(k) {
          var arr = pld[k] || [];
          arr.forEach(function(it, idx) {
            db.regs[k].unshift({
              fecha: pad2(it.dia) + '/' + pad2(rMes) + '/' + rAnio,
              dia: it.dia, mes: rMes, anio: rAnio,
              subgrupo: it.subgrupo || '', equipo: it.equipo,
              responsable: resolveResp(db, it.responsable || payload.responsable || 'GRC'),
              frecuencia: it.frecuencia || 'Diaria', actividad: it.actividad || ('Mantención diaria ' + it.equipo),
              observaciones: payload.observacion || 'Regularización local', fecha_registro: makeTs(idx)
            });
          });
          stBatch[k] = arr.length;
          stBatch.total += arr.length;
        });
        saveDb(db);
        return { success: true, message: 'Regularización Sandbox completada (' + stBatch.total + ' registros).', stats: stBatch };
      }
      default:
        return { success: false, error: '[Sandbox] Acción no implementada: ' + action };
    }
  }

  // Override apiGet and apiPost cleanly in Sandbox mode
  window.apiGet = async function(p) {
    var action = p && p.action ? p.action : 'unknown';
    return handleSandboxAction(action, p);
  };

  window.apiPost = async function(b) {
    var action = b && b.action ? b.action : 'unknown';
    return handleSandboxAction(action, b);
  };

  window.resetLocalSandbox = function() {
    localStorage.removeItem(STORAGE_KEY);
    try {
      sessionStorage.clear();
    } catch (e) {}
    window.location.reload();
  };

  function mountSandboxBanner() {
    if (document.getElementById('local-sandbox-banner')) return;
    var bar = document.createElement('div');
    bar.id = 'local-sandbox-banner';
    bar.innerHTML = '<span>🧪 <strong>MODO LOCAL SANDBOX</strong> — Datos aislados en este navegador (sin conexión a Google Sheets productivo)</span>' +
      '<button type="button" onclick="resetLocalSandbox()" class="sandbox-reset-btn">🔄 Reiniciar Datos Locales</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('has-sandbox-banner');

    var pillText = document.querySelector('.header-status-pill .status-pill-text');
    if (pillText) pillText.textContent = 'Sandbox Local';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSandboxBanner);
  } else {
    mountSandboxBanner();
  }
})();
