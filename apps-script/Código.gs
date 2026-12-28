// ============================================================
// PROYECTO RM — Registros Laboratorio — Hospital de Talca
// Backend: Google Apps Script  v4.0
//
// ⚠️ REGLA CRÍTICA Y MANDATORIA:
// NO SE DEBEN MODIFICAR las rutas de enrutamiento (parámetros de consulta
// como ?area=..., ?sala=..., ?centrifuga=..., ?grupo=..., ?refri=..., ?limprefri=..., ?modulo=conductividad, ?etiquetadora=...)
// ni alterar la URL base de la aplicación.
// Los códigos QR correspondientes ya han sido impresos y pegados físicamente en sus respectivas áreas.
// Cualquier modificación a los nombres de estos parámetros romperá el prellenado y redireccionamiento de los códigos QR activos.
// ============================================================

const PASSWORD_REVISION = 'HRT123';
const APP_URL        = 'https://script.google.com/macros/s/AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg/exec';
const SHEET_URL      = 'https://docs.google.com/spreadsheets/d/1HzHcRriBtPGQxTfFrZSntVeM8ujQHWnGFuyWrJo6KUQ';

// Sistema de alertas multi-destinatario
const EMAIL_ALERTS = {
  default:        'grivera@hospitaldetalca.cl',
  conductividad:  'grivera@hospitaldetalca.cl'  // Cambiar cuando se defina el destinatario
};

// Configuración de mantenciones semanales (escalable: agregar nuevas aquí)
const MANTENCIONES_SEMANALES = [
  {
    nombre: 'Centrífugas (Semanal)',
    hoja: 'Reg. Centrífugas',
    colFecha: 0,        // columna de Fecha (0-indexed)
    filtro: function(row) { return String(row[6]).trim() === 'Semanal'; } // col 6 = Tipo Mantención
  },
  {
    nombre: 'Limpieza Refrigeradores (Semanal externa)',
    hoja: 'Reg. Limpieza Refrigeradores',
    colFecha: 0,
    filtro: function(row) { return String(row[4]).trim() === 'Semanal (externa)'; } // col 4 = Tipo Mantención
  }
];

const SHEETS = {
  TERMO:            'Reg. Temp./Humedad',
  CENT_REG:         'Reg. Centrífugas',
  MESONES:          'Reg. Mesones',
  REFRI_REG:        'Reg. Temp. Refrigeradores',
  REFRI_BITACORA_REG: 'Reg. Bitácora Refrigeradores',
  LIMP_REFRI:       'Reg. Limpieza Refrigeradores',
  CONDUCT_REG:      'Reg. Conductividad Agua',
  COBAS_REG:        'Reg. Cobas',
  HEMA_REG:         'Reg. Hematología',
  TEC_ESP_REG:      'Reg. Técnicas Especiales',
  EQUIPOS_MANT_MASTER: 'Maestro Equipos Mantención',
  REVISIONES:       'Revisiones',
  AREAS:            'Maestro Areas',
  CENTRIFUGAS:      'Maestro Centrifugas',
  SALAS:            'Maestro Salas',
  REFRI_MASTER:     'Maestro Refrigeradores',
  REFRI_LIMP_MASTER:'Maestro Refri. Limpieza',
  ACCIONES:         'Maestro Acciones',
  ETIQUETADORAS_MASTER: 'Maestro Etiquetadoras',
  ETIQUETADORAS_REG:    'Reg. Etiquetadoras',
  NOTIFICACIONES:       'Maestro Notificaciones',
  DXH900_REG:       'Reg. Reparaciones DxH 900 Urgencias',
  ELIM_MUESTRAS:    'Reg. Eliminación Muestras',
  DIAS_NO_HABILES_HRT: 'Maestro Días No Hábiles HRT',
  PERSONAL:         'Maestro Personal',
  ELIM_SECTORES_MASTER: 'Maestro Sectores Eliminación'
};

const DEFAULT_ELIM_SECTORES = [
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

const COBAS_PERIODIC_TASKS = {
  'Semanal': {
    interval: 7,
    items: [
      'Limpieza cubiertas de cubetas (c702)',
      'Limpieza estaciones de lavado (ISE, c702)',
      'Limpieza boca de descarga de tapones (c702)',
      'Chequeo gripper (c702)',
      'Pipe semanal'
    ]
  },
  'Quincenal': {
    interval: 15,
    items: [
      'Limpieza conductos aspiración PC y CC (e801)',
      'Limpieza agujas y sustitución copas PC y CC (e801)',
      'Limpieza agitadores vortex y estaciones de separación (e801)',
      'Limpieza disco incubación y agitador micropartículas (e801)',
      'Limpieza estaciones de lavado (e801)',
      'Pipe quincenal'
    ]
  },
  'Mensual': {
    interval: 30,
    items: [
      'Limpieza bidones de agua',
      'Chequeo recipiente de dilución y limpieza filtros de aspiración (ISE)',
      'Limpieza baño de incubación y cambio de cubetas (c702)',
      'Limpieza filtros de aspiración de detergentes (c702)',
      'Limpieza filtros de aire (c702/e801)',
      'Limpieza pasos de flujo ECL y prelavado (e801)'
    ]
  },
  'Cada 2 meses': {
    interval: 60,
    items: [
      'Sustitución de electrodos (Na/K/Cl/Ref/ISE)'
    ]
  },
  'Trimestral': {
    interval: 90,
    items: [
      'Lavado paso de flujo ISE'
    ]
  },
  'Semestral': {
    interval: 180,
    items: [
      'Limpieza agitadores ultrasónicos y filtro de válvula solenoide',
      'Sustitución de electrodo de referencia y lámpara fotométrica'
    ]
  }
};

// Catálogo maestro backend para Hematología y Técnicas Especiales (alineado con equipos-catalog.js)
const EQUIPOS_MANT_BACKEND = [
  // Hematología & Coagulación
  { id: 'dxh900-1', nombre: 'DxH-900 1', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'dxh900-2', nombre: 'DxH-900 2', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'dxh900-urgencias', nombre: 'DxH 900 Urgencias', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: '24_7', notifKey: 'dxh900MantUrg', periodic: { 'Semanal': 7 } },
  { id: 'sms', nombre: 'SMS', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7, 'Mensual': 31 } },
  { id: 'starrsed-1', nombre: 'Starrsed Autocompact 1', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7, 'Quincenal': 15 } },
  { id: 'starrsed-2', nombre: 'Starrsed Autocompact 2', area: 'hematologia', subgrupo: 'Analizadores Hematológicos', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7, 'Quincenal': 15 } },
  { id: 'starmax3-1', nombre: 'STA R Max 3 - 1', area: 'hematologia', subgrupo: 'Coagulación', regimen: '24_7', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'starmax3-2', nombre: 'STA R Max 3 - 2', area: 'hematologia', subgrupo: 'Coagulación', regimen: '24_7', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'teg', nombre: 'Tromboelastograma (TEG)', area: 'hematologia', subgrupo: 'Coagulación', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'haema-t4', nombre: 'Canal Controlado Haema T4', area: 'hematologia', subgrupo: 'Coagulación', regimen: 'sin_alerta', notifKey: null, periodic: {} },
  { id: 'tromboagregometro', nombre: 'Tromboagregómetro (TA)', area: 'hematologia', subgrupo: 'Coagulación', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'roller-srt9', nombre: 'Roller Mixers SRT9', area: 'hematologia', subgrupo: 'Equipos de Apoyo y Tinciones', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'bano-termorregulado', nombre: 'Baño Termorregulado', area: 'hematologia', subgrupo: 'Equipos de Apoyo y Tinciones', regimen: 'habil', notifKey: 'hematologia', periodic: { 'Semanal': 7 } },
  { id: 'tinciones-manuales', nombre: 'Cambio Tinciones Manuales', area: 'hematologia', subgrupo: 'Equipos de Apoyo y Tinciones', regimen: 'sin_alerta', notifKey: null, periodic: {} },
  { id: 'microscopio-1', nombre: 'Microscopio 1: OLYMPUS CX 31', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-2', nombre: 'Microscopio 2: OLYMPUS CX 41', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-3', nombre: 'Microscopio 3: OLYMPUS CX 31', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-4', nombre: 'Microscopio 4: OLYMPUS CX 41', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-5', nombre: 'Microscopio 5: OLYMPUS CX 41', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-6', nombre: 'Microscopio 6: OLYMPUS CX 41', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-7', nombre: 'Microscopio 7: OLYMPUS BX43', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  { id: 'microscopio-8', nombre: 'Microscopio 8: LEICA DM2000', area: 'hematologia', subgrupo: 'Microscopios', regimen: 'habil', notifKey: 'hematologia', periodic: {} },
  // Técnicas Especiales & Fertilidad
  { id: 'facscanto-ii', nombre: 'Citómetro BD FACSCanto II', area: 'tec-especiales', subgrupo: 'Citometría de Flujo', regimen: 'mar_mie_habil', notifKey: 'tecEspeciales', periodic: { 'Quincenal': 15, 'Mensual': 31 } },
  { id: 'alegria-1', nombre: 'Alegria 1', area: 'tec-especiales', subgrupo: 'Autoinmunidad y Proteínas', regimen: 'habil', notifKey: 'tecEspeciales', periodic: { 'Semanal': 7, 'Mensual': 31 } },
  { id: 'alegria-2', nombre: 'Alegria 2', area: 'tec-especiales', subgrupo: 'Autoinmunidad y Proteínas', regimen: 'habil', notifKey: 'tecEspeciales', periodic: { 'Semanal': 7, 'Mensual': 31 } },
  { id: 'hydrasys-2', nombre: 'Hydrasys 2', area: 'tec-especiales', subgrupo: 'Autoinmunidad y Proteínas', regimen: 'habil', notifKey: 'tecEspeciales', periodic: { 'Semanal': 7 } },
  { id: 'ipro', nombre: 'iPro', area: 'tec-especiales', subgrupo: 'Autoinmunidad y Proteínas', regimen: 'habil', notifKey: 'tecEspeciales', periodic: { 'Semanal': 7, 'Mensual': 31 } },
  { id: 'binder-bd23', nombre: 'Estufa Incubación Binder BD/23', area: 'tec-especiales', subgrupo: 'Fertilidad', regimen: 'habil', notifKey: 'tecEspeciales', periodic: {} },
  { id: 'gabinete-bh2004', nombre: 'Gabinete Bioseguridad BH-2004', area: 'tec-especiales', subgrupo: 'Fertilidad', regimen: 'sin_alerta', notifKey: null, periodic: {} },
  { id: 'placa-t47', nombre: 'Placa Térmica T47', area: 'tec-especiales', subgrupo: 'Fertilidad', regimen: 'habil', notifKey: 'tecEspeciales', periodic: {} }
];

function esDiaExigibleEquipoBackend(regimen, dateObj, esHab) {
  if (regimen === '24_7') return true;
  if (regimen === 'sin_alerta') return false;
  if (regimen === 'mar_mie_habil') {
    if (!esHab || !dateObj) return false;
    const dow = dateObj.getDay();
    return dow === 2 || dow === 3;
  }
  return !!esHab;
}

const CACHE_KEY_MAESTROS = 'maestros_all_v8';

// ── Helpers ──────────────────────────────────────────────────

// Caching settings
const CACHE_TTL_MAESTROS = 1800; // 30 minutes
const CACHE_TTL_REGISTROS = 21600; // 6 hours
const CACHE_TTL_RECENT = 21600; // 6 hours (synced with edits/saves)
const CACHE_CHUNK_SIZE = 90000; // Safe threshold for CacheService 100KB limit

// Execution-level memoization to avoid reopening sheets in the same request
let _execSpreadsheet = null;
let _execSheetCache = {};
let _execPersonalCache = null;

function getCacheKey(prefix, ...parts) {
  return prefix + '_' + parts.join('_');
}

function getCachedJson(key) {
  try {
    const cache = CacheService.getScriptCache();
    let val = cache.get(key);
    if (!val) {
      val = cache.get(key + '_meta');
    }
    if (!val) return null;

    if (val.indexOf('__chunked__') !== -1) {
      let meta = null;
      try {
        const parsed = JSON.parse(val);
        if (parsed && parsed.__chunked__ === true) {
          meta = parsed;
        }
      } catch (e) {}

      if (meta && meta.chunks) {
        const chunkKeys = [];
        for (let i = 0; i < meta.chunks; i++) {
          chunkKeys.push(key + '_part_' + i);
        }
        let parts = {};
        try {
          parts = cache.getAll(chunkKeys) || {};
        } catch (e) {
          parts = {};
        }
        let fullStr = '';
        for (let i = 0; i < meta.chunks; i++) {
          let part = parts[key + '_part_' + i];
          if (part === undefined || part === null) {
            try { part = cache.get(key + '_part_' + i); } catch (e) {}
          }
          if (part === undefined || part === null) {
            Logger.log('Chunk faltante para ' + key + ' en parte ' + i);
            return null;
          }
          fullStr += part;
        }
        return JSON.parse(fullStr);
      }
    }
    return JSON.parse(val);
  } catch (e) {
    Logger.log('Error leyendo caché para ' + key + ': ' + e.toString());
  }
  return null;
}

function setCachedJson(key, data, ttl) {
  try {
    const str = JSON.stringify(data);
    const effectiveTtl = Math.min(ttl || CACHE_TTL_REGISTROS, 21600);
    const cache = CacheService.getScriptCache();

    if (str.length <= CACHE_CHUNK_SIZE) {
      cache.put(key, str, effectiveTtl);
      try { cache.remove(key + '_meta'); } catch(e) {}
    } else {
      const numChunks = Math.ceil(str.length / CACHE_CHUNK_SIZE);
      const chunkMap = {};
      for (let i = 0; i < numChunks; i++) {
        chunkMap[key + '_part_' + i] = str.substring(i * CACHE_CHUNK_SIZE, (i + 1) * CACHE_CHUNK_SIZE);
      }
      const metaPayload = JSON.stringify({ __chunked__: true, chunks: numChunks, size: str.length });
      chunkMap[key] = metaPayload;
      chunkMap[key + '_meta'] = metaPayload;
      try {
        cache.putAll(chunkMap, effectiveTtl);
      } catch (errPutAll) {
        for (const k in chunkMap) {
          try { cache.put(k, chunkMap[k], effectiveTtl); } catch (e) {}
        }
      }
      Logger.log('Caché fragmentada para ' + key + ' en ' + numChunks + ' partes (' + str.length + ' bytes)');
    }
  } catch (e) {
    Logger.log('Error escribiendo caché para ' + key + ': ' + e.toString());
  }
}

function clearCacheKeys(keys) {
  try {
    const allKeys = [];
    keys.forEach(k => {
      allKeys.push(k);
      allKeys.push(k + '_meta');
      for (let i = 0; i < 30; i++) {
        allKeys.push(k + '_part_' + i);
      }
    });
    const cache = CacheService.getScriptCache();
    for (let i = 0; i < allKeys.length; i += 50) {
      cache.removeAll(allKeys.slice(i, i + 50));
    }
  } catch (e) {
    Logger.log('Error limpiando claves de caché: ' + e.toString());
  }
}

function clearSheetCache(keyPrefix, mes, anio) {
  const keys = [
    getCacheKey('regs', keyPrefix, mes, anio),
    getCacheKey('recent', keyPrefix)
  ];
  clearCacheKeys(keys);
}

function updateRecordCacheOnSave(keyPrefix, mes, anio, mappedRecord, recentRecord) {
  try {
    if (mappedRecord && mes && anio) {
      const regKey = getCacheKey('regs', keyPrefix, parseInt(mes, 10), parseInt(anio, 10));
      const cachedRegs = getCachedJson(regKey);
      if (cachedRegs && Array.isArray(cachedRegs)) {
        cachedRegs.unshift(mappedRecord);
        setCachedJson(regKey, cachedRegs, CACHE_TTL_REGISTROS);
      }
    }
  } catch (e) {
    clearSheetCache(keyPrefix, mes, anio);
  }

  try {
    if (recentRecord) {
      const recentKey = getCacheKey('recent', keyPrefix);
      let cachedRecent = getCachedJson(recentKey);
      if (cachedRecent && Array.isArray(cachedRecent)) {
        cachedRecent.forEach(function(it) {
          if (it && typeof it.rowIndex === 'number') it.rowIndex += 1;
        });
        cachedRecent.unshift(recentRecord);
        if (cachedRecent.length > 25) cachedRecent = cachedRecent.slice(0, 25);
        setCachedJson(recentKey, cachedRecent, CACHE_TTL_RECENT);
      }
    }
  } catch (e) {
    Logger.log('Aviso actualizando cache recent ' + keyPrefix + ': ' + e.toString());
  }
}

function updateRecordCacheOnSaveBatch(keyPrefix, mes, anio, mappedRecords, recentRecords) {
  try {
    if (mappedRecords && mappedRecords.length && mes && anio) {
      const regKey = getCacheKey('regs', keyPrefix, parseInt(mes, 10), parseInt(anio, 10));
      const cachedRegs = getCachedJson(regKey);
      if (cachedRegs && Array.isArray(cachedRegs)) {
        for (let i = mappedRecords.length - 1; i >= 0; i--) {
          cachedRegs.unshift(mappedRecords[i]);
        }
        setCachedJson(regKey, cachedRegs, CACHE_TTL_REGISTROS);
      }
    }
  } catch (e) {}

  try {
    if (recentRecords && recentRecords.length) {
      const recentKey = getCacheKey('recent', keyPrefix);
      let cachedRecent = getCachedJson(recentKey);
      if (cachedRecent && Array.isArray(cachedRecent)) {
        const shift = recentRecords.length;
        cachedRecent.forEach(function(it) {
          if (it && typeof it.rowIndex === 'number') it.rowIndex += shift;
        });
        for (let i = recentRecords.length - 1; i >= 0; i--) {
          cachedRecent.unshift(recentRecords[i]);
        }
        if (cachedRecent.length > 25) cachedRecent = cachedRecent.slice(0, 25);
        setCachedJson(recentKey, cachedRecent, CACHE_TTL_RECENT);
      }
    }
  } catch (e) {}
}

function _getRecentRecordsSafely(getRecentFn, limit) {
  try {
    const res = getRecentFn(limit || 20);
    return (res && Array.isArray(res.records)) ? res.records : [];
  } catch (e) {
    Logger.log('Error obteniendo registros recientes: ' + e.toString());
    return [];
  }
}

function clearAllCaches() {
  try {
    _execPersonalCache = null;
    const keys = [
      'maestros_all',
      'maestros_all_v3',
      'maestros_all_v4',
      CACHE_KEY_MAESTROS,
      'personal_all_v2',
      'sugerencias_historicas',
      'dxh900_hist',
      'config_modulos_activos',
      'notificaciones_all',
      'dias_no_habiles_hrt_list',
      getCacheKey('et_hist', 'ALL')
    ];
    const now = new Date();
    const curMes = now.getMonth() + 1;
    const curAnio = now.getFullYear();
    ['termo', 'centrifugas', 'mesones', 'refriTemp', 'limpiezaRefri', 'conductividad', 'cobas', 'elimMuestras', 'hematologia', 'tecEspeciales'].forEach(k => {
      keys.push(getCacheKey('regs', k, curMes, curAnio));
      keys.push(getCacheKey('regs', k, curMes === 1 ? 12 : curMes - 1, curMes === 1 ? curAnio - 1 : curAnio));
      keys.push(getCacheKey('recent', k));
    });
    keys.push(getCacheKey('revs', curMes, curAnio));
    keys.push(getCacheKey('dias_no_habiles', curMes, curAnio));
    try {
      const etSheet = getSheet(SHEETS.ETIQUETADORAS_MASTER);
      if (etSheet) {
        const rows = etSheet.getDataRange().getValues();
        rows.slice(1).forEach(r => {
          if (r[0]) keys.push(getCacheKey('et_hist', String(r[0])));
        });
      }
    } catch (e) {}
    clearCacheKeys(keys);
  } catch (e) {
    Logger.log('Error en clearAllCaches: ' + e.toString());
  }
}

const SPREADSHEET_ID_DEFAULT = '1HzHcRriBtPGQxTfFrZSntVeM8ujQHWnGFuyWrJo6KUQ';

function getSpreadsheet() {
  if (_execSpreadsheet) return _execSpreadsheet;
  let id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) {
    id = SPREADSHEET_ID_DEFAULT;
  }
  try {
    _execSpreadsheet = SpreadsheetApp.openById(id);
    return _execSpreadsheet;
  } catch (e) {
    Logger.log('Error abriendo spreadsheet con ID (' + id + '): ' + e.toString());
    if (id !== SPREADSHEET_ID_DEFAULT) {
      try {
        _execSpreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID_DEFAULT);
        PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', SPREADSHEET_ID_DEFAULT);
        Logger.log('Fallback automático exitoso hacia SPREADSHEET_ID_DEFAULT.');
        return _execSpreadsheet;
      } catch (eFallback) {
        Logger.log('Error también en fallback SPREADSHEET_ID_DEFAULT: ' + eFallback.toString());
        throw eFallback;
      }
    }
    throw e;
  }
}

function getSheet(name) {
  if (_execSheetCache[name]) return _execSheetCache[name];
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    Logger.log('Hoja no encontrada: ' + name + '. Inicializando Spreadsheet...');
    initializeSpreadsheet();
    sheet = ss.getSheetByName(name);
  }
  if (sheet) _execSheetCache[name] = sheet;
  return sheet;
}

function parseFecha(fechaStr) {
  const p = fechaStr.split('-');
  return { dia: parseInt(p[2]), mes: parseInt(p[1]), anio: parseInt(p[0]) };
}

function formatFechaDDMMYYYY(f) {
  return String(f.dia).padStart(2,'0') + '/' + String(f.mes).padStart(2,'0') + '/' + f.anio;
}

function formatFechaValue(val) {
  if (!val) return '';
  if (val instanceof Date) {
    const d = String(val.getDate()).padStart(2, '0');
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const y = val.getFullYear();
    return `${d}/${m}/${y}`;
  }
  const str = String(val).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[3].padStart(2, '0')}/${isoMatch[2].padStart(2, '0')}/${isoMatch[1]}`;
  }
  return str;
}

function getFechaFromRow(r) {
  if (!r) return '';
  const dia = parseInt(r[1]);
  const mes = parseInt(r[2]);
  const anio = parseInt(r[3]);
  if (!isNaN(dia) && !isNaN(mes) && !isNaN(anio) && dia > 0 && mes > 0 && anio > 1900) {
    return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${anio}`;
  }
  return formatFechaValue(r[0]);
}

function getFechaRegistroFormatted(d, batchIdx) {
  const date = d || new Date();
  let baseStr = '';
  try {
    const tz = Session.getScriptTimeZone() || 'America/Santiago';
    baseStr = Utilities.formatDate(date, tz, 'dd/MM/yy HH:mm:ss');
  } catch(e) {
    const dia = String(date.getDate()).padStart(2, '0');
    const mes = String(date.getMonth() + 1).padStart(2, '0');
    const anio = String(date.getFullYear()).substring(2);
    const hora = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const seg = String(date.getSeconds()).padStart(2, '0');
    baseStr = `${dia}/${mes}/${anio} ${hora}:${min}:${seg}`;
  }
  if (batchIdx !== undefined && batchIdx !== null) {
    return baseStr + ' #' + (parseInt(batchIdx, 10) + 1);
  }
  return baseStr;
}

function sanitizeSheetCell(val) {
  if (typeof val !== 'string') return val;
  const trimmed = val.trim();
  if (!trimmed) return val;
  if (/^[=+\-@]/.test(trimmed)) {
    return "'" + val;
  }
  return val;
}

function requireAdminPassword(data) {
  if (!data) return false;
  const pwd = data.password !== undefined ? data.password : data.pwd;
  return String(pwd || '') === PASSWORD_REVISION;
}

function withScriptLock(fn, timeoutMs) {
  const lock = LockService.getScriptLock();
  lock.waitLock(timeoutMs || 20000);
  try {
    return fn();
  } finally {
    try { lock.releaseLock(); } catch (eRel) {}
  }
}

function getServerTime() {
  const tz = 'America/Santiago';
  const now = new Date();
  const dateStr = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  const hour = parseInt(Utilities.formatDate(now, tz, 'HH'), 10);
  const minute = parseInt(Utilities.formatDate(now, tz, 'mm'), 10);
  return {
    dateStr: dateStr,
    hour: hour,
    minute: minute,
    timestamp: now.getTime(),
    timezone: tz
  };
}

function validarFechaNoFutura(fechaInput, ampmInput) {
  if (!fechaInput) return null;
  const st = getServerTime();
  const parsed = parseFecha(fechaInput);
  if (!parsed || !parsed.anio || !parsed.mes || !parsed.dia) return null;
  const fechaISO = `${String(parsed.anio).padStart(4, '0')}-${String(parsed.mes).padStart(2, '0')}-${String(parsed.dia).padStart(2, '0')}`;
  
  if (fechaISO > st.dateStr) {
    return `❌ No es posible registrar datos con fecha futura (${formatFechaDDMMYYYY(parsed)} > fecha actual ${st.dateStr.split('-').reverse().join('/')}).`;
  }
  
  if (fechaISO === st.dateStr && ampmInput) {
    const ampmUpper = String(ampmInput).toUpperCase().trim();
    if ((ampmUpper === 'PM' || ampmUpper === 'TARDE') && st.hour < 12) {
      return `❌ No es posible registrar o actualizar el turno PM antes de las 12:00 hrs del día de hoy.`;
    }
  }
  return null;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function checkSubmissionFingerprint(action, data) {
  try {
    let keyPayload = '';
    if (action === 'saveTermo') {
      keyPayload = [data.fecha, data.ampm, data.area, data.temperatura, data.humedad, data.responsable].join('|');
    } else if (action === 'saveCentrifuga') {
      const cens = Array.isArray(data.centrifugas) ? data.centrifugas.slice().sort().join(',') : String(data.centrifugas || '');
      keyPayload = [data.fecha, cens, data.tipo_mantencion, data.responsable].join('|');
    } else if (action === 'saveMesones') {
      const salas = Array.isArray(data.salas) ? data.salas.slice().sort().join(',') : String(data.sala || '');
      keyPayload = [data.fecha, salas, data.responsable].join('|');
    } else if (action === 'saveRefriTemp') {
      keyPayload = [data.fecha, data.ampm, data.equipo, data.temperatura, data.responsable].join('|');
    } else if (action === 'saveLimpiezaRefri') {
      const eq = Array.isArray(data.equipos) ? data.equipos.slice().sort().join(',') : String(data.equipo || '');
      keyPayload = [data.fecha, eq, data.tipo_mantencion, data.responsable].join('|');
    } else if (action === 'saveConductividad') {
      keyPayload = [data.fecha, data.ampm, data.conductividad, data.responsable].join('|');
    } else if (action === 'saveCobas') {
      keyPayload = [data.fecha, data.equipo, data.responsable, (data.actividades || []).map(a => a.nombre || a).join(',')].join('|');
    } else if (action === 'saveMantencionArea') {
      const eqs = Array.isArray(data.equipos) ? data.equipos.slice().sort().join(',') : String(data.equipo || '');
      keyPayload = [data.area, data.fecha, eqs, data.responsable, (data.actividades || []).map(a => (a.frecuencia || '') + ':' + (a.nombre || a)).join(',')].join('|');
    } else if (action === 'saveEtiquetadoraRegistro') {
      keyPayload = [data.etiquetadora, data.accion, data.responsable].join('|');
    } else if (action === 'saveDxH900Registro') {
      keyPayload = [data.descripcion, data.usuario_responsable].join('|');
    } else if (action === 'saveElimMuestras') {
      keyPayload = [data.fecha, data.sector, data.muestras_eliminadas, data.responsable].join('|');
    }

    if (!keyPayload) return null;

    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, keyPayload);
    const cleanKey = 'dedupe_' + action + '_' + Utilities.base64EncodeWebSafe(digest).substring(0, 32);
    const cache = CacheService.getScriptCache();
    const existing = cache.get(cleanKey);
    if (existing) {
      return { isDuplicate: true, key: cleanKey };
    }
    // Reservar huella digital por 25 segundos para evitar duplicación por reintentos
    cache.put(cleanKey, '1', 25);
    return { isDuplicate: false, key: cleanKey };
  } catch (e) {
    Logger.log('Aviso en checkSubmissionFingerprint: ' + e.toString());
    return null;
  }
}

function insertRowAtTop(sheet, values) {
  if (!sheet) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    if (sheet.getLastRow() < 1 || sheet.getLastColumn() < 1) {
      ensureSheetHeadersAndVisibility(sheet);
    }
    const cleanValues = values.map(v => sanitizeSheetCell(v));
    sheet.insertRowAfter(1);

    // Inmediatamente limpiar cualquier formato heredado de la fila 1 en todo el ancho de la hoja
    const totalCols = Math.max(sheet.getMaxColumns(), cleanValues.length, 1);
    try {
      sheet.getRange(2, 1, 1, totalCols)
        .setBackground(null)
        .setFontColor(null)
        .setFontWeight('normal');
    } catch (eFmt) {}

    const range = sheet.getRange(2, 1, 1, cleanValues.length);
    range.setValues([cleanValues]);
    try {
      sheet.getRange(2, 1).setNumberFormat('@');
    } catch (e) {}
  } finally {
    try { lock.releaseLock(); } catch (eRel) {}
  }
}

function insertRowsAtTopBatch(sheet, rowsArray) {
  if (!sheet || !rowsArray || rowsArray.length === 0) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    if (sheet.getLastRow() < 1 || sheet.getLastColumn() < 1) {
      ensureSheetHeadersAndVisibility(sheet);
    }
    const cleanRows = rowsArray.map(r => r.map(v => sanitizeSheetCell(v)));
    const count = cleanRows.length;
    const cols = cleanRows[0].length;
    sheet.insertRowsAfter(1, count);

    // Inmediatamente limpiar formato heredado en todo el bloque insertado
    const totalCols = Math.max(sheet.getMaxColumns(), cols, 1);
    try {
      sheet.getRange(2, 1, count, totalCols)
        .setBackground(null)
        .setFontColor(null)
        .setFontWeight('normal');
    } catch (eFmt) {}

    const range = sheet.getRange(2, 1, count, cols);
    range.setValues(cleanRows);
    try {
      sheet.getRange(2, 1, count, 1).setNumberFormat('@');
    } catch (e) {}
  } finally {
    try { lock.releaseLock(); } catch (eRel) {}
  }
}

// ── Router ───────────────────────────────────────────────────

function getCleanAppUrl() {
  try {
    const url = ScriptApp.getService().getUrl();
    if (url) {
      // Remover prefijo de dominio Google Workspace (/a/dominio.com/) para garantizar URL universal limpia con soporte CORS
      return url.replace(/script\.google\.com\/a\/[^\/]+\/macros\/s\//i, 'script.google.com/macros/s/');
    }
  } catch (e) {}
  return APP_URL;
}

function doGet(e) {
  const action = (e && e.parameter) ? e.parameter.action : null;
  
  // Si no hay acción específica en la URL, servimos la interfaz de usuario (frontend)
  if (!action) {
    const tmp = HtmlService.createTemplateFromFile('index');
    tmp.parameter = (e && e.parameter) ? e.parameter : {};

    // Inyectar URL limpia sin prefijo /a/dominio/ para garantizar compatibilidad CORS y acceso móvil universal
    try {
      tmp.serviceUrl = getCleanAppUrl();
    } catch (errUrl) {
      tmp.serviceUrl = APP_URL;
    }

    // Inyectar maestros directamente en el HTML inicial para carga instantánea 0ms sin peticiones de red
    try {
      tmp.initialMaestros = getMaestros();
    } catch (errMaestros) {
      Logger.log('Error inyectando initialMaestros en doGet: ' + errMaestros.toString());
      tmp.initialMaestros = null;
    }

    return tmp.evaluate()
      .setTitle('Registros Unidad de Laboratorio — HRT LAB')
      .setFaviconUrl('https://griverahrt.github.io/Proyecto-RM/img/favicon.png')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }

  try {
    return jsonResponse(executeAction(action, e.parameter));
  } catch (err) {
    return jsonResponse({ error: err.toString() });
  }
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonResponse({ error: 'JSON inválido: ' + err.toString() });
  }
  try {
    return jsonResponse(executeAction(data.action, data));
  } catch (err) {
    return jsonResponse({ error: err.toString() });
  }
}

/** Expuesto directamente a google.script.run en el frontend para evitar peticiones HTTP y problemas CORS */
function apiRun(action, data) {
  try {
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) {}
    }
    const result = executeAction(action, data);
    return JSON.stringify(result !== undefined ? result : null);
  } catch (err) {
    Logger.log('Error en apiRun (' + action + '): ' + (err.stack || err.toString()));
    return JSON.stringify({ success: false, error: err.toString() });
  }
}

