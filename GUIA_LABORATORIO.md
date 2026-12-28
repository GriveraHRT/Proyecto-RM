# Guía del Laboratorio — Registros Unidad de Laboratorio (HRT LAB)

Manual en lenguaje simple para administrar, actualizar, respaldar y recuperar **Registros Unidad de Laboratorio** (uso interno: *Proyecto RM*), con respaldo centralizado en el Google Drive institucional del laboratorio.

---

## 1. ¿Dónde vive todo? (Google Drive del laboratorio)

Todo se organiza bajo la cuenta institucional **`laboratoriohrt@hospitaldetalca.cl`**, dentro de **`Aplicativos_Laboratorio/Registros Unidad de Laboratorio/`** (compartido como Editor con ambos colegas):

- `Aplicativos_Laboratorio/Registros Unidad de Laboratorio/`
  - `01_Produccion/`
    - Acceso directo → Google Sheet productivo **`Registros Unidad de Laboratorio HRT`**
    - Acceso directo → Proyecto Google Apps Script **`Proyecto RM`**
    - `ACCESOS_PRODUCCION.txt` → Enlaces oficiales de la Web App, GitHub Pages, Google Sheet y Deployment ID fijo.
  - `02_Pruebas/`
    - Espacio reservado para un entorno espejo de pruebas futuro.
  - `03_Respaldos/`
    - `01_Codigo_y_Versiones/`
      - `RegistrosUnidadLaboratorio_ULTIMA_VERSION.zip` → Último código fuente limpio listo para restaurar o abrir en otro PC.
      - `RegistrosUnidadLaboratorio_vX.Y.Z_YYYY-MM-DD.zip` → Historial de versiones publicadas.
      - `SHA256SUMS.txt` → Sumas de verificación SHA-256.
      - `CHANGELOG.md`, `GUIA_LABORATORIO.md`, `GEMINI.md` → Documentación vigente.
    - `02_Copias_Planilla/`
      - `Backup_BD_RegistrosLab_pre-v2.3.0_2026-12-28.xlsx` → Copia íntegra de la base de datos previa al despliegue.

> **Prioridad absoluta — No romper los QR físicos:** Todos los códigos QR impresos en el hospital apuntan al **Deployment ID fijo** (`AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg`). **Nunca** uses `clasp deploy` sin `-i` ni muevas/reemplaces el archivo de Google Sheet productivo por una copia.

---

## 2. Cómo configurar un computador nuevo

1. Instala **Node.js** (LTS) y **Python 3**.
2. Descarga `RegistrosUnidadLaboratorio_ULTIMA_VERSION.zip` desde `03_Respaldos/01_Codigo_y_Versiones/` (o clona el repositorio Git).
3. Instala `clasp` una sola vez:
   ```powershell
   npm install -g @google/clasp
   ```
4. Inicia sesión con la cuenta institucional:
   ```powershell
   cmd /c "clasp login"
   ```
5. Verifica conexión en `apps-script/`:
   ```powershell
   cd apps-script
   cmd /c "clasp deployments"
   ```

---

## 3. Flujo seguro para realizar cambios y desplegar

1. **Probar primero en local** (Sandbox aislado con `localStorage`, sin tocar datos reales):
   ```powershell
   python -m http.server 8080 --directory docs
   ```
   Abre `http://localhost:8080` (usa `Ctrl+F5` tras cambiar estilos o scripts).
2. **Mantener paridad total** entre `docs/` (GitHub Pages) y `apps-script/` (Web App), verificando **0** operadores `?.`/`??` y sintaxis válida (`node --check`).
3. **Subir versión** en `docs/index.html` (`?v=X.Y.Z`), `CHANGELOG.md` y `env.config.json`.
4. **Publicar Backend (Apps Script)** sobre el **Deployment ID fijo**:
   ```powershell
   cd apps-script
   cmd /c "clasp push -f"
   cmd /c "clasp deploy -i AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg -d \"vX.Y.Z - descripcion\""
   ```
5. **Publicar Frontend (GitHub Pages)** con `git add`, `git commit` y `git push origin main`.
6. **Empaquetar y respaldar en Drive**:
   ```powershell
   python scripts/pack-release.py
   ```
   Y subir los archivos de `.local-releases/` a `03_Respaldos/01_Codigo_y_Versiones/`.

---

## 4. Activadores (triggers) y notificaciones

- **No ejecutar `runSetupTriggers` desde una cuenta personal** ni desde despliegues rutinarios si los activadores institucionales ya están corriendo (para evitar correos duplicados).
- Las notificaciones nuevas (`hematologia`, `dxh900MantUrg`, `tecEspeciales`) se entregan **pausadas (`Pausado = TRUE`)**; cuando tengas los destinatarios listos, edítalas y actívalas desde **`🔑 Admin → Notificaciones`**.
- Las **observaciones de revisión mensual** se guardan **únicamente en la hoja `Revisiones`**, sin duplicarse en las hojas de registros diarias.

---

## 5. Cómo restaurar una versión anterior (emergencias)

### Si una actualización de código falla
- **Rollback inmediato de Apps Script (en 1 comando, sin perder datos ni QR):**
  ```powershell
  cd apps-script
  cmd /c "clasp deploy -i AKfycbxuqcui0-hjJ721uMWZk3w-4l2fVCaBWQgdMJqVMb5Pno339Jqetq4r62p3-1gGBUvFOg -V 143 -d \"rollback v2.0.9\""
  ```
  *(Reemplaza `143` por la versión estable anterior que corresponda.)*
- **Desde Drive:** descarga el ZIP anterior de `03_Respaldos/01_Codigo_y_Versiones/` y verifica su hash con `SHA256SUMS.txt`.

### Si se borran datos en Google Sheets
- **Mismo día:** Google Sheets → **Archivo → Historial de versiones → Ver historial de versiones**.
- **Pre-actualización:** restaura la pestaña necesaria desde `03_Respaldos/02_Copias_Planilla/Backup_BD_RegistrosLab_pre-v2.3.0_2026-12-28.xlsx`.
