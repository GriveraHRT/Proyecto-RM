// ============================================================
// PROYECTO RM — Catálogo Maestro Unificado de Equipos
// Áreas: Hematología & Coagulación | Técnicas Especiales & Fertilidad
// Compatible con navegadores institucionales (sin ?. ni ??)
// ============================================================

(function(global) {
  'use strict';

  var DXH900_PAUTAS = [
    {
      frecuencia: 'Diaria',
      displayFreq: 'Diaria',
      modo: 'agrupado',
      premarcado: true,
      alertaDias: null,
      items: [
        { id: 'd1', nombre: 'Shutdown (30 min)' },
        { id: 'd2', nombre: 'Chequeos diarios (Control diario)' },
        { id: 'd3', nombre: 'Procesar Latron y CCI' }
      ]
    },
    {
      frecuencia: 'Semanal',
      displayFreq: 'Semanal',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 7,
      items: [
        { id: 'w1', nombre: 'Limpieza cámaras de mezcla (AMTC)' },
        { id: 'w2', nombre: 'Limpieza externa VFM (BSV)' },
        { id: 'w3', nombre: 'Limpieza punta de aspiración y copa de lavado' },
        { id: 'w4', nombre: 'Limpieza MTM' },
        { id: 'w5', nombre: 'Limpieza de los sensores Ópticos' },
        { id: 'w6', nombre: 'Limpieza de escáner códigos de barras interno (3) y externo (1)' },
        { id: 'w7', nombre: 'Limpieza de los filtros del Compresor' }
      ]
    },
    {
      frecuencia: 'Según sea necesario',
      displayFreq: 'Según sea necesario',
      modo: 'individual',
      premarcado: false,
      alertaDias: null,
      items: [
        { id: 'n1', nombre: 'Limpieza "Aperturas CBC" (20 ml Cloro diluido 1/2)' },
        { id: 'n2', nombre: 'Limpieza del colector de vacío' }
      ]
    }
  ];

  var STARRSED_PAUTAS = [
    {
      frecuencia: 'Diaria',
      displayFreq: 'Diaria',
      modo: 'agrupado',
      premarcado: true,
      alertaDias: null,
      items: [
        { id: 'd1', nombre: 'Limpieza de Superficies' },
        { id: 'd2', nombre: 'Cebado (Prime all units)' },
        { id: 'd3', nombre: 'Lavado diario "End-of-day"' }
      ]
    },
    {
      frecuencia: 'Semanal',
      displayFreq: 'Semanal',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 7,
      items: [
        { id: 'w1', nombre: 'Chequeo de sensores' },
        { id: 'w2', nombre: 'Limpieza de boquilla de llenado' },
        { id: 'w3', nombre: 'Limpieza de separador' }
      ]
    },
    {
      frecuencia: 'Quincenal',
      displayFreq: 'Quincenal',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 15,
      items: [
        { id: 'q1', nombre: 'Fill and clean (según necesidad)' }
      ]
    },
    {
      frecuencia: 'Según sea necesario',
      displayFreq: 'Según sea necesario',
      modo: 'individual',
      premarcado: false,
      alertaDias: null,
      items: [
        { id: 'n1', nombre: 'Mantención Programada' }
      ]
    }
  ];

  var STARMAX3_NOTA = '<strong>Recordar:</strong><br>• Solución descontaminante: <strong>300 µL cloro + 3600 µL agua</strong>.<br>• Pocillos medición: <strong>tórula con alcohol isopropílico</strong> (utilizar una tórula para 2 pocillos).';

  var STARMAX3_PAUTAS = [
    {
      frecuencia: 'Diaria',
      displayFreq: 'Diaria',
      modo: 'agrupado',
      premarcado: true,
      alertaDias: null,
      items: [
        { id: 'd1', nombre: 'Limpieza aguja perforación (10 minutos)' }
      ]
    },
    {
      frecuencia: 'Semanal',
      displayFreq: 'Semanal',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 7,
      items: [
        { id: 'w1', nombre: 'Apagar equipo' },
        { id: 'w2', nombre: 'Limpieza aguja perforación (10 minutos)' },
        { id: 'w3', nombre: 'Limpieza estación de lavado 10 min (solución descontaminante)' },
        { id: 'w4', nombre: 'Realizar purga de las 3 agujas' },
        { id: 'w5', nombre: 'Limpiar cajones y bloque de medición' },
        { id: 'w6', nombre: 'Limpiar pocillos de medición' }
      ]
    }
  ];

  var MICROSCOPIO_PAUTAS = [
    {
      frecuencia: 'Diaria',
      displayFreq: 'Diaria',
      modo: 'agrupado',
      premarcado: true,
      alertaDias: null,
      items: [
        { id: 'd1', nombre: 'Limpieza de objetivos' },
        { id: 'd2', nombre: 'Limpieza de oculares' },
        { id: 'd3', nombre: 'Limpieza de platina' },
        { id: 'd4', nombre: 'Limpieza de superficie' }
      ]
    },
    {
      frecuencia: 'Anual / Servicio Técnico',
      displayFreq: 'Anual / Servicio Técnico',
      modo: 'individual',
      premarcado: false,
      alertaDias: null,
      items: [
        { id: 'a1', nombre: 'Mantención anual' },
        { id: 'a2', nombre: 'Reparación' }
      ]
    }
  ];

  var ALEGRIA_PAUTAS = [
    {
      frecuencia: 'Diaria',
      displayFreq: 'Diaria',
      modo: 'agrupado',
      premarcado: true,
      alertaDias: null,
      items: [
        { id: 'd1', nombre: 'Limpieza de cabezal de la pipeta' },
        { id: 'd2', nombre: 'Chequeo de contenedores' }
      ]
    },
    {
      frecuencia: 'Semanal',
      displayFreq: 'Semanal',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 7,
      items: [
        { id: 'w1', nombre: 'Desinfección de área de proceso de muestras con alcohol 70%' },
        { id: 'w2', nombre: 'Lavado de contenedores con agua destilada' }
      ]
    },
    {
      frecuencia: 'Mensual',
      displayFreq: 'Mensual',
      modo: 'agrupado',
      premarcado: false,
      alertaDias: 31,
      items: [
        { id: 'm1', nombre: 'Lavado con hipoclorito al 3%' }
      ]
    },
    {
      frecuencia: 'Servicio Técnico',
      displayFreq: 'Servicio Técnico',
      modo: 'individual',
      premarcado: false,
      alertaDias: null,
      items: [
        { id: 'st1', nombre: 'Mantención preventiva' },
        { id: 'st2', nombre: 'Reparación' }
      ]
    }
  ];

  function clonePautas(pautas) {
    return JSON.parse(JSON.stringify(pautas));
  }

  var EQUIPOS_MANTENCION_CATALOG = [
    // ── ÁREA: HEMATOLOGÍA Y COAGULACIÓN (22 equipos) ─────────
    {
      id: 'dxh900-1',
      nombre: 'DxH-900 1',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.DXH900.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(DXH900_PAUTAS)
    },
    {
      id: 'dxh900-2',
      nombre: 'DxH-900 2',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.DXH900.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(DXH900_PAUTAS)
    },
    {
      id: 'dxh900-urgencias',
      nombre: 'DxH 900 Urgencias',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.DXH900.AH.HRT.APL.E1',
      regimen: '24_7',
      notifKey: 'dxh900MantUrg',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: '<strong>Equipo Urgencias (24/7):</strong> Exigible todos los días, incluidos fines de semana y feriados.',
      campoExtra: null,
      pautas: clonePautas(DXH900_PAUTAS)
    },
    {
      id: 'sms',
      nombre: 'SMS',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.SMS.AH.HRT.APL.E3',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Shutdown' },
            { id: 'd2', nombre: 'Chequeos diarios' },
            { id: 'd3', nombre: 'Limpiar los baños y la bandeja del módulo de tinción (Diario o según sea necesario)' }
          ]
        },
        {
          frecuencia: 'Semanal',
          displayFreq: 'Semanal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 7,
          items: [
            { id: 'w1', nombre: 'Limpieza de las cestas' },
            { id: 'w2', nombre: 'Limpiar agujas de llenado del Módulo de tinción, agujas de vaciado y agujas de detección de nivel' },
            { id: 'w3', nombre: 'Limpieza del MTM' },
            { id: 'w4', nombre: 'Limpieza de la aguja de Aspiración' },
            { id: 'w5', nombre: 'Limpieza de la aguja de dispensado' },
            { id: 'w6', nombre: 'Limpieza de los sensores ópticos del MTM' },
            { id: 'w7', nombre: 'Limpieza del lector de código de barras del MTM' },
            { id: 'w8', nombre: 'Vacíe el recipiente de portaobjetos rotos' }
          ]
        },
        {
          frecuencia: 'Mensual',
          displayFreq: 'Mensual',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 31,
          items: [
            { id: 'm1', nombre: 'Limpieza del conducto de Portaobjetos' }
          ]
        }
      ]
    },
    {
      id: 'starrsed-1',
      nombre: 'Starrsed Autocompact 1',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.USAC.AH.HRT.APL.E3',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(STARRSED_PAUTAS)
    },
    {
      id: 'starrsed-2',
      nombre: 'Starrsed Autocompact 2',
      area: 'hematologia',
      subgrupo: 'Analizadores Hematológicos',
      codigoDoc: 'IT.USAC.AH.HRT.APL.E3',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(STARRSED_PAUTAS)
    },
    {
      id: 'starmax3-1',
      nombre: 'STA R Max 3 - 1',
      area: 'hematologia',
      subgrupo: 'Coagulación',
      codigoDoc: 'IT.USTARM3.AH.HRT.APL.E1',
      regimen: '24_7',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: STARMAX3_NOTA,
      campoExtra: null,
      pautas: clonePautas(STARMAX3_PAUTAS)
    },
    {
      id: 'starmax3-2',
      nombre: 'STA R Max 3 - 2',
      area: 'hematologia',
      subgrupo: 'Coagulación',
      codigoDoc: 'IT.USTARM3.AH.HRT.APL.E1',
      regimen: '24_7',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: STARMAX3_NOTA,
      campoExtra: null,
      pautas: clonePautas(STARMAX3_PAUTAS)
    },
    {
      id: 'teg',
      nombre: 'Tromboelastograma (TEG)',
      area: 'hematologia',
      subgrupo: 'Coagulación',
      codigoDoc: 'IT.TEG.A.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza de Superficies' }
          ]
        }
      ]
    },
    {
      id: 'haema-t4',
      nombre: 'Canal Controlado Haema T4',
      area: 'hematologia',
      subgrupo: 'Coagulación',
      codigoDoc: 'Canal Controlado Haema T4',
      regimen: 'sin_alerta',
      notifKey: null,
      permiteSinUso: false,
      modoEspecial: 'canales_haema',
      notaTecnica: '<strong>Control de Canales Haema T4:</strong> Seleccione la hora del control y los canales controlados (sin alertas automáticas).',
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Control Canal',
          displayFreq: 'Control Canal',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'c1', nombre: 'Canal 1' },
            { id: 'c2', nombre: 'Canal 2' },
            { id: 'c3', nombre: 'Canal 3' },
            { id: 'c4', nombre: 'Canal 4' }
          ]
        }
      ]
    },
    {
      id: 'tromboagregometro',
      nombre: 'Tromboagregómetro (TA)',
      area: 'hematologia',
      subgrupo: 'Coagulación',
      codigoDoc: 'IT.TA.A.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza de Superficies' }
          ]
        }
      ]
    },
    {
      id: 'roller-srt9',
      nombre: 'Roller Mixers SRT9',
      area: 'hematologia',
      subgrupo: 'Equipos de Apoyo y Tinciones',
      codigoDoc: 'IT.URMSRT9.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: 'serie',
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Desenchufado' },
            { id: 'd2', nombre: 'Limpieza de Superficies' }
          ]
        },
        {
          frecuencia: 'Semanal',
          displayFreq: 'Semanal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 7,
          items: [
            { id: 'w1', nombre: 'Limpieza con detergente' }
          ]
        },
        {
          frecuencia: 'Según sea necesario',
          displayFreq: 'Según sea necesario',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'n1', nombre: 'Mantención Programada' }
          ]
        }
      ]
    },
    {
      id: 'bano-termorregulado',
      nombre: 'Baño Termorregulado',
      area: 'hematologia',
      subgrupo: 'Equipos de Apoyo y Tinciones',
      codigoDoc: 'Registro Mantención Baño Termorregulado',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Revisar nivel agua' },
            { id: 'd2', nombre: 'Limpieza de superficies' }
          ]
        },
        {
          frecuencia: 'Semanal',
          displayFreq: 'Semanal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 7,
          items: [
            { id: 'w1', nombre: 'Cambiar el agua' },
            { id: 'w2', nombre: 'Limpiar la bañera' }
          ]
        }
      ]
    },
    {
      id: 'tinciones-manuales',
      nombre: 'Cambio Tinciones Manuales',
      area: 'hematologia',
      subgrupo: 'Equipos de Apoyo y Tinciones',
      codigoDoc: 'R.CTM.AH.HRT.APL.E2',
      regimen: 'sin_alerta',
      notifKey: null,
      permiteSinUso: false,
      modoEspecial: 'checklist_individual',
      notaTecnica: '<strong>Registro ágil:</strong> Las acciones diarias habituales vienen pre-marcadas. Agregue o desmarque reactivos según el recambio realizado hoy.',
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Registro Tinción',
          displayFreq: 'Acciones de Tinciones Manuales',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'tm1', nombre: '1.- Metanol', premarcadoItem: true, grupoVisual: 'diario' },
            { id: 'tm2', nombre: '4.- Buffer', premarcadoItem: true, grupoVisual: 'diario' },
            { id: 'tm3', nombre: 'Cambio de depósito absorbente de tinciones', premarcadoItem: true, grupoVisual: 'diario' },
            { id: 'tm4', nombre: 'Eliminación de desecho en contenedor', premarcadoItem: true, grupoVisual: 'diario' },
            { id: 'tm5', nombre: 'Limpieza con Cloro de receptáculos', premarcadoItem: true, grupoVisual: 'diario' },
            { id: 'tm6', nombre: '2.- Reactivo 2 (color rojo)', premarcadoItem: false, grupoVisual: 'adicional' },
            { id: 'tm7', nombre: '3.- Reactivo 3 (color azul)', premarcadoItem: false, grupoVisual: 'adicional' },
            { id: 'tm8', nombre: 'Preparación de buffer', premarcadoItem: false, grupoVisual: 'adicional' }
          ]
        }
      ]
    },
    {
      id: 'microscopio-1',
      nombre: 'Microscopio 1: OLYMPUS CX 31',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-2',
      nombre: 'Microscopio 2: OLYMPUS CX 41',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-3',
      nombre: 'Microscopio 3: OLYMPUS CX 31',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-4',
      nombre: 'Microscopio 4: OLYMPUS CX 41',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-5',
      nombre: 'Microscopio 5: OLYMPUS CX 41',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-6',
      nombre: 'Microscopio 6: OLYMPUS CX 41',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-7',
      nombre: 'Microscopio 7: OLYMPUS BX43',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },
    {
      id: 'microscopio-8',
      nombre: 'Microscopio 8: LEICA DM2000',
      area: 'hematologia',
      subgrupo: 'Microscopios',
      codigoDoc: 'IT.GUM.AMB.HRT.APL.E4',
      regimen: 'habil',
      notifKey: 'hematologia',
      permiteSinUso: true,
      modoEspecial: 'lote_microscopios',
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(MICROSCOPIO_PAUTAS)
    },

    // ── ÁREA: TÉCNICAS ESPECIALES Y FERTILIDAD (8 equipos) ───
    {
      id: 'facscanto-ii',
      nombre: 'Citómetro BD FACSCanto II',
      area: 'tec-especiales',
      subgrupo: 'Citometría de Flujo',
      codigoDoc: 'IT.UCFBDFII.AH.HRT.APL.E2',
      regimen: 'mar_mie_habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: '<strong>Régimen de Uso:</strong> Mantención diaria obligatoria <strong>Martes y Miércoles hábiles</strong> (opcional el resto de los días). Alerta Quincenal (Long clean) y Mensual (Filtro waste).',
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Fluidics Startup' },
            { id: 'd2', nombre: 'Verificar-purgar fluidos/filtros' },
            { id: 'd3', nombre: 'Contrad 1/5 adquirir 1 min' },
            { id: 'd4', nombre: 'Contrad 1/5 5 "clean flow cells"' },
            { id: 'd5', nombre: 'Incubar 15 min Contrad' },
            { id: 'd6', nombre: 'Agua adquirir 1 min' },
            { id: 'd7', nombre: 'Agua 5 "clean flow cells"' },
            { id: 'd8', nombre: 'Bubble filter de gas flow cell' },
            { id: 'd9', nombre: 'Agua adquirir 10 minutos' },
            { id: 'd10', nombre: 'Performance Check CS&T' },
            { id: 'd11', nombre: 'Cytometer setup' },
            { id: 'd12', nombre: 'Lavado 5 min. Cloro / 5 min H2O' },
            { id: 'd13', nombre: 'Fluidics Shutdown' }
          ]
        },
        {
          frecuencia: 'Quincenal',
          displayFreq: 'Quincenal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 15,
          items: [
            { id: 'q1', nombre: 'Long clean' }
          ]
        },
        {
          frecuencia: 'Mensual',
          displayFreq: 'Mensual',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 31,
          items: [
            { id: 'm1', nombre: 'Cambiar filtro del waste' }
          ]
        },
        {
          frecuencia: 'Servicio Técnico',
          displayFreq: 'Servicio Técnico',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'st1', nombre: 'Mantención preventiva' },
            { id: 'st2', nombre: 'Reparación' }
          ]
        }
      ]
    },
    {
      id: 'alegria-1',
      nombre: 'Alegria 1',
      area: 'tec-especiales',
      subgrupo: 'Autoinmunidad y Proteínas',
      codigoDoc: 'IT.UEH.AICSI.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(ALEGRIA_PAUTAS)
    },
    {
      id: 'alegria-2',
      nombre: 'Alegria 2',
      area: 'tec-especiales',
      subgrupo: 'Autoinmunidad y Proteínas',
      codigoDoc: 'IT.UEH.AICSI.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: clonePautas(ALEGRIA_PAUTAS)
    },
    {
      id: 'hydrasys-2',
      nombre: 'Hydrasys 2',
      area: 'tec-especiales',
      subgrupo: 'Autoinmunidad y Proteínas',
      codigoDoc: 'IT.UEH.AICSI.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza de superficie externa' },
            { id: 'd2', nombre: 'Limpieza de superficie gel' }
          ]
        },
        {
          frecuencia: 'Semanal',
          displayFreq: 'Semanal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 7,
          items: [
            { id: 'w1', nombre: 'Limpieza de cubeta' }
          ]
        },
        {
          frecuencia: 'Servicio Técnico',
          displayFreq: 'Servicio Técnico',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'st1', nombre: 'Mantención preventiva' },
            { id: 'st2', nombre: 'Reparación' }
          ]
        }
      ]
    },
    {
      id: 'ipro',
      nombre: 'iPro',
      area: 'tec-especiales',
      subgrupo: 'Autoinmunidad y Proteínas',
      codigoDoc: 'IT.UEH.AICSI.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: null,
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Preparación de PBS (si es necesario)' },
            { id: 'd2', nombre: 'Cebado inicial del circuito (antes de iniciar la sesión)' },
            { id: 'd3', nombre: 'Lavado al finalizar la sesión (automático)' },
            { id: 'd4', nombre: 'Eliminación de residuos' }
          ]
        },
        {
          frecuencia: 'Semanal',
          displayFreq: 'Semanal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 7,
          items: [
            { id: 'w1', nombre: 'Limpieza externa de agujas (con alcohol 70%)' },
            { id: 'w2', nombre: 'Limpieza externa del instrumento' },
            { id: 'w3', nombre: 'Lavado de contenedores solución de lavado, PBS y desechos' }
          ]
        },
        {
          frecuencia: 'Mensual',
          displayFreq: 'Mensual',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: 31,
          items: [
            { id: 'm1', nombre: 'Limpieza de filtro de contenedores' },
            { id: 'm2', nombre: 'Limpieza interna de agujas con Hipoclorito al 1,5%' }
          ]
        },
        {
          frecuencia: 'Servicio Técnico',
          displayFreq: 'Servicio Técnico',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'st1', nombre: 'Mantención preventiva' },
            { id: 'st2', nombre: 'Mantención correctiva' }
          ]
        }
      ]
    },
    {
      id: 'binder-bd23',
      nombre: 'Estufa Incubación Binder BD/23',
      area: 'tec-especiales',
      subgrupo: 'Fertilidad',
      codigoDoc: 'R.MEIBD/23.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: 'se_soluciona',
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza externa' },
            { id: 'd2', nombre: 'Limpieza interna' },
            { id: 'd3', nombre: 'Limpieza rejillas' },
            { id: 'd4', nombre: 'Limpieza puerta de cristal' }
          ]
        },
        {
          frecuencia: 'Servicio Técnico',
          displayFreq: 'Servicio Técnico',
          modo: 'individual',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'st1', nombre: 'Mantención preventiva' },
            { id: 'st2', nombre: 'Reparación' }
          ]
        }
      ]
    },
    {
      id: 'gabinete-bh2004',
      nombre: 'Gabinete Bioseguridad BH-2004',
      area: 'tec-especiales',
      subgrupo: 'Fertilidad',
      codigoDoc: 'R.MGBBH-2004.AH.HRT.APL.E1',
      regimen: 'sin_alerta',
      notifKey: null,
      permiteSinUso: false,
      modoEspecial: null,
      notaTecnica: '<strong>Según uso:</strong> Este equipo no genera alertas de días faltantes (se registra únicamente los días que se utiliza).',
      campoExtra: 'se_soluciona',
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza externa' },
            { id: 'd2', nombre: 'Limpieza interna' }
          ]
        },
        {
          frecuencia: 'Quincenal',
          displayFreq: 'Quincenal',
          modo: 'agrupado',
          premarcado: false,
          alertaDias: null,
          items: [
            { id: 'q1', nombre: 'Limpieza quincenal' }
          ]
        }
      ]
    },
    {
      id: 'placa-t47',
      nombre: 'Placa Térmica T47',
      area: 'tec-especiales',
      subgrupo: 'Fertilidad',
      codigoDoc: 'R.MPT47.AH.HRT.APL.E1',
      regimen: 'habil',
      notifKey: 'tecEspeciales',
      permiteSinUso: true,
      modoEspecial: null,
      notaTecnica: null,
      campoExtra: 'se_soluciona',
      pautas: [
        {
          frecuencia: 'Diaria',
          displayFreq: 'Diaria',
          modo: 'agrupado',
          premarcado: true,
          alertaDias: null,
          items: [
            { id: 'd1', nombre: 'Limpieza de superficie' },
            { id: 'd2', nombre: 'Eliminación de huellas dactilares o manchas de aceite' }
          ]
        }
      ]
    }
  ];

  function getEquiposByArea(area) {
    return EQUIPOS_MANTENCION_CATALOG.filter(function(eq) {
      return eq.area === area;
    });
  }

  function findEquipoMantencion(idOrName, area) {
    if (!idOrName) return null;
    var needle = String(idOrName).trim().toLowerCase();
    for (var i = 0; i < EQUIPOS_MANTENCION_CATALOG.length; i++) {
      var eq = EQUIPOS_MANTENCION_CATALOG[i];
      if (area && eq.area !== area) continue;
      if (eq.id.toLowerCase() === needle || eq.nombre.toLowerCase() === needle) {
        return eq;
      }
    }
    return null;
  }

  function getSubgruposByArea(area) {
    var seen = {};
    var res = [];
    EQUIPOS_MANTENCION_CATALOG.forEach(function(eq) {
      if (eq.area === area && !seen[eq.subgrupo]) {
        seen[eq.subgrupo] = true;
        res.push(eq.subgrupo);
      }
    });
    return res;
  }

  function esDiaExigibleEquipo(eqOrRegimen, dateObj, esDiaHabil) {
    var regimen = typeof eqOrRegimen === 'string' ? eqOrRegimen : (eqOrRegimen && eqOrRegimen.regimen ? eqOrRegimen.regimen : 'habil');
    if (regimen === '24_7') return true;
    if (regimen === 'sin_alerta') return false;
    if (regimen === 'mar_mie_habil') {
      if (!esDiaHabil || !dateObj) return false;
      var dow = dateObj.getDay();
      return dow === 2 || dow === 3; // 2=Martes, 3=Miércoles
    }
    // 'habil'
    return !!esDiaHabil;
  }

  global.EQUIPOS_MANTENCION_CATALOG = EQUIPOS_MANTENCION_CATALOG;
  global.getEquiposByArea = getEquiposByArea;
  global.findEquipoMantencion = findEquipoMantencion;
  global.getSubgruposByArea = getSubgruposByArea;
  global.esDiaExigibleEquipo = esDiaExigibleEquipo;

  // ============================================================
  // CATÁLOGO DE REFRIGERADORES Y CONGELADORES (R1-R25, C1-C10 + Bajas)
  // Historial migrado: SOLO 2025 y 2026
  // ============================================================
  var REFRI_ESTADOS_OPERATIVOS = [
    'Operativo',
    'En observación',
    'Apagado / Descongelación',
    'En desuso',
    'Descompuesto / Sin uso',
    'Dado de baja'
  ];

  var REFRI_TIPOS_EVENTO = [
    '🚨 Fallo / Desperfecto',
    '🌡️ Alerta Temperatura / Sonda',
    '🔋 Cambio de Batería Sensor',
    '🛠️ Mantención Preventiva ST',
    '🔧 Reparación / Equipos Médicos',
    '🔄 Traslado / Cambio de Estado',
    '✅ Revisión / Observación General'
  ];

  var DEFAULT_REFRIGERADORES_CATALOG = [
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

  var DEFAULT_REFRI_BITACORA_2025_2026 = [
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

  function esRefriExigibleManual(r) {
    if (!r) return false;
    var estado = String(r.estado || 'Operativo').trim();
    if (estado === 'Dado de baja' || estado === 'Descompuesto / Sin uso' || estado === 'Apagado / Descongelación' || estado === 'En desuso') {
      return false;
    }
    var ex = String(r.exigeManual || '').trim().toUpperCase();
    if (ex === 'NO') return false;
    if (ex === 'SI') return true;
    // Retrocompatibilidad con filas legadas de 4 columnas
    return !r.marca && !r.ubicacion;
  }

  function findRefrigerador(code, list) {
    if (!code) return null;
    var needle = String(code).trim().replace(/[,*]/g, '').toLowerCase();
    var arr = Array.isArray(list) ? list : DEFAULT_REFRIGERADORES_CATALOG;
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item) continue;
      var eq = String(item.equipo || item).trim().toLowerCase();
      if (eq === needle) return item;
    }
    return null;
  }

  global.REFRI_ESTADOS_OPERATIVOS = REFRI_ESTADOS_OPERATIVOS;
  global.REFRI_TIPOS_EVENTO = REFRI_TIPOS_EVENTO;
  global.DEFAULT_REFRIGERADORES_CATALOG = DEFAULT_REFRIGERADORES_CATALOG;
  global.DEFAULT_REFRI_BITACORA_2025_2026 = DEFAULT_REFRI_BITACORA_2025_2026;
  function hasRefriRange(r) {
    if (!r) return false;
    var hasMin = (r.tempMin !== null && r.tempMin !== undefined && r.tempMin !== '' && !isNaN(parseFloat(r.tempMin)));
    var hasMax = (r.tempMax !== null && r.tempMax !== undefined && r.tempMax !== '' && !isNaN(parseFloat(r.tempMax)));
    return hasMin && hasMax;
  }

  function formatRefriRange(r, shortFmt) {
    if (hasRefriRange(r)) {
      return r.tempMin + ' a ' + r.tempMax + (shortFmt ? '°C' : ' °C');
    }
    return shortFmt ? 'Sin rango' : 'Sin rango definido';
  }

  // ============================================================
  // UBICACIONES DE REFERENCIA (NO OFICIALES) — CENTRÍFUGAS
  // ============================================================
  var CENTRIFUGA_UBICACIONES_REF = {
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

  function getCentrifugaUbicacion(nombre, explicitUbi) {
    if (explicitUbi && String(explicitUbi).trim()) {
      return String(explicitUbi).trim();
    }
    var m = String(nombre || '').match(/\d+/);
    if (!m) return '';
    return CENTRIFUGA_UBICACIONES_REF[m[0]] || '';
  }

  function formatCentrifugaConUbicacion(nombre, explicitUbi) {
    var base = String(nombre || '').trim();
    if (!base) return '';
    var ubi = getCentrifugaUbicacion(base, explicitUbi);
    return ubi ? (base + ' (' + ubi + ')') : base;
  }

  global.CENTRIFUGA_UBICACIONES_REF = CENTRIFUGA_UBICACIONES_REF;
  global.getCentrifugaUbicacion = getCentrifugaUbicacion;
  global.formatCentrifugaConUbicacion = formatCentrifugaConUbicacion;

  global.esRefriExigibleManual = esRefriExigibleManual;
  global.hasRefriRange = hasRefriRange;
  global.formatRefriRange = formatRefriRange;
  global.findRefrigerador = findRefrigerador;

})(typeof window !== 'undefined' ? window : this);