function executeAction(action, data) {
  data = data || {};
  switch (action) {
    case 'getAreas':                  return getAreas();
    case 'getCentrifugas':            return getCentrifugas();
    case 'getSalas':                  return getSalas();
    case 'getAcciones':               return getAcciones();
    case 'getRefrigeradores':         return getRefrigeradores();
    case 'getRefriLimpieza':          return getRefriLimpieza();
    case 'getRefriHistorial':         return getRefriHistorial(data.equipo);
    case 'getElimSectores':           return getElimSectores();
    case 'getRegistros':              return getRegistros(data.mes, data.anio);
    case 'getRevisiones':             return getRevision(data.mes, data.anio);
    case 'getMaestros':               return getMaestros();
    case 'getServerTime':             return getServerTime();
    case 'getEtiquetadoras':          return getEtiquetadoras();
    case 'getEtiquetadoraHistorial':  return getEtiquetadoraHistorial(data.etiquetadora);
    case 'getNotificaciones':         return getNotificaciones();
    case 'getDxH900Historial':        return getDxH900Historial();
    case 'getModulosActivos':         return getModulosActivos();
    case 'getRecentTermo':            return getRecentTermo(data.limit);
    case 'getRecentCentrifugas':      return getRecentCentrifugas(data.limit);
    case 'getRecentMesones':          return getRecentMesones(data.limit);
    case 'getRecentRefriTemp':        return getRecentRefriTemp(data.limit);
    case 'getRecentLimpRefri':        return getRecentLimpRefri(data.limit);
    case 'getRecentConductividad':    return getRecentConductividad(data.limit);
    case 'getRecentCobas':            return getRecentCobas(data.limit);
    case 'getRecentHematologia':      return getRecentMantencionArea('hematologia', data.limit);
    case 'getRecentTecEspeciales':    return getRecentMantencionArea('tec-especiales', data.limit);
    case 'getRecentMantencionArea':   return getRecentMantencionArea(data.area, data.limit);
    case 'getDiasNoHabilesHRT':       return getDiasNoHabilesHRT();
    case 'getPersonal':               return getPersonal();
    case 'savePersonal':              return savePersonal(data);
    case 'deletePersonal':            if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return deletePersonal(data);
    case 'seedMaestroPersonal':       if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return seedMaestroPersonal(data.initials || data.list);
    case 'migrarInicialesAHistoricos': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return migrarInicialesAHistoricos();
    case 'setupMaestroPersonal':      if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return setupMaestroPersonal();
    case 'runSetupTriggers':          if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return { success: true, message: setupTriggers() };
    case 'testTriggerConsolidado':    if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return { success: true, result: triggerAlertaConsolidadaTermo() };
    case 'testTriggerDatosNoRellenados': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return { success: true, result: triggerDatosNoRellenados(data.hour ? parseInt(data.hour, 10) : null) };
    case 'testTriggerMantencionSemanal': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return { success: true, result: triggerMantencionSemanal(data.to || null) };
    case 'applyConfig':               if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return applyNotificationConfig(data.hour, data.to);
    case 'getProjectTriggersInfo':    return getProjectTriggersInfo();
    case 'deleteTriggersForCurrentUser': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return deleteTriggersForCurrentUser();
    case 'scheduleAutoTest':          if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return scheduleAutoTriggerInMinutes(data.minutes || 2);
    case 'diagnosticarFaltantesMes':  return diagnosticarFaltantesMes(data);
    case 'initMissingSheetsAndHeaders': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return { success: true, message: initializeSpreadsheet() };
    case 'getTriggerLogs':            return getTriggerLogs();
    case 'limpiarFilasNegras':        if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return limpiarFilasNegrasYVacias();
    case 'SETUP_INIT_TA':             return { success: false, error: 'Acción deshabilitada desde endpoint público por seguridad. Ejecutar desde el editor de Apps Script.' };
    case 'REINIT':                    return { success: false, error: 'Acción destructiva deshabilitada desde endpoint público por seguridad.' };
    case 'saveTermo':                 return saveTermo(data);
    case 'updateTermo':               return updateTermo(data);
    case 'deleteTermo':               return deleteTermo(data);
    case 'saveCentrifuga':            return saveCentrifuga(data);
    case 'updateCentrifuga':          return updateCentrifuga(data);
    case 'deleteCentrifuga':          return deleteCentrifuga(data);
    case 'saveMesones':               return saveMesones(data);
    case 'updateMeson':               return updateMeson(data);
    case 'deleteMeson':               return deleteMeson(data);
    case 'saveRefriTemp':             return saveRefriTemp(data);
    case 'updateRefriTemp':           return updateRefriTemp(data);
    case 'deleteRefriTemp':           return deleteRefriTemp(data);
    case 'saveRefriBitacora':         return saveRefriBitacora(data);
    case 'saveOrUpdateRefriMaestro':  return saveOrUpdateRefriMaestro(data);
    case 'seedInventarioYBitacoraRefrigeradores': if (!requireAdminPassword(data)) return { success: false, error: 'Contraseña de administrador incorrecta.' }; return seedInventarioYBitacoraRefrigeradores();
    case 'saveLimpiezaRefri':         return saveLimpiezaRefri(data);
    case 'updateLimpRefri':           return updateLimpRefri(data);
    case 'deleteLimpRefri':           return deleteLimpRefri(data);
    case 'saveConductividad':         return saveConductividad(data);
    case 'updateConductividad':       return updateConductividad(data);
    case 'deleteConductividad':       return deleteConductividad(data);
    case 'saveCobas':                 return saveCobas(data);
    case 'updateCobas':               return updateCobas(data);
    case 'deleteCobas':               return deleteCobas(data);
    case 'saveMantencionArea':        return saveMantencionArea(data);
    case 'updateMantencionArea':      return updateMantencionArea(data);
    case 'deleteMantencionArea':      return deleteMantencionArea(data);
    case 'saveEtiquetadoraRegistro':  return saveEtiquetadoraRegistro(data);
    case 'updateEtiquetadoraMaestro': return updateEtiquetadoraMaestro(data);
    case 'marcarRevisado':            return marcarRevisado(data);
    case 'saveNotificaciones':        return saveNotificaciones(data);
    case 'sendTestNotificacion':      return sendTestNotificacion(data);
    case 'saveDxH900Registro':        return saveDxH900Registro(data);
    case 'saveElimMuestras':          return saveElimMuestras(data);
    case 'saveModulosActivos':        return saveModulosActivos(data);
    case 'saveDiaNoHabilHRT':         return saveDiaNoHabilHRT(data);
    case 'deleteDiaNoHabilHRT':       return deleteDiaNoHabilHRT(data);
    case 'ejecutarRegularizacionBatch': return ejecutarRegularizacionBatch(data);
    default:                          return { error: 'Acción no reconocida: ' + action };
  }
}

// ── Maestros ─────────────────────────────────────────────────

function getAreas() {
  const data = getSheet(SHEETS.AREAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => String(r[0]));
}

function getAreasDetailed() {
  const data = getSheet(SHEETS.AREAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => ({
    nombre: String(r[0]).trim(),
    horarioTurno: r[1] ? String(r[1]).trim().toLowerCase() : 'si'
  }));
}

function getCentrifugas() {
  const data = getSheet(SHEETS.CENTRIFUGAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => String(r[0]));
}

const CENTRIFUGA_UBICACIONES_REF = {
  '1': 'Preanálisis',
  '2': 'Preanálisis',
  '3': 'Preanálisis',
  '4': 'Preanálisis',
  '5': 'Preanálisis',
  '6': 'Inmunoquímica',
  '7': 'Urgencias',
  '8': 'Hematología',
  '9': 'Fertilidad',
  '10': 'Biología Molecular',
  '11': 'TBC',
  '12': 'Parasitología',
  '13': 'Bacteriología',
  '14': 'Orinas',
  '18': 'Preanálisis',
  '19': 'Preanálisis'
};

function getCentrifugaUbicacionBackend(nombre, explicitUbi) {
  if (explicitUbi && String(explicitUbi).trim()) {
    return String(explicitUbi).trim();
  }
  const m = String(nombre || '').match(/\d+/);
  if (!m) return '';
  return CENTRIFUGA_UBICACIONES_REF[m[0]] || '';
}

function formatCentrifugaConUbicacionBackend(nombre, explicitUbi) {
  const base = String(nombre || '').trim();
  if (!base) return '';
  const ubi = getCentrifugaUbicacionBackend(base, explicitUbi);
  return ubi ? (base + ' (' + ubi + ')') : base;
}

function getCentrifugasDetailed() {
  const data = getSheet(SHEETS.CENTRIFUGAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => {
    const nombre = String(r[0]).trim();
    return {
      nombre: nombre,
      horarioTurno: r[1] ? String(r[1]).trim().toLowerCase() : 'si',
      ubicacion: getCentrifugaUbicacionBackend(nombre, r[2])
    };
  });
}

function getSalas() {
  const data = getSheet(SHEETS.SALAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => String(r[0]));
}

function getSalasDetailed() {
  const data = getSheet(SHEETS.SALAS).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => ({
    nombre: String(r[0]).trim(),
    horarioTurno: r[1] ? String(r[1]).trim().toLowerCase() : 'si'
  }));
}

function getAcciones() {
  const data = getSheet(SHEETS.ACCIONES).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => String(r[0]));
}

function hasRefriRangeBackend(r) {
  if (!r) return false;
  const hasMin = (r.tempMin !== null && r.tempMin !== undefined && r.tempMin !== '' && !isNaN(parseFloat(r.tempMin)));
  const hasMax = (r.tempMax !== null && r.tempMax !== undefined && r.tempMax !== '' && !isNaN(parseFloat(r.tempMax)));
  return hasMin && hasMax;
}

function formatRefriRangeBackend(r) {
  return hasRefriRangeBackend(r) ? (r.tempMin + '..' + r.tempMax + ' °C') : 'Sin rango';
}

function esRefriExigibleManualBackend(r) {
  if (!r) return false;
  const estado = String(r.estado || 'Operativo').trim();
  if (estado === 'Dado de baja' || estado === 'Descompuesto / Sin uso' || estado === 'Apagado / Descongelación' || estado === 'En desuso') {
    return false;
  }
  const ex = String(r.exigeManual || '').trim().toUpperCase();
  if (ex === 'NO') return false;
  if (ex === 'SI') return true;
  // Retrocompatibilidad con filas legadas de 4 columnas
  return !r.marca && !r.ubicacion;
}

function isTurnoRefriMatch(rowTurno, targetTurno) {
  const rt = String(rowTurno || '').trim();
  if (targetTurno === 'Mañana') return rt === 'Mañana';
  return rt === 'Tarde' || rt === 'Noche' || rt === 'PM';
}

function getRefrigeradores() {
  const sheet = getSheet(SHEETS.REFRI_MASTER);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => {
    const rawCode = String(r[0]).trim();
    const rawMarca = r[4] !== undefined && r[4] !== null ? String(r[4]).trim() : '';
    const rawUbi = r[9] !== undefined && r[9] !== null ? String(r[9]).trim() : '';
    const rawExige = r[11] !== undefined && r[11] !== null ? String(r[11]).trim().toUpperCase() : '';
    const exigeDefault = (rawExige === 'SI' || rawExige === 'NO') ? rawExige : ((!rawMarca && !rawUbi) ? 'SI' : 'NO');
    return {
      equipo: rawCode,
      tipo: r[1] ? String(r[1]).trim() : 'Refrigerador',
      tempMin: (r[2] !== '' && r[2] !== null && r[2] !== undefined && !isNaN(parseFloat(r[2]))) ? parseFloat(r[2]) : null,
      tempMax: (r[3] !== '' && r[3] !== null && r[3] !== undefined && !isNaN(parseFloat(r[3]))) ? parseFloat(r[3]) : null,
      marca: rawMarca,
      modelo: r[5] ? String(r[5]).trim() : '',
      serie: r[6] ? String(r[6]).trim() : '',
      inventario: r[7] ? String(r[7]).trim() : '',
      puerta: r[8] ? String(r[8]).trim() : '',
      ubicacion: rawUbi,
      receptor: r[10] ? String(r[10]).trim() : '',
      exigeManual: exigeDefault,
      estado: r[12] ? String(r[12]).trim() : 'Operativo',
      comentario: r[13] ? String(r[13]).trim() : ''
    };
  });
}

function getRefriLimpieza() {
  const refris = getRefrigeradores();
  if (refris && refris.length > 6) {
    return refris.filter(r => r.estado !== 'Dado de baja').map(r => r.equipo);
  }
  const sheet = getSheet(SHEETS.REFRI_LIMP_MASTER);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => String(r[0]));
}

function getElimSectores() {
  try {
    const sheet = getSheet(SHEETS.ELIM_SECTORES_MASTER);
    if (!sheet) return DEFAULT_ELIM_SECTORES;
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return DEFAULT_ELIM_SECTORES;
    return data.slice(1).filter(r => r[0]).map(r => ({
      nombre: String(r[0]).trim(),
      almacenamiento: r[1] ? String(r[1]).trim() : '',
      dias: r[2] !== '' && !isNaN(parseInt(r[2], 10)) ? parseInt(r[2], 10) : 0,
      meses: r[3] !== '' && !isNaN(parseInt(r[3], 10)) ? parseInt(r[3], 10) : 0,
      nota: r[4] ? String(r[4]).trim() : ''
    }));
  } catch (e) {
    Logger.log('Error en getElimSectores: ' + e.toString());
    return DEFAULT_ELIM_SECTORES;
  }
}

/**
 * Cálculo autónomo exacto de feriados oficiales de Chile (sin dependencias externas ni CalendarApp).
 * Resuelve Easter/Pascua (algoritmo de Gauss/Meeus/Butcher) y leyes 19.668, 20.299 y 20.983 en 0.1 ms.
 */
function getFeriadosChileSet(anio) {
  const feriados = new Set();
  const add = (d, m) => feriados.add(String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0'));

  // Feriados nacionales fijos
  add(1, 1);   // Año Nuevo
  add(1, 5);   // Día Nacional del Trabajo
  add(21, 5);  // Día de las Glorias Navales
  add(21, 6);  // Día Nacional de los Pueblos Indígenas
  add(16, 7);  // Día de la Virgen del Carmen
  add(15, 8);  // Asunción de la Virgen
  add(18, 9);  // Fiestas Patrias (Independencia Nacional)
  add(19, 9);  // Glorias del Ejército
  add(1, 11);  // Día de Todos los Santos
  add(8, 12);  // Inmaculada Concepción
  add(25, 12); // Navidad

  // Fiestas Patrias sándwich (Ley 20.983)
  const sep18Day = new Date(anio, 8, 18).getDay();
  if (sep18Day === 2) add(17, 9); // Si 18 cae martes, lunes 17 es feriado
  if (sep18Day === 3) add(20, 9); // Si 18 cae miércoles, viernes 20 es feriado

  // Pascua / Viernes y Sábado Santo
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const pMonth = Math.floor((h + l - 7 * m + 114) / 31);
  const pDay = ((h + l - 7 * m + 114) % 31) + 1;
  const easterDate = new Date(anio, pMonth - 1, pDay);

  const vSanto = new Date(easterDate);
  vSanto.setDate(easterDate.getDate() - 2);
  add(vSanto.getDate(), vSanto.getMonth() + 1);

  const sSanto = new Date(easterDate);
  sSanto.setDate(easterDate.getDate() - 1);
  add(sSanto.getDate(), sSanto.getMonth() + 1);

  // San Pedro y San Pablo (29 de junio - Ley 19.668)
  const spDate = new Date(anio, 5, 29);
  const spDay = spDate.getDay();
  if (spDay === 2 || spDay === 3 || spDay === 4) {
    add(29 - (spDay - 1), 6);
  } else if (spDay === 5) {
    const nextMon = new Date(anio, 5, 29 + 3);
    add(nextMon.getDate(), nextMon.getMonth() + 1);
  } else {
    add(29, 6);
  }

  // Encuentro de Dos Mundos (12 de octubre - Ley 19.668)
  const edmDate = new Date(anio, 9, 12);
  const edmDay = edmDate.getDay();
  if (edmDay === 2 || edmDay === 3 || edmDay === 4) {
    add(12 - (edmDay - 1), 10);
  } else if (edmDay === 5) {
    const nextMon = new Date(anio, 9, 12 + 3);
    add(nextMon.getDate(), nextMon.getMonth() + 1);
  } else {
    add(12, 10);
  }

  // Iglesias Evangélicas (31 de octubre - Ley 20.299)
  const evDate = new Date(anio, 9, 31);
  const evDay = evDate.getDay();
  if (evDay === 2) {
    add(27, 10);
  } else if (evDay === 3) {
    add(2, 11);
  } else {
    add(31, 10);
  }

  return feriados;
}

/** Determina si una fecha dada es día hábil en Chile y HRT */
function esDiaHabil(fecha) {
  if (!fecha) fecha = new Date();
  if (!(fecha instanceof Date)) fecha = new Date(fecha);

  // 1. Fin de semana (Sábado = 6, Domingo = 0)
  const day = fecha.getDay();
  if (day === 0 || day === 6) return false;

  // 2. Formatear dd/mm/yyyy para comparar con Maestro Días No Hábiles HRT
  const d = String(fecha.getDate()).padStart(2, '0');
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const y = fecha.getFullYear();
  const fechaStr = `${d}/${m}/${y}`;
  const dmStr = `${d}/${m}`;

  try {
    const hrtItems = getDiasNoHabilesHRT();
    if (hrtItems && hrtItems.some(item => item.fecha === fechaStr)) return false;
  } catch (e) {
    Logger.log('Error al consultar Maestro Días No Hábiles HRT: ' + e.toString());
  }

  // 3. Feriados Oficiales de Chile (100% autónomo y rápido)
  try {
    const feriadosSet = getFeriadosChileSet(y);
    if (feriadosSet.has(dmStr)) return false;
  } catch (e) {
    Logger.log('Error al calcular feriados Chile: ' + e.toString());
  }

  return true;
}

/** Obtiene todos los días no hábiles (números de día 1..31) de un mes en una sola operación optimizada */
function getDiasNoHabilesMes(mes, anio) {
  mes = parseInt(mes);
  anio = parseInt(anio);
  const cacheKey = getCacheKey('dias_no_habiles', mes, anio);
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return cached;

  const daysInMonth = new Date(anio, mes, 0).getDate();
  const noHabiles = [];
  const hrtSet = new Set();
  
  try {
    const hrtItems = getDiasNoHabilesHRT();
    hrtItems.forEach(item => {
      if (item.fecha) {
        const parts = item.fecha.split('/');
        if (parts.length === 3 && parseInt(parts[1]) === mes && parseInt(parts[2]) === anio) {
          hrtSet.add(parseInt(parts[0]));
        }
      }
    });
  } catch (e) {
    Logger.log('Error procesando HRT dias no habiles: ' + e.toString());
  }

  const feriadosSet = getFeriadosChileSet(anio);

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(anio, mes - 1, d);
    const dayOfWeek = dt.getDay();
    const dmStr = String(d).padStart(2, '0') + '/' + String(mes).padStart(2, '0');
    if (dayOfWeek === 0 || dayOfWeek === 6 || hrtSet.has(d) || feriadosSet.has(dmStr)) {
      noHabiles.push(d);
    }
  }

  setCachedJson(cacheKey, noHabiles, 86400); // 24 hours
  return noHabiles;
}

function getDiasNoHabilesHRT() {
  const cacheKey = 'dias_no_habiles_hrt_list';
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return cached;

  const sheet = getSheet(SHEETS.DIAS_NO_HABILES_HRT);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const rows = sheet.getRange(1, 1, lastRow, 3).getValues();

  const items = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r[0]) continue;
    let fechaStr = formatFechaValue(r[0]);
    items.push({
      fecha: fechaStr,
      motivo: String(r[1] || '').trim(),
      registradoPor: String(r[2] || '').trim()
    });
  }
  setCachedJson(cacheKey, items, CACHE_TTL_MAESTROS);
  return items;
}

function saveDiaNoHabilHRT(data) {
  if (!requireAdminPassword(data)) {
    return { success: false, error: 'Contraseña de administrador incorrecta.' };
  }
  if (!data.fecha) {
    return { success: false, error: 'Debe ingresar una fecha.' };
  }
  let fechaStr = data.fecha;
  let fParsed = null;
  if (fechaStr.includes('-')) {
    const parts = fechaStr.split('-');
    if (parts.length === 3) {
      fParsed = { dia: parseInt(parts[2], 10), mes: parseInt(parts[1], 10), anio: parseInt(parts[0], 10) };
      fechaStr = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
  } else if (fechaStr.includes('/')) {
    const parts = fechaStr.split('/');
    if (parts.length === 3) {
      fParsed = { dia: parseInt(parts[0], 10), mes: parseInt(parts[1], 10), anio: parseInt(parts[2], 10) };
    }
  }

  const sheet = getSheet(SHEETS.DIAS_NO_HABILES_HRT);
  sheet.appendRow([
    sanitizeSheetCell(fechaStr),
    sanitizeSheetCell(data.motivo || 'Feriado / Día no hábil HRT'),
    sanitizeSheetCell(data.registradoPor || 'Admin')
  ]);
  try {
    sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('@');
  } catch (e) {}

  const keysToClear = ['maestros_all', 'maestros_all_v3', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'dias_no_habiles_hrt_list'];
  if (fParsed && fParsed.mes && fParsed.anio) {
    keysToClear.push(getCacheKey('dias_no_habiles', fParsed.mes, fParsed.anio));
  }
  clearCacheKeys(keysToClear);
  return { success: true, message: 'Día no hábil agregado correctamente.' };
}

function deleteDiaNoHabilHRT(data) {
  if (!requireAdminPassword(data)) {
    return { success: false, error: 'Contraseña de administrador incorrecta.' };
  }
  const sheet = getSheet(SHEETS.DIAS_NO_HABILES_HRT);
  const rows = sheet.getDataRange().getValues();

  let targetIndex = -1;
  let fStrMatched = '';
  for (let i = 1; i < rows.length; i++) {
    let fStr = formatFechaValue(rows[i][0]);
    if (fStr === String(data.fecha).trim()) {
      targetIndex = i + 1;
      fStrMatched = fStr;
      break;
    }
  }

  if (targetIndex !== -1) {
    sheet.deleteRow(targetIndex);
    const keysToClear = ['maestros_all', 'maestros_all_v3', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'dias_no_habiles_hrt_list'];
    const p = fStrMatched.split('/');
    if (p.length === 3) {
      keysToClear.push(getCacheKey('dias_no_habiles', parseInt(p[1], 10), parseInt(p[2], 10)));
    }
    clearCacheKeys(keysToClear);
    return { success: true, message: 'Día no hábil eliminado correctamente.' };
  }
  return { success: false, error: 'No se encontró la fecha especificada.' };
}

function getPersonal() {
  if (_execPersonalCache) return _execPersonalCache;
  const cacheKey = 'personal_all_v2';
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) {
    _execPersonalCache = cached;
    return cached;
  }
  try {
    const sheet = getSheet(SHEETS.PERSONAL);
    if (!sheet) return [];
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) return [];

    const list = rows.slice(1).filter(r => r[0]).map(r => ({
      iniciales: String(r[0]).trim().toUpperCase(),
      nombre: String(r[1] || '').trim(),
      estamento: String(r[2] || '').trim(),
      activo: String(r[3] || 'SI').trim().toUpperCase(),
      fecha: formatFechaValue(r[4])
    }));
    setCachedJson(cacheKey, list, CACHE_TTL_MAESTROS);
    _execPersonalCache = list;
    return list;
  } catch (e) {
    Logger.log('Error en getPersonal: ' + e.toString());
    return [];
  }
}

function setupMaestroPersonal() {
  try {
    const ss = getSpreadsheet();
    let sheet = ss.getSheetByName(SHEETS.PERSONAL);
    let isNew = false;
    if (!sheet) {
      sheet = ss.insertSheet(SHEETS.PERSONAL);
      isNew = true;
    }
    ensureSheetHeadersAndVisibility(sheet);

    try {
      sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 100), 1).setNumberFormat('@');
      sheet.getRange(1, 5, Math.max(sheet.getMaxRows(), 100), 1).setNumberFormat('@');
    } catch (e) {}

    const lastRow = sheet.getLastRow();
    const initialsList = [
      'AHC', 'ATR', 'AVV', 'BAA', 'BCM', 'BGG', 'CCS', 'CGR', 'CRA', 'DMA',
      'DRV', 'EAV', 'ESM', 'EVC', 'FSV', 'GAG', 'GRC', 'LPS', 'MCM', 'MEA',
      'MGE', 'MMA', 'MMT', 'MRB', 'MRD', 'NRG', 'RAA', 'RBM', 'RCL', 'RJL',
      'SDA', 'SRR', 'TAL'
    ];

    if (lastRow <= 1) {
      const todayStr = formatFechaValue(new Date());
      const rowsToInsert = initialsList.map(init => [
        init,
        '',
        'Tecnólogo Médico',
        'SI',
        todayStr
      ]);
      sheet.getRange(2, 1, rowsToInsert.length, 5).setValues(rowsToInsert);
      clearCacheKeys(['personal_all_v2', 'maestros_all_v3', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'maestros_all']);
      _execPersonalCache = null;
      return {
        success: true,
        message: 'Maestro Personal creado y precargado con 33 funcionarios.',
        count: rowsToInsert.length
      };
    }

    return {
      success: true,
      message: 'Maestro Personal ya contiene ' + (lastRow - 1) + ' registros.',
      count: lastRow - 1
    };
  } catch (err) {
    Logger.log('Error en setupMaestroPersonal: ' + err.toString());
    return { success: false, error: err.toString() };
  }
}

function resolveNombreResponsable(val) {
  if (!val) return '';
  const trimmed = String(val).trim();
  const upper = trimmed.toUpperCase();
  
  try {
    const personal = getPersonal();
    const match = personal.find(p => p.iniciales === upper && p.activo !== 'NO');
    if (match && match.nombre) {
      return match.nombre;
    }
  } catch (e) {
    Logger.log('Error resolviendo nombre responsable: ' + e.toString());
  }
  
  return trimmed;
}

function savePersonal(data) {
  if (!data.iniciales || !data.nombre) {
    return { success: false, error: 'Debe ingresar iniciales y nombre completo.' };
  }
  const iniciales = String(data.iniciales).trim().toUpperCase();
  const nombre = String(data.nombre).trim().toUpperCase();
  const estamento = String(data.estamento || 'Tecnólogo Médico').trim();
  const activo = data.activo ? String(data.activo).trim().toUpperCase() : 'SI';
  const fechaStr = formatFechaValue(new Date());

  const sheet = getSheet(SHEETS.PERSONAL);
  if (!sheet) return { success: false, error: 'Hoja Maestro Personal no encontrada.' };

  const rows = sheet.getDataRange().getValues();
  let foundIndex = -1;

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === iniciales) {
      foundIndex = i + 1;
      break;
    }
  }

  if (foundIndex !== -1) {
    sheet.getRange(foundIndex, 2, 1, 3).setValues([[nombre, estamento, activo]]);
  } else {
    sheet.appendRow([iniciales, nombre, estamento, activo, fechaStr]);
    try {
      sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('@');
      sheet.getRange(sheet.getLastRow(), 5).setNumberFormat('@');
    } catch (e) {}
  }

  clearCacheKeys(['personal_all_v2', 'maestros_all_v3', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'maestros_all']);
  _execPersonalCache = null;
  return {
    success: true,
    message: `Funcionario ${nombre} (${iniciales}) registrado correctamente en Maestro Personal.`,
    personal: getPersonal()
  };
}

function deletePersonal(data) {
  if (!data || !data.iniciales) return { success: false, error: 'Iniciales no especificadas.' };
  const iniciales = String(data.iniciales).trim().toUpperCase();
  const sheet = getSheet(SHEETS.PERSONAL);
  if (!sheet) return { success: false, error: 'Hoja no encontrada.' };
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === iniciales) {
      sheet.deleteRow(i + 1);
      clearCacheKeys(['personal_all_v2', 'maestros_all_v3', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'maestros_all']);
      _execPersonalCache = null;
      return { success: true, message: `Funcionario (${iniciales}) eliminado de Maestro Personal.`, personal: getPersonal() };
    }
  }
  return { success: false, error: 'Funcionario no encontrado.' };
}

function seedMaestroPersonal(initialsList) {
  if (!initialsList) return { success: false, error: 'Lista vacía' };
  if (typeof initialsList === 'string') {
    initialsList = initialsList.split(',').map(s => s.trim());
  }
  const sheet = getSheet(SHEETS.PERSONAL);
  if (!sheet) return { success: false, error: 'Hoja Maestro Personal no encontrada' };
  const rows = sheet.getDataRange().getValues();
  const existing = new Set(rows.slice(1).map(r => String(r[0] || '').trim().toUpperCase()));
  const fechaStr = formatFechaValue(new Date());
  let added = 0;
  
  const newRows = [];
  initialsList.forEach(init => {
    const clean = String(init || '').trim().toUpperCase();
    if (clean && !existing.has(clean)) {
      newRows.push([clean, '', '', 'SI', fechaStr]);
      existing.add(clean);
      added++;
    }
  });
  
  if (newRows.length > 0) {
    const start = sheet.getLastRow() + 1;
    sheet.getRange(start, 1, newRows.length, 5).setValues(newRows);
    try {
      sheet.getRange(start, 1, newRows.length, 1).setNumberFormat('@');
      sheet.getRange(start, 5, newRows.length, 1).setNumberFormat('@');
    } catch(e) {}
  }
  
  clearAllCaches();
  return { success: true, added: added, total: sheet.getLastRow() - 1 };
}

function migrarInicialesAHistoricos() {
  const ss = getSpreadsheet();
  const personal = getPersonal();
  const map = {};
  personal.forEach(p => {
    if (p.iniciales && p.nombre) {
      map[p.iniciales.toUpperCase().trim()] = p.nombre.toUpperCase().trim();
    }
  });

  const allSheets = ss.getSheets();
  const report = {};
  let totalReplaced = 0;

  allSheets.forEach(sheet => {
    const sheetName = sheet.getName();
    // No migrar dentro de hojas Maestro (excepto si son registros)
    if (sheetName.startsWith('Maestro')) return;

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow <= 1 || lastCol === 0) return;

    const range = sheet.getRange(1, 1, lastRow, lastCol);
    const data = range.getValues();
    const headers = data[0] || [];
    const targetCols = [];
    for (let c = 0; c < headers.length; c++) {
      const h = String(headers[c] || '').toLowerCase();
      if (h.indexOf('responsable') !== -1 || h.indexOf('revisor') !== -1 || h.indexOf('usuario') !== -1) {
        targetCols.push(c);
      }
    }
    if (targetCols.length === 0) return;

    let replacedInSheet = 0;
    for (let r = 1; r < data.length; r++) {
      for (let t = 0; t < targetCols.length; t++) {
        const c = targetCols[t];
        const val = String(data[r][c] || '').trim().toUpperCase();
        if (val && map[val]) {
          data[r][c] = map[val];
          replacedInSheet++;
          totalReplaced++;
        }
      }
    }

    if (replacedInSheet > 0) {
      range.setValues(data);
    }
    report[sheetName] = replacedInSheet;
  });

  clearAllCaches();
  return {
    success: true,
    message: `Migración completada. Se reemplazaron ${totalReplaced} registros históricos en Google Sheets.`,
    totalReplaced: totalReplaced,
    detalle: report
  };
}

/** Devuelve todos los maestros en una sola llamada para optimizar carga */
function getMaestros() {
  const cacheKey = CACHE_KEY_MAESTROS;
  let cached = getCachedJson(cacheKey);
  if (cached && cached.centrifugasDetailed && cached.areasDetailed && cached.salasDetailed && cached.elimSectores) {
    cached.serverTime = getServerTime();
    cached.personal = getPersonal();
    cached.modulosActivos = getModulosActivos();
    return cached;
  }
  
  const data = {
    areas: getAreas(),
    centrifugas: getCentrifugas(),
    salas: getSalas(),
    areasDetailed: getAreasDetailed(),
    centrifugasDetailed: getCentrifugasDetailed(),
    salasDetailed: getSalasDetailed(),
    personal: getPersonal(),
    isTodayHabit: esDiaHabil(new Date()),
    acciones: getAcciones(),
    refrigeradores: getRefrigeradores(),
    refriLimpieza: getRefriLimpieza(),
    etiquetadoras: getEtiquetadoras(),
    elimSectores: getElimSectores(),
    sugerencias: getSugerenciasHistoricas(),
    modulosActivos: getModulosActivos(),
    serverTime: getServerTime()
  };
  
  setCachedJson(cacheKey, data, CACHE_TTL_MAESTROS);
  return data;
}

/** Obtiene valores únicos de una columna específica de una hoja, escaneando desde el final hacia el principio */
function getUniqueColumnValues(sheetName, colIndex) {
  try {
    const sheet = getSheet(sheetName);
    if (!sheet) return [];
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) return [];
    
    const startRow = Math.max(2, lastRow - 150);
    const numRows = lastRow - startRow + 1;
    const values = sheet.getRange(startRow, colIndex + 1, numRows, 1).getValues();
    const set = new Set();
    for (let i = values.length - 1; i >= 0; i--) {
      const val = String(values[i][0]).trim();
      if (val && val !== '-' && val !== '—' && val.toLowerCase() !== 'opcional...' && val.toLowerCase() !== 'opcional') {
        set.add(val);
        if (set.size >= 30) break; // Límite de 30 sugerencias por campo
      }
    }
    return Array.from(set);
  } catch (e) {
    Logger.log('Error obteniendo sugerencias para ' + sheetName + ': ' + e.toString());
    return [];
  }
}

