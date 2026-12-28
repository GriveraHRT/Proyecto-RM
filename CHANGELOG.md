# Changelog — Registros Unidad de Laboratorio (HRT LAB)

Historial oficial de cambios publicados en producción (`Registros Unidad de Laboratorio` — Hospital Regional de Talca).

---

## v2.3.0 — 2026-12-28

### Agregado
- **Módulo unificado `🧊 Refrigeradores y Congeladores`** (`?refri=<equipo>`, compatible con `?limprefri=<equipo>`):
  - Pestañas integradas: **`🌡️ Temperatura`** (24/7 Mañana/Noche + estado `APAGADO`/`DESCONGELACIÓN`), **`📋 Hoja de Vida y Fallos`** (inventario completo, buscador por puerta/serie/inventario/ubicación, Ficha Técnica editable con clave admin, enlaces clicables a informes ST/OT en Google Drive y auditoría automática) y **`🧹 Limpieza`**.
  - Migración de **38 equipos** (`35` activos: `R1`–`R25`, `C1`–`C10` + `3` dados de baja: `EX R6`, `EX R13`, `EX R14`) y **217 eventos históricos (2025–2026)** preservando los 6 enlaces a informes ST/OT en Drive (incluido informe compartido `R7`/`R10`) y la separación histórica `EX R14`/`R14` en noviembre 2025.
  - Soporte para equipos **sin rango definido** (`C8` temporalmente sin rango, sin falsas alertas) y nuevo estado operativo **`En desuso`** (`R15`, excluido de alertas diarias y conservado como respaldo).
  - **`17` equipos con registro manual diario 24/7** (`R2, R3, R12, R14, R16, R18, R20, R21, R22, R23, C1, C2, C4, C7, C8, C9, C10`).
- **Módulo `🩸 Hematología y Coagulación`** (`22` equipos/ítems, incluyendo `DxH 900 Urgencias`, `Canal Controlado Haema T4`, `Tromboelastograma (TEG)`, `Tromboagregómetro (TA)`, `Microscopios 1 al 8` con QR individual y selección múltiple, y pre-marcado de acciones diarias).
- **Módulo `🧬 Técnicas Especiales y Fertilidad`** (`8` equipos/ítems, con frecuencias diaria, semanal, quincenal y según uso).
- **Distintivo no oficial de ubicación en Centrífugas**:
  - Referencia visual de área (`Preanálisis`, `Inmunoquímica`, `Urgencias`, `Hematología`, `Fertilidad`, `Biología Molecular`, `TBC`, `Parasitología`, `Bacteriología`, `Orinas`) en correos de alerta diarios y semanales, Dashboard (`Hoy` y `Mensual`), selector múltiple, tabla reciente, asistente de regularización y selector QR, **sin alterar los códigos canónicos ni los QR físicos**.
- **Documentación y empaquetado institucional** (`GUIA_LABORATORIO.md`, `GEMINI.md`, `CHANGELOG.md`, `env.config.json`, `scripts/pack-release.py`) alineados con el estándar de `Aplicativos_Laboratorio/` en Google Drive del laboratorio.

### Corregido
- **Revisión mensual (`Obs. Revisión`)**: las observaciones mensuales de Jefatura ahora se guardan **exclusivamente en la hoja `Revisiones`**, dejando de repetirse en cada fila de las hojas `Reg.*` (se limpiaron 3.888 celdas duplicadas históricas en `Reg. Temp./Humedad`, `Reg. Centrífugas` y `Reg. Mesones` manteniendo `Revisado Por`, `Fecha Revisión` y `Revisiones!F2:F3` intactos).
- **Corrección de correo en `elimMuestras`**: `dcalderon@hospitaldetalca.l` → `dcalderon@hospitaldetalca.cl`.
- **Seguridad y limpieza de UI**: retiro del botón temporal `🎨 Ver 3 Modelos` y píldora flotante en `docs/index.html`; retiro de códigos documentales internos y opción `Sin uso` en formularios de mantención; tipografía corregida en píldoras/chips y alineación de cuadrículas en Dashboard.
- **Nuevas notificaciones en pausa preventiva**: `hematologia`, `dxh900MantUrg` y `tecEspeciales` creadas con `Pausado = TRUE` hasta configurar destinatarios definitivos.
- **Endpoint seguro `initMissingSheetsAndHeaders`** (protegido con clave admin, no destructivo) y actualización de `CACHE_KEY_MAESTROS` a `'maestros_all_v8'`.

---

## v2.0.9 — Versión anterior de producción (`@143`)
- Sincronización de ficha técnica en QR de etiquetadoras, desbloqueo de buscador y botón limpiar.
- Robustez de recuperación de errores en Dashboard, aislamiento de mes y deduplicación en `google.script.run` / `LockService`.
- Protección de activadores institucionales (sin duplicar triggers personales al guardar notificaciones).
