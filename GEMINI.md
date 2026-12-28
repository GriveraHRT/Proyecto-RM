# Directrices de Desarrollo — Registros Unidad de Laboratorio (Proyecto RM)

## Arquitectura y Paridad Dual
- **Backend y Web App (Apps Script)**: `apps-script/` (`Código.gs`, `index.html`, `css/style.html`, `js/*.html`).
- **Frontend estático (GitHub Pages)**: `docs/` (`index.html`, `css/style.css`, `js/*.js`).
- **Regla estricta de paridad**: Todo cambio en `docs/js/*.js` o `docs/css/style.css` debe replicarse de inmediato en su espejo de `apps-script/` envuelto en `<script>...</script>` / `<style>...</style>`.
- **Compatibilidad institucional**: **PROHIBIDO** usar optional chaining (`?.`) o nullish coalescing (`??`) en cualquier `.js`, `.html` o `.gs`. Validar siempre nodos DOM (`if (el)`) y escapar cadenas con `escapeHtml()`.
- **Cache-busting**: Incrementar `?v=X.Y.Z` en `docs/index.html` en cada publicación.

## Local-First Sandbox
- `docs/js/local-dev-mock.js` opera **solo** en `localhost`, `127.0.0.1`, `file:` o `?mock=1` (no está incluido en `apps-script/index.html`).
- Validar siempre los cambios primero en `http://localhost:8080` antes de desplegar a producción.

## Despliegue Seguro y QR Físicos
- Usar siempre `cmd /c "clasp ..."` en Windows para evitar bloqueos `.ps1` de PowerShell.
- **Nunca** ejecutar `clasp deploy` sin `-i`. Actualizar siempre el Deployment ID fijo:
  `AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg`
- **Nunca** cambiar nombres canónicos de áreas, salas, centrífugas, equipos ni parámetros QR (`?area=`, `?sala=`, `?centrifuga=`, `?grupo=`, `?refri=`, `?limprefri=`, `?modulo=`, `?etiquetadora=`, `?cobas=`, `?hema=`, `?tecesp=`, `?sector=`).
- **Revisión mensual**: las observaciones se guardan exclusivamente en la hoja `Revisiones` (nunca se estampan en filas de hojas `Reg.*`).

## Triggers y Seguridad de Datos
- **No** invocar `runSetupTriggers` desde despliegues rutinarios para evitar activadores duplicados entre cuentas personales y la institucional (`laboratoriohrt@hospitaldetalca.cl`).
- Todo acceso a `PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')` debe mantener el fallback a `1HzHcRriBtPGQxTfFrZSntVeM8ujQHWnGFuyWrJo6KUQ`.
- Empaquetar respaldos oficiales con `python scripts/pack-release.py` (nunca incluir `.xlsx`, `.pdf`, `.bak`, `.log`, `NovusLisEtiquetas/` ni carpetas de referencia).