/** Compila las sugerencias históricas de observaciones y comentarios de todas las planillas */
function getSugerenciasHistoricas() {
  const cacheKey = 'sugerencias_historicas';
  let cached = getCachedJson(cacheKey);
  if (cached) {
    return cached;
  }
  
  const data = {
    termoObs: getUniqueColumnValues(SHEETS.TERMO, 10),
    centObs: getUniqueColumnValues(SHEETS.CENT_REG, 7),
    mesonObs: getUniqueColumnValues(SHEETS.MESONES, 6),
    refriObs: getUniqueColumnValues(SHEETS.REFRI_REG, 10),
    refriBitacoraDesc: getUniqueColumnValues(SHEETS.REFRI_BITACORA_REG, 6),
    refriComentario: getUniqueColumnValues(SHEETS.REFRI_MASTER, 13),
    limpRefriObs: getUniqueColumnValues(SHEETS.LIMP_REFRI, 7),
    conductObs: getUniqueColumnValues(SHEETS.CONDUCT_REG, 7),
    etComentario: getUniqueColumnValues(SHEETS.ETIQUETADORAS_MASTER, 8),
    etBitacoraDesc: getUniqueColumnValues(SHEETS.ETIQUETADORAS_REG, 7),
    cobasObs: getUniqueColumnValues(SHEETS.COBAS_REG, 8),
    hemaObs: getUniqueColumnValues(SHEETS.HEMA_REG, 9),
    tecEspObs: getUniqueColumnValues(SHEETS.TEC_ESP_REG, 9)
  };
  
  setCachedJson(cacheKey, data, 7200); // 2 hours
  return data;
}

// ── Guardar Registros ─────────────────────────────────────────
// Termo: Responsable | Temperatura (°C) | Humedad (%) | Fecha (dd/mm/aaaa) | Día | Mes | Año | Turno | Area | Acción Correctiva | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión

function saveTermo(data) {
  const tempMissing = data.temperatura === undefined || data.temperatura === null || String(data.temperatura).trim() === '' || isNaN(parseFloat(data.temperatura));
  const humMissing = data.humedad === undefined || data.humedad === null || String(data.humedad).trim() === '' || isNaN(parseFloat(data.humedad));
  if (!data.responsable || tempMissing || humMissing || !data.fecha || !data.area) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const stNow = getServerTime();
  const ampm = data.ampm || (stNow.hour < 12 ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };
  const f = parseFecha(data.fecha);
  const ts = getFechaRegistroFormatted();
  const turno = ampm === 'AM' ? 'Mañana' : 'Tarde';
  const accion = data.accion_correctiva || '';

  const temp = parseFloat(data.temperatura);
  const hum = parseFloat(data.humedad);

  // Deduplicación contra reintentos por lentitud o corte de red
  const dedupe = checkSubmissionFingerprint('saveTermo', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: 'Registro de Temperatura/Humedad guardado (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentTermo, 20),
      deduplicated: true
    };
  }

  insertRowAtTop(getSheet(SHEETS.TERMO), [
    formatFechaDDMMYYYY(f),
    f.dia, f.mes, f.anio,
    resolveNombreResponsable(data.responsable),
    temp,
    hum,
    turno,
    data.area,
    accion,
    data.observaciones || '',
    ts,
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);

  const mappedReg = {
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: resolveNombreResponsable(data.responsable),
    temperatura: temp, humedad: hum, turno: turno,
    area: data.area, accion_correctiva: accion, observaciones: data.observaciones || '',
    revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  const recentReg = {
    rowIndex: 2,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: resolveNombreResponsable(data.responsable),
    temperatura: temp, humedad: hum, turno: turno,
    area: data.area, accion_correctiva: accion, observaciones: data.observaciones || '',
    fecha_registro: ts,
    revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  updateRecordCacheOnSave('termo', f.mes, f.anio, mappedReg, recentReg);

  // Las alertas de temperatura/humedad fuera de rango ahora se envían consolidadas a las 08:30 mediante triggerAlertaConsolidadaTermo.

  return {
    success: true,
    message: 'Registro de Temperatura/Humedad guardado.',
    recentRecords: _getRecentRecordsSafely(getRecentTermo, 20)
  };
}

function getRecentTermo(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'termo');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.TERMO);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };

  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 15).getValues();

  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[11] instanceof Date ? getFechaRegistroFormatted(r[11]) : String(r[11] || '');

    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1],
      mes: r[2],
      anio: r[3],
      responsable: r[4] ? String(r[4]) : '',
      temperatura: r[5],
      humedad: r[6],
      turno: r[7] ? String(r[7]) : '',
      area: r[8] ? String(r[8]) : '',
      accion_correctiva: r[9] ? String(r[9]) : '',
      observaciones: r[10] ? String(r[10]) : '',
      fecha_registro: tsStr,
      revisado_por: r[12] ? String(r[12]) : '',
      fecha_revision: r[13] ? String(r[13]) : '',
      obs_revision: r[14] ? String(r[14]) : ''
    };
  });

  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentCentrifugas(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'centrifugas');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.CENT_REG);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 12).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[8] instanceof Date ? getFechaRegistroFormatted(r[8]) : String(r[8] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      centrifuga: r[4] ? String(r[4]) : '',
      responsable: r[5] ? String(r[5]) : '',
      tipo_mantencion: r[6] ? String(r[6]) : '',
      observaciones: r[7] ? String(r[7]) : '',
      fecha_registro: tsStr,
      revisado_por: r[9] ? String(r[9]) : '',
      fecha_revision: r[10] ? String(r[10]) : '',
      obs_revision: r[11] ? String(r[11]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentMesones(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'mesones');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.MESONES);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 11).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[7] instanceof Date ? getFechaRegistroFormatted(r[7]) : String(r[7] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      sala: r[4] ? String(r[4]) : '',
      responsable: r[5] ? String(r[5]) : '',
      observaciones: r[6] ? String(r[6]) : '',
      fecha_registro: tsStr,
      revisado_por: r[8] ? String(r[8]) : '',
      fecha_revision: r[9] ? String(r[9]) : '',
      obs_revision: r[10] ? String(r[10]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentRefriTemp(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'refriTemp');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.REFRI_REG);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 15).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[11] instanceof Date ? getFechaRegistroFormatted(r[11]) : String(r[11] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      responsable: r[4] ? String(r[4]) : '',
      temperatura: r[5],
      turno: r[6] ? String(r[6]) : '',
      equipo: r[7] ? String(r[7]) : '',
      tipo: r[8] ? String(r[8]) : '',
      accion_correctiva: r[9] ? String(r[9]) : '',
      observaciones: r[10] ? String(r[10]) : '',
      fecha_registro: tsStr,
      revisado_por: r[12] ? String(r[12]) : '',
      fecha_revision: r[13] ? String(r[13]) : '',
      obs_revision: r[14] ? String(r[14]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentLimpRefri(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'limpiezaRefri');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.LIMP_REFRI);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 12).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[8] instanceof Date ? getFechaRegistroFormatted(r[8]) : String(r[8] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      tipo_mantencion: r[4] ? String(r[4]) : '',
      equipo: r[5] ? String(r[5]) : '',
      responsable: r[6] ? String(r[6]) : '',
      observaciones: r[7] ? String(r[7]) : '',
      fecha_registro: tsStr,
      revisado_por: r[9] ? String(r[9]) : '',
      fecha_revision: r[10] ? String(r[10]) : '',
      obs_revision: r[11] ? String(r[11]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentConductividad(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'conductividad');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.CONDUCT_REG);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 12).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[8] instanceof Date ? getFechaRegistroFormatted(r[8]) : String(r[8] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      responsable: r[4] ? String(r[4]) : '',
      conductividad: r[5],
      turno: r[6] ? String(r[6]) : '',
      observaciones: r[7] ? String(r[7]) : '',
      fecha_registro: tsStr,
      revisado_por: r[9] ? String(r[9]) : '',
      fecha_revision: r[10] ? String(r[10]) : '',
      obs_revision: r[11] ? String(r[11]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function getRecentCobas(limit) {
  limit = parseInt(limit) || 20;
  const cacheKey = getCacheKey('recent', 'cobas');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(SHEETS.COBAS_REG);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };
  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 13).getValues();
  const records = data.map((r, idx) => {
    let fechaStr = getFechaFromRow(r);
    let tsStr = r[9] instanceof Date ? getFechaRegistroFormatted(r[9]) : String(r[9] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      equipo: r[4] ? String(r[4]) : '',
      responsable: r[5] ? String(r[5]) : '',
      frecuencia: r[6] ? String(r[6]) : '',
      actividad: r[7] ? String(r[7]) : '',
      observaciones: r[8] ? String(r[8]) : '',
      fecha_registro: tsStr,
      revisado_por: r[10] ? String(r[10]) : '',
      fecha_revision: r[11] ? String(r[11]) : '',
      obs_revision: r[12] ? String(r[12]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function findRowIndexByTimestamp(sheetName, rowIndex, fechaRegistro, tsColIndex) {
  const sheet = getSheet(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  rowIndex = parseInt(rowIndex, 10);
  if (rowIndex >= 2 && rowIndex <= lastRow) {
    if (!fechaRegistro) return rowIndex;
    const val = sheet.getRange(rowIndex, tsColIndex).getValue();
    const tsStr = val instanceof Date ? getFechaRegistroFormatted(val) : String(val);
    if (tsStr === String(fechaRegistro)) return rowIndex;
  }

  if (fechaRegistro) {
    const colValues = sheet.getRange(2, tsColIndex, lastRow - 1, 1).getValues();
    for (let i = 0; i < colValues.length; i++) {
      const val = colValues[i][0];
      const tsStr = val instanceof Date ? getFechaRegistroFormatted(val) : String(val);
      if (tsStr === String(fechaRegistro)) {
        return 2 + i;
      }
    }
    return -1;
  }

  return (rowIndex >= 2 && rowIndex <= lastRow) ? rowIndex : -1;
}

// ── Update / Delete — Centrífugas ──────────────────────────────
function updateCentrifuga(data) {
  if (!data.rowIndex || !data.responsable || !data.fecha || !data.centrifuga) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.CENT_REG, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar (posiblemente fue movido o eliminado).' };

    const sheet = getSheet(SHEETS.CENT_REG);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    sheet.getRange(targetRow, 1, 1, 8).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(data.centrifuga),
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      sanitizeSheetCell(data.tipo_mantencion || 'Diaria'),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('centrifugas', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('centrifugas', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Centrífuga actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentCentrifugas, 20)
    };
  });
}

function deleteCentrifuga(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.CENT_REG, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.CENT_REG);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('centrifugas', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'centrifugas')]);
    return {
      success: true,
      message: 'Registro de Centrífuga eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentCentrifugas, 20)
    };
  });
}

// ── Update / Delete — Mesones ──────────────────────────────────
function updateMeson(data) {
  if (!data.rowIndex || !data.responsable || !data.fecha || !data.sala) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.MESONES, data.rowIndex, data.fecha_registro, 8);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(SHEETS.MESONES);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    sheet.getRange(targetRow, 1, 1, 7).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(data.sala),
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('mesones', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('mesones', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Mesón actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentMesones, 20)
    };
  });
}

function deleteMeson(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.MESONES, data.rowIndex, data.fecha_registro, 8);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.MESONES);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('mesones', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'mesones')]);
    return {
      success: true,
      message: 'Registro de Mesón eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentMesones, 20)
    };
  });
}

// ── Update / Delete — Temp. Refrigeradores ─────────────────────
function updateRefriTemp(data) {
  const rawEstadoTurno = String(data.estado_turno || '').trim().toUpperCase();
  const rawTempStr = (data.temperatura !== undefined && data.temperatura !== null) ? String(data.temperatura).trim().toUpperCase() : '';
  const isSpecialState = (rawEstadoTurno === 'APAGADO' || rawEstadoTurno === 'DESCONGELACIÓN' || rawEstadoTurno === 'DESCONGELACION' || rawTempStr === 'APAGADO' || rawTempStr === 'DESCONGELACIÓN' || rawTempStr === 'DESCONGELACION');
  const specialVal = (rawEstadoTurno.indexOf('DESCONG') !== -1 || rawTempStr.indexOf('DESCONG') !== -1) ? 'DESCONGELACIÓN' : 'APAGADO';

  if (!data.rowIndex || !data.responsable || !data.fecha || !data.equipo || (!isSpecialState && (rawTempStr === '' || isNaN(parseFloat(data.temperatura))))) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const ampm = data.ampm || (data.turno === 'Mañana' ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.REFRI_REG, data.rowIndex, data.fecha_registro, 12);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(SHEETS.REFRI_REG);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    const tempCellVal = isSpecialState ? specialVal : parseFloat(data.temperatura);
    sheet.getRange(targetRow, 1, 1, 11).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      tempCellVal,
      sanitizeSheetCell(data.turno || 'Mañana'),
      sanitizeSheetCell(data.equipo),
      sanitizeSheetCell(data.tipo || ''),
      sanitizeSheetCell(isSpecialState ? '' : (data.accion_correctiva || '')),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('refriTemp', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('refriTemp', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Temp. Refrigerador actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentRefriTemp, 20)
    };
  });
}

function deleteRefriTemp(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.REFRI_REG, data.rowIndex, data.fecha_registro, 12);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.REFRI_REG);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('refriTemp', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'refriTemp')]);
    return {
      success: true,
      message: 'Registro de Temp. Refrigerador eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentRefriTemp, 20)
    };
  });
}

// ── Update / Delete — Limpieza Refrigeradores ──────────────────
function updateLimpRefri(data) {
  if (!data.rowIndex || !data.responsable || !data.fecha || !data.equipo) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.LIMP_REFRI, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(SHEETS.LIMP_REFRI);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    sheet.getRange(targetRow, 1, 1, 8).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(data.tipo_mantencion || 'Semanal (externa)'),
      sanitizeSheetCell(data.equipo),
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('limpiezaRefri', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('limpiezaRefri', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Limpieza Refrigerador actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentLimpRefri, 20)
    };
  });
}

function deleteLimpRefri(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.LIMP_REFRI, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.LIMP_REFRI);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('limpiezaRefri', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'limpiezaRefri')]);
    return {
      success: true,
      message: 'Registro de Limpieza Refrigerador eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentLimpRefri, 20)
    };
  });
}

// ── Update / Delete — Conductividad ────────────────────────────
function updateConductividad(data) {
  if (!data.rowIndex || !data.responsable || !data.fecha || data.conductividad === undefined || data.conductividad === null || String(data.conductividad).trim() === '') {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const ampm = data.ampm || (data.turno === 'Mañana' ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.CONDUCT_REG, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(SHEETS.CONDUCT_REG);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    sheet.getRange(targetRow, 1, 1, 8).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      parseFloat(data.conductividad),
      sanitizeSheetCell(data.turno || 'Mañana'),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('conductividad', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('conductividad', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Conductividad actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentConductividad, 20)
    };
  });
}

function deleteConductividad(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.CONDUCT_REG, data.rowIndex, data.fecha_registro, 9);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.CONDUCT_REG);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('conductividad', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'conductividad')]);
    return {
      success: true,
      message: 'Registro de Conductividad eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentConductividad, 20)
    };
  });
}

// ── Update / Delete — Cobas ──────────────────────────────────
function updateCobas(data) {
  if (!data.rowIndex || !data.responsable || !data.fecha || !data.equipo) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.COBAS_REG, data.rowIndex, data.fecha_registro, 10);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(SHEETS.COBAS_REG);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const f = parseFecha(data.fecha);
    sheet.getRange(targetRow, 1, 1, 9).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(data.equipo),
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      sanitizeSheetCell(data.frecuencia || ''),
      sanitizeSheetCell(data.actividad || ''),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache('cobas', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('cobas', oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de Cobas actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentCobas, 20)
    };
  });
}

function deleteCobas(data) {
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(SHEETS.COBAS_REG, data.rowIndex, data.fecha_registro, 10);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(SHEETS.COBAS_REG);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache('cobas', mes, anio);
    else clearCacheKeys([getCacheKey('recent', 'cobas')]);
    return {
      success: true,
      message: 'Registro de Cobas eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentCobas, 20)
    };
  });
}

function findTermoRowIndex(rowIndex, fechaRegistro) {
  const sheet = getSheet(SHEETS.TERMO);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  rowIndex = parseInt(rowIndex, 10);
  if (rowIndex >= 2 && rowIndex <= lastRow) {
    if (!fechaRegistro) return rowIndex;
    const val = sheet.getRange(rowIndex, 12).getValue();
    const tsStr = val instanceof Date ? getFechaRegistroFormatted(val) : String(val);
    if (tsStr === String(fechaRegistro)) return rowIndex;
  }

  if (fechaRegistro) {
    const colValues = sheet.getRange(2, 12, lastRow - 1, 1).getValues();
    for (let i = 0; i < colValues.length; i++) {
      const val = colValues[i][0];
      const tsStr = val instanceof Date ? getFechaRegistroFormatted(val) : String(val);
      if (tsStr === String(fechaRegistro)) {
        return 2 + i;
      }
    }
    return -1;
  }

  return (rowIndex >= 2 && rowIndex <= lastRow) ? rowIndex : -1;
}

function updateTermo(data) {
  const tempMissing = data.temperatura === undefined || data.temperatura === null || String(data.temperatura).trim() === '' || isNaN(parseFloat(data.temperatura));
  const humMissing = data.humedad === undefined || data.humedad === null || String(data.humedad).trim() === '' || isNaN(parseFloat(data.humedad));
  if (!data.rowIndex || !data.responsable || tempMissing || humMissing || !data.fecha || !data.area) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }

  const ampm = data.ampm || (data.turno === 'Mañana' ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };

  return withScriptLock(function() {
    const targetRow = findTermoRowIndex(data.rowIndex, data.fecha_registro);
    if (targetRow < 2) {
      return { success: false, error: 'No se encontró el registro para actualizar.' };
    }

    const sheet = getSheet(SHEETS.TERMO);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);

    const f = parseFecha(data.fecha);
    const turno = ampm === 'AM' ? 'Mañana' : 'Tarde';
    const temp = parseFloat(data.temperatura);
    const hum = parseFloat(data.humedad);

    sheet.getRange(targetRow, 1, 1, 11).setValues([[
      formatFechaDDMMYYYY(f),
      f.dia, f.mes, f.anio,
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      temp,
      hum,
      turno,
      sanitizeSheetCell(data.area),
      sanitizeSheetCell(data.accion_correctiva || ''),
      sanitizeSheetCell(data.observaciones || '')
    ]]);

    clearSheetCache('termo', f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache('termo', oldMes, oldAnio);
    }

    return {
      success: true,
      message: 'Registro de Temperatura/Humedad actualizado.',
      recentRecords: _getRecentRecordsSafely(getRecentTermo, 20)
    };
  });
}

function deleteTermo(data) {
  if (!data.rowIndex) {
    return { success: false, error: 'ID de registro no especificado.' };
  }

  return withScriptLock(function() {
    const targetRow = findTermoRowIndex(data.rowIndex, data.fecha_registro);
    if (targetRow < 2) {
      return { success: false, error: 'No se encontró el registro a eliminar.' };
    }

    const sheet = getSheet(SHEETS.TERMO);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();

    sheet.deleteRow(targetRow);

    if (mes && anio) {
      clearSheetCache('termo', mes, anio);
    } else {
      clearCacheKeys([getCacheKey('recent', 'termo')]);
    }

    return {
      success: true,
      message: 'Registro de Temperatura/Humedad eliminado.',
      recentRecords: _getRecentRecordsSafely(getRecentTermo, 20)
    };
  });
}

