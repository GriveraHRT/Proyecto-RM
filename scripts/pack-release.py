# -*- coding: utf-8 -*-
"""Empaquetador limpio de respaldo oficial para Registros Unidad de Laboratorio (Proyecto RM)."""
import hashlib
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / '.local-releases'
OUT_DIR.mkdir(parents=True, exist_ok=True)

cfg = json.loads((ROOT / 'env.config.json').read_text(encoding='utf-8'))
version = cfg['version']
build_date = cfg['buildDate']

EXCLUDE_DIRS = {
    '.git',
    '.local-releases',
    'node_modules',
    'NovusLisEtiquetas',
    'Referencia equipos hematología y técnicas especiales',
    'Referencia registros cobas 2025',
    '__pycache__',
}
EXCLUDE_EXTS = {'.xlsx', '.xls', '.pdf', '.bak', '.log', '.pyc', '.tmp', '.env'}
EXCLUDE_NAMES = {'.DS_Store', 'Thumbs.db', '.env', 'Eliminación de muestras.xlsx'}

def should_include(path: Path) -> bool:
    rel = path.relative_to(ROOT)
    for part in rel.parts[:-1]:
        if part in EXCLUDE_DIRS or part.startswith('Referencia '):
            return False
    if path.name in EXCLUDE_NAMES:
        return False
    if path.suffix.lower() in EXCLUDE_EXTS:
        return False
    if path.name.startswith('.env'):
        return False
    return True

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()

versioned_zip = OUT_DIR / f'RegistrosUnidadLaboratorio_v{version}_{build_date}.zip'
latest_zip = OUT_DIR / 'RegistrosUnidadLaboratorio_ULTIMA_VERSION.zip'

files = sorted(p for p in ROOT.rglob('*') if p.is_file() and should_include(p))
assert files, 'No files matched for packaging!'

# Auditoría obligatoria de higiene / privacidad
forbidden_found = []
for f in files:
    rel_s = str(f.relative_to(ROOT))
    if f.suffix.lower() in {'.xlsx', '.pdf', '.bak', '.log', '.env'} or 'Referencia' in rel_s:
        forbidden_found.append(rel_s)
if forbidden_found:
    raise RuntimeError(f'Auditoría bloqueada por archivos no permitidos: {forbidden_found}')

for target in (versioned_zip, latest_zip):
    if target.exists():
        target.unlink()
    with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for f in files:
            zf.write(f, arcname=str(f.relative_to(ROOT)).replace('\\', '/'))

sums_lines = [
    f'{sha256_file(versioned_zip)}  {versioned_zip.name}',
    f'{sha256_file(latest_zip)}  {latest_zip.name}',
]
sums_file = OUT_DIR / 'SHA256SUMS.txt'
sums_file.write_text('\n'.join(sums_lines) + '\n', encoding='utf-8')

print(f'PACK OK: {len(files)} archivos empaquetados')
print(f'  {versioned_zip.name}: {versioned_zip.stat().st_size:,} bytes')
print(f'  {latest_zip.name}: {latest_zip.stat().st_size:,} bytes')
print('\n'.join(sums_lines))
