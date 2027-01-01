#!/usr/bin/env python3
"""Convierte datos/agenda.txt en eventos.json y para si encuentra un error."""
import hashlib, json, re, sys, unicodedata
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

AQUI = Path(__file__).resolve().parent
MADRID = ZoneInfo('Europe/Madrid')
app = (AQUI.parent / 'app.js').read_text()
CANALES = set(re.findall(r"^  '([^']+)': 'https", app, re.M))
DEPORTES = set(re.findall(r"[';]([a-z0-9]+)\|", app))
DUR = dict(futbol=115, basket=130, famer=195, tenis=240, dardos=180, ciclismo=160, hipica=180, alpino=60, biat=90)


def utc(dia, hora):
    return datetime.fromisoformat(f'{dia}T{hora}').replace(tzinfo=MADRID).astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%MZ')


eventos, fallos, vistos, revisado = [], [], set(), None
for n, linea in enumerate((AQUI / 'agenda.txt').read_text().splitlines(), 1):
    if linea.startswith('@revisado'):
        revisado = utc(*linea.split()[1:3])
    if not linea.strip() or linea[0] in '#@':
        continue
    c = [x.strip() for x in linea.split('|')]
    if len(c) != 7:
        fallos.append(f'línea {n}: hay {len(c)} campos y deben ser 7'); continue
    d, h, sp, a, b, comp, tv = c
    canales = [x.strip() for x in tv.split(',') if x.strip()]
    malos = [x for x in canales if x.rstrip('*') not in CANALES]
    if malos: fallos.append(f'línea {n}: canal desconocido {malos}')
    if sp not in DEPORTES: fallos.append(f'línea {n}: deporte desconocido {sp}')
    if not a or not comp or max(map(len, (a, b, comp))) > 60: fallos.append(f'línea {n}: falta un texto o pasa de 60 letras')
    try:
        if not re.fullmatch(r'\d{4}-\d\d-\d\d', d) or not re.fullmatch(r'\d\d:\d\d', h): raise ValueError('fecha u hora mal escrita')
        ini = utc(d, h)
    except ValueError as e:
        fallos.append(f'línea {n}: {e}'); continue
    # El identificador no cambia si cambia la hora: así no se pierden los avisos guardados
    clave = unicodedata.normalize('NFKD', '|'.join((d[:7], sp, a, b, comp)))
    i = 'e' + hashlib.sha256(clave.encode()).hexdigest()[:10]
    if i in vistos: fallos.append(f'línea {n}: evento repetido')
    # El enlace para compartir usa solo seis cifras
    if any(v[:7] == i[:7] and v != i for v in vistos): fallos.append(f'línea {n}: el enlace corto coincide con otro evento')
    vistos.add(i)
    eventos.append({'id': i, 'sp': sp, 'ini': ini, 'dur': DUR.get(sp, 120), 'a': a, **({'b': b} if b else {}), 'c': comp, 'tv': {'ES': canales} if canales else {}})
ahora = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
if not revisado: fallos.append('falta la línea @revisado')
elif revisado > ahora: fallos.append('@revisado está en el futuro')
if sum(e['ini'] > ahora for e in eventos) < 10: fallos.append('quedan menos de 10 eventos por venir: no se publica')
if fallos: sys.exit('\n'.join(fallos))
eventos.sort(key=lambda e: (e['ini'], e['sp'], e['a']))
(AQUI.parent / 'eventos.json').write_text(json.dumps({'revisado': revisado, 'eventos': eventos}, ensure_ascii=False, separators=(',', ':')).replace('{"id"', '\n{"id"') + '\n')
print(len(eventos), 'eventos,', len({e['sp'] for e in eventos}), 'deportes,', sum(not e['tv'] for e in eventos), 'sin canal')