// Centrifugas: Fecha | Día | Mes | Año | Centrifuga | Responsable | Tipo_Mantencion | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveCentrifuga(data) {
  if (!data.responsable || !data.fecha) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  const centrifugas = data.centrifugas || (data.centrifuga ? [data.centrifuga] : []);
  if (centrifugas.length === 0) {
    return { success: false, error: 'Seleccione al menos una centrífuga.' };
  }
  const dedupe = checkSubmissionFingerprint('saveCentrifuga', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: centrifugas.length + ' registro(s) de Centrífuga guardado(s) (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentCentrifugas, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const nowTs = new Date();
  const respName = resolveNombreResponsable(data.responsable);
  const sheet = getSheet(SHEETS.CENT_REG);
  
  const rows = centrifugas.map((cent, idx) => [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    cent,
    respName,
    data.tipo_mantencion || 'Diaria',
    data.observaciones || '',
    getFechaRegistroFormatted(nowTs, idx),
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);
  insertRowsAtTopBatch(sheet, rows);
  const mappedList = centrifugas.map(cent => ({
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    centrifuga: cent, responsable: respName, tipo_mantencion: data.tipo_mantencion || 'Diaria',
    observaciones: data.observaciones || '', revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  const recentList = centrifugas.map((cent, idx) => ({
    rowIndex: 2 + idx,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    centrifuga: cent, responsable: respName, tipo_mantencion: data.tipo_mantencion || 'Diaria',
    observaciones: data.observaciones || '', fecha_registro: getFechaRegistroFormatted(nowTs, idx), revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  updateRecordCacheOnSaveBatch('centrifugas', f.mes, f.anio, mappedList, recentList);
  return {
    success: true,
    message: centrifugas.length + ' registro(s) de Centrífuga guardado(s).',
    recentRecords: _getRecentRecordsSafely(getRecentCentrifugas, 20)
  };
}

// Mesones: Fecha | Día | Mes | Año | Sala | Responsable | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveMesones(data) {
  if (!data.responsable || !data.fecha) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  const salas = data.salas || (data.sala ? [data.sala] : []);
  if (salas.length === 0) {
    return { success: false, error: 'Seleccione al menos una sala.' };
  }

  const dedupe = checkSubmissionFingerprint('saveMesones', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: salas.length + ' registro(s) de Mesones guardado(s) (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentMesones, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const nowTs = new Date();
  const respName = resolveNombreResponsable(data.responsable);
  const sheet = getSheet(SHEETS.MESONES);
  
  const rows = salas.map((sala, idx) => [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    sala,
    respName,
    data.observaciones || '',
    getFechaRegistroFormatted(nowTs, idx),
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);
  insertRowsAtTopBatch(sheet, rows);

  const mappedList = salas.map(sala => ({
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    sala: sala, responsable: respName, observaciones: data.observaciones || '',
    revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  const recentList = salas.map((sala, idx) => ({
    rowIndex: 2 + idx,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    sala: sala, responsable: respName, observaciones: data.observaciones || '',
    fecha_registro: getFechaRegistroFormatted(nowTs, idx), revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  updateRecordCacheOnSaveBatch('mesones', f.mes, f.anio, mappedList, recentList);
  return {
    success: true,
    message: salas.length + ' registro(s) de Mesones guardado(s).',
    recentRecords: _getRecentRecordsSafely(getRecentMesones, 20)
  };
}

// RefriTemp: Responsable | Temperatura (°C) | Fecha | Día | Mes | Año | Turno | Equipo | Tipo | Acción Correctiva | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveRefriTemp(data) {
  const rawEstadoTurno = String(data.estado_turno || '').trim().toUpperCase();
  const rawTempStr = (data.temperatura !== undefined && data.temperatura !== null) ? String(data.temperatura).trim().toUpperCase() : '';
  const isSpecialState = (rawEstadoTurno === 'APAGADO' || rawEstadoTurno === 'DESCONGELACIÓN' || rawEstadoTurno === 'DESCONGELACION' || rawTempStr === 'APAGADO' || rawTempStr === 'DESCONGELACIÓN' || rawTempStr === 'DESCONGELACION');
  const specialVal = (rawEstadoTurno.indexOf('DESCONG') !== -1 || rawTempStr.indexOf('DESCONG') !== -1) ? 'DESCONGELACIÓN' : 'APAGADO';

  const tempMissing = !isSpecialState && (data.temperatura === undefined || data.temperatura === null || String(data.temperatura).trim() === '' || isNaN(parseFloat(data.temperatura)));
  if (!data.responsable || tempMissing || !data.fecha || !data.equipo) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const stNow = getServerTime();
  const ampm = data.ampm || (stNow.hour < 12 ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };

  const dedupe = checkSubmissionFingerprint('saveRefriTemp', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: 'Registro de Temperatura de ' + (data.equipo || 'Equipo') + ' guardado (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentRefriTemp, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const ts = getFechaRegistroFormatted();
  const turno = ampm === 'AM' ? 'Mañana' : 'Noche';
  const accion = isSpecialState ? '' : (data.accion_correctiva || '');
  const temp = isSpecialState ? specialVal : parseFloat(data.temperatura);

  // Get range for equipment
  const refris = getRefrigeradores();
  const equipo = refris.find(r => r.equipo === data.equipo);
  const hasRange = hasRefriRangeBackend(equipo);
  const tempMin = hasRange ? parseFloat(equipo.tempMin) : null;
  const tempMax = hasRange ? parseFloat(equipo.tempMax) : null;
  const tipo = equipo ? equipo.tipo : 'Refrigerador';
  const tempOOR = !isSpecialState && hasRange && (temp < tempMin || temp > tempMax);

  const nombreResp = resolveNombreResponsable(data.responsable);

  insertRowAtTop(getSheet(SHEETS.REFRI_REG), [
    formatFechaDDMMYYYY(f),
    f.dia, f.mes, f.anio,
    nombreResp,
    temp,
    turno,
    data.equipo,
    tipo,
    accion,
    data.observaciones || '',
    ts,
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);

  const mappedReg = {
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: nombreResp, temperatura: temp, turno: turno,
    equipo: data.equipo, tipo: tipo, accion_correctiva: accion, observaciones: data.observaciones || '',
    revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  const recentReg = {
    rowIndex: 2,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: nombreResp, temperatura: temp, turno: turno,
    equipo: data.equipo, tipo: tipo, accion_correctiva: accion, observaciones: data.observaciones || '',
    fecha_registro: ts, revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  updateRecordCacheOnSave('refriTemp', f.mes, f.anio, mappedReg, recentReg);

  if (tempOOR) {
    try {
      sendAlertaRefriTemp({
        equipo: data.equipo, tipo: tipo, turno: turno,
        temperatura: temp, tempMin: tempMin, tempMax: tempMax,
        responsable: nombreResp,
        accion_correctiva: accion, fecha: formatFechaDDMMYYYY(f)
      });
    } catch (emailErr) {
      Logger.log('Error enviando alerta refri: ' + emailErr.toString());
    }
  }

  return {
    success: true,
    message: 'Registro de Temperatura de ' + (tipo || 'Equipo') + ' guardado.',
    recentRecords: _getRecentRecordsSafely(getRecentRefriTemp, 20)
  };
}

// LimpiezaRefri: Fecha | Día | Mes | Año | Tipo Mantención | Equipos | Responsable | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveLimpiezaRefri(data) {
  if (!data.responsable || !data.fecha || !data.tipo_mantencion) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  const equipos = data.equipos || [];
  if (equipos.length === 0) {
    return { success: false, error: 'Seleccione al menos un equipo.' };
  }

  const dedupe = checkSubmissionFingerprint('saveLimpiezaRefri', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: equipos.length + ' registro(s) de Limpieza Refrigeradores guardado(s) (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentLimpRefri, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const nowTs = new Date();
  const respName = resolveNombreResponsable(data.responsable);
  const sheet = getSheet(SHEETS.LIMP_REFRI);

  const rows = equipos.map((eq, idx) => [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    data.tipo_mantencion,
    eq,
    respName,
    data.observaciones || '',
    getFechaRegistroFormatted(nowTs, idx),
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);
  insertRowsAtTopBatch(sheet, rows);

  const mappedList = equipos.map(eq => ({
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    tipo_mantencion: data.tipo_mantencion, equipo: eq, responsable: respName,
    observaciones: data.observaciones || '', revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  const recentList = equipos.map((eq, idx) => ({
    rowIndex: 2 + idx,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    tipo_mantencion: data.tipo_mantencion, equipo: eq, responsable: respName,
    observaciones: data.observaciones || '', fecha_registro: getFechaRegistroFormatted(nowTs, idx), revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  updateRecordCacheOnSaveBatch('limpiezaRefri', f.mes, f.anio, mappedList, recentList);
  return {
    success: true,
    message: equipos.length + ' registro(s) de Limpieza Refrigeradores guardado(s).',
    recentRecords: _getRecentRecordsSafely(getRecentLimpRefri, 20)
  };
}

// Conductividad: Responsable | Conductividad (µS/cm) | Fecha | Día | Mes | Año | Turno | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveConductividad(data) {
  const condMissing = data.conductividad === undefined || data.conductividad === null || String(data.conductividad).trim() === '' || isNaN(parseFloat(data.conductividad));
  if (!data.responsable || !data.fecha || condMissing) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const stNow = getServerTime();
  const ampm = data.ampm || (stNow.hour < 12 ? 'AM' : 'PM');
  const errFuture = validarFechaNoFutura(data.fecha, ampm);
  if (errFuture) return { success: false, error: errFuture };

  const dedupe = checkSubmissionFingerprint('saveConductividad', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: 'Registro de Conductividad guardado (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentConductividad, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const ts = getFechaRegistroFormatted();
  const turno = ampm === 'AM' ? 'Mañana' : 'Tarde';
  const cond = parseFloat(data.conductividad);

  const nombreResp = resolveNombreResponsable(data.responsable);

  insertRowAtTop(getSheet(SHEETS.CONDUCT_REG), [
    formatFechaDDMMYYYY(f),
    f.dia, f.mes, f.anio,
    nombreResp,
    cond,
    turno,
    data.observaciones || '',
    ts,
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);

  const mappedReg = {
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: nombreResp, conductividad: cond, turno: turno,
    observaciones: data.observaciones || '', revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  const recentReg = {
    rowIndex: 2,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    responsable: nombreResp, conductividad: cond, turno: turno,
    observaciones: data.observaciones || '', fecha_registro: ts, revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  updateRecordCacheOnSave('conductividad', f.mes, f.anio, mappedReg, recentReg);

  // Alert if > 0.5 (warning to encargado)
  if (cond > 0.5) {
    try {
      sendAlertaConductividad({
        conductividad: cond, turno: turno,
        responsable: nombreResp,
        fecha: formatFechaDDMMYYYY(f),
        critico: cond > 0.8
      });
    } catch (emailErr) {
      Logger.log('Error enviando alerta conductividad: ' + emailErr.toString());
    }
  }

  return {
    success: true,
    message: 'Registro de Conductividad guardado.',
    recentRecords: _getRecentRecordsSafely(getRecentConductividad, 20)
  };
}

// Cobas: Fecha | Día | Mes | Año | Equipo | Responsable | Frecuencia | Actividad | Observaciones | Fecha de registro | Revisado_Por | Fecha_Revisión
function saveCobas(data) {
  if (!data.responsable || !data.fecha || !data.equipo || !data.actividades || !data.actividades.length) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };

  const dedupe = checkSubmissionFingerprint('saveCobas', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: data.actividades.length + ' tarea(s) de Cobas guardada(s) (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(getRecentCobas, 20),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const nowTs = new Date();
  const sheet = getSheet(SHEETS.COBAS_REG);
  const respName = resolveNombreResponsable(data.responsable);
  
  const rows = data.actividades.map((act, idx) => [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    data.equipo,
    respName,
    act.frecuencia,
    act.nombre,
    data.observaciones || '',
    getFechaRegistroFormatted(nowTs, idx),
    '',  // Revisado_Por
    '',  // Fecha_Revisión
    ''   // Obs._Revisión
  ]);
  insertRowsAtTopBatch(sheet, rows);
  
  const mappedList = data.actividades.map(act => ({
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    equipo: data.equipo, responsable: respName, frecuencia: act.frecuencia, actividad: act.nombre,
    observaciones: data.observaciones || '', revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  const recentList = data.actividades.map((act, idx) => ({
    rowIndex: 2 + idx,
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    equipo: data.equipo, responsable: respName, frecuencia: act.frecuencia, actividad: act.nombre,
    observaciones: data.observaciones || '', fecha_registro: getFechaRegistroFormatted(nowTs, idx), revisado_por: '', fecha_revision: '', obs_revision: ''
  }));
  updateRecordCacheOnSaveBatch('cobas', f.mes, f.anio, mappedList, recentList);
  return {
    success: true,
    message: data.actividades.length + ' tarea(s) de Cobas guardada(s).',
    recentRecords: _getRecentRecordsSafely(getRecentCobas, 20)
  };
}

// ── Mantención Hematología & Técnicas Especiales (Motor Unificado) ──
function _getMantAreaConfig(area) {
  if (area === 'tec-especiales' || area === 'tecEspeciales') {
    return { areaKey: 'tec-especiales', cachePrefix: 'tecEspeciales', sheetName: SHEETS.TEC_ESP_REG, label: 'Técnicas Especiales' };
  }
  return { areaKey: 'hematologia', cachePrefix: 'hematologia', sheetName: SHEETS.HEMA_REG, label: 'Hematología' };
}

function getRecentMantencionArea(area, limit) {
  const cfg = _getMantAreaConfig(area);
  limit = parseInt(limit, 10) || 25;
  const cacheKey = getCacheKey('recent', cfg.cachePrefix);
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return { success: true, records: cached };

  const sheet = getSheet(cfg.sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: true, records: [] };

  const endRow = Math.min(lastRow, 1 + limit);
  const numRows = endRow - 1;
  const data = sheet.getRange(2, 1, numRows, 14).getValues();
  const records = data.map((r, idx) => {
    const fechaStr = getFechaFromRow(r);
    const tsStr = r[10] instanceof Date ? getFechaRegistroFormatted(r[10]) : String(r[10] || '');
    return {
      rowIndex: 2 + idx,
      fecha: fechaStr,
      dia: r[1], mes: r[2], anio: r[3],
      subgrupo: r[4] ? String(r[4]) : '',
      equipo: r[5] ? String(r[5]) : '',
      responsable: r[6] ? String(r[6]) : '',
      frecuencia: r[7] ? String(r[7]) : '',
      actividad: r[8] ? String(r[8]) : '',
      observaciones: r[9] ? String(r[9]) : '',
      fecha_registro: tsStr,
      revisado_por: r[11] ? String(r[11]) : '',
      fecha_revision: r[12] ? String(r[12]) : '',
      obs_revision: r[13] ? String(r[13]) : ''
    };
  });
  setCachedJson(cacheKey, records, CACHE_TTL_RECENT);
  return { success: true, records: records };
}

function saveMantencionArea(data) {
  const cfg = _getMantAreaConfig(data.area);
  const equipos = (Array.isArray(data.equipos) && data.equipos.length > 0)
    ? data.equipos
    : (data.equipo ? [data.equipo] : []);
  if (!data.responsable || !data.fecha || equipos.length === 0 || !data.actividades || !data.actividades.length) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };

  const dedupe = checkSubmissionFingerprint('saveMantencionArea', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: 'Registro de ' + cfg.label + ' guardado (reintento confirmado).',
      recentRecords: _getRecentRecordsSafely(function(lim) { return getRecentMantencionArea(cfg.areaKey, lim); }, 25),
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const nowTs = new Date();
  const sheet = getSheet(cfg.sheetName);
  const respName = resolveNombreResponsable(data.responsable);

  let obsFinal = data.observaciones ? String(data.observaciones).trim() : '';
  if (data.serie && String(data.serie).trim()) {
    obsFinal = (obsFinal ? obsFinal + ' | ' : '') + 'Serie: ' + String(data.serie).trim();
  }
  if (data.se_soluciona && String(data.se_soluciona).trim() && String(data.se_soluciona).trim() !== 'No aplica') {
    obsFinal = (obsFinal ? obsFinal + ' | ' : '') + 'Se soluciona: ' + String(data.se_soluciona).trim();
  }

  const rows = [];
  const mappedList = [];
  const recentList = [];
  let batchIdx = 0;

  equipos.forEach(function(eqName) {
    const eqMeta = EQUIPOS_MANT_BACKEND.find(function(x) { return x.nombre === eqName || x.id === eqName; });
    const subgrupo = (eqMeta ? eqMeta.subgrupo : '') || data.subgrupo || '';
    const nombreFinal = eqMeta ? eqMeta.nombre : eqName;

    data.actividades.forEach(function(act) {
      const freq = act.frecuencia || 'Diaria';
      const actNombre = act.nombre || String(act);
      const tsUnique = getFechaRegistroFormatted(nowTs, batchIdx);
      rows.push([
        formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
        subgrupo,
        nombreFinal,
        respName,
        freq,
        actNombre,
        obsFinal,
        tsUnique,
        '', '', ''
      ]);
      mappedList.push({
        fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
        subgrupo: subgrupo, equipo: nombreFinal, responsable: respName,
        frecuencia: freq, actividad: actNombre, observaciones: obsFinal,
        revisado_por: '', fecha_revision: '', obs_revision: ''
      });
      recentList.push({
        rowIndex: 2 + batchIdx,
        fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
        subgrupo: subgrupo, equipo: nombreFinal, responsable: respName,
        frecuencia: freq, actividad: actNombre, observaciones: obsFinal,
        fecha_registro: tsUnique, revisado_por: '', fecha_revision: '', obs_revision: ''
      });
      batchIdx++;
    });
  });

  insertRowsAtTopBatch(sheet, rows);
  updateRecordCacheOnSaveBatch(cfg.cachePrefix, f.mes, f.anio, mappedList, recentList);
  return {
    success: true,
    message: rows.length + ' registro(s) de ' + cfg.label + ' guardado(s).',
    recentRecords: _getRecentRecordsSafely(function(lim) { return getRecentMantencionArea(cfg.areaKey, lim); }, 25)
  };
}

function updateMantencionArea(data) {
  const cfg = _getMantAreaConfig(data.area);
  if (!data.rowIndex || !data.responsable || !data.fecha || !data.equipo) {
    return { success: false, error: 'Faltan campos obligatorios para actualizar.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };

  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(cfg.sheetName, data.rowIndex, data.fecha_registro, 11);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro para actualizar.' };

    const sheet = getSheet(cfg.sheetName);
    const oldMes = parseInt(sheet.getRange(targetRow, 3).getValue(), 10);
    const oldAnio = parseInt(sheet.getRange(targetRow, 4).getValue(), 10);
    const oldSub = String(sheet.getRange(targetRow, 5).getValue() || '');
    const f = parseFecha(data.fecha);
    const eqMeta = EQUIPOS_MANT_BACKEND.find(function(x) { return x.nombre === data.equipo || x.id === data.equipo; });
    const subgrupo = (eqMeta ? eqMeta.subgrupo : '') || data.subgrupo || oldSub;

    sheet.getRange(targetRow, 1, 1, 10).setValues([[
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(subgrupo),
      sanitizeSheetCell(eqMeta ? eqMeta.nombre : data.equipo),
      sanitizeSheetCell(resolveNombreResponsable(data.responsable)),
      sanitizeSheetCell(data.frecuencia || 'Diaria'),
      sanitizeSheetCell(data.actividad || ''),
      sanitizeSheetCell(data.observaciones || '')
    ]]);
    clearSheetCache(cfg.cachePrefix, f.mes, f.anio);
    if (oldMes && oldAnio && (oldMes !== f.mes || oldAnio !== f.anio)) {
      clearSheetCache(cfg.cachePrefix, oldMes, oldAnio);
    }
    return {
      success: true,
      message: 'Registro de ' + cfg.label + ' actualizado.',
      recentRecords: _getRecentRecordsSafely(function(lim) { return getRecentMantencionArea(cfg.areaKey, lim); }, 25)
    };
  });
}

function deleteMantencionArea(data) {
  const cfg = _getMantAreaConfig(data.area);
  if (!data.rowIndex) return { success: false, error: 'ID de registro no especificado.' };
  return withScriptLock(function() {
    const targetRow = findRowIndexByTimestamp(cfg.sheetName, data.rowIndex, data.fecha_registro, 11);
    if (targetRow < 2) return { success: false, error: 'No se encontró el registro a eliminar.' };

    const sheet = getSheet(cfg.sheetName);
    const mes = data.mes || sheet.getRange(targetRow, 3).getValue();
    const anio = data.anio || sheet.getRange(targetRow, 4).getValue();
    sheet.deleteRow(targetRow);
    if (mes && anio) clearSheetCache(cfg.cachePrefix, mes, anio);
    else clearCacheKeys([getCacheKey('recent', cfg.cachePrefix)]);
    return {
      success: true,
      message: 'Registro de ' + cfg.label + ' eliminado.',
      recentRecords: _getRecentRecordsSafely(function(lim) { return getRecentMantencionArea(cfg.areaKey, lim); }, 25)
    };
  });
}

// ── Dashboard / Consultas ─────────────────────────────────────

function getRegistros(mes, anio) {
  mes  = parseInt(mes);
  anio = parseInt(anio);

  const sheetsToFetch = [
    { key: 'termo',         sheetName: SHEETS.TERMO,       colMes: 2, colAnio: 3, maxCols: 15, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      responsable: r[4], temperatura: r[5], humedad: r[6], turno: r[7],
      area: r[8], accion_correctiva: r[9] || '', observaciones: r[10],
      revisado_por: r[12] || '', fecha_revision: r[13] || '', obs_revision: r[14] || ''
    }) },
    { key: 'centrifugas',   sheetName: SHEETS.CENT_REG,    colMes: 2, colAnio: 3, maxCols: 12, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3], centrifuga: r[4],
      responsable: r[5], tipo_mantencion: r[6], observaciones: r[7],
      revisado_por: r[9] || '', fecha_revision: r[10] || '', obs_revision: r[11] || ''
    }) },
    { key: 'mesones',       sheetName: SHEETS.MESONES,     colMes: 2, colAnio: 3, maxCols: 11, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3], sala: r[4],
      responsable: r[5], observaciones: r[6],
      revisado_por: r[8] || '', fecha_revision: r[9] || '', obs_revision: r[10] || ''
    }) },
    { key: 'refriTemp',     sheetName: SHEETS.REFRI_REG,    colMes: 2, colAnio: 3, maxCols: 15, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      responsable: r[4], temperatura: r[5], turno: r[6],
      equipo: r[7], tipo: r[8], accion_correctiva: r[9] || '', observaciones: r[10],
      revisado_por: r[12] || '', fecha_revision: r[13] || '', obs_revision: r[14] || ''
    }) },
    { key: 'limpiezaRefri',  sheetName: SHEETS.LIMP_REFRI,   colMes: 2, colAnio: 3, maxCols: 12, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      tipo_mantencion: r[4], equipo: r[5], responsable: r[6], observaciones: r[7],
      revisado_por: r[9] || '', fecha_revision: r[10] || '', obs_revision: r[11] || ''
    }) },
    { key: 'conductividad', sheetName: SHEETS.CONDUCT_REG,  colMes: 2, colAnio: 3, maxCols: 12, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      responsable: r[4], conductividad: r[5], turno: r[6], observaciones: r[7],
      revisado_por: r[9] || '', fecha_revision: r[10] || '', obs_revision: r[11] || ''
    }) },
    { key: 'cobas',         sheetName: SHEETS.COBAS_REG,   colMes: 2, colAnio: 3, maxCols: 13, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      equipo: r[4], responsable: r[5], frecuencia: r[6], actividad: r[7],
      observaciones: r[8], revisado_por: r[10] || '', fecha_revision: r[11] || '', obs_revision: r[12] || ''
    }) },
    { key: 'hematologia',   sheetName: SHEETS.HEMA_REG,    colMes: 2, colAnio: 3, maxCols: 14, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      subgrupo: r[4] || '', equipo: r[5] || '', responsable: r[6] || '',
      frecuencia: r[7] || '', actividad: r[8] || '', observaciones: r[9] || '',
      revisado_por: r[11] || '', fecha_revision: r[12] || '', obs_revision: r[13] || ''
    }) },
    { key: 'tecEspeciales', sheetName: SHEETS.TEC_ESP_REG, colMes: 2, colAnio: 3, maxCols: 14, mapper: r => ({
      fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
      subgrupo: r[4] || '', equipo: r[5] || '', responsable: r[6] || '',
      frecuencia: r[7] || '', actividad: r[8] || '', observaciones: r[9] || '',
      revisado_por: r[11] || '', fecha_revision: r[12] || '', obs_revision: r[13] || ''
    }) },
    { key: 'elimMuestras',  sheetName: SHEETS.ELIM_MUESTRAS, colMes: 2, colAnio: 3, maxCols: 11, mapper: (r, rowIdx, headerRow) => {
      const hasSectorCol = (headerRow && headerRow.length >= 5)
        ? (String(headerRow[4]).trim().toLowerCase() === 'sector')
        : (r.length >= 11);
      return {
        fecha: getFechaFromRow(r), dia: r[1], mes: r[2], anio: r[3],
        sector: hasSectorCol ? (r[4] || 'General') : 'General',
        responsable: hasSectorCol ? r[5] : r[4],
        muestras_eliminadas: hasSectorCol ? r[6] : r[5],
        revisado_por: hasSectorCol ? (r[8] || '') : (r[7] || ''),
        fecha_revision: hasSectorCol ? (r[9] || '') : (r[8] || ''),
        obs_revision: hasSectorCol ? (r[10] || '') : (r[9] || '')
      };
    } }
  ];

  const result = { mes, anio };

  result.diasNoHabiles = getDiasNoHabilesMes(mes, anio);
  result.revisiones = getRevision(mes, anio);

  const ss = getSpreadsheet();
  const targetYm = anio * 100 + mes;

  sheetsToFetch.forEach(cfg => {
    const cacheKey = getCacheKey('regs', cfg.key, mes, anio);
    let cached = getCachedJson(cacheKey);
    if (cached) {
      result[cfg.key] = cached;
    } else {
      const sheet = ss.getSheetByName(cfg.sheetName);
      if (!sheet) {
        result[cfg.key] = [];
        return;
      }
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) {
        setCachedJson(cacheKey, [], CACHE_TTL_REGISTROS);
        result[cfg.key] = [];
        return;
      }
      const maxCols = cfg.maxCols || 15;
      // Lectura optimizada LIFO: si hay > 4000 filas históricas, leer primero las 3500 superiores
      let rows;
      const LIFO_WINDOW = 3500;
      if (lastRow > 4000) {
        rows = sheet.getRange(1, 1, LIFO_WINDOW, maxCols).getValues();
        const tailRow = rows[rows.length - 1];
        const tailM = parseInt(tailRow[cfg.colMes], 10);
        const tailY = parseInt(tailRow[cfg.colAnio], 10);
        if (!isNaN(tailM) && !isNaN(tailY) && (tailY * 100 + tailM) >= targetYm) {
          const restRows = sheet.getRange(LIFO_WINDOW + 1, 1, lastRow - LIFO_WINDOW, maxCols).getValues();
          rows = rows.concat(restRows);
        }
      } else {
        rows = sheet.getRange(1, 1, lastRow, maxCols).getValues();
      }
      const headerRow = rows.length > 0 ? rows[0] : [];
      const filteredRaw = [];
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        if (!r[0] && !r[1] && !r[2]) continue;
        if (parseInt(r[cfg.colMes], 10) === mes && parseInt(r[cfg.colAnio], 10) === anio) {
          filteredRaw.push(r);
        }
      }
      const mapped = filteredRaw.map((r, i) => cfg.mapper(r, i, headerRow));
      setCachedJson(cacheKey, mapped, CACHE_TTL_REGISTROS);
      result[cfg.key] = mapped;
    }
  });

  return result;
}

function getRevision(mes, anio) {
  const cacheKey = getCacheKey('revs', mes, anio);
  let cached = getCachedJson(cacheKey);
  if (cached) {
    return cached;
  }

  const sheet = getSheet(SHEETS.REVISIONES);
  if (!sheet) return { revisiones: [], revisados: [] };
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { revisiones: [], revisados: [] };
  const rows = sheet.getRange(1, 1, lastRow, 6).getValues();
  // Collect all revision entries for this month/year
  const revisiones = [];
  for (let i = 1; i < rows.length; i++) {
    if (parseInt(rows[i][0]) === parseInt(mes) && parseInt(rows[i][1]) === parseInt(anio)) {
      revisiones.push({
        mes: rows[i][0], anio: rows[i][1],
        registros: String(rows[i][2] || '').split(',').map(s => s.trim()).filter(Boolean),
        revisor: rows[i][3] || '',
        timestamp: rows[i][4] || '',
        observacion: rows[i][5] ? String(rows[i][5]) : ''
      });
    }
  }
  // Build a set of all reviewed register types
  const revisados = new Set();
  revisiones.forEach(rev => rev.registros.forEach(r => revisados.add(r)));
  const result = { revisiones, revisados: Array.from(revisados) };
  
  setCachedJson(cacheKey, result, CACHE_TTL_REGISTROS);
  return result;
}

// ── Revisiones ────────────────────────────────────────────────

function marcarRevisado(data) {
  if (data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  const registros = data.registros || [];
  if (registros.length === 0) {
    return { success: false, error: 'Seleccione al menos un registro para revisar.' };
  }
  const revisor = resolveNombreResponsable(data.revisor || 'REV');
  const observacion = data.observacion || data.observaciones || '';
  const mes  = parseInt(data.mes, 10);
  const anio = parseInt(data.anio, 10);

  return withScriptLock(function() {
    const sheet = getSheet(SHEETS.REVISIONES);
    const ts    = getFechaRegistroFormatted();
    const fechaRev = formatFechaValue(new Date());

    // Agregar nueva fila de revisión (permite múltiples revisiones parciales)
    sheet.appendRow([mes, anio, registros.join(','), sanitizeSheetCell(revisor), ts, sanitizeSheetCell(observacion)]);

    // Mapa de qué hojas corresponden a cada registro seleccionable (la observación queda SOLO en Revisiones)
    const STAMP_MAP = {
      termo:        { sheet: SHEETS.TERMO,        colMes: 2, colAnio: 3, colRev: 12, colFecha: 13 },
      centrifugas:  { sheet: SHEETS.CENT_REG,     colMes: 2, colAnio: 3, colRev: 9,  colFecha: 10 },
      mesones:      { sheet: SHEETS.MESONES,       colMes: 2, colAnio: 3, colRev: 8,  colFecha: 9  },
      refriTemp:    { sheet: SHEETS.REFRI_REG,     colMes: 2, colAnio: 3, colRev: 12, colFecha: 13 },
      limpRefri:    { sheet: SHEETS.LIMP_REFRI,    colMes: 2, colAnio: 3, colRev: 9,  colFecha: 10 },
      conductividad:{ sheet: SHEETS.CONDUCT_REG,   colMes: 2, colAnio: 3, colRev: 9,  colFecha: 10 },
      cobas:        { sheet: SHEETS.COBAS_REG,     colMes: 2, colAnio: 3, colRev: 10, colFecha: 11 },
      hematologia:  { sheet: SHEETS.HEMA_REG,      colMes: 2, colAnio: 3, colRev: 11, colFecha: 12 },
      tecEspeciales:{ sheet: SHEETS.TEC_ESP_REG,   colMes: 2, colAnio: 3, colRev: 11, colFecha: 12 },
      elimMuestras: { sheet: SHEETS.ELIM_MUESTRAS, colMes: 2, colAnio: 3, colRev: 8,  colFecha: 9  }
    };

    const cacheKeyMap = {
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

    // Solo hacer stamp de revisor y fecha en los registros seleccionados
    registros.forEach(function(reg) {
      const cfg = STAMP_MAP[reg];
      if (cfg) {
        stampRevision(getSheet(cfg.sheet), cfg.colMes, cfg.colAnio, mes, anio, revisor, fechaRev, cfg.colRev, cfg.colFecha);
        if (cacheKeyMap[reg]) {
          clearSheetCache(cacheKeyMap[reg], mes, anio);
        }
      }
    });

    clearCacheKeys([getCacheKey('revs', mes, anio)]);

    const nombres = {
      termo: 'Temp. Ambiental', centrifugas: 'Centrífugas', mesones: 'Mesones',
      refriTemp: 'Temp. Refrigeradores', limpRefri: 'Limp. Refrigeradores', conductividad: 'Conductividad',
      cobas: 'Mantención Cobas', hematologia: 'Mantención Hematología', tecEspeciales: 'Mantención Téc. Especiales',
      elimMuestras: 'Eliminación Muestras'
    };
    const nombresRev = registros.map(function(r) { return nombres[r] || r; }).join(', ');
    return { success: true, message: 'Revisión confirmada por ' + revisor + ': ' + nombresRev };
  });
}

/** Escribe únicamente Revisado Por y Fecha Revisión en las hojas de registro (la observación queda solo en Revisiones) */
function stampRevision(sheet, colMes, colAnio, mes, anio, iniciales, fechaRev, colRevPor, colRevFecha) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return;

  const minCols = colRevFecha + 1;
  if (sheet.getMaxColumns() < minCols) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), minCols - sheet.getMaxColumns());
  }

  const numDataRows = lastRow - 1;
  const numRevCols = colRevFecha - colRevPor + 1;
  const ymData = sheet.getRange(2, 1, numDataRows, Math.max(colAnio + 1, 4)).getValues();
  const revData = sheet.getRange(2, colRevPor + 1, numDataRows, numRevCols).getValues();

  const cleanIni = sanitizeSheetCell(iniciales);
  let modified = false;

  for (let i = 0; i < numDataRows; i++) {
    if (parseInt(ymData[i][colMes], 10) === mes && parseInt(ymData[i][colAnio], 10) === anio) {
      revData[i][0] = cleanIni;
      revData[i][colRevFecha - colRevPor] = fechaRev;
      modified = true;
    }
  }
  if (modified) {
    sheet.getRange(2, colRevPor + 1, numDataRows, numRevCols).setValues(revData);
  }
}

// ── Email — Alerta Fuera de Rango ─────────────────────────────

function sendAlertaFueraDeRango(info) {
  const detalles = [];
  if (info.tempOOR) {
    detalles.push('• Temperatura: ' + info.temperatura + ' °C (rango aceptable: 18–24 °C)');
  }
  if (info.humOOR) {
    detalles.push('• Humedad: ' + info.humedad + '% (rango aceptable: 20–70%)');
  }

  const subject = '⚠️ [Registros Lab] Alerta: Valor fuera de rango — ' + info.area;
  const body = 'Estimado/a,\n\n' +
    'Se ha registrado un valor fuera de rango en el sistema de Registros Unidad de Laboratorio.\n\n' +
    '📍 Área: ' + info.area + '\n' +
    '📅 Fecha: ' + info.fecha + '\n' +
    '🕐 Turno: ' + info.turno + '\n' +
    '👤 Responsable: ' + info.responsable + '\n\n' +
    'Detalles del valor fuera de rango:\n' +
    detalles.join('\n') + '\n\n' +
    '🔧 Acción correctiva: ' + (info.accion_correctiva || 'No especificada') + '\n\n' +
    'Por favor, revisar y tomar las medidas necesarias.\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje fue enviado automáticamente.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

  const to = getEmailRecipients('termo');
  if (to) {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
  }
}

// ── Email — Alerta Consolidada Temperatura/Humedad (Trigger Diario 08:30) ──

function triggerAlertaConsolidadaTermo() {
  const hoy = new Date();
  // Obtener la fecha del día anterior
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  const diaAyer = ayer.getDate();
  const mesAyer = ayer.getMonth() + 1;
  const anioAyer = ayer.getFullYear();

  const fechaAyerStr = String(diaAyer).padStart(2, '0') + '/' + String(mesAyer).padStart(2, '0') + '/' + anioAyer;

  // Obtener registros de temperatura y humedad del mes/año de ayer
  const reg = getRegistros(mesAyer, anioAyer);
  if (!reg || !reg.termo) {
    Logger.log('No se encontraron registros de temperatura/humedad para ' + mesAyer + '/' + anioAyer);
    return;
  }

  // Filtrar únicamente los registros del día de ayer
  const registrosAyer = reg.termo.filter(r => parseInt(r.dia, 10) === diaAyer);

  // Filtrar los registros que tengan al menos un valor fuera de rango
  // Temp fuera de rango: < 18 °C o > 24 °C
  // Humedad fuera de rango: < 20 % o > 70 %
  const alarmas = [];
  registrosAyer.forEach(r => {
    const temp = parseFloat(r.temperatura);
    const hum = parseFloat(r.humedad);
    const tempOOR = !isNaN(temp) && (temp < 18 || temp > 24);
    const humOOR = !isNaN(hum) && (hum < 20 || hum > 70);

    if (tempOOR || humOOR) {
      alarmas.push({
        fecha: r.fecha || fechaAyerStr,
        area: r.area || 'Sin especificar',
        responsable: r.responsable || 'Sin especificar',
        turno: r.turno || 'Sin especificar',
        temperatura: r.temperatura,
        humedad: r.humedad,
        tempOOR: tempOOR,
        humOOR: humOOR,
        accion_correctiva: r.accion_correctiva || '',
        observaciones: r.observaciones || ''
      });
    }
  });

  if (alarmas.length === 0) {
    Logger.log('No se registraron medidas fuera de rango en Temperatura/Humedad para el día ' + fechaAyerStr);
    return;
  }

  const recipients = getEmailRecipients('termo');
  if (!recipients) {
    Logger.log('Alertas de temperatura/humedad pausadas o sin destinatarios configurados.');
    return;
  }

  const subject = '⚠️ [Registros Lab] Consolidado de Alertas: Temperatura y Humedad fuera de rango (' + fechaAyerStr + ')';

  let detallesText = '';
  alarmas.forEach((item, index) => {
    const afecciones = [];
    if (item.tempOOR) afecciones.push('Temperatura: ' + item.temperatura + ' °C (Rango aceptable: 18–24 °C)');
    if (item.humOOR) afecciones.push('Humedad: ' + item.humedad + '% (Rango aceptable: 20–70%)');

    detallesText += '──────────────────────────────────────────────────\n';
    detallesText += 'Alarma #' + (index + 1) + '\n';
    detallesText += '📍 Área: ' + item.area + '\n';
    detallesText += '🕐 Jornada / Turno: ' + item.turno + '\n';
    detallesText += '👤 Usuario / Responsable: ' + item.responsable + '\n';
    detallesText += '📅 Fecha: ' + item.fecha + '\n';
    detallesText += '🌡️ Temperatura registrada: ' + item.temperatura + ' °C' + (item.tempOOR ? ' ⚠️ [FUERA DE RANGO]' : '') + '\n';
    detallesText += '💧 Humedad registrada: ' + item.humedad + '%' + (item.humOOR ? ' ⚠️ [FUERA DE RANGO]' : '') + '\n';
    detallesText += '⚠️ Detalle fuera de rango:\n  • ' + afecciones.join('\n  • ') + '\n';
    detallesText += '🔧 Acción Correctiva: ' + (item.accion_correctiva ? item.accion_correctiva : 'No especificada') + '\n';
    detallesText += '📝 Observaciones: ' + (item.observaciones ? item.observaciones : 'Sin observaciones') + '\n\n';
  });

  const body = 'Estimado/a,\n\n' +
    'Se adjunta el reporte consolidado de medidas fuera de rango registradas en el formulario de Temperatura y Humedad Ambiental correspondientes al día de ayer (' + fechaAyerStr + ').\n\n' +
    '📊 Total de alarmas del día anterior: ' + alarmas.length + '\n\n' +
    'DETALLE DE MEDIDAS FUERA DE RANGO:\n' +
    detallesText +
    'Por favor, revisar los registros y verificar que se hayan tomado las acciones necesarias.\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje consolidado fue enviado automáticamente a las 08:30.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

  try {
    MailApp.sendEmail({ to: recipients, subject: subject, body: body });
    Logger.log('Correo consolidado de alertas de temperatura/humedad enviado a: ' + recipients + ' (' + alarmas.length + ' alarmas)');
  } catch (e) {
    Logger.log('Error enviando correo consolidado de temperatura/humedad: ' + e.toString());
  }
}

// ── Email — Alerta Temp Refrigeradores Fuera de Rango ─────────

function sendAlertaRefriTemp(info) {
  const subject = '⚠️ [Registros Lab] Alerta: Temperatura fuera de rango — ' + info.equipo;
  const body = 'Estimado/a,\n\n' +
    'Se ha registrado una temperatura fuera de rango en un ' + info.tipo + '.\n\n' +
    '🧊 Equipo: ' + info.equipo + ' (' + info.tipo + ')\n' +
    '📅 Fecha: ' + info.fecha + '\n' +
    '🕐 Turno: ' + info.turno + '\n' +
    '👤 Responsable: ' + info.responsable + '\n\n' +
    'Detalle:\n' +
    '• Temperatura registrada: ' + info.temperatura + ' °C\n' +
    '• Rango aceptable: ' + info.tempMin + ' a ' + info.tempMax + ' °C\n\n' +
    '🔧 Acción correctiva: ' + (info.accion_correctiva || 'No especificada') + '\n\n' +
    'Nota: Avisar al Encargado de Turno o Encargado de Refrigeradores que las temperaturas se encuentran fuera de rango.\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje fue enviado automáticamente.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

  const to = getEmailRecipients('refriTemp');
  if (to) {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
  }
}

// ── Email — Alerta Conductividad ──────────────────────────────

function sendAlertaConductividad(info) {
  const nivel = info.critico ? 'CRÍTICO' : 'ADVERTENCIA';
  const subject = '⚠️ [Registros Lab] ' + nivel + ': Conductividad fuera de rango — ' + info.conductividad + ' µS/cm';
  const body = 'Estimado/a,\n\n' +
    'Se ha registrado un valor de conductividad ' + (info.critico ? 'CRÍTICO' : 'elevado') + ' en el agua.\n\n' +
    '💧 Conductividad: ' + info.conductividad + ' µS/cm\n' +
    '📅 Fecha: ' + info.fecha + '\n' +
    '🕐 Turno: ' + info.turno + '\n' +
    '👤 Responsable: ' + info.responsable + '\n\n' +
    (info.critico
      ? 'Valores de conductividad que sobrepasen los 0.8 µS/cm deben reportarse a Asistencia técnica Vigaflow 977070600.\n\n'
      : 'El valor supera los 0.5 µS/cm (advertencia). Rango permitido: 0–0.8 µS/cm.\n\n') +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje fue enviado automáticamente.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

  const to = getEmailRecipients('conductividad');
  if (to) {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
  }
}

// ── Email — Recordatorio Mes Anterior (Trigger Mensual) ──────

function triggerRecordatorioMesAnterior() {
  const hoy = new Date();
  // Solo ejecutar el día 1 del mes
  if (hoy.getDate() !== 1) return;

  let mesAnterior = hoy.getMonth(); // getMonth() es 0-indexed, así que Month actual - 1
  let anioAnterior = hoy.getFullYear();
  if (mesAnterior === 0) {
    mesAnterior = 12;
    anioAnterior--;
  }

  const rev = getRevision(mesAnterior, anioAnterior);
  // Considerar revisado si todos los tipos principales están revisados
  const allTypes = ['termo','centrifugas','mesones','refriTemp','limpRefri','conductividad','cobas','hematologia','tecEspeciales','elimMuestras'];
  const allRevisados = allTypes.every(function(t) { return rev.revisados.indexOf(t) !== -1; });
  if (allRevisados) return;

  const faltantes = allTypes.filter(function(t) { return rev.revisados.indexOf(t) === -1; });
  const nombres = {
    termo: 'Temp. Ambiental', centrifugas: 'Centrífugas', mesones: 'Mesones',
    refriTemp: 'Temp. Refrigeradores', limpRefri: 'Limp. Refrigeradores', conductividad: 'Conductividad',
    cobas: 'Mantención Cobas', hematologia: 'Mantención Hematología', tecEspeciales: 'Mantención Téc. Especiales',
    elimMuestras: 'Eliminación Muestras'
  };

  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const nombreMes = meses[mesAnterior - 1];

  // Group by recipient email
  const emailBuckets = {};

  faltantes.forEach(function(clave) {
    const recipientsStr = getEmailRecipients(clave);
    if (!recipientsStr) return; // Paused or no recipients
    
    const emails = recipientsStr.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
    emails.forEach(email => {
      if (!emailBuckets[email]) emailBuckets[email] = [];
      emailBuckets[email].push('  • ' + (nombres[clave] || clave));
    });
  });

  // Send combined emails
  Object.keys(emailBuckets).forEach(email => {
    const list = emailBuckets[email];
    if (list.length === 0) return;

    const detalleFaltantes = list.join('\n');
    const subject = '📋 [Registros Lab] Recordatorio: Revisar registros de ' + nombreMes + ' ' + anioAnterior;
    const body = 'Estimado/a,\n\n' +
      'Le recordamos que los siguientes registros de ' + nombreMes + ' ' + anioAnterior +
      ' bajo su responsabilidad aún no han sido marcados como revisados:\n\n' +
      detalleFaltantes + '\n\n' +
      'Por favor, ingrese al aplicativo y confirme la revisión del mes anterior.\n\n' +
      'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
      'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
      '---\n' +
      'Este mensaje fue enviado automáticamente.\n' +
      'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

    try {
      MailApp.sendEmail({ to: email, subject: subject, body: body });
    } catch (e) {
      Logger.log('Error enviando correo mensual a ' + email + ': ' + e.toString());
    }
  });
}

// ── Email — Datos No Rellenados (Trigger Diario) ──────────────

function triggerDatosNoRellenados(e) {
  try {
    logTriggerExecution('triggerDatosNoRellenados_STARTED', e, 'Ejecución iniciada');
  } catch(errLog) {}

  const stNow = getServerTime();
  const chileHour = stNow.hour;
  const isManualTest = (typeof e === 'number') || (e && typeof e.hour === 'number');

  let targetHour = null;
  if (typeof e === 'number') {
    targetHour = e;
  } else if (e && typeof e.hour === 'number') {
    targetHour = e.hour;
  } else {
    targetHour = chileHour;
  }

  const notifs = getNotificaciones();
  const dedupeCache = CacheService.getScriptCache();

  // Filtrar notificaciones activas correspondientes al horario exacto (evitando doble envío entre 08:00 y 09:00)
  const activeForHour = {};
  notifs.forEach(n => {
    if (n.pausado) return;
    if (!n.destinatarios || !n.destinatarios.trim()) return;

    const parts = (n.hora || '20:00').split(':');
    const h = parseInt(parts[0], 10);
    const matchesHour = isNaN(h) ? (targetHour === 20) : (h === targetHour);

    if (matchesHour) {
      if (!isManualTest) {
        const sentKey = 'notif_sent_' + n.clave + '_' + stNow.dateStr + '_' + h;
        if (dedupeCache.get(sentKey)) return;
      }
      activeForHour[n.clave] = n;
    }
  });

  if (Object.keys(activeForHour).length === 0) {
    Logger.log('No hay notificaciones pendientes programadas para la hora: ' + (targetHour !== null ? targetHour + ':00' : 'todas'));
    return ['No hay notificaciones pendientes programadas para la hora.'];
  }

  const stParts = stNow.dateStr.split('-');
  const anio = parseInt(stParts[0], 10);
  const mes = parseInt(stParts[1], 10);
  const dia = parseInt(stParts[2], 10);
  const hoy = new Date(anio, mes - 1, dia);

  const esHab = esDiaHabil(hoy);

  const areasDetailed = getAreasDetailed();
  const centrifugasDetailed = getCentrifugasDetailed();
  const salasDetailed = getSalasDetailed();
  const refrigeradores = getRefrigeradores();

  const reg = getRegistros(mes, anio);

  // Recopilar elementos faltantes solo para los formularios activos en este horario
  const missingByRegister = {};

  // 1. Temperatura/Humedad faltantes ('termo')
  if (activeForHour['termo']) {
    const termoFaltantes = [];
    areasDetailed.forEach(item => {
      if (!esHab && item.horarioTurno === 'no') return;
      const area = item.nombre;
      ['Mañana', 'Tarde'].forEach(turno => {
        const existe = reg.termo.some(r => parseInt(r.dia) === dia && r.area === area && r.turno === turno);
        if (!existe) termoFaltantes.push(area + ' (' + turno + ')');
      });
    });
    if (termoFaltantes.length > 0) {
      missingByRegister['termo'] = { name: '🌡️ Temperatura/Humedad Ambiental', items: termoFaltantes, notif: activeForHour['termo'] };
    }
  }

  // 2. Centrífugas faltantes ('centrifugas')
  if (activeForHour['centrifugas']) {
    const centFaltantes = [];
    centrifugasDetailed.forEach(item => {
      if (!esHab && item.horarioTurno === 'no') return;
      const c = item.nombre;
      const existe = reg.centrifugas.some(r => parseInt(r.dia) === dia && r.centrifuga === c && (r.tipo_mantencion === 'Diaria' || r.tipo_mantencion === 'Semanal'));
      if (!existe) centFaltantes.push(formatCentrifugaConUbicacionBackend(c, item.ubicacion));
    });
    if (centFaltantes.length > 0) {
      missingByRegister['centrifugas'] = { name: '⚙️ Centrífugas (Diaria / Semanal)', items: centFaltantes, notif: activeForHour['centrifugas'] };
    }
  }

  // 3. Mesones faltantes ('mesones')
  if (activeForHour['mesones']) {
    const mesonFaltantes = [];
    salasDetailed.forEach(item => {
      if (!esHab && item.horarioTurno === 'no') return;
      const s = item.nombre;
      const existe = reg.mesones.some(r => parseInt(r.dia) === dia && r.sala === s);
      if (!existe) mesonFaltantes.push(s);
    });
    if (mesonFaltantes.length > 0) {
      missingByRegister['mesones'] = { name: '🧽 Limpieza de Mesones', items: mesonFaltantes, notif: activeForHour['mesones'] };
    }
  }

  // 4. Temp Refrigeradores faltantes ('refriTemp' — solo equipos con Exige Temp. Manual = SI y estado activo)
  if (activeForHour['refriTemp']) {
    const refriFaltantes = [];
    refrigeradores.filter(esRefriExigibleManualBackend).forEach(r => {
      ['Mañana', 'Noche'].forEach(turno => {
        const existe = reg.refriTemp.some(rt => parseInt(rt.dia) === dia && rt.equipo === r.equipo && isTurnoRefriMatch(rt.turno, turno));
        if (!existe) refriFaltantes.push(r.equipo + (r.ubicacion ? ' (' + r.ubicacion + ')' : '') + ' — ' + turno);
      });
    });
    if (refriFaltantes.length > 0) {
      missingByRegister['refriTemp'] = { name: '🧊 Temp. Refrigeradores (Manual)', items: refriFaltantes, notif: activeForHour['refriTemp'] };
    }
  }

  // 5. Conductividad faltantes ('conductividad')
  if (activeForHour['conductividad']) {
    const condFaltantes = [];
    ['Mañana', 'Tarde'].forEach(turno => {
      const existe = reg.conductividad.some(c => parseInt(c.dia) === dia && c.turno === turno);
      if (!existe) condFaltantes.push('Conductividad (' + turno + ')');
    });
    if (condFaltantes.length > 0) {
      missingByRegister['conductividad'] = { name: '💧 Conductividad Agua', items: condFaltantes, notif: activeForHour['conductividad'] };
    }
  }

  // 6. Cobas diarias faltantes ('cobas')
  if (activeForHour['cobas']) {
    const cobasFaltantes = [];
    const cobasEquipos = ['Cobas 1', 'Cobas 2'];
    const cobasHoy = reg.cobas ? reg.cobas.filter(r => parseInt(r.dia) === dia) : [];
    cobasEquipos.forEach(eq => {
      const existe = cobasHoy.some(r => r.equipo === eq && r.frecuencia === 'Diaria');
      if (!existe) {
        cobasFaltantes.push(eq + ': Mantención Diaria');
      }
    });
    if (cobasFaltantes.length > 0) {
      missingByRegister['cobas'] = { name: '🔬 Mantención Cobas (Diaria)', items: cobasFaltantes, notif: activeForHour['cobas'] };
    }
  }

  // 7. Eliminación de Muestras faltante ('elimMuestras')
  if (activeForHour['elimMuestras'] && esHab) {
    const elimHoy = reg.elimMuestras ? reg.elimMuestras.filter(r => parseInt(r.dia, 10) === dia) : [];
    if (elimHoy.length === 0) {
      missingByRegister['elimMuestras'] = { name: '🗑️ Registro de Eliminación de Muestras', items: ['Eliminación de Muestras del día'], notif: activeForHour['elimMuestras'] };
    }
  }

  // 8. Mantención Hematología / DxH 900 Urgencias / Técnicas Especiales
  const notifGroupTitles = {
    hematologia: '🩸 Mantención Hematología y Coagulación',
    dxh900MantUrg: '🩸 Mantención DxH 900 Urgencias (24/7)',
    tecEspeciales: '🧬 Mantención Técnicas Especiales y Fertilidad'
  };
  ['hematologia', 'dxh900MantUrg', 'tecEspeciales'].forEach(function(nKey) {
    if (!activeForHour[nKey]) return;
    const faltantesEq = [];
    EQUIPOS_MANT_BACKEND.forEach(function(eq) {
      if (eq.notifKey !== nKey) return;
      if (!esDiaExigibleEquipoBackend(eq.regimen, hoy, esHab)) return;
      const sourceArr = (eq.area === 'tec-especiales') ? (reg.tecEspeciales || []) : (reg.hematologia || []);
      const existe = sourceArr.some(function(r) {
        return parseInt(r.dia, 10) === dia && r.equipo === eq.nombre && r.frecuencia === 'Diaria';
      });
      if (!existe) {
        faltantesEq.push(eq.nombre + ': Mantención Diaria');
      }
    });
    if (faltantesEq.length > 0) {
      missingByRegister[nKey] = {
        name: notifGroupTitles[nKey] || nKey,
        items: faltantesEq,
        notif: activeForHour[nKey]
      };
    }
  });

  if (!isManualTest) {
    Object.keys(activeForHour).forEach(function(cl) {
      const p = (activeForHour[cl].hora || '20:00').split(':');
      const hh = parseInt(p[0], 10);
      try { dedupeCache.put('notif_sent_' + cl + '_' + stNow.dateStr + '_' + hh, '1', 7200); } catch(eC) {}
    });
  }

  // Agrupar por destinatarios exactos (normalizados)
  const recipientGroups = {};

  Object.keys(missingByRegister).forEach(clave => {
    const regData = missingByRegister[clave];
    const rawRecipients = regData.notif.destinatarios;
    if (!rawRecipients) return;

    const emailList = rawRecipients.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
    if (emailList.length === 0) return;

    // Clave de grupo normalizada con correos ordenados
    const sortedKey = emailList.slice().sort().join(',');
    const cleanTo = emailList.join(', ');
    
    if (!recipientGroups[sortedKey]) {
      recipientGroups[sortedKey] = {
        recipientsOriginal: cleanTo,
        itemsList: []
      };
    }
    recipientGroups[sortedKey].itemsList.push(regData);
  });

  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  // Enviar correos consolidados por grupo de destinatarios
  const sentLogs = [];
  Object.keys(recipientGroups).forEach(groupKey => {
    const group = recipientGroups[groupKey];
    if (group.itemsList.length === 0) return;

    let detailText = '';
    group.itemsList.forEach(regInfo => {
      detailText += '\n' + regInfo.name + ':\n' + regInfo.items.map(f => '  • ' + f).join('\n') + '\n';
    });

    const subject = '📝 [Registros Lab] Datos pendientes del día ' + dia + ' de ' + meses[mes - 1];
    const body = 'Estimado/a,\n\n' +
      'Los siguientes registros correspondientes al día ' + dia + ' de ' + meses[mes - 1] + ' ' + anio +
      ' bajo su responsabilidad no han sido completados:\n' +
      detailText + '\n' +
      'Por favor, complete los registros pendientes a la brevedad.\n\n' +
      'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
      'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
      '---\n' +
      'Este mensaje fue enviado automáticamente.\n' +
      'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

    try {
      MailApp.sendEmail({ to: group.recipientsOriginal, subject: subject, body: body });
      const logMsg = 'Correo de registros pendientes enviado a (' + group.recipientsOriginal + ') a las ' + (targetHour !== null ? targetHour : 'varias') + ':00 hrs.';
      Logger.log(logMsg);
      sentLogs.push(logMsg);
    } catch (err) {
      const errMsg = 'Error enviando correo de registros pendientes a (' + group.recipientsOriginal + '): ' + err.toString();
      Logger.log(errMsg);
      sentLogs.push(errMsg);
    }
  });
  logTriggerExecution('triggerDatosNoRellenados', e, sentLogs);
  return sentLogs;
}

function isNotificationActive(clave) {
  try {
    const list = getNotificaciones();
    const found = list.find(n => n.clave === clave);
    if (found) {
      return !found.pausado && !!(found.destinatarios && found.destinatarios.trim());
    }
  } catch(e) {}
  return true;
}

function parseDateFromRow(row) {
  if (!row) return null;
  
  // 1. Prioridad: Columnas numéricas explícitas de Día (row[1]), Mes (row[2]), Año (row[3])
  const d = parseInt(row[1], 10);
  const m = parseInt(row[2], 10);
  const y = parseInt(row[3], 10);
  if (!isNaN(d) && !isNaN(m) && !isNaN(y) && d >= 1 && d <= 31 && m >= 1 && m <= 12 && y > 1900) {
    return new Date(y, m - 1, d);
  }
  
  // 2. String dd/mm/yyyy o yyyy-mm-dd en row[0]
  if (row[0] && !(row[0] instanceof Date)) {
    const str = String(row[0]).trim();
    const slashParts = str.split('/');
    if (slashParts.length === 3) {
      const parsed = new Date(parseInt(slashParts[2], 10), parseInt(slashParts[1], 10) - 1, parseInt(slashParts[0], 10));
      if (!isNaN(parsed.getTime())) return parsed;
    }
    const dashParts = str.split('-');
    if (dashParts.length === 3) {
      const parsed = new Date(parseInt(dashParts[0], 10), parseInt(dashParts[1], 10) - 1, parseInt(dashParts[2], 10));
      if (!isNaN(parsed.getTime())) return parsed;
    }
  }

  // 3. Fallback: Objeto Date en row[0]
  if (row[0] instanceof Date && !isNaN(row[0].getTime())) {
    return row[0];
  }

  return null;
}

// ── Email — Alerta Mantenciones Semanales Vencidas ────────────

function triggerMantencionSemanal(e) {
  const isStringOverride = typeof e === 'string' && e.trim().length > 0;
  const overrideRecipient = isStringOverride ? e.trim() : null;
  const eventObj = isStringOverride ? null : (e || null);

  try {
    logTriggerExecution('triggerMantencionSemanal_STARTED', eventObj, 'Ejecución iniciada');
  } catch(errLog) {}

  const hoy = new Date();
  const missingByRegister = {};
  
  // 1. Verificar Centrífugas (Semanal) por cada centrífuga individual solo si está activo
  if (isNotificationActive('centrifugas')) {
    const centrifugasOverdue = [];
    try {
      const listCentrifugas = getCentrifugas(); // e.g. ['Centrífuga 1', 'Centrífuga 2', ...]
      const sheetCent = getSheet(SHEETS.CENT_REG);
      const rowsCent = sheetCent ? sheetCent.getDataRange().getValues() : [];
      const hoyMidnight = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
      
      listCentrifugas.forEach(cName => {
        let ultimaFecha = null;
        for (let i = 1; i < rowsCent.length; i++) {
          const row = rowsCent[i];
          const eqName = String(row[4] || '').trim();
          const tipoMant = String(row[6] || '').trim();
          
          if (eqName === cName && tipoMant === 'Semanal') {
            const f = parseDateFromRow(row);
            if (f && (!ultimaFecha || f > ultimaFecha)) {
              ultimaFecha = f;
            }
          }
        }

        let isOverdue = false;
        let statusText = '';
        if (!ultimaFecha) {
          isOverdue = true;
          statusText = 'Último registro: Nunca (sin registros desde 01/08/2026)';
        } else {
          const uMidnight = new Date(ultimaFecha.getFullYear(), ultimaFecha.getMonth(), ultimaFecha.getDate());
          const diffMs = hoyMidnight.getTime() - uMidnight.getTime();
          const diffDias = Math.round(diffMs / (1000 * 60 * 60 * 24));
          if (diffDias > 7) {
            isOverdue = true;
            statusText = 'Último registro: ' + formatFechaValue(ultimaFecha) + ' (hace ' + diffDias + ' días)';
          }
        }

        if (isOverdue) {
          centrifugasOverdue.push('  • ' + formatCentrifugaConUbicacionBackend(cName) + ': ' + statusText);
        }
      });

      if (centrifugasOverdue.length > 0) {
        missingByRegister['centrifugas'] = {
          title: '⚙️ Centrífugas — Mantención Semanal Pendiente (' + centrifugasOverdue.length + ' equipo(s)):',
          items: centrifugasOverdue
        };
      }
    } catch (e) {
      Logger.log('Error evaluando mantención semanal de centrífugas: ' + e.toString());
    }
  }

  // 2. Verificar Limpieza Refrigeradores (Semanal externa) por cada equipo individual solo si está activo
  if (isNotificationActive('limpRefri')) {
    const refriLimpOverdue = [];
    try {
      const listRefri = getRefriLimpieza(); // e.g. ['R1', 'R2', ...]
      const sheetLimp = getSheet(SHEETS.LIMP_REFRI);
      const rowsLimp = sheetLimp ? sheetLimp.getDataRange().getValues() : [];
      const hoyMidnight = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
      
      listRefri.forEach(rName => {
        let ultimaFecha = null;
        for (let i = 1; i < rowsLimp.length; i++) {
          const row = rowsLimp[i];
          const tipoMant = String(row[4] || '').trim();
          const eqName = String(row[5] || '').trim();
          
          if (eqName === rName && tipoMant === 'Semanal (externa)') {
            const f = parseDateFromRow(row);
            if (f && (!ultimaFecha || f > ultimaFecha)) {
              ultimaFecha = f;
            }
          }
        }

        let isOverdue = false;
        let statusText = '';
        if (!ultimaFecha) {
          isOverdue = true;
          statusText = 'Último registro: Nunca (sin registros desde 01/08/2026)';
        } else {
          const uMidnight = new Date(ultimaFecha.getFullYear(), ultimaFecha.getMonth(), ultimaFecha.getDate());
          const diffMs = hoyMidnight.getTime() - uMidnight.getTime();
          const diffDias = Math.round(diffMs / (1000 * 60 * 60 * 24));
          if (diffDias > 7) {
            isOverdue = true;
            statusText = 'Último registro: ' + formatFechaValue(ultimaFecha) + ' (hace ' + diffDias + ' días)';
          }
        }

        if (isOverdue) {
          refriLimpOverdue.push('  • ' + rName + ': ' + statusText);
        }
      });

      if (refriLimpOverdue.length > 0) {
        missingByRegister['limpRefri'] = {
          title: '🧊 Limpieza Refrigeradores — Semanal Externa Pendiente (' + refriLimpOverdue.length + ' equipo(s)):',
          items: refriLimpOverdue
        };
      }
    } catch (e) {
      Logger.log('Error evaluando limpieza semanal de refrigeradores: ' + e.toString());
    }
  }

  // 3. Verificar mantenciones periódicas vencidas de Hematología, DxH 900 Urgencias y Técnicas Especiales
  try {
    const hoyMidEq = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const hemaSheet = getSheet(SHEETS.HEMA_REG);
    const tecSheet = getSheet(SHEETS.TEC_ESP_REG);
    const hemaRows = hemaSheet && hemaSheet.getLastRow() > 1 ? hemaSheet.getDataRange().getValues() : [];
    const tecRows = tecSheet && tecSheet.getLastRow() > 1 ? tecSheet.getDataRange().getValues() : [];

    const ultimasPorEqFreq = {};
    const scanPeriodicRows = function(rowsArr) {
      for (let i = 1; i < rowsArr.length; i++) {
        const row = rowsArr[i];
        const eqName = String(row[5] || '').trim();
        const freq = String(row[7] || '').trim();
        if (!eqName || (freq !== 'Semanal' && freq !== 'Quincenal' && freq !== 'Mensual')) continue;
        const f = parseDateFromRow(row);
        if (f) {
          const k = eqName + '|' + freq;
          if (!ultimasPorEqFreq[k] || f > ultimasPorEqFreq[k]) {
            ultimasPorEqFreq[k] = f;
          }
        }
      }
    };
    scanPeriodicRows(hemaRows);
    scanPeriodicRows(tecRows);

    const periodicByNotifKey = { hematologia: [], dxh900MantUrg: [], tecEspeciales: [] };
    EQUIPOS_MANT_BACKEND.forEach(function(eq) {
      if (!eq.notifKey || !eq.periodic || !isNotificationActive(eq.notifKey)) return;
      Object.keys(eq.periodic).forEach(function(freq) {
        const interval = eq.periodic[freq];
        if (!interval) return;
        const k = eq.nombre + '|' + freq;
        const ultima = ultimasPorEqFreq[k];
        let isOverdue = false;
        let statusText = '';
        if (!ultima) {
          isOverdue = true;
          statusText = 'Sin registros previos';
        } else {
          const uMid = new Date(ultima.getFullYear(), ultima.getMonth(), ultima.getDate());
          const diffDias = Math.round((hoyMidEq.getTime() - uMid.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDias > interval) {
            isOverdue = true;
            statusText = 'Último registro: ' + formatFechaValue(ultima) + ' (hace ' + diffDias + ' días)';
          }
        }
        if (isOverdue && periodicByNotifKey[eq.notifKey]) {
          periodicByNotifKey[eq.notifKey].push('  • ' + eq.nombre + ' [' + freq + ']: ' + statusText);
        }
      });
    });

    const periodicTitles = {
      hematologia: '🩸 Hematología y Coagulación — Mantenciones Periódicas Vencidas',
      dxh900MantUrg: '🩸 DxH 900 Urgencias — Mantención Periódica Vencida',
      tecEspeciales: '🧬 Técnicas Especiales — Mantenciones Periódicas Vencidas'
    };
    Object.keys(periodicByNotifKey).forEach(function(nKey) {
      const items = periodicByNotifKey[nKey];
      if (items.length > 0) {
        missingByRegister[nKey] = {
          title: periodicTitles[nKey] + ' (' + items.length + '):',
          items: items
        };
      }
    });
  } catch (eEqPer) {
    Logger.log('Error evaluando mantenciones periódicas de equipos nuevos: ' + eEqPer.toString());
  }

  if (Object.keys(missingByRegister).length === 0) {
    Logger.log('No hay mantenciones semanales vencidas.');
    const logRes = ['No hay mantenciones semanales vencidas.'];
    logTriggerExecution('triggerMantencionSemanal', eventObj, logRes);
    return logRes;
  }

  // Enviar correos según los destinatarios de cada clave
  const sentLogs = [];
  const recipientGroups = {};

  Object.keys(missingByRegister).forEach(clave => {
    let recipientsStr = overrideRecipient || getEmailRecipients(clave);
    if (!recipientsStr) return;

    const emailList = recipientsStr.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
    if (emailList.length === 0) return;

    const sortedKey = emailList.slice().sort().join(',');
    const cleanTo = emailList.join(', ');

    if (!recipientGroups[sortedKey]) {
      recipientGroups[sortedKey] = {
        to: cleanTo,
        itemsList: []
      };
    }
    recipientGroups[sortedKey].itemsList.push(missingByRegister[clave]);
  });

  Object.keys(recipientGroups).forEach(groupKey => {
    const group = recipientGroups[groupKey];
    if (group.itemsList.length === 0) return;

    let totalCount = 0;
    let detailText = '';
    group.itemsList.forEach(info => {
      totalCount += info.items.length;
      detailText += '\n' + info.title + '\n' + info.items.join('\n') + '\n';
    });

    const subject = '🔔 [Registros Lab] Mantenciones semanales vencidas (' + totalCount + ' pendiente(s))';
    const body = 'Estimado/a,\n\n' +
      'Las siguientes mantenciones semanales específicas bajo su responsabilidad llevan más de 7 días sin registrarse:\n' +
      detailText + '\n' +
      'Por favor, realice las mantenciones pendientes y regístrelas en el aplicativo a la brevedad.\n\n' +
      'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
      'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
      '---\n' +
      'Este mensaje fue enviado automáticamente.\n' +
      'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

    try {
      MailApp.sendEmail({ to: group.to, subject: subject, body: body });
      const logMsg = 'Correo de mantención semanal enviado a (' + group.to + ') con ' + totalCount + ' ítem(s) vencido(s).';
      Logger.log(logMsg);
      sentLogs.push(logMsg);
    } catch (e) {
      const errorMsg = 'Error enviando correo de mantención semanal a (' + group.to + '): ' + e.toString();
      Logger.log(errorMsg);
      sentLogs.push(errorMsg);
    }
  });

  // Ejecutar alerta periódica de Cobas
  try {
    triggerAlertaMantencionesCobas();
  } catch(e) {
    Logger.log('Error en triggerAlertaMantencionesCobas: ' + e.toString());
  }

  logTriggerExecution('triggerMantencionSemanal', eventObj, sentLogs);
  return sentLogs;
}

function sendAlertaMantencionSemanal(vencidas) {
  // Función mantenida por compatibilidad pero vacía ya que el envío ahora se realiza agrupado en triggerMantencionSemanal
}

function checkCobasPeriodicasVencidas() {
  const hoy = new Date();
  const sheet = getSheet(SHEETS.COBAS_REG);
  if (!sheet) return [];
  
  const rows = sheet.getDataRange().getValues();
  const ultimasFechas = {};
  const groupedFreqs = ['Semanal', 'Quincenal', 'Mensual'];
  
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const equipo = String(r[4]);
    const freq = String(r[6]);
    const actividad = String(r[7]);
    
    if (freq === 'Diaria' || freq === 'Según sea necesario') continue;
    
    const fecha = parseDateFromRow(r);
    if (fecha) {
      const isGrouped = groupedFreqs.includes(freq);
      const key = isGrouped ? (equipo + '|' + freq) : (equipo + '|' + actividad);
      
      if (!ultimasFechas[key] || fecha > ultimasFechas[key]) {
        ultimasFechas[key] = fecha;
      }
    }
  }
  
  const vencidas = [];
  const equipos = ['Cobas 1', 'Cobas 2'];
  
  equipos.forEach(eq => {
    Object.keys(COBAS_PERIODIC_TASKS).forEach(freq => {
      const config = COBAS_PERIODIC_TASKS[freq];
      const isGrouped = groupedFreqs.includes(freq);
      
      if (isGrouped) {
        const key = eq + '|' + freq;
        const ultimaFecha = ultimasFechas[key];
        let isOverdue = false;
        let diffDias = 0;
        
        if (!ultimaFecha) {
          isOverdue = true;
        } else {
          const diffMs = hoy.getTime() - ultimaFecha.getTime();
          diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          if (diffDias > config.interval) {
            isOverdue = true;
          }
        }
        
        if (isOverdue) {
          vencidas.push({
            equipo: eq,
            actividad: 'Mantención ' + freq,
            frecuencia: freq,
            ultimaFechaStr: ultimaFecha ? formatFechaValue(ultimaFecha) : 'Nunca',
            diasSinRegistro: ultimaFecha ? diffDias + ' días' : '∞ (sin registros)'
          });
        }
      } else {
        config.items.forEach(act => {
          const key = eq + '|' + act;
          const ultimaFecha = ultimasFechas[key];
          let isOverdue = false;
          let diffDias = 0;
          
          if (!ultimaFecha) {
            isOverdue = true;
          } else {
            const diffMs = hoy.getTime() - ultimaFecha.getTime();
            diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            if (diffDias > config.interval) {
              isOverdue = true;
            }
          }
          
          if (isOverdue) {
            vencidas.push({
              equipo: eq,
              actividad: act,
              frecuencia: freq,
              ultimaFechaStr: ultimaFecha ? formatFechaValue(ultimaFecha) : 'Nunca',
              diasSinRegistro: ultimaFecha ? diffDias + ' días' : '∞ (sin registros)'
            });
          }
        });
      }
    });
  });
  
  return vencidas;
}

function triggerAlertaMantencionesCobas() {
  const vencidas = checkCobasPeriodicasVencidas();
  if (!vencidas || vencidas.length === 0) return;
  
  const recipients = getEmailRecipients('cobas');
  if (!recipients) return;
  
  const subject = '⚠️ [Registros Lab] Alerta: Mantenciones periódicas de Cobas vencidas (' + vencidas.length + ')';
  
  const eqGroup = { 'Cobas 1': [], 'Cobas 2': [] };
  vencidas.forEach(v => {
    if (eqGroup[v.equipo]) {
      eqGroup[v.equipo].push('  • [' + v.frecuencia + '] ' + v.actividad + '\n    Último registro: ' + v.ultimaFechaStr + ' (hace ' + v.diasSinRegistro + ')');
    }
  });
  
  const detailsList = [];
  if (eqGroup['Cobas 1'].length > 0) {
    detailsList.push('🤖 COBAS 1:\n' + eqGroup['Cobas 1'].join('\n\n'));
  }
  if (eqGroup['Cobas 2'].length > 0) {
    detailsList.push('🤖 COBAS 2:\n' + eqGroup['Cobas 2'].join('\n\n'));
  }
  
  const body = 'Estimado/a,\n\n' +
    'Se ha detectado que las siguientes mantenciones periódicas de los equipos Cobas 1 y 2 están vencidas en el sistema:\n\n' +
    detailsList.join('\n\n') + '\n\n' +
    'Por favor, realice las mantenciones pendientes y regístrelas en el aplicativo a la brevedad.\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje fue enviado automáticamente.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';
    
  try {
    MailApp.sendEmail({ to: recipients, subject: subject, body: body });
    Logger.log('Correo de alerta de Cobas enviado a: ' + recipients);
  } catch (e) {
    Logger.log('Error enviando correo de Cobas: ' + e.toString());
  }
}

// ── Setup de Triggers (ejecutar una vez) ──────────────────────

function setupTriggers() {
  // Eliminar triggers anteriores de estas funciones
  const existingTriggers = ScriptApp.getProjectTriggers();
  existingTriggers.forEach(t => {
    const fn = t.getHandlerFunction();
    if (fn === 'triggerRecordatorioMesAnterior' || fn === 'triggerDatosNoRellenados' || fn === 'triggerMantencionSemanal' || fn === 'triggerAlertaConsolidadaTermo') {
      ScriptApp.deleteTrigger(t);
    }
  });

  const notifs = getNotificaciones();
  const notifMap = {};
  notifs.forEach(n => { notifMap[n.clave] = n; });

  const parseHour = (clave, defaultHour) => {
    const timeStr = notifMap[clave] ? notifMap[clave].hora : null;
    if (!timeStr) return defaultHour;
    const parts = timeStr.split(':');
    const h = parseInt(parts[0], 10);
    return isNaN(h) ? defaultHour : h;
  };

  const hourRecordatorio = 8;
  const hourMantencion = 20;
  const hourAlertaTermo = 8;

  // Trigger diario para recordatorio de mes anterior (solo actúa el día 1)
  ScriptApp.newTrigger('triggerRecordatorioMesAnterior')
    .timeBased()
    .atHour(hourRecordatorio)
    .everyDays(1)
    .inTimezone('America/Santiago')
    .create();

  // Trigger semanal para mantenciones semanales vencidas (Domingo a las 20:00 hrs)
  ScriptApp.newTrigger('triggerMantencionSemanal')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(hourMantencion)
    .inTimezone('America/Santiago')
    .create();

  // Trigger diario para alerta consolidada de temperatura/humedad fuera de rango del día anterior (08:30)
  ScriptApp.newTrigger('triggerAlertaConsolidadaTermo')
    .timeBased()
    .atHour(hourAlertaTermo)
    .everyDays(1)
    .inTimezone('America/Santiago')
    .create();

  // Triggers diarios para datos no rellenados del día según las horas configuradas en Maestro Notificaciones
  const pendingHours = new Set();
  notifs.forEach(n => {
    if (!n.pausado && n.destinatarios && n.destinatarios.trim()) {
      const parts = (n.hora || '20:00').split(':');
      const h = parseInt(parts[0], 10);
      if (!isNaN(h) && h >= 0 && h <= 23) {
        pendingHours.add(h);
      }
    }
  });

  const configuredHours = Array.from(pendingHours);
  if (configuredHours.length === 0) {
    configuredHours.push(20);
  }

  configuredHours.forEach(h => {
    ScriptApp.newTrigger('triggerDatosNoRellenados')
      .timeBased()
      .atHour(h)
      .everyDays(1)
      .inTimezone('America/Santiago')
      .create();
  });

  Logger.log('Triggers configurados correctamente para las horas: ' + configuredHours.join(', '));
  return 'Triggers configurados: triggerRecordatorioMesAnterior (' + String(hourRecordatorio).padStart(2,'0') + ':00), triggerMantencionSemanal (Domingos ' + String(hourMantencion).padStart(2,'0') + ':00), triggerDatosNoRellenados (horas: ' + configuredHours.map(h => String(h).padStart(2,'0') + ':00').join(', ') + '), triggerAlertaConsolidadaTermo (' + String(hourAlertaTermo).padStart(2,'0') + ':30)';
}

// ── Inicialización del Spreadsheet ───────────────────────────

function getSheetDefs() {
  return [
    // Registros primero
    { name: SHEETS.TERMO,       headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Responsable','Temperatura (°C)','Humedad (%)','Turno','Area','Acción Correctiva','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,12,15] },
    { name: SHEETS.CENT_REG,    headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Centrifuga','Responsable','Tipo Mantención','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,9,12] },
    { name: SHEETS.MESONES,     headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Sala','Responsable','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,8,11] },
    { name: SHEETS.REFRI_REG,   headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Responsable','Temperatura (°C)','Turno','Equipo','Tipo','Acción Correctiva','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,12,15] },
    { name: SHEETS.REFRI_BITACORA_REG, headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Equipo','Tipo de Evento','Descripción / Diagnóstico','Enlace Informe / OT','Estado Resultante','Responsable','Fecha de registro'],
      hideCols: [2,3,4,11] },
    { name: SHEETS.LIMP_REFRI,  headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Tipo Mantención','Equipo','Responsable','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,9,12] },
    { name: SHEETS.CONDUCT_REG, headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Responsable','Conductividad (µS/cm)','Turno','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,9,12] },
    { name: SHEETS.COBAS_REG,   headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Equipo','Responsable','Frecuencia','Actividad','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,10,13] },
    { name: SHEETS.HEMA_REG,    headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Subsección','Equipo','Responsable','Frecuencia','Actividad','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,11,14] },
    { name: SHEETS.TEC_ESP_REG, headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Subsección','Equipo','Responsable','Frecuencia','Actividad','Observaciones','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,11,14] },
    { name: SHEETS.EQUIPOS_MANT_MASTER, headers: ['ID_QR','Equipo','Área','Subsección','Régimen','Notificación','Activo'] },
    { name: SHEETS.REVISIONES,  headers: ['Mes','Año','Registros','Revisor','Fecha de registro','Observación'],
      hideCols: [5] },
    { name: SHEETS.ETIQUETADORAS_REG, headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Etiquetadora','Nombre Práctico','Accion','Descripcion','Responsable','Fecha de registro'],
      hideCols: [2,3,4,10] },
    { name: SHEETS.DXH900_REG,  headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Usuario Responsable','Descripción Intervención','Nombre Especialista','Fecha de registro'],
      hideCols: [2,3,4,8] },
    { name: SHEETS.ELIM_MUESTRAS, headers: ['Fecha (dd/mm/aaaa)','Día','Mes','Año','Sector','Responsable','Muestras Eliminadas','Fecha de registro','Revisado Por','Fecha Revisión','Obs. Revisión'],
      hideCols: [2,3,4,8,11] },
    { name: SHEETS.ELIM_SECTORES_MASTER, headers: ['Sector / Tipo de Muestra','Almacenamiento','Días','Meses','Nota'] },
    // Maestros al final
    { name: SHEETS.AREAS,       headers: ['Area', 'Horario turno'] },
    { name: SHEETS.CENTRIFUGAS, headers: ['Centrifuga', 'Horario turno'] },
    { name: SHEETS.SALAS,       headers: ['Sala', 'Horario turno'] },
    { name: SHEETS.REFRI_MASTER, headers: ['Equipo','Tipo','Temp Min (°C)','Temp Max (°C)','Marca','Modelo / Año','N° Serie','N° Inventario','Puerta','Ubicación','Receptor','Exige Temp. Manual','Estado Operativo','Comentario'] },
    { name: SHEETS.REFRI_LIMP_MASTER, headers: ['Equipo'] },
    { name: SHEETS.ACCIONES,    headers: ['Acción'] },
    { name: SHEETS.ETIQUETADORAS_MASTER, headers: ['Nombre Real','ID','Nombre Práctico','Modelo','Tipo de Conexión','Dirección IP','Piso','Ubicación','Comentario'] },
    { name: SHEETS.NOTIFICACIONES, headers: ['Registro','Clave','Destinatarios','Pausado','Hora'] },
    { name: SHEETS.DIAS_NO_HABILES_HRT, headers: ['Fecha (dd/mm/aaaa)','Motivo','Registrado Por'] },
    { name: SHEETS.PERSONAL, headers: ['Iniciales','Nombre Completo','Estamento','Activo','Fecha de registro'] }
  ];
}

function ensureSheetHeadersAndVisibility(sheet) {
  if (!sheet) return;
  try {
    const name = sheet.getName();
    const def = getSheetDefs().find(d => d.name === name);
    if (!def) return;
    
    // Verificación especial de migración para Reg. Eliminación Muestras (agregar columna Sector si antes era Responsable)
    if (name === SHEETS.ELIM_MUESTRAS && sheet.getMaxColumns() >= 5) {
      const col5Val = String(sheet.getRange(1, 5).getValue()).trim().toLowerCase();
      if (col5Val === 'responsable') {
        sheet.insertColumnBefore(5);
        sheet.getRange(1, 5).setValue('Sector');
        if (sheet.getLastRow() > 1) {
          const numDataRows = sheet.getLastRow() - 1;
          const defaultSectors = [];
          for (let i = 0; i < numDataRows; i++) defaultSectors.push(['General']);
          sheet.getRange(2, 5, numDataRows, 1).setValues(defaultSectors);
        }
      }
    }

    const needed = def.headers.length;
    if (sheet.getMaxColumns() < needed) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), needed - sheet.getMaxColumns());
    }
    
    sheet.getRange(1, 1, 1, needed).setValues([def.headers]);
    sheet.getRange(1, 1, 1, needed)
      .setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');
    sheet.setFrozenRows(1);
    
    if (def.hideCols) {
      def.hideCols.forEach(col => {
        if (col <= sheet.getMaxColumns()) {
          try { sheet.hideColumns(col); } catch(e) {}
        }
      });
    }
  } catch(e) {
    Logger.log('Error en ensureSheetHeadersAndVisibility: ' + e.toString());
  }
}

function initializeSpreadsheet() {
  const ss = getSpreadsheet();
  const defs = getSheetDefs();

  const newlyCreated = {};

  defs.forEach(def => {
    let sheet = ss.getSheetByName(def.name);
    if (!sheet) {
      sheet = ss.insertSheet(def.name);
      newlyCreated[def.name] = true;
    }
    ensureSheetHeadersAndVisibility(sheet);
  });

  // Maestros iniciales (solo si se acaba de crear la hoja)
  if (newlyCreated[SHEETS.AREAS]) {
    const areasSheet = ss.getSheetByName(SHEETS.AREAS);
    ['Microbiología', 'Hematología', 'Química'].forEach(a => areasSheet.appendRow([a]));
  }

  if (newlyCreated[SHEETS.CENTRIFUGAS]) {
    const centSheet = ss.getSheetByName(SHEETS.CENTRIFUGAS);
    ['Centrífuga 1','Centrífuga 2','Centrífuga 3','Centrífuga 4','Centrífuga 5','Centrífuga 18','Centrífuga 19'].forEach(c => centSheet.appendRow([c]));
  }

  if (newlyCreated[SHEETS.SALAS]) {
    const salasSheet = ss.getSheetByName(SHEETS.SALAS);
    ['Microbiología', 'Hematología', 'Química'].forEach(s => salasSheet.appendRow([s]));
  }

  if (newlyCreated[SHEETS.REFRI_MASTER]) {
    const refriSheet = ss.getSheetByName(SHEETS.REFRI_MASTER);
    [['R1','Refrigerador',2,8],['R2','Refrigerador',2,8],['R3','Refrigerador',2,8],
     ['C1','Congelador',-30,-15],['C2','Congelador',-30,-15],['C3','Congelador',-80,-50]].forEach(r => refriSheet.appendRow(r));
  }

  if (newlyCreated[SHEETS.REFRI_LIMP_MASTER]) {
    const refriLimpSheet = ss.getSheetByName(SHEETS.REFRI_LIMP_MASTER);
    ['R1','R2','R3','C1','C2','C3'].forEach(e => refriLimpSheet.appendRow([e]));
  }

  if (newlyCreated[SHEETS.ACCIONES]) {
    const accionesSheet = ss.getSheetByName(SHEETS.ACCIONES);
    ['En observación'].forEach(a => accionesSheet.appendRow([a]));
  }

  if (newlyCreated[SHEETS.ETIQUETADORAS_MASTER]) {
    const etMasterSheet = ss.getSheetByName(SHEETS.ETIQUETADORAS_MASTER);
    for (let i = 1; i <= 61; i++) {
      const num2 = String(i).padStart(2, '0');
      etMasterSheet.appendRow([
        'Etiquetadora ' + i,             // Nombre Real
        'EQ-' + num2,                     // ID
        'Etiquetadora ' + num2,          // Nombre Práctico
        'ZD220',                         // Modelo
        'USB',                           // Tipo de Conexión
        'No aplica',                     // Dirección IP
        '1er Piso',                      // Piso
        'Medicina',                      // Ubicación
        '--'                             // Comentario
      ]);
    }
  }

  if (newlyCreated[SHEETS.PERSONAL]) {
    setupMaestroPersonal();
  }

  if (newlyCreated[SHEETS.ELIM_SECTORES_MASTER] || getSheet(SHEETS.ELIM_SECTORES_MASTER).getLastRow() <= 1) {
    const elimSecSheet = ss.getSheetByName(SHEETS.ELIM_SECTORES_MASTER);
    const rows = DEFAULT_ELIM_SECTORES.map(s => [s.nombre, s.almacenamiento, s.dias || '', s.meses || '', s.nota || '']);
    if (rows.length > 0) {
      elimSecSheet.getRange(2, 1, rows.length, 5).setValues(rows);
    }
  }

  if (newlyCreated[SHEETS.EQUIPOS_MANT_MASTER] || getSheet(SHEETS.EQUIPOS_MANT_MASTER).getLastRow() <= 1) {
    const eqMasterSheet = ss.getSheetByName(SHEETS.EQUIPOS_MANT_MASTER);
    const eqRows = EQUIPOS_MANT_BACKEND.map(eq => [
      eq.id, eq.nombre,
      eq.area === 'tec-especiales' ? 'Técnicas Especiales' : 'Hematología',
      eq.subgrupo, eq.regimen, eq.notifKey || 'Sin alerta', 'SI'
    ]);
    if (eqRows.length > 0) {
      eqMasterSheet.getRange(2, 1, eqRows.length, 7).setValues(eqRows);
    }
  }

  if (newlyCreated[SHEETS.NOTIFICACIONES] || getSheet(SHEETS.NOTIFICACIONES).getLastRow() <= 1) {
    const notifSheet = ss.getSheetByName(SHEETS.NOTIFICACIONES);
    const defaults = [
      ['Temperatura Ambiental', 'termo', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Mantenimiento Centrífugas', 'centrifugas', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Limpieza Mesones', 'mesones', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Temperatura Refrigeradores', 'refriTemp', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Limpieza Refrigeradores', 'limpRefri', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Conductividad del Agua', 'conductividad', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Mantención Cobas', 'cobas', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Mantención Hematología y Coagulación', 'hematologia', 'grivera@hospitaldetalca.cl', 'TRUE'],
      ['Mantención DxH 900 Urgencias', 'dxh900MantUrg', 'grivera@hospitaldetalca.cl', 'TRUE'],
      ['Mantención Técnicas Especiales y Fertilidad', 'tecEspeciales', 'grivera@hospitaldetalca.cl', 'TRUE'],
      ['Reparaciones DxH 900 Urgencias', 'dxh900', 'grivera@hospitaldetalca.cl', 'FALSE'],
      ['Registro de eliminación de muestras', 'elimMuestras', 'grivera@hospitaldetalca.cl', 'FALSE']
    ];
    if (notifSheet.getLastRow() > 1) {
      notifSheet.deleteRows(2, notifSheet.getLastRow() - 1);
    }
    defaults.forEach(row => notifSheet.appendRow(row));
  }

  // Eliminar hojas por defecto
  ['Hoja 1','Sheet1','Hoja1'].forEach(n => {
    const s = ss.getSheetByName(n);
    if (s && ss.getSheets().length > 1) ss.deleteSheet(s);
  });

  // Eliminar hoja antigua si existe
  const oldLimp = ss.getSheetByName('Registro_Limpieza');
  if (oldLimp && ss.getSheets().length > 1) ss.deleteSheet(oldLimp);

  return 'Spreadsheet inicializado correctamente ✓';
}

function setup() {
  const ss = SpreadsheetApp.create('Registros Unidad de Laboratorio HRT');
  const id = ss.getId();
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', id);
  initializeSpreadsheet();
  return { spreadsheetId: id, url: 'https://docs.google.com/spreadsheets/d/' + id };
}

function reinitialize() {
  clearAllCaches();
  resetRegistros();
  initializeSpreadsheet();
  return { success: true, message: 'Estructura y registros re-inicializados y caché borrada.' };
}

function limpiarFilasNegrasYVacias() {
  const ss = getSpreadsheet();
  const sheetsToCheck = [
    SHEETS.TERMO,
    SHEETS.CENT_REG,
    SHEETS.MESONES,
    SHEETS.REFRI_REG,
    SHEETS.REFRI_BITACORA_REG,
    SHEETS.LIMP_REFRI,
    SHEETS.CONDUCT_REG,
    SHEETS.COBAS_REG,
    SHEETS.HEMA_REG,
    SHEETS.TEC_ESP_REG,
    SHEETS.ETIQUETADORAS_REG,
    SHEETS.DXH900_REG,
    SHEETS.ELIM_MUESTRAS
  ];

  let totalDeleted = 0;
  const details = {};

  sheetsToCheck.forEach(function(name) {
    const sheet = ss.getSheetByName(name);
    if (!sheet) return;
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) return;

    const numRows = lastRow - 1;
    const numCols = Math.min(sheet.getLastColumn(), 5);
    if (numCols < 1) return;

    // Lectura masiva en lote (1 sola llamada API para toda la hoja en vez de llamadas por fila)
    const allValues = sheet.getRange(2, 1, numRows, numCols).getValues();
    const allBgs = sheet.getRange(2, 1, numRows, 1).getBackgrounds();

    let deletedInSheet = 0;
    const rowsToDelete = [];
    for (let i = 0; i < numRows; i++) {
      const rowVals = allValues[i];
      const col1 = String(rowVals[0] || '').trim();
      const col2 = numCols >= 2 ? String(rowVals[1] || '').trim() : '';
      const col3 = numCols >= 3 ? String(rowVals[2] || '').trim() : '';
      const col4 = numCols >= 4 ? String(rowVals[3] || '').trim() : '';
      const col5 = numCols >= 5 ? String(rowVals[4] || '').trim() : '';

      const isBlankRow = (col1 === '' && col2 === '' && col3 === '' && col4 === '' && col5 === '');
      const bg = String(allBgs[i][0] || '').toLowerCase();
      const isDarkBg = (bg === '#0f172a' || bg === '#000000' || bg === '#0b1426');

      if (isBlankRow || (col1 === '' && isDarkBg)) {
        rowsToDelete.push(i + 2);
      }
    }
    // Agrupar bloques contiguos de abajo hacia arriba para usar deleteRows en lote
    let idx = rowsToDelete.length - 1;
    while (idx >= 0) {
      let endRow = rowsToDelete[idx];
      let startRow = endRow;
      while (idx > 0 && rowsToDelete[idx - 1] === startRow - 1) {
        idx--;
        startRow = rowsToDelete[idx];
      }
      const count = endRow - startRow + 1;
      sheet.deleteRows(startRow, count);
      deletedInSheet += count;
      totalDeleted += count;
      idx--;
    }
    if (deletedInSheet > 0) {
      details[name] = deletedInSheet;
    }
  });

  return {
    success: true,
    message: 'Limpieza completada: se eliminaron ' + totalDeleted + ' fila(s) vacía(s)/negra(s).',
    details: details
  };
}

function resetRegistros() {
  const registroSheets = [
    SHEETS.TERMO, SHEETS.CENT_REG, SHEETS.MESONES,
    SHEETS.REFRI_REG, SHEETS.REFRI_BITACORA_REG, SHEETS.LIMP_REFRI, SHEETS.CONDUCT_REG,
    SHEETS.COBAS_REG, SHEETS.REVISIONES, SHEETS.ETIQUETADORAS_REG,
    SHEETS.DXH900_REG
  ];
  const results = [];
  registroSheets.forEach(function(name) {
    const sheet = getSheet(name);
    if (!sheet) { results.push(name + ': no encontrada'); return; }
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
    results.push(name + ': limpiada (' + (lastRow - 1) + ' filas eliminadas)');
  });
  // Update Revisiones headers to new format
  const revSheet = getSheet(SHEETS.REVISIONES);
  if (revSheet) {
    revSheet.getRange(1, 1, 1, 6).setValues([['Mes','Año','Registros','Revisor','Fecha de registro','Observación']]);
    revSheet.getRange(1, 1, 1, 6).setBackground('#0F172A').setFontColor('#FFFFFF').setFontWeight('bold');
  }
  return { success: true, message: 'Registros limpiados', details: results };
}

// ── Etiquetadoras ────────────────────────────────────────────

function getEtiquetadoras() {
  const data = getSheet(SHEETS.ETIQUETADORAS_MASTER).getDataRange().getValues();
  return data.slice(1).filter(r => r[0]).map(r => ({
    nombreReal: String(r[0]),
    id: String(r[1]),
    nombrePractico: String(r[2]),
    modelo: String(r[3]),
    tipoConexion: String(r[4]),
    direccionIp: String(r[5]),
    piso: String(r[6]),
    ubicacion: String(r[7]),
    comentario: String(r[8])
  }));
}

function getEtiquetadoraHistorial(etName) {
  const cacheKey = getCacheKey('et_hist', etName || 'ALL');
  let cached = getCachedJson(cacheKey);
  if (cached) {
    return cached;
  }
  const data = getSheet(SHEETS.ETIQUETADORAS_REG).getDataRange().getValues();
  const result = data.slice(1)
    .filter(r => r[4] && (!etName || String(r[4]) === etName))
    .map(r => {
      let fechaStr = getFechaFromRow(r);
      return {
        fecha: fechaStr,
        etiquetadora: String(r[4] || ''),
        nombrePractico: String(r[5] || ''),
        accion: String(r[6] || ''),
        descripcion: String(r[7] || ''),
        responsable: String(r[8] || '')
      };
    });
  setCachedJson(cacheKey, result, 3600); // 1 hour cache
  return result;
}

function saveEtiquetadoraRegistro(data) {
  if (!data.etiquetadora || !data.accion || !data.descripcion || !data.responsable) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  const f = parseFecha(data.fecha || getServerTime().dateStr);
  const ts = getFechaRegistroFormatted();
  
  let nombrePractico = data.nombrePractico || '';
  if (!nombrePractico) {
    const masterSheet = getSheet(SHEETS.ETIQUETADORAS_MASTER);
    if (masterSheet) {
      const masterRows = masterSheet.getDataRange().getValues();
      const match = masterRows.find(r => String(r[0]).trim() === String(data.etiquetadora).trim());
      if (match) {
        nombrePractico = match[2];
      }
    }
  }
  
  insertRowAtTop(getSheet(SHEETS.ETIQUETADORAS_REG), [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    data.etiquetadora,
    nombrePractico,
    data.accion,
    data.descripcion,
    resolveNombreResponsable(data.responsable),
    ts
  ]);
  
  clearCacheKeys([getCacheKey('et_hist', data.etiquetadora), getCacheKey('et_hist', 'ALL')]);
  return { success: true, message: 'Registro de bitácora guardado.' };
}

function updateEtiquetadoraMaestro(data) {
  if (data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  if (!data.nombreReal) {
    return { success: false, error: 'Nombre real es obligatorio.' };
  }
  
  const sheet = getSheet(SHEETS.ETIQUETADORAS_MASTER);
  const rows = sheet.getDataRange().getValues();
  let rowIndex = -1;
  let oldPractico = '';
  
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === String(data.nombreReal).trim()) {
      rowIndex = i + 1;
      oldPractico = String(rows[i][2]).trim(); // Index 2 is 'Nombre Práctico'
      break;
    }
  }
  
  const newPractico = (data.nombrePractico || '').trim();
  
  // If the label printer exists and its practical name was changed:
  if (rowIndex !== -1 && oldPractico !== newPractico) {
    if (!data.responsable) {
      return { success: false, error: 'Se requiere usuario responsable para cambiar el nombre práctico.' };
    }
    
    // Log the change in Reg. Etiquetadoras
    const f = parseFecha(getServerTime().dateStr);
    const ts = getFechaRegistroFormatted();
    insertRowAtTop(getSheet(SHEETS.ETIQUETADORAS_REG), [
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      data.nombreReal,
      newPractico,
      'Cambio de ubicación',
      'Se cambia la ubicación y el nombre práctico de la etiquetadora',
      resolveNombreResponsable(data.responsable),
      ts
    ]);
    
    // Clear history cache for this label printer
    clearCacheKeys([getCacheKey('et_hist', data.nombreReal)]);
  }

  const rowData = [
    data.nombreReal,
    data.id || '',
    data.nombrePractico || '',
    data.modelo || 'ZD220',
    data.tipoConexion || 'USB',
    data.direccionIp || 'No aplica',
    data.piso || '1er Piso',
    data.ubicacion || 'Medicina',
    data.comentario || '--'
  ];
  
  if (rowIndex !== -1) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
    clearCacheKeys(['maestros_all', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'sugerencias_historicas']);
    return { success: true, message: 'Ficha de etiquetadora actualizada.' };
  } else {
    sheet.appendRow(rowData);
    clearCacheKeys(['maestros_all', 'maestros_all_v4', CACHE_KEY_MAESTROS, 'sugerencias_historicas']);
    return { success: true, message: 'Nueva etiquetadora agregada al maestro.' };
  }
}

function parseHoraNotificacion(val) {
  if (val === null || val === undefined || val === '') return '';
  
  if (val instanceof Date) {
    const hh = String(val.getHours()).padStart(2, '0');
    const mm = String(val.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  
  const str = String(val).trim();
  if (!str) return '';
  
  const match24 = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (match24) {
    const h = String(parseInt(match24[1], 10)).padStart(2, '0');
    const m = match24[2];
    return `${h}:${m}`;
  }
  
  const match12 = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM|a\.?\s*m\.?|p\.?\s*m\.?)$/i);
  if (match12) {
    let h12 = parseInt(match12[1], 10);
    const m12 = match12[2];
    const ampm = match12[3].toLowerCase().replace(/\s/g, '');
    if (ampm.startsWith('p') && h12 < 12) h12 += 12;
    if (ampm.startsWith('a') && h12 === 12) h12 = 0;
    return `${String(h12).padStart(2, '0')}:${m12}`;
  }
  
  const d = new Date(val);
  if (!isNaN(d.getTime())) {
    const hh2 = String(d.getHours()).padStart(2, '0');
    const mm2 = String(d.getMinutes()).padStart(2, '0');
    return `${hh2}:${mm2}`;
  }
  
  return '';
}

function getNotificaciones() {
  const cacheKey = 'notificaciones_all';
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return cached;

  let sheet = getSheet(SHEETS.NOTIFICACIONES);
  if (!sheet) {
    try {
      const ss = getSpreadsheet();
      sheet = ss.insertSheet(SHEETS.NOTIFICACIONES);
      sheet.appendRow(['Registro', 'Clave', 'Destinatarios', 'Pausado', 'Hora']);
    } catch (e) {
      Logger.log('Error al crear hoja de notificaciones: ' + e.toString());
      return [];
    }
  }
  
  let data = sheet.getDataRange().getValues();
  let displayData = sheet.getDataRange().getDisplayValues();
  const existingClaves = data.slice(1).map(r => String(r[1]));
  
  const defaults = [
    ['Temperatura Ambiental', 'termo', 'grivera@hospitaldetalca.cl', 'FALSE', '23:00'],
    ['Mantenimiento Centrífugas', 'centrifugas', 'grivera@hospitaldetalca.cl', 'FALSE', '23:00'],
    ['Limpieza Mesones', 'mesones', 'grivera@hospitaldetalca.cl', 'FALSE', '23:00'],
    ['Temperatura Refrigeradores', 'refriTemp', 'grivera@hospitaldetalca.cl', 'FALSE', '20:00'],
    ['Limpieza Refrigeradores', 'limpRefri', 'grivera@hospitaldetalca.cl', 'FALSE', '09:00'],
    ['Conductividad del Agua', 'conductividad', 'grivera@hospitaldetalca.cl', 'FALSE', '20:00'],
    ['Mantención Cobas', 'cobas', 'grivera@hospitaldetalca.cl', 'FALSE', '09:00'],
    ['Mantención Hematología y Coagulación', 'hematologia', 'grivera@hospitaldetalca.cl', 'TRUE', '20:00'],
    ['Mantención DxH 900 Urgencias', 'dxh900MantUrg', 'grivera@hospitaldetalca.cl', 'TRUE', '20:00'],
    ['Mantención Técnicas Especiales y Fertilidad', 'tecEspeciales', 'grivera@hospitaldetalca.cl', 'TRUE', '20:00'],
    ['Reparaciones DxH 900 Urgencias', 'dxh900', 'grivera@hospitaldetalca.cl', 'FALSE', '08:00'],
    ['Registro de eliminación de muestras', 'elimMuestras', 'grivera@hospitaldetalca.cl', 'FALSE', '08:00']
  ];
  
  let changed = false;
  defaults.forEach(def => {
    if (existingClaves.indexOf(def[1]) === -1) {
      sheet.appendRow([def[0], def[1], def[2], def[3], "'" + def[4]]);
      changed = true;
    }
  });
  
  if (changed) {
    data = sheet.getDataRange().getValues();
    displayData = sheet.getDataRange().getDisplayValues();
  }

  const result = data.slice(1).map((r, idx) => {
    const rawVal = r[4];
    const dispVal = displayData && displayData[idx + 1] ? displayData[idx + 1][4] : '';
    let horaStr = parseHoraNotificacion(dispVal) || parseHoraNotificacion(rawVal);
    
    if (!horaStr || !/^\d{2}:\d{2}$/.test(horaStr)) {
      const defItem = defaults.find(d => d[1] === String(r[1]));
      horaStr = defItem ? defItem[4] : '08:00';
    }

    const cleanDestinatarios = String(r[2] || '')
      .split(',')
      .map(e => e.trim().toLowerCase())
      .filter(Boolean)
      .join(', ');

    return {
      registro: String(r[0]),
      clave: String(r[1]),
      destinatarios: cleanDestinatarios,
      pausado: String(r[3]).toUpperCase() === 'TRUE',
      hora: horaStr
    };
  });

  setCachedJson(cacheKey, result, CACHE_TTL_MAESTROS);
  return result;
}

function saveNotificaciones(data) {
  if (data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  if (!data.notificaciones || !data.notificaciones.length) {
    return { success: false, error: 'Datos de notificaciones inválidos.' };
  }
  
  const sheet = getSheet(SHEETS.NOTIFICACIONES);
  if (!sheet) return { success: false, error: 'Hoja de notificaciones no encontrada.' };
  
  // Limpiar datos anteriores
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }
  
  // Formatear columna 5 como texto plano
  sheet.getRange(1, 5, Math.max(data.notificaciones.length + 1, 100), 1).setNumberFormat('@');
  
  // Guardar nuevos datos en batch
  const newRows = data.notificaciones.map(n => {
    let horaVal = n.hora ? String(n.hora).trim() : '08:00';
    if (!/^\d{2}:\d{2}$/.test(horaVal)) {
      horaVal = parseHoraNotificacion(horaVal) || '08:00';
    }
    return [
      n.registro,
      n.clave,
      n.destinatarios || '',
      n.pausado ? 'TRUE' : 'FALSE',
      "'" + horaVal
    ];
  });
  
  if (newRows.length > 0) {
    sheet.getRange(2, 1, newRows.length, 5).setValues(newRows);
  }

  clearCacheKeys(['notificaciones_all']);
  
  // Nota: setupTriggers() no se ejecuta automáticamente aquí para evitar recrear
  // activadores duplicados bajo la cuenta que realiza el despliegue. Los activadores
  // institucionales se gestionan desde la cuenta de laboratorio o vía runSetupTriggers.
  
  return { success: true, message: 'Configuración de notificaciones guardada con éxito.' };
}

function sendTestNotificacion(data) {
  if (data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  
  let to = data.destinatarios ? String(data.destinatarios).trim() : '';
  if (!to && data.clave) {
    to = getEmailRecipients(data.clave) || '';
  }
  
  if (!to) {
    return { success: false, error: 'No hay destinatarios configurados para enviar el correo de prueba o las alertas están pausadas.' };
  }
  
  const nombreRegistro = data.registro || data.clave || 'General';
  const subject = '🧪 [Registros Lab] Correo de Prueba — ' + nombreRegistro;
  const body = 'Estimado/a,\n\n' +
    'Esta es una notificación de PRUEBA generada desde el panel de Administración del sistema de Registros Unidad de Laboratorio.\n\n' +
    '📍 Tipo de Registro: ' + nombreRegistro + '\n' +
    '🔑 Clave interna: ' + (data.clave || 'n/a') + '\n' +
    '📅 Fecha y Hora de Envío: ' + new Date().toLocaleString('es-CL') + '\n\n' +
    'Si ha recibido este correo, la configuración de destinatarios para este registro funciona correctamente.\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Mensaje generado de forma automática para verificación del sistema.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';
    
  try {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
    return { success: true, message: 'Correo de prueba enviado con éxito a: ' + to };
  } catch (e) {
    Logger.log('Error enviando correo de prueba: ' + e.toString());
    return { success: false, error: 'Error al enviar correo de prueba: ' + e.toString() };
  }
}

function getEmailRecipients(clave) {
  try {
    const list = getNotificaciones();
    const found = list.find(n => n.clave === clave);
    if (found) {
      if (found.pausado) return null;
      if (found.destinatarios) return found.destinatarios;
    }
  } catch (e) {
    Logger.log('Error obteniendo destinatarios para ' + clave + ': ' + e.toString());
  }
  // Fallback
  return (clave === 'conductividad') ? EMAIL_ALERTS.conductividad : EMAIL_ALERTS.default;
}

// ── Registro de reparaciones DxH 900 Urgencias ────────────────

function getDxH900Historial() {
  const cacheKey = 'dxh900_hist';
  let cached = getCachedJson(cacheKey);
  if (cached) {
    return cached;
  }
  const sheet = getSheet(SHEETS.DXH900_REG);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  const result = data.slice(1)
    .filter(r => r[0] !== '' && r[5] !== '') // Ignore empty/deleted rows
    .map(r => {
    let fechaStr = getFechaFromRow(r);
    return {
      fecha: fechaStr,
      usuario_responsable: String(r[4]),
      descripcion: String(r[5]),
      especialista: String(r[6])
    };
  });
  setCachedJson(cacheKey, result, 3600); // 1 hour cache
  return result;
}

// Guarda registro en la hoja Reg. Reparaciones DxH 900 Urgencias
function saveDxH900Registro(data) {
  if (!data.usuario_responsable || !data.descripcion || !data.especialista) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };
  const f = parseFecha(data.fecha || getServerTime().dateStr);
  const ts = getFechaRegistroFormatted();
  
  insertRowAtTop(getSheet(SHEETS.DXH900_REG), [
    formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
    resolveNombreResponsable(data.usuario_responsable),
    data.descripcion,
    data.especialista,
    ts
  ]);
  
  try {
    sendAlertaDxH900(data);
  } catch (e) {
    Logger.log('Error enviando correo DxH 900: ' + e.toString());
  }

  clearCacheKeys(['dxh900_hist']);
  return { success: true, message: 'Registro de reparación guardado.' };
}

// Alerta de correo electrónico
function sendAlertaDxH900(info) {
  const subject = '🛠️ [Registros Lab] Nuevo Registro de Reparación DxH 900 Urgencias';
  
  const f = parseFecha(info.fecha || getServerTime().dateStr);
  const fechaFormateada = `${String(f.dia).padStart(2, '0')}/${String(f.mes).padStart(2, '0')}/${f.anio}`;
  
  const body = 'Estimado/a,\n\n' +
    'Se ha ingresado una nueva intervención reparativa para el equipo DxH 900 Urgencias.\n\n' +
    '📅 Fecha: ' + fechaFormateada + '\n' +
    '👤 Usuario Responsable: ' + info.usuario_responsable + '\n' +
    '🔧 Especialista: ' + info.especialista + '\n\n' +
    '📝 Descripción de la intervención:\n' + info.descripcion + '\n\n' +
    'Enlace al aplicativo:\n' + APP_URL + '\n\n' +
    'Enlace a los registros:\n' + SHEET_URL + '\n\n' +
    '---\n' +
    'Este mensaje fue enviado automáticamente.\n' +
    'Registros Unidad de Laboratorio — Laboratorio Clínico — Hospital de Talca\n';

  const to = getEmailRecipients('dxh900');
  if (to) {
    MailApp.sendEmail({ to: to, subject: subject, body: body });
  }
}

// ── Registro de eliminación de muestras ───────────────────────

function saveElimMuestras(data) {
  if (!data.responsable || !data.fecha || !data.muestras_eliminadas) {
    return { success: false, error: 'Faltan campos obligatorios.' };
  }
  const sector = data.sector ? String(data.sector).trim() : 'General';
  const resp = resolveNombreResponsable(data.responsable);
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };

  const dedupe = checkSubmissionFingerprint('saveElimMuestras', data);
  if (dedupe && dedupe.isDuplicate) {
    return {
      success: true,
      message: 'Registro de eliminación de muestras guardado con éxito (reintento confirmado).',
      deduplicated: true
    };
  }

  const f = parseFecha(data.fecha);
  const ts = getFechaRegistroFormatted();

  const sheet = getSheet(SHEETS.ELIM_MUESTRAS);
  ensureSheetHeadersAndVisibility(sheet);
  insertRowAtTop(sheet, [
    formatFechaDDMMYYYY(f),
    f.dia, f.mes, f.anio,
    sector,
    resp,
    data.muestras_eliminadas,
    ts,
    '',  // Revisado Por
    '',  // Fecha Revisión
    ''   // Obs. Revisión
  ]);

  try {
    sheet.hideColumns(8); // Ocultar columna Fecha de registro
  } catch (e) {}

  const mappedReg = {
    fecha: formatFechaDDMMYYYY(f), dia: f.dia, mes: f.mes, anio: f.anio,
    sector: sector,
    responsable: resp,
    muestras_eliminadas: data.muestras_eliminadas,
    revisado_por: '', fecha_revision: '', obs_revision: ''
  };
  updateRecordCacheOnSave('elimMuestras', f.mes, f.anio, mappedReg, null);
  return { success: true, message: 'Registro de eliminación de muestras guardado con éxito.' };
}

// ── Configuración de Módulos Activos ──────────────────────────────
const DEFAULT_MODULOS_ACTIVOS = {
  'termo': true,
  'centrifugas': true,
  'mesones': true,
  'refri-temp': true,
  'limp-refri': true,
  'conductividad': true,
  'etiquetadoras': true,
  'cobas': true,
  'hematologia': true,
  'tec-especiales': true,
  'dxh900': true,
  'elim-muestras': true
};

function getModulosActivos() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('MODULOS_ACTIVOS');
    if (!raw) return DEFAULT_MODULOS_ACTIVOS;
    const parsed = JSON.parse(raw);
    return Object.assign({}, DEFAULT_MODULOS_ACTIVOS, parsed);
  } catch (e) {
    Logger.log('Error al obtener módulos activos: ' + e.toString());
    return DEFAULT_MODULOS_ACTIVOS;
  }
}

function saveModulosActivos(data) {
  if (data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  if (!data.modulos || typeof data.modulos !== 'object') {
    return { success: false, error: 'Datos de módulos inválidos.' };
  }
  try {
    const jsonStr = JSON.stringify(data.modulos);
    PropertiesService.getScriptProperties().setProperty('MODULOS_ACTIVOS', jsonStr);
    clearCacheKeys(['maestros_all', 'maestros_all_v4', CACHE_KEY_MAESTROS]);
    return { success: true, message: 'Configuración de módulos guardada con éxito.', modulos: data.modulos };
  } catch (e) {
    return { success: false, error: 'Error al guardar módulos: ' + e.toString() };
  }
}

function applyNotificationConfig(targetHourStr, recipientsStr) {
  const targetHour = targetHourStr ? String(targetHourStr).trim() : '10:00';
  const recipients = recipientsStr ? String(recipientsStr).trim() : 'grivera@hospitaldetalca.cl';
  
  const notifs = getNotificaciones();
  const targetKeys = ['termo', 'centrifugas', 'mesones'];
  const updated = notifs.map(n => {
    if (targetKeys.indexOf(n.clave) !== -1) {
      return {
        registro: n.registro,
        clave: n.clave,
        destinatarios: recipients,
        pausado: false,
        hora: targetHour
      };
    }
    return n;
  });
  
  const sheet = getSheet(SHEETS.NOTIFICACIONES);
  if (sheet) {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) sheet.deleteRows(2, lastRow - 1);
    sheet.getRange(1, 5, Math.max(updated.length + 1, 100), 1).setNumberFormat('@');
    updated.forEach(n => {
      sheet.appendRow([
        n.registro,
        n.clave,
        n.destinatarios,
        n.pausado ? 'TRUE' : 'FALSE',
        "'" + n.hora
      ]);
    });
  }
  
  clearCacheKeys(['notificaciones_all']);
  const triggerMsg = setupTriggers();
  return { 
    success: true, 
    message: 'Configuración actualizada para ' + targetHour + ' y destinatarios: ' + recipients,
    triggers: triggerMsg
  };
}

function getProjectTriggersInfo() {
  const triggers = ScriptApp.getProjectTriggers();
  let effectiveUser = '';
  try {
    effectiveUser = Session.getEffectiveUser().getEmail();
  } catch (e) {
    effectiveUser = 'error: ' + e.toString();
  }
  return {
    effectiveUser: effectiveUser,
    triggers: triggers.map(t => ({
      handlerFunction: t.getHandlerFunction(),
      triggerSource: t.getTriggerSource().toString(),
      eventType: t.getEventType().toString(),
      uniqueId: t.getUniqueId()
    }))
  };
}

function deleteTriggersForCurrentUser() {
  let effectiveUser = '';
  try {
    effectiveUser = Session.getEffectiveUser().getEmail();
  } catch (e) {
    effectiveUser = 'desconocido';
  }
  const triggers = ScriptApp.getProjectTriggers();
  const deleted = [];
  triggers.forEach(t => {
    deleted.push({
      handler: t.getHandlerFunction(),
      id: t.getUniqueId()
    });
    ScriptApp.deleteTrigger(t);
  });
  return {
    success: true,
    user: effectiveUser,
    deletedCount: deleted.length,
    deleted: deleted
  };
}

function logTriggerExecution(fnName, eventObj, resultOrErr) {
  try {
    const timestamp = new Date().toLocaleString('es-CL', { timeZone: 'America/Santiago' });
    const logEntry = {
      timestamp: timestamp,
      fn: fnName,
      event: eventObj ? JSON.stringify(eventObj) : 'null',
      result: resultOrErr ? JSON.stringify(resultOrErr) : 'none'
    };
    const key = 'LAST_TRIGGER_LOGS';
    const raw = PropertiesService.getScriptProperties().getProperty(key);
    let logs = [];
    if (raw) {
      try { logs = JSON.parse(raw); } catch(e) {}
    }
    logs.unshift(logEntry);
    if (logs.length > 20) logs = logs.slice(0, 20);
    PropertiesService.getScriptProperties().setProperty(key, JSON.stringify(logs));
  } catch(e) {}
}

function getTriggerLogs() {
  const key = 'LAST_TRIGGER_LOGS';
  const raw = PropertiesService.getScriptProperties().getProperty(key);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch(e) { return [{ error: raw }]; }
}

function scheduleAutoTriggerInMinutes(minutes) {
  const m = parseInt(minutes, 10) || 2;
  const trigger = ScriptApp.newTrigger('triggerDatosNoRellenados')
    .timeBased()
    .after(m * 60 * 1000)
    .inTimezone('America/Santiago')
    .create();
  return { 
    success: true, 
    message: 'Activador automático programado para dispararse en ' + m + ' minuto(s) de forma 100% automática por Google.',
    triggerId: trigger.getUniqueId()
  };
}

// ── Asistente de Regularización Histórica ────────────────────────

function diagnosticarFaltantesMes(data) {
  if (!data || data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  const mes = parseInt(data.mes, 10);
  const anio = parseInt(data.anio, 10);
  if (isNaN(mes) || isNaN(anio) || mes < 1 || mes > 12) {
    return { success: false, error: 'Mes o año inválido.' };
  }

  const now = new Date();
  const curMes = now.getMonth() + 1;
  const curAnio = now.getFullYear();
  const daysInMonth = new Date(anio, mes, 0).getDate();

  let maxDia = daysInMonth;
  if (anio === curAnio && mes === curMes) {
    maxDia = now.getDate();
  } else if (anio > curAnio || (anio === curAnio && mes > curMes)) {
    return { success: false, error: 'No es posible regularizar meses futuros.' };
  }

  const modulosActivos = getModulosActivos();
  const diasNoHabilesArray = getDiasNoHabilesMes(mes, anio);
  const diasNoHabiles = new Set(diasNoHabilesArray);
  const regs = getRegistros(mes, anio);

  const faltantes = {
    termo: [],
    centrifugas: [],
    mesones: [],
    refriTemp: [],
    conductividad: [],
    cobas: [],
    hematologia: [],
    tecEspeciales: [],
    elimMuestras: []
  };

  // 1. Termo (Temperatura / Humedad Ambiental)
  if (modulosActivos['termo'] !== false) {
    const areas = getAreasDetailed();
    areas.forEach(a => {
      const areaName = a.nombre;
      const esSoloHabil = (a.horarioTurno || '').toString().trim().toLowerCase() === 'no';
      for (let d = 1; d <= maxDia; d++) {
        if (esSoloHabil && diasNoHabiles.has(d)) continue;
        ['Mañana', 'Tarde'].forEach(turno => {
          if (anio === curAnio && mes === curMes && d === maxDia && turno === 'Tarde' && now.getHours() < 12) return;
          const exists = (regs.termo || []).some(r => r.area === areaName && parseInt(r.dia, 10) === d && r.turno === turno);
          if (!exists) {
            faltantes.termo.push({
              dia: d,
              turno: turno,
              area: areaName,
              temp: 21.5,
              hum: 45
            });
          }
        });
      }
    });
  }

  // 2. Centrífugas
  if (modulosActivos['centrifugas'] !== false) {
    const cents = getCentrifugasDetailed();
    cents.forEach(c => {
      const centName = c.nombre;
      const esSoloHabil = (c.horarioTurno || '').toString().trim().toLowerCase() === 'no';
      for (let d = 1; d <= maxDia; d++) {
        if (esSoloHabil && diasNoHabiles.has(d)) continue;
        const exists = (regs.centrifugas || []).some(r => r.centrifuga === centName && parseInt(r.dia, 10) === d);
        if (!exists) {
          faltantes.centrifugas.push({
            dia: d,
            centrifuga: centName,
            tipo_mantencion: 'Diaria'
          });
        }
      }
    });
  }

  // 3. Mesones
  if (modulosActivos['mesones'] !== false) {
    const salas = getSalasDetailed();
    salas.forEach(s => {
      const salaName = s.nombre;
      const esSoloHabil = (s.horarioTurno || '').toString().trim().toLowerCase() === 'no';
      for (let d = 1; d <= maxDia; d++) {
        if (esSoloHabil && diasNoHabiles.has(d)) continue;
        const exists = (regs.mesones || []).some(r => r.sala === salaName && parseInt(r.dia, 10) === d);
        if (!exists) {
          faltantes.mesones.push({
            dia: d,
            sala: salaName
          });
        }
      }
    });
  }

  // 4. Temp Refrigeradores (24/7 — solo equipos con Exige Temp. Manual = SI y estado activo)
  if (modulosActivos['refri-temp'] !== false) {
    const refris = getRefrigeradores().filter(esRefriExigibleManualBackend);
    refris.forEach(r => {
      const eqName = r.equipo;
      let tempSugg = 4.5;
      if (hasRefriRangeBackend(r)) {
        tempSugg = parseFloat(((parseFloat(r.tempMin) + parseFloat(r.tempMax)) / 2).toFixed(1));
      } else if (String(r.tipo || '').toLowerCase().indexOf('congel') !== -1) {
        tempSugg = (r.equipo === 'C8') ? -40.0 : -20.0;
      }
      for (let d = 1; d <= maxDia; d++) {
        ['Mañana', 'Noche'].forEach(turno => {
          if (anio === curAnio && mes === curMes && d === maxDia && turno === 'Noche' && now.getHours() < 12) return;
          const exists = (regs.refriTemp || []).some(rt => rt.equipo === eqName && parseInt(rt.dia, 10) === d && isTurnoRefriMatch(rt.turno, turno));
          if (!exists) {
            faltantes.refriTemp.push({
              dia: d,
              turno: turno,
              equipo: eqName,
              tipo: r.tipo || '',
              temperatura: tempSugg
            });
          }
        });
      }
    });
  }

  // 5. Conductividad
  if (modulosActivos['conductividad'] !== false) {
    for (let d = 1; d <= maxDia; d++) {
      ['Mañana', 'Tarde'].forEach(turno => {
        if (anio === curAnio && mes === curMes && d === maxDia && turno === 'Tarde' && now.getHours() < 12) return;
        const exists = (regs.conductividad || []).some(r => parseInt(r.dia, 10) === d && r.turno === turno);
        if (!exists) {
          faltantes.conductividad.push({
            dia: d,
            turno: turno,
            conductividad: 0.42
          });
        }
      });
    }
  }

  // 6. Cobas
  if (modulosActivos['cobas'] !== false) {
    const defaultCobasTasks = [
      'Limpieza pipeta y puertos de vaciado (ISE)',
      'Limpieza pipetas y agujas de lavado (c702)',
      'Limpieza pipetas, agujas prelavado y sipper (e801)',
      'Pipe diario y rack verde'
    ];
    ['Cobas 1', 'Cobas 2'].forEach(eq => {
      for (let d = 1; d <= maxDia; d++) {
        const done = (regs.cobas || []).filter(r => r.equipo === eq && parseInt(r.dia, 10) === d && r.frecuencia === 'Diaria');
        if (done.length < 1) {
          faltantes.cobas.push({
            dia: d,
            equipo: eq,
            frecuencia: 'Diaria',
            actividades: defaultCobasTasks
          });
        }
      }
    });
  }

  // 7. Eliminación de Muestras (solo días hábiles)
  if (modulosActivos['elim-muestras'] !== false) {
    for (let d = 1; d <= maxDia; d++) {
      if (diasNoHabiles.has(d)) continue;
      const exists = (regs.elimMuestras || []).some(r => parseInt(r.dia, 10) === d);
      if (!exists) {
        const dt = new Date(anio, mes - 1, d);
        const dtCorte = new Date(dt.getTime() - 7 * 24 * 60 * 60 * 1000);
        const fCorteStr = `${String(dtCorte.getDate()).padStart(2, '0')}/${String(dtCorte.getMonth() + 1).padStart(2, '0')}/${dtCorte.getFullYear()}`;
        faltantes.elimMuestras.push({
          dia: d,
          sector: 'General',
          muestras_eliminadas: 'Muestras eliminadas con fecha de corte ' + fCorteStr
        });
      }
    }
  }

  // 8. Hematología y 9. Técnicas Especiales (respetando régimen 24/7, hábil y mar_mie_habil)
  ['hematologia', 'tec-especiales'].forEach(function(areaKey) {
    if (modulosActivos[areaKey] === false) return;
    const regKey = areaKey === 'tec-especiales' ? 'tecEspeciales' : 'hematologia';
    const existingArr = regs[regKey] || [];
    EQUIPOS_MANT_BACKEND.forEach(function(eq) {
      if (eq.area !== areaKey || eq.regimen === 'sin_alerta') return;
      for (let d = 1; d <= maxDia; d++) {
        const esHab = !diasNoHabiles.has(d);
        const dt = new Date(anio, mes - 1, d);
        if (!esDiaExigibleEquipoBackend(eq.regimen, dt, esHab)) continue;
        const done = existingArr.some(r => r.equipo === eq.nombre && parseInt(r.dia, 10) === d && r.frecuencia === 'Diaria');
        if (!done) {
          faltantes[regKey].push({
            dia: d,
            subgrupo: eq.subgrupo,
            equipo: eq.nombre,
            frecuencia: 'Diaria',
            actividad: 'Mantención diaria ' + eq.nombre
          });
        }
      }
    });
  });

  const totales = {
    termo: faltantes.termo.length,
    centrifugas: faltantes.centrifugas.length,
    mesones: faltantes.mesones.length,
    refriTemp: faltantes.refriTemp.length,
    conductividad: faltantes.conductividad.length,
    cobas: faltantes.cobas.length,
    hematologia: faltantes.hematologia.length,
    tecEspeciales: faltantes.tecEspeciales.length,
    elimMuestras: faltantes.elimMuestras.length
  };
  totales.total = totales.termo + totales.centrifugas + totales.mesones + totales.refriTemp + totales.conductividad + totales.cobas + totales.hematologia + totales.tecEspeciales + totales.elimMuestras;

  return {
    success: true,
    mes: mes,
    anio: anio,
    maxDia: maxDia,
    diasNoHabiles: diasNoHabilesArray,
    modulosActivos: modulosActivos,
    faltantes: faltantes,
    totales: totales
  };
}

function ejecutarRegularizacionBatch(data) {
  if (!data || data.password !== PASSWORD_REVISION) {
    return { success: false, error: 'Contraseña incorrecta.' };
  }
  const mes = parseInt(data.mes, 10);
  const anio = parseInt(data.anio, 10);
  if (isNaN(mes) || isNaN(anio) || mes < 1 || mes > 12) {
    return { success: false, error: 'Mes o año inválido.' };
  }
  const respCode = (data.responsable || '').trim().toUpperCase();
  const defaultResp = respCode ? resolveNombreResponsable(respCode) : '';
  
  function getRowResp(it) {
    if (it && it.responsable && it.responsable.toString().trim().length >= 2) {
      return resolveNombreResponsable(it.responsable.toString().trim().toUpperCase());
    }
    return defaultResp;
  }

  const obs = (data.observacion || 'Regularización histórica').trim();
  const ts = getFechaRegistroFormatted();
  const payload = data.payload || {};

  const stats = {
    termo: 0,
    centrifugas: 0,
    mesones: 0,
    refriTemp: 0,
    conductividad: 0,
    cobas: 0,
    hematologia: 0,
    tecEspeciales: 0,
    elimMuestras: 0,
    total: 0
  };

  // 1. Termo
  if (Array.isArray(payload.termo) && payload.termo.length > 0) {
    const sheet = getSheet(SHEETS.TERMO);
    const rows = payload.termo.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        getRowResp(it),
        parseFloat(it.temp !== undefined ? it.temp : 21.5),
        parseFloat(it.hum !== undefined ? it.hum : 45),
        it.turno || 'Mañana',
        it.area,
        it.accion || '',
        obs,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    clearSheetCache('termo', mes, anio);
    stats.termo = rows.length;
  }

  // 2. Centrífugas
  if (Array.isArray(payload.centrifugas) && payload.centrifugas.length > 0) {
    const sheet = getSheet(SHEETS.CENT_REG);
    const rows = payload.centrifugas.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        it.centrifuga,
        getRowResp(it),
        it.tipo_mantencion || 'Diaria',
        obs,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    clearSheetCache('centrifugas', mes, anio);
    stats.centrifugas = rows.length;
  }

  // 3. Mesones
  if (Array.isArray(payload.mesones) && payload.mesones.length > 0) {
    const sheet = getSheet(SHEETS.MESONES);
    const rows = payload.mesones.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        it.sala,
        getRowResp(it),
        obs,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    clearSheetCache('mesones', mes, anio);
    stats.mesones = rows.length;
  }

  // 4. Temp Refrigeradores
  if (Array.isArray(payload.refriTemp) && payload.refriTemp.length > 0) {
    const sheet = getSheet(SHEETS.REFRI_REG);
    const rows = payload.refriTemp.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        getRowResp(it),
        parseFloat(it.temperatura !== undefined ? it.temperatura : 4.5),
        it.turno || 'Mañana',
        it.equipo,
        it.tipo || '',
        it.accion || '',
        obs,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    clearSheetCache('refriTemp', mes, anio);
    stats.refriTemp = rows.length;
  }

  // 5. Conductividad
  if (Array.isArray(payload.conductividad) && payload.conductividad.length > 0) {
    const sheet = getSheet(SHEETS.CONDUCT_REG);
    const rows = payload.conductividad.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        getRowResp(it),
        parseFloat(it.conductividad !== undefined ? it.conductividad : 0.42),
        it.turno || 'Mañana',
        obs,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    clearSheetCache('conductividad', mes, anio);
    stats.conductividad = rows.length;
  }

  // 6. Cobas
  if (Array.isArray(payload.cobas) && payload.cobas.length > 0) {
    const sheet = getSheet(SHEETS.COBAS_REG);
    const rows = [];
    payload.cobas.forEach(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      const acts = Array.isArray(it.actividades) && it.actividades.length > 0 ? it.actividades : ['Mantenimiento diario Cobas'];
      const rResp = getRowResp(it);
      acts.forEach(act => {
        rows.push([
          fStr,
          it.dia, mes, anio,
          it.equipo,
          rResp,
          it.frecuencia || 'Diaria',
          act,
          obs,
          ts,
          '', '', ''
        ]);
      });
    });
    if (rows.length > 0) {
      insertRowsAtTopBatch(sheet, rows);
      clearSheetCache('cobas', mes, anio);
    }
    stats.cobas = rows.length;
  }

  // 7. Eliminación de Muestras
  if (Array.isArray(payload.elimMuestras) && payload.elimMuestras.length > 0) {
    const sheet = getSheet(SHEETS.ELIM_MUESTRAS);
    ensureSheetHeadersAndVisibility(sheet);
    const rows = payload.elimMuestras.map(it => {
      const f = { dia: it.dia, mes: mes, anio: anio };
      const fStr = formatFechaDDMMYYYY(f);
      return [
        fStr,
        it.dia, mes, anio,
        it.sector || 'General',
        getRowResp(it),
        it.muestras_eliminadas,
        ts,
        '', '', ''
      ];
    });
    insertRowsAtTopBatch(sheet, rows);
    try { sheet.hideColumns(8); } catch(e) {}
    clearSheetCache('elimMuestras', mes, anio);
    stats.elimMuestras = rows.length;
  }

  // 8. Hematología y 9. Técnicas Especiales
  const nowRegTs = new Date();
  let regBatchIdx = 0;
  [
    { key: 'hematologia', sheet: SHEETS.HEMA_REG },
    { key: 'tecEspeciales', sheet: SHEETS.TEC_ESP_REG }
  ].forEach(function(areaCfg) {
    const arr = payload[areaCfg.key];
    if (Array.isArray(arr) && arr.length > 0) {
      const sheet = getSheet(areaCfg.sheet);
      const rows = arr.map(function(it) {
        const f = { dia: it.dia, mes: mes, anio: anio };
        const fStr = formatFechaDDMMYYYY(f);
        const eqMeta = EQUIPOS_MANT_BACKEND.find(x => x.nombre === it.equipo || x.id === it.equipo);
        const subgrupo = (eqMeta ? eqMeta.subgrupo : '') || it.subgrupo || '';
        const actStr = it.actividad || ('Mantención diaria ' + it.equipo);
        const tsUnique = getFechaRegistroFormatted(nowRegTs, regBatchIdx++);
        return [
          fStr, it.dia, mes, anio,
          subgrupo,
          eqMeta ? eqMeta.nombre : it.equipo,
          getRowResp(it),
          it.frecuencia || 'Diaria',
          actStr,
          obs,
          tsUnique,
          '', '', ''
        ];
      });
      insertRowsAtTopBatch(sheet, rows);
      clearSheetCache(areaCfg.key, mes, anio);
      stats[areaCfg.key] = rows.length;
    }
  });

  stats.total = stats.termo + stats.centrifugas + stats.mesones + stats.refriTemp + stats.conductividad + stats.cobas + stats.hematologia + stats.tecEspeciales + stats.elimMuestras;

  return {
    success: true,
    message: `Regularización completada con éxito. Se crearon ${stats.total} registro(s) en ${mes}/${anio}.`,
    stats: stats
  };
}


// ── Refrigeradores y Congeladores — Hoja de Vida, Inventario y Fallos ──
const DEFAULT_REFRIGERADORES_MASTER = [
  {
    "equipo": "R1",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "VV-38",
    "serie": "2480",
    "inventario": "Sin número",
    "puerta": "G2061",
    "ubicacion": "Sala refrigeradores",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R2",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "VV-28",
    "serie": "2475",
    "inventario": "8-58698",
    "puerta": "G2076",
    "ubicacion": "Hematología",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R3",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "",
    "serie": "2476",
    "inventario": "8-58699",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R4",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "VV-38",
    "serie": "2481",
    "inventario": "8-58716",
    "puerta": "G2021",
    "ubicacion": "Bacteriología - Pasillo",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R5",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "",
    "serie": "2477",
    "inventario": "8-68193 / 8-58736",
    "puerta": "G2021",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Apagado / Descongelación",
    "comentario": "07/12/2026 presenta temperaturas elevadas y goteo; equipo apagado."
  },
  {
    "equipo": "R6",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HEAL FORCE",
    "modelo": "HFLTP05(310)",
    "serie": "2233000311HFLTP05(310)",
    "inventario": "Sin número",
    "puerta": "G2042",
    "ubicacion": "Tuberculosis",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R7",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HEAL FORCE",
    "modelo": "HFLTP05(310)",
    "serie": "2233000211HFLTP05(310)",
    "inventario": "Sin número",
    "puerta": "G2017",
    "ubicacion": "Parasitología-> Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R8",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "2017",
    "serie": "2478",
    "inventario": "8-58806",
    "puerta": "G2014",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R9",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "AMILAB",
    "modelo": "2017",
    "serie": "2479",
    "inventario": "8-58805",
    "puerta": "G2021",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R10",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "MIMET",
    "modelo": "VV-19",
    "serie": "911844",
    "inventario": "8-45524",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R11",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "PANASONIC",
    "modelo": "MPR-721R-PB",
    "serie": "14030028",
    "inventario": "8-68205",
    "puerta": "G2026",
    "ubicacion": "Fertilidad",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R12",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "MIMET",
    "modelo": "W-19",
    "serie": "976483",
    "inventario": "8-45525",
    "puerta": "G2063",
    "ubicacion": "Preanálisis",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R13",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "SANYO",
    "modelo": "MRP-1014",
    "serie": "9120167",
    "inventario": "8-45522",
    "puerta": "G2021",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "En observación",
    "comentario": "Pendiente reparativo: cambiar motor de ventilador aún no disponible."
  },
  {
    "equipo": "R14",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HAIER BIOMEDICAL",
    "modelo": "HYC-509/2025",
    "serie": "BE0HS 1E1T0 0QJQ7 90006",
    "inventario": "Sin número",
    "puerta": "G2076",
    "ubicacion": "Hematología",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": "Equipo Haier HYC-509 instalado 20/11/2025 en reemplazo de EX R14 (Mimet KV190W19)."
  },
  {
    "equipo": "R15",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "SAMSUNG",
    "modelo": "SR099",
    "serie": "9374180100124",
    "inventario": "8-58693 / 8-23657",
    "puerta": "G2072",
    "ubicacion": "Autoinmunidad",
    "receptor": "Manual",
    "exigeManual": "NO",
    "estado": "En desuso",
    "comentario": "Equipo en desuso desde hace tiempo. Se mantiene creado en inventario de respaldo en caso de volver a utilizarse."
  },
  {
    "equipo": "R16",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "LG",
    "modelo": "GC131S",
    "serie": "902TRLV00136",
    "inventario": "8-49090",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R17",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "THERMO SCIENTIFIC",
    "modelo": "PL6500",
    "serie": "38600318052505",
    "inventario": "Sin número",
    "puerta": "G2028",
    "ubicacion": "Biología molecular",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R18",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "MELING",
    "modelo": "YC-725L/2019",
    "serie": "191130505",
    "inventario": "8-58895",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R19",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "MIMET",
    "modelo": "VV-10 SLIM/2018",
    "serie": "1675478",
    "inventario": "Sin número",
    "puerta": "G2021",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R20",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HAIER",
    "modelo": "HYC-390/2021",
    "serie": "BE06MAEAQ00QEL560013",
    "inventario": "8-58948",
    "puerta": "G2072",
    "ubicacion": "Autoinmunidad",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R21",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HAIER",
    "modelo": "HYC-1378",
    "serie": "BE0FGFE1TOOQJNCK0011",
    "inventario": "Sin número",
    "puerta": "G2072",
    "ubicacion": "Autoinmunidad",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R22",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "THERMO SCIENTIFIC",
    "modelo": "TSG1500REGBV",
    "serie": "88049",
    "inventario": "Sin número",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": "Receptor URG caído 04/09/2026; registro manual diario activo."
  },
  {
    "equipo": "R23",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "HAIER",
    "modelo": "HYC-118A",
    "serie": "BE069 AE1TOOQEP650005",
    "inventario": "Sin número",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "R24",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "Midea",
    "modelo": "MC-5L606/2026",
    "serie": "S/N:540-AA0JN402AA25-081001",
    "inventario": "Sin número",
    "puerta": "G2037",
    "ubicacion": "Parasitología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": "Instalado 07/05/2026. Sensor TBC (ex sensor R5)."
  },
  {
    "equipo": "R25",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "Midea",
    "modelo": "MC-5L606/2026",
    "serie": "S/N:540-AA0JN402AA25-081002",
    "inventario": "Sin número",
    "puerta": "G2017",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": "Instalado 07/05/2026. Sensor TBC (ex sensor R4)."
  },
  {
    "equipo": "C1",
    "tipo": "Congelador (-70°C)",
    "tempMin": -80,
    "tempMax": -50,
    "marca": "PANASONIC",
    "modelo": "MDF-U33V-FB",
    "serie": "13050103",
    "inventario": "Sin número",
    "puerta": "G2061",
    "ubicacion": "Sala refrigeradores",
    "receptor": "Manual",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C2",
    "tipo": "Congelador (-70°C)",
    "tempMin": -80,
    "tempMax": -50,
    "marca": "PANASONIC",
    "modelo": "MDF-U33V-FB",
    "serie": "13100265",
    "inventario": "Sin número",
    "puerta": "G2061",
    "ubicacion": "Sala refrigeradores",
    "receptor": "Manual",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C3",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "MAIGAS",
    "modelo": "DD1-10/2017",
    "serie": "7A652",
    "inventario": "Sin número",
    "puerta": "G2020",
    "ubicacion": "Bacteriología",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Descompuesto / Sin uso",
    "comentario": "Oct 2026: Presenta falla a finales del mes, no operativo."
  },
  {
    "equipo": "C4",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "HEAL FORCE",
    "modelo": "HFLTP25(260)",
    "serie": "2132000206",
    "inventario": "Sin número",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C5",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "SIGEMED",
    "modelo": "C40560C1A/2019",
    "serie": "4102300011",
    "inventario": "Sin número",
    "puerta": "G2061",
    "ubicacion": "Sala refrigeradores",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C6",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "THERMO SCIENTIFIC",
    "modelo": "232 F-AEV-TS/2019",
    "serie": "8098100544444",
    "inventario": "8-58757",
    "puerta": "G2029",
    "ubicacion": "Biología molecular",
    "receptor": "TBC",
    "exigeManual": "NO",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C7",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "HEAL FORCE",
    "modelo": "HFLTP25(260)",
    "serie": "2132000406",
    "inventario": "Sin número",
    "puerta": "G2072",
    "ubicacion": "Autoinmunidad",
    "receptor": "Manual",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C8",
    "tipo": "Congelador (sin rango)",
    "tempMin": null,
    "tempMax": null,
    "marca": "HAIER",
    "modelo": "DW-40L262/2021",
    "serie": "BE02Q2E0000QEMAN0010",
    "inventario": "8-58947",
    "puerta": "G2028",
    "ubicacion": "Biología molecular",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": "Rango temporalmente sin definir (pendiente de clarificar con encargados). En nov. 2026 leyó -38,6 a -41,0 °C en planilla Anexo -50/-80 °C."
  },
  {
    "equipo": "C9",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "THERMO SCIENTIFIC",
    "modelo": "THERMO98F-AEV-TS",
    "serie": "20581046444410549",
    "inventario": "Sin número",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "URG",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": ""
  },
  {
    "equipo": "C10",
    "tipo": "Congelador (-20°C)",
    "tempMin": -30,
    "tempMax": -15,
    "marca": "BOSCH (BOCH)",
    "modelo": "GSD205005Q",
    "serie": "42100108147",
    "inventario": "8-58783",
    "puerta": "G2077 y G2080",
    "ubicacion": "Inmunoquímica",
    "receptor": "Manual",
    "exigeManual": "SI",
    "estado": "Operativo",
    "comentario": "Ex C3, reinstalado en noviembre 2025."
  },
  {
    "equipo": "EX R6",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "VENTUS",
    "modelo": "LG-360LED",
    "serie": "360LED1809967",
    "inventario": "8-58931",
    "puerta": "No aplica",
    "ubicacion": "En sala de orinas",
    "receptor": "Manual",
    "exigeManual": "NO",
    "estado": "Dado de baja",
    "comentario": "Dado de baja 2023"
  },
  {
    "equipo": "EX R13",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "GELATOR",
    "modelo": "LC330",
    "serie": "0606CH0055",
    "inventario": "8-49050",
    "puerta": "No aplica",
    "ubicacion": "En sala refrigeradores",
    "receptor": "Manual",
    "exigeManual": "NO",
    "estado": "Dado de baja",
    "comentario": "Dado de baja 2023"
  },
  {
    "equipo": "EX R14",
    "tipo": "Refrigerador",
    "tempMin": 2,
    "tempMax": 8,
    "marca": "MIMET",
    "modelo": "KV190W19",
    "serie": "1420269",
    "inventario": "8-58700",
    "puerta": "No aplica",
    "ubicacion": "En sala refrigeradores",
    "receptor": "Manual",
    "exigeManual": "NO",
    "estado": "Dado de baja",
    "comentario": "Dado de baja noviembre 2025"
  }
];

const DEFAULT_REFRI_BITACORA_2025_2026 = [
  {
    "fecha": "07/12/2026",
    "dia": 7,
    "mes": 12,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Diciembre 2026: 7/12/2026 presenta temperaturas elevadas. Se apaga ya que no logra disminuir. Se aprecia goteo de líquido en el piso",
    "enlace_ot": "",
    "estado_resultante": "Apagado / Descongelación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "18/11/2026",
    "dia": 18,
    "mes": 11,
    "anio": 2026,
    "equipo": "R11",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Noviembre 2026: Cambio de bateria 18/11",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "18/11/2026",
    "dia": 18,
    "mes": 11,
    "anio": 2026,
    "equipo": "C5",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Noviembre 2026: Cambio de bateria 18/11",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2026",
    "dia": 1,
    "mes": 11,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Noviembre 2026: Cambio de bateria 06/12",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "16/10/2026",
    "dia": 16,
    "mes": 10,
    "anio": 2026,
    "equipo": "R17",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: 16/10 empresa externa realiza mantenimiento reparativo, queda operativo y reparativo",
    "enlace_ot": "https://drive.google.com/file/d/19DhFVz0cYQmwKFezim2xdYmpkuW6O4Uo/view?usp=drive_link",
    "estado_resultante": "Operativo",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "13/10/2026",
    "dia": 13,
    "mes": 10,
    "anio": 2026,
    "equipo": "R2",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Octubre 2026: Cambio de bateria 13/10. ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R9",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R8",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo (Informe ST compartido R7 y R10)",
    "enlace_ot": "https://drive.google.com/file/d/1NVfRqeneP-TvCE8jvHl01aef1uplrhGW/view?usp=drive_link",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo",
    "enlace_ot": "https://drive.google.com/file/d/1JWTvelpLEWlmJYT0Hg31fIDFJb11V-iT/view?usp=drive_link",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo",
    "enlace_ot": "https://drive.google.com/file/d/1mV6zuIqCGf1JSdpYYARwkNCPJ-p2woBX/view?usp=drive_link",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo",
    "enlace_ot": "https://drive.google.com/file/d/1fQuqlbarvxDOqTtmxi-ylU1-qAzi97qc/view?usp=drive_link",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R25",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R24",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R23",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R22",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R21",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R20",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R19",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R18",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo. Pendiente Reparativo: cambiar motor de ventilador aun no disponible.",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo PENDIENTE OT",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R11",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo y reparativo (Informe ST compartido R7 y R10)",
    "enlace_ot": "https://drive.google.com/file/d/1NVfRqeneP-TvCE8jvHl01aef1uplrhGW/view?usp=drive_link",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "R1",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C9",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C8",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C7",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C6",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C5",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C4",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo. Presenta falla a finales del mes, no operativo.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C2",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C10",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2026",
    "dia": 1,
    "mes": 10,
    "anio": 2026,
    "equipo": "C1",
    "tipo_evento": "🛠️ Mantención Preventiva ST",
    "descripcion": "Octubre 2026: ST realiza mantenimiento preventivo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "15/09/2026",
    "dia": 15,
    "mes": 9,
    "anio": 2026,
    "equipo": "R9",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Septiembre 2026: 13/09 desconectado la sonda, cambio de bateria 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: falta glicerina en la sonda.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: ciclo de deshielo pegado.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: fuga de gas",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R17",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: Falla del controlador",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: Falta mantenimiento.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/09/2026",
    "dia": 10,
    "mes": 9,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: Sistema controlador se debe cambiar, falta glicerina en la sonda.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: Por problemas en la terminación de goma que rodea la puerta derecha. 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R23",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R22",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R21",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R20",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R2",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026. Se cambian baterías del sensor el 22-09",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R18",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Septiembre 2026: 10/09 Visita empresa externa. Diagnóstico: Sistema de aire tapado. 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "04/09/2026",
    "dia": 4,
    "mes": 9,
    "anio": 2026,
    "equipo": "C4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: 04/09/2026 Desconexión sensor madre sector urgencia, se envia correo sin solución, inicio registro manual 15/09/2026.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2026",
    "dia": 1,
    "mes": 9,
    "anio": 2026,
    "equipo": "C9",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: Sin solucion aún al problema de desconexion del sensor madre de urgencia, Continua registro manual de temperaturas",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2026",
    "dia": 1,
    "mes": 9,
    "anio": 2026,
    "equipo": "C8",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2026: Sin solucion aún al problema de desconexion del sensor madre de urgencia, Continua registro manual de temperaturas",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "18/08/2026",
    "dia": 18,
    "mes": 8,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Agosto 2026: Temperatura OK, pero la sonda presenta desconexiónes aleatorias durante el mes. Se corrige con bateria cambiada 18/08",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "18/08/2026",
    "dia": 18,
    "mes": 8,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Agosto 2026: Sonda desconectada, bateria cambiada 18/08",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "12/08/2026",
    "dia": 12,
    "mes": 8,
    "anio": 2026,
    "equipo": "R25",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Agosto 2026: Ok, problemas de conexión solucionados con Cambio de bateria 12/08.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2026",
    "dia": 1,
    "mes": 8,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Agosto 2026: Equipo con fluctuaciones en temperatura. Espera equipos médicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2026",
    "dia": 1,
    "mes": 8,
    "anio": 2026,
    "equipo": "R17",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Agosto 2026: Equipamiento descompuesto, sin uso a la espera de visita de equipos médicos",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2026",
    "dia": 1,
    "mes": 8,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Agosto 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2026",
    "dia": 1,
    "mes": 8,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Agosto 2026: Equipamiento descompuesto, sin uso a la espera de visita de equipos médicos",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2026",
    "dia": 1,
    "mes": 8,
    "anio": 2026,
    "equipo": "C9",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Agosto 2026: Cambio de bateria 12/05, sonda desconectada, se soluciona.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "24/07/2026",
    "dia": 24,
    "mes": 7,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Julio 2026: El 24/07 se desconecta del receptor y no se logre reconectar. Faltan datos del 25 y 26/08 se solicito realizar registro manual.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "22/07/2026",
    "dia": 22,
    "mes": 7,
    "anio": 2026,
    "equipo": "R17",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: Comienza con problemas de temperatura hasta averiarse completamente el 22/07. Equipo sin uso, a la espera de equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "09/07/2026",
    "dia": 9,
    "mes": 7,
    "anio": 2026,
    "equipo": "R23",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Julio 2026: 09/07/2026 cambio de bateria, pero sensor no se conecta. Sin registro de datos sondas del 02-08/08, registro manual.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/07/2026",
    "dia": 8,
    "mes": 7,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: 08/07/2026 se apaga para descongelar y reubica contenido, se avisa a jefatura. Equipo apagado sin uso y sin datos desde el 21/07. A la espera de visita equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: Equipo con fluctuaciones en temperatura. Espera equipos médicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Julio 2026: Equipo no esta en uso",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Julio 2026: Equipo no esta en uso",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: OK, Puerta de goma suelta. Espera equipos médicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Julio 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2026",
    "dia": 1,
    "mes": 7,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Julio 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "17/06/2026",
    "dia": 17,
    "mes": 6,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Junio 2026: 17/06/2026 Se detecta congelamiento en parte superior de refrigerador . Se envia correo a jefatura",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Junio 2026: Equipo con fluctuaciones en temperatura",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Junio 2026: Equipo no esta en uso",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Junio 2026: Equipo no esta en uso",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Junio 2026: OK, Puerta de goma suelta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Junio 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2026",
    "dia": 1,
    "mes": 6,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Junio 2026: Se dejó espacio para el flujo de aire sin evidenciar coreccion en temperatura. Se notifica a jefatura, a la espera de visita de equipos médicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R9",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Ok, Cambio bateria 08/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Ok, Cambio bateria 08/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Cambio bateria 08/05. Se logra reconectar sensor el 08/05, funcionamiento Ok",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Cambio bateria 08/05. Sigue con Temperatura alta, se da aviso a jefatura ya que se evidencia sobrellenado del equipo. En observación de uso hasta evidenciar funcionamiento con la medida correctiva.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Ok, Cambio bateria 08/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mayo 2026: Cambio bateria 08/05. T° inestable, equipos médicos en conocimiento (comentan que en este caso deben utilizar sonda en glicerina para estabilizar las mediciones, al ser un equipo que se utiliza y abre de forma reiterada en la jornada).",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "R1",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Ok, Cambio bateria 08/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "08/05/2026",
    "dia": 8,
    "mes": 5,
    "anio": 2026,
    "equipo": "C8",
    "tipo_evento": "🔋 Cambio de Batería Sensor",
    "descripcion": "Mayo 2026: Ok, Cambio bateria 08/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "07/05/2026",
    "dia": 7,
    "mes": 5,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mayo 2026: Trasladado de parasitologia a bacteriologia 07/05 (quedó desconectado hasta el 13-05, corrigiendo temperatura). Temperatura inestable, equipos médicos en conocimiento (realizan inspección pero no efectuan acciones)",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "07/05/2026",
    "dia": 7,
    "mes": 5,
    "anio": 2026,
    "equipo": "R25",
    "tipo_evento": "🔄 Traslado / Cambio de Estado",
    "descripcion": "Mantención 2026: Instalación 07/05/2026",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "07/05/2026",
    "dia": 7,
    "mes": 5,
    "anio": 2026,
    "equipo": "R24",
    "tipo_evento": "🔄 Traslado / Cambio de Estado",
    "descripcion": "Mantención 2026: Instalación 07/05/2026",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Mayo 2026: Equipo descompuesto. Se desconecta sensor para usar en R24.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Mayo 2026: Equipo descompuesto. Se desconecta sensor para uso en R25",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Mayo 2026: Ok, Puerta de goma suelta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R25",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2026: Se instala sensor 15-05-2026 (ex sensor R4). Ok",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R24",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2026: Se instala sensor 08-05-2026 (ex sensor R5). Ok",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2026",
    "dia": 1,
    "mes": 5,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "23/04/2026",
    "dia": 23,
    "mes": 4,
    "anio": 2026,
    "equipo": "C5",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2026: Revisión por equipos medicos 23/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, T°Inestable, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2026: Ok, T° Alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: OK, T°alta, equipo descompuesto desde 27, sin uso, solicitud equipos medicos",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: OK, T°alta, equipo descompuesto, sin uso, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, Puerta de goma suelta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, T° Baja, Solicitud equipos medicos. Sensor desconectado desde el 18",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, T° Alta, Solicitud equipos medicos. En observación de USO",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Abril 2026: Ok, T°Inestable, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "C6",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2026: Ok, T° Baja 15 y16",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2026",
    "dia": 1,
    "mes": 4,
    "anio": 2026,
    "equipo": "C3",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2026: 05-15 falta registro, sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, T°Inestable, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Marzo 2026: Ok, T° Alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R5",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Marzo 2026: Ok, T° Alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: OK, T°alta, equipo descompuesto, sin uso, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, Puerta de goma suelta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Marzo 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, T° Baja, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R12",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2026",
    "dia": 1,
    "mes": 3,
    "anio": 2026,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2026: Ok, T°Inestable, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "20/02/2026",
    "dia": 20,
    "mes": 2,
    "anio": 2026,
    "equipo": "R13",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Febrero 2026: 20/02 comienza con problemas de temperatura elevada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2026",
    "dia": 1,
    "mes": 2,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Febrero 2026: OK, T°alta, equipo descompuesto, sin uso, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2026",
    "dia": 1,
    "mes": 2,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Febrero 2026: Ok, Puerta de goma suelta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2026",
    "dia": 1,
    "mes": 2,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Febrero 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2026",
    "dia": 1,
    "mes": 2,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Febrero 2026: Ok, T° Baja, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2026: Ok, T°Inestable, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R6",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2026: Ok, T° Alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2026: T°Alta, equipo descompuesto, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2026: Ok, Puerta de goma suelta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R21",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Enero 2026: Falta registro del 5",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R17",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Enero 2026: Ok, revisar periodicidad de mediciones, tiene menos datos de registro",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2026: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R15",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Equipo en desuso desde hace tiempo. Se mantiene creado en el inventario de respaldo en caso de que vuelva a ponerse en servicio.",
    "enlace_ot": "",
    "estado_resultante": "En desuso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "R14",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2026: Ok, T° Baja, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "C5",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2026: Ok, T° Alta, Solicitud equipos medicos.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2026",
    "dia": 1,
    "mes": 1,
    "anio": 2026,
    "equipo": "C4",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Enero 2026: Ok, revisar periodicidad de mediciones, tiene mas datos de registro",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Diciembre 2025: Ok, T°inestable",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Diciembre 2025: OK, T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Diciembre 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "R14",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Diciembre 2025: Ok, T° baja",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "R13",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Diciembre 2025: Ok, T° alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "C5",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Diciembre 2025: Ok, T°Alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "C4",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Diciembre 2025: Ok, corregir tiempo de mediciones",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/12/2025",
    "dia": 1,
    "mes": 12,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Diciembre 2025: Ok, T°Alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "20/11/2025",
    "dia": 20,
    "mes": 11,
    "anio": 2025,
    "equipo": "R14",
    "tipo_evento": "🔄 Traslado / Cambio de Estado",
    "descripcion": "Noviembre 2025: Instalación equipo nuevo Haier Biomedical HYC-509/2025 (reemplaza a EX R14 Mimet KV190W19). Ok, equipo cambiado por uno nuevo 20/11",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "20/11/2025",
    "dia": 20,
    "mes": 11,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🔄 Traslado / Cambio de Estado",
    "descripcion": "Retirado y dado de baja en noviembre 2025 al ser reemplazado por equipo nuevo Haier Biomedical HYC-509/2025 (actual R14).",
    "enlace_ot": "",
    "estado_resultante": "Dado de baja",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Noviembre 2025: Falta registro 1,2 y 5 ;sonda desconectada, T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "R19",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Noviembre 2025: Ok, T° Alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Noviembre 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "R10",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Noviembre 2025: T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "C4",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Noviembre 2025: Falta registro 1-5, registro manual, cambio de sonda por una nueva",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Noviembre 2025: Ok, T°Alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/11/2025",
    "dia": 1,
    "mes": 11,
    "anio": 2025,
    "equipo": "C10",
    "tipo_evento": "🔄 Traslado / Cambio de Estado",
    "descripcion": "Reinstalación de equipo Bosch GSD205005Q (EX C3) como congelador C10 en Inmunoquímica (registro manual).",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Octubre 2025: Ok, T°inestable",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Octubre 2025: Falta registro 3,41 10 al 14, 24 ;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Octubre 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Octubre 2025: T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "C5",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Octubre 2025: Ok, T° Alta, equipo lleno",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/10/2025",
    "dia": 1,
    "mes": 10,
    "anio": 2025,
    "equipo": "C4",
    "tipo_evento": "✅ Revisión / Observación General",
    "descripcion": "Octubre 2025: Falta registro 21-31 , registro manual",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2025",
    "dia": 1,
    "mes": 9,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2025: Ok, T°inestable",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2025",
    "dia": 1,
    "mes": 9,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2025: Falta registro 22, 29 al 31 ;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2025",
    "dia": 1,
    "mes": 9,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2025",
    "dia": 1,
    "mes": 9,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Septiembre 2025: Ok, T° alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/09/2025",
    "dia": 1,
    "mes": 9,
    "anio": 2025,
    "equipo": "C4",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Septiembre 2025: Ok, descongelamiento 22-24",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2025",
    "dia": 1,
    "mes": 8,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Agosto 2025: Falta registro 6 al 13y 20 ;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/08/2025",
    "dia": 1,
    "mes": 8,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Agosto 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2025",
    "dia": 1,
    "mes": 7,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Julio 2025: Falta registro 9,10 y 16;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/07/2025",
    "dia": 1,
    "mes": 7,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Julio 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2025",
    "dia": 1,
    "mes": 6,
    "anio": 2025,
    "equipo": "R2",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Junio 2025: Ok, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2025",
    "dia": 1,
    "mes": 6,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Junio 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/06/2025",
    "dia": 1,
    "mes": 6,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Junio 2025: Falta registro 7,8, ;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2025",
    "dia": 1,
    "mes": 5,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Mayo 2025: Ok, T°inestable, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2025",
    "dia": 1,
    "mes": 5,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2025: Falta registro 14;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2025",
    "dia": 1,
    "mes": 5,
    "anio": 2025,
    "equipo": "R3",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2025: Ok, T° alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2025",
    "dia": 1,
    "mes": 5,
    "anio": 2025,
    "equipo": "R2",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Mayo 2025: Ok, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/05/2025",
    "dia": 1,
    "mes": 5,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Mayo 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/04/2025",
    "dia": 10,
    "mes": 4,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2025: Preventivo Reparativo 10/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "10/04/2025",
    "dia": 10,
    "mes": 4,
    "anio": 2025,
    "equipo": "R2",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2025: Preventivo Reparativo 10/04-29/05",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Abril 2025: Ok, T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2025: Falta registro 2;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "R3",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2025: Ok, T° alta",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "R2",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Abril 2025: Ok, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Abril 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/04/2025",
    "dia": 1,
    "mes": 4,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Abril 2025: Ok, T°baja, equipo descompuesto",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "26/03/2025",
    "dia": 26,
    "mes": 3,
    "anio": 2025,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2025: Preventivo Reparativo 26/03-10/04",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "26/03/2025",
    "dia": 26,
    "mes": 3,
    "anio": 2025,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2025: Preventivo Reparativo 26/03",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "26/03/2025",
    "dia": 26,
    "mes": 3,
    "anio": 2025,
    "equipo": "R10",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2025: Ok, T°alta, visita equipos medicos 26/03",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "03/03/2025",
    "dia": 3,
    "mes": 3,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Mantención 2025: Preventiva: Reparativa 03/03.",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "03/03/2025",
    "dia": 3,
    "mes": 3,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2025: Ok, T°alta, visita equipos medicos 03/03",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Marzo 2025: Ok, T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Marzo 2025: Falta registro 19;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "R3",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Marzo 2025: Ok, equipo descompuesto, sin uso, visita equipos medicos",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "R2",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Marzo 2025: Ok, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Marzo 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/03/2025",
    "dia": 1,
    "mes": 3,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Marzo 2025: Ok, T°baja, equipo descompuesto",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "R7",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Febrero 2025: Ok, T°alta, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Febrero 2025: Falta registro 12,26,27;sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "R3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Febrero 2025: Ok, equipo descompuesto, sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Febrero 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "R10",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Febrero 2025: Ok, T°alta, equipo descompuesto",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Febrero 2025: Ok, T°baja, equipo descompuesto",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/02/2025",
    "dia": 1,
    "mes": 2,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Febrero 2025: Ok, Goma de puerta mala, equipo sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "R4",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2025: Falta registro 1 y 15,sonda desconectada",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "R19",
    "tipo_evento": "🔧 Reparación / Equipos Médicos",
    "descripcion": "Enero 2025: Ok, T°alta, intalación panel de T° nuevo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "R16",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2025: Sensor malo, sin uso",
    "enlace_ot": "",
    "estado_resultante": "En observación",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "R10",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2025: Ok, T°alta, programador de T° malo",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "EX R14",
    "tipo_evento": "🌡️ Alerta Temperatura / Sonda",
    "descripcion": "Enero 2025: Ok, T°baja, problema con sonda",
    "enlace_ot": "",
    "estado_resultante": "",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  },
  {
    "fecha": "01/01/2025",
    "dia": 1,
    "mes": 1,
    "anio": 2025,
    "equipo": "C3",
    "tipo_evento": "🚨 Fallo / Desperfecto",
    "descripcion": "Enero 2025: Ok, Goma de puerta mala, equipo sin uso",
    "enlace_ot": "",
    "estado_resultante": "Descompuesto / Sin uso",
    "responsable": "Histórico Planilla",
    "fecha_registro": "Migración 2025-2026"
  }
];

function getRefriHistorial(equipo) {
  const eqFilter = equipo ? String(equipo).trim() : '';
  const cacheKey = getCacheKey('refri_hist', eqFilter || 'ALL');
  const cached = getCachedJson(cacheKey);
  if (cached && Array.isArray(cached)) return cached;

  const sheet = getSheet(SHEETS.REFRI_BITACORA_REG);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 11).getValues();
  const result = rows
    .filter(function(r) {
      return r[4] && (!eqFilter || String(r[4]).trim() === eqFilter);
    })
    .map(function(r) {
      return {
        fecha: getFechaFromRow(r),
        dia: r[1],
        mes: r[2],
        anio: r[3],
        equipo: String(r[4] || '').trim(),
        tipo_evento: String(r[5] || '').trim(),
        descripcion: String(r[6] || '').trim(),
        enlace_ot: String(r[7] || '').trim(),
        estado_resultante: String(r[8] || '').trim(),
        responsable: String(r[9] || '').trim(),
        fecha_registro: r[10] instanceof Date ? getFechaRegistroFormatted(r[10]) : String(r[10] || '')
      };
    });
  setCachedJson(cacheKey, result, 3600);
  return result;
}

function saveRefriBitacora(data) {
  if (!data || !data.equipo || !data.tipo_evento || !data.descripcion || !data.responsable) {
    return { success: false, error: 'Faltan campos obligatorios en la hoja de vida.' };
  }
  const errFuture = validarFechaNoFutura(data.fecha);
  if (errFuture) return { success: false, error: errFuture };

  if (data.nuevo_estado === 'Dado de baja' && !requireAdminPassword(data)) {
    return { success: false, error: 'Se requiere contraseña de administrador para dar de baja un equipo.' };
  }

  const dedupe = checkSubmissionFingerprint('saveRefriBitacora', data);
  if (dedupe && dedupe.isDuplicate) {
    return { success: true, message: 'Evento registrado en hoja de vida (reintento confirmado).', deduplicated: true };
  }

  const f = parseFecha(data.fecha || getServerTime().dateStr);
  const ts = getFechaRegistroFormatted();
  const respName = resolveNombreResponsable(data.responsable);
  const nuevoEstado = data.nuevo_estado ? String(data.nuevo_estado).trim() : '';

  return withScriptLock(function() {
    let sheet = getSheet(SHEETS.REFRI_BITACORA_REG);
    if (!sheet) {
      sheet = getSpreadsheet().insertSheet(SHEETS.REFRI_BITACORA_REG);
      ensureSheetHeadersAndVisibility(sheet);
    }

    insertRowAtTop(sheet, [
      formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
      sanitizeSheetCell(String(data.equipo).trim()),
      sanitizeSheetCell(String(data.tipo_evento).trim()),
      sanitizeSheetCell(String(data.descripcion).trim()),
      sanitizeSheetCell(String(data.enlace_ot || '').trim()),
      sanitizeSheetCell(nuevoEstado),
      sanitizeSheetCell(respName),
      ts
    ]);

    let updatedCatalog = null;
    if (nuevoEstado) {
      const mSheet = getSheet(SHEETS.REFRI_MASTER);
      if (mSheet && mSheet.getLastRow() > 1) {
        ensureSheetHeadersAndVisibility(mSheet);
        const mRows = mSheet.getDataRange().getValues();
        for (let i = 1; i < mRows.length; i++) {
          if (String(mRows[i][0]).trim() === String(data.equipo).trim()) {
            mSheet.getRange(i + 1, 13).setValue(sanitizeSheetCell(nuevoEstado));
            if (nuevoEstado === 'Dado de baja' || nuevoEstado === 'Descompuesto / Sin uso' || nuevoEstado === 'Apagado / Descongelación' || nuevoEstado === 'En desuso') {
              mSheet.getRange(i + 1, 12).setValue('NO');
            }
            break;
          }
        }
        clearCacheKeys(['maestros_all', 'maestros_all_v4', 'maestros_all_v5', 'maestros_all_v6', 'maestros_all_v7', CACHE_KEY_MAESTROS, 'sugerencias_historicas']);
        updatedCatalog = getRefrigeradores();
      }
    }

    clearCacheKeys([getCacheKey('refri_hist', String(data.equipo).trim()), getCacheKey('refri_hist', 'ALL'), 'sugerencias_historicas']);
    return {
      success: true,
      message: 'Evento registrado en la hoja de vida de ' + data.equipo + '.',
      refrigeradores: updatedCatalog
    };
  });
}

function saveOrUpdateRefriMaestro(data) {
  if (!requireAdminPassword(data)) {
    return { success: false, error: 'Contraseña de administrador incorrecta.' };
  }
  const equipo = String(data.equipo || '').trim();
  if (!equipo) return { success: false, error: 'El código del equipo es obligatorio (ej: R2, C4).' };
  const rawMin = (data.tempMin !== undefined && data.tempMin !== null) ? String(data.tempMin).trim() : '';
  const rawMax = (data.tempMax !== undefined && data.tempMax !== null) ? String(data.tempMax).trim() : '';
  if ((rawMin === '') !== (rawMax === '')) {
    return { success: false, error: 'Debe ingresar T° Min y T° Max, o dejar ambos vacíos si el equipo no tiene rango definido.' };
  }
  let tMin = null;
  let tMax = null;
  if (rawMin !== '' && rawMax !== '') {
    tMin = parseFloat(rawMin);
    tMax = parseFloat(rawMax);
    if (isNaN(tMin) || isNaN(tMax) || tMin >= tMax) {
      return { success: false, error: 'El rango de temperatura es inválido (T° Min debe ser menor que T° Max).' };
    }
  }
  const resp = String(data.responsable || '').trim();
  if (!resp) return { success: false, error: 'Se requiere las iniciales del responsable.' };

  return withScriptLock(function() {
    const ss = getSpreadsheet();
    let mSheet = getSheet(SHEETS.REFRI_MASTER);
    if (!mSheet) mSheet = ss.insertSheet(SHEETS.REFRI_MASTER);
    ensureSheetHeadersAndVisibility(mSheet);

    let bSheet = getSheet(SHEETS.REFRI_BITACORA_REG);
    if (!bSheet) bSheet = ss.insertSheet(SHEETS.REFRI_BITACORA_REG);
    ensureSheetHeadersAndVisibility(bSheet);

    const rows = mSheet.getDataRange().getValues();
    let rowIndex = -1;
    let oldObj = null;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).trim().toLowerCase() === equipo.toLowerCase()) {
        rowIndex = i + 1;
        oldObj = {
          equipo: String(rows[i][0] || '').trim(),
          tipo: String(rows[i][1] || '').trim(),
          tempMin: (rows[i][2] !== '' && rows[i][2] !== null && rows[i][2] !== undefined && !isNaN(parseFloat(rows[i][2]))) ? parseFloat(rows[i][2]) : null,
          tempMax: (rows[i][3] !== '' && rows[i][3] !== null && rows[i][3] !== undefined && !isNaN(parseFloat(rows[i][3]))) ? parseFloat(rows[i][3]) : null,
          marca: String(rows[i][4] || '').trim(),
          modelo: String(rows[i][5] || '').trim(),
          serie: String(rows[i][6] || '').trim(),
          inventario: String(rows[i][7] || '').trim(),
          puerta: String(rows[i][8] || '').trim(),
          ubicacion: String(rows[i][9] || '').trim(),
          receptor: String(rows[i][10] || '').trim(),
          exigeManual: String(rows[i][11] || '').trim().toUpperCase(),
          estado: String(rows[i][12] || 'Operativo').trim(),
          comentario: String(rows[i][13] || '').trim()
        };
        break;
      }
    }

    const rowData = [
      sanitizeSheetCell(equipo),
      sanitizeSheetCell(data.tipo || 'Refrigerador'),
      tMin !== null ? tMin : '',
      tMax !== null ? tMax : '',
      sanitizeSheetCell(data.marca || ''),
      sanitizeSheetCell(data.modelo || ''),
      sanitizeSheetCell(data.serie || ''),
      sanitizeSheetCell(data.inventario || 'Sin número'),
      sanitizeSheetCell(data.puerta || ''),
      sanitizeSheetCell(data.ubicacion || ''),
      sanitizeSheetCell(data.receptor || 'Manual'),
      String(data.exigeManual || 'NO').trim().toUpperCase() === 'SI' ? 'SI' : 'NO',
      sanitizeSheetCell(data.estado || 'Operativo'),
      sanitizeSheetCell(data.comentario || '')
    ];

    const f = parseFecha(getServerTime().dateStr);
    const ts = getFechaRegistroFormatted();
    const respName = resolveNombreResponsable(resp);

    if (rowIndex !== -1) {
      mSheet.getRange(rowIndex, 1, 1, 14).setValues([rowData]);
      const diffs = [];
      if (oldObj.estado !== rowData[12]) diffs.push('Estado: ' + oldObj.estado + ' -> ' + rowData[12]);
      if (oldObj.ubicacion !== rowData[9]) diffs.push('Ubicación: ' + (oldObj.ubicacion || '-') + ' -> ' + rowData[9]);
      if (oldObj.puerta !== rowData[8]) diffs.push('Puerta: ' + (oldObj.puerta || '-') + ' -> ' + rowData[8]);
      if (oldObj.receptor !== rowData[10]) diffs.push('Receptor: ' + (oldObj.receptor || '-') + ' -> ' + rowData[10]);
      if (oldObj.exigeManual !== rowData[11]) diffs.push('Temp. Manual: ' + oldObj.exigeManual + ' -> ' + rowData[11]);
      if (oldObj.tempMin !== tMin || oldObj.tempMax !== tMax) diffs.push('Rango: ' + formatRefriRangeBackend(oldObj) + ' -> ' + formatRefriRangeBackend({ tempMin: tMin, tempMax: tMax }));
      if (oldObj.serie !== rowData[6]) diffs.push('Serie: ' + (oldObj.serie || '-') + ' -> ' + rowData[6]);
      if (oldObj.inventario !== rowData[7]) diffs.push('Inv: ' + (oldObj.inventario || '-') + ' -> ' + rowData[7]);

      const descAudit = diffs.length > 0 ? ('Actualización de Ficha Técnica: ' + diffs.join(' | ')) : 'Actualización de parámetros en Ficha Técnica';
      insertRowAtTop(bSheet, [
        formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
        sanitizeSheetCell(equipo),
        '🔄 Traslado / Cambio de Estado',
        sanitizeSheetCell(descAudit),
        '',
        sanitizeSheetCell(data.estado || 'Operativo'),
        sanitizeSheetCell(respName),
        ts
      ]);
    } else {
      mSheet.appendRow(rowData);
      const lSheet = getSheet(SHEETS.REFRI_LIMP_MASTER);
      if (lSheet && rowData[12] !== 'Dado de baja') {
        lSheet.appendRow([sanitizeSheetCell(equipo)]);
      }
      insertRowAtTop(bSheet, [
        formatFechaDDMMYYYY(f), f.dia, f.mes, f.anio,
        sanitizeSheetCell(equipo),
        '🔄 Traslado / Cambio de Estado',
        sanitizeSheetCell('Alta de nuevo equipo en inventario: ' + (data.marca || '') + ' ' + (data.modelo || '') + ' (' + (data.ubicacion || '') + ', ' + formatRefriRangeBackend({ tempMin: tMin, tempMax: tMax }) + ').'),
        '',
        sanitizeSheetCell(data.estado || 'Operativo'),
        sanitizeSheetCell(respName),
        ts
      ]);
    }

    clearCacheKeys(['maestros_all', 'maestros_all_v4', 'maestros_all_v5', 'maestros_all_v6', 'maestros_all_v7', CACHE_KEY_MAESTROS, 'sugerencias_historicas', getCacheKey('refri_hist', equipo), getCacheKey('refri_hist', 'ALL')]);
    return {
      success: true,
      message: rowIndex !== -1 ? ('Ficha de ' + equipo + ' actualizada.') : ('Equipo ' + equipo + ' agregado al inventario.'),
      refrigeradores: getRefrigeradores()
    };
  });
}

function seedInventarioYBitacoraRefrigeradores() {
  return withScriptLock(function() {
    const ss = getSpreadsheet();
    let mSheet = getSheet(SHEETS.REFRI_MASTER);
    if (!mSheet) mSheet = ss.insertSheet(SHEETS.REFRI_MASTER);
    ensureSheetHeadersAndVisibility(mSheet);

    const masterRows = DEFAULT_REFRIGERADORES_MASTER.map(function(r) {
      return [
        sanitizeSheetCell(r.equipo),
        sanitizeSheetCell(r.tipo),
        (r.tempMin !== null && r.tempMin !== undefined && r.tempMin !== '') ? r.tempMin : '',
        (r.tempMax !== null && r.tempMax !== undefined && r.tempMax !== '') ? r.tempMax : '',
        sanitizeSheetCell(r.marca || ''),
        sanitizeSheetCell(r.modelo || ''),
        sanitizeSheetCell(r.serie || ''),
        sanitizeSheetCell(r.inventario || 'Sin número'),
        sanitizeSheetCell(r.puerta || ''),
        sanitizeSheetCell(r.ubicacion || ''),
        sanitizeSheetCell(r.receptor || 'Manual'),
        sanitizeSheetCell(r.exigeManual || 'NO'),
        sanitizeSheetCell(r.estado || 'Operativo'),
        sanitizeSheetCell(r.comentario || '')
      ];
    });
    if (mSheet.getLastRow() > 1) mSheet.deleteRows(2, mSheet.getLastRow() - 1);
    mSheet.getRange(2, 1, masterRows.length, 14).setValues(masterRows);

    let lSheet = getSheet(SHEETS.REFRI_LIMP_MASTER);
    if (!lSheet) lSheet = ss.insertSheet(SHEETS.REFRI_LIMP_MASTER);
    ensureSheetHeadersAndVisibility(lSheet);
    const activeCodes = DEFAULT_REFRIGERADORES_MASTER.filter(function(r) { return r.estado !== 'Dado de baja'; }).map(function(r) { return [r.equipo]; });
    if (lSheet.getLastRow() > 1) lSheet.deleteRows(2, lSheet.getLastRow() - 1);
    lSheet.getRange(2, 1, activeCodes.length, 1).setValues(activeCodes);

    let bSheet = getSheet(SHEETS.REFRI_BITACORA_REG);
    if (!bSheet) bSheet = ss.insertSheet(SHEETS.REFRI_BITACORA_REG);
    ensureSheetHeadersAndVisibility(bSheet);
    let insertedEvents = 0;
    if (bSheet.getLastRow() <= 1) {
      const bitRows = DEFAULT_REFRI_BITACORA_2025_2026.map(function(ev) {
        return [
          ev.fecha, ev.dia, ev.mes, ev.anio,
          sanitizeSheetCell(ev.equipo),
          sanitizeSheetCell(ev.tipo_evento),
          sanitizeSheetCell(ev.descripcion),
          sanitizeSheetCell(ev.enlace_ot || ''),
          sanitizeSheetCell(ev.estado_resultante || ''),
          sanitizeSheetCell(ev.responsable || 'Histórico Planilla'),
          sanitizeSheetCell(ev.fecha_registro || 'Migración 2025-2026')
        ];
      });
      bSheet.getRange(2, 1, bitRows.length, 11).setValues(bitRows);
      insertedEvents = bitRows.length;
    }

    clearAllCaches();
    return {
      success: true,
      message: 'Seed completado: ' + masterRows.length + ' equipos en Maestro Refrigeradores, ' + activeCodes.length + ' activos en Limpieza y ' + insertedEvents + ' eventos históricos (2025-2026) insertados.'
    };
  });
}
