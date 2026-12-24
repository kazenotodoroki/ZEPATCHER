"""ZePatch en mode serveur : sert l'application et garde le studio dans un fichier.

Variables d'environnement :
  ZEPATCH_USER, ZEPATCH_PASS  identifiants demandés par le navigateur (Basic auth)
  ZEPATCH_DATA                dossier des données (défaut : ./data)
  ZEPATCH_PORT                port d'écoute (défaut : 5080)
Aucune dépendance : la bibliothèque standard de Python suffit.
"""
import base64, datetime, hashlib, hmac, json, mimetypes, os, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

RACINE = Path(__file__).resolve().parent.parent
DATA = Path(os.environ.get('ZEPATCH_DATA', 'data')).resolve()
USER = os.environ.get('ZEPATCH_USER', '')
PASS = os.environ.get('ZEPATCH_PASS', '')
PORT = int(os.environ.get('ZEPATCH_PORT', '5080'))
STUDIO, HISTO = DATA / 'studio.json', DATA / 'historique'
MAX, JOURS = 20 * 1024 * 1024, 90
VERROU = threading.Lock()


def etag(b):
    return '"' + hashlib.sha256(b).hexdigest()[:24] + '"'


def enregistrer(doc):
    """Écriture atomique, avec une copie par jour dans historique/."""
    b = json.dumps(doc, ensure_ascii=False).encode()
    with VERROU:
        HISTO.mkdir(parents=True, exist_ok=True)
        for cible in (STUDIO, HISTO / f'studio-{datetime.date.today()}.json'):
            tmp = cible.with_suffix('.tmp')
            with open(tmp, 'wb') as f:
                f.write(b)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, cible)
        for vieux in sorted(HISTO.glob('studio-*.json'))[:-JOURS]:
            vieux.unlink()
    return b


class Page(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version = 'ZePatch'
    sys_version = ''
    timeout = 60

    def log_message(self, fmt, *a):
        if len(a) > 1 and str(a[1])[:1] in '45' and str(a[1]) != '401':
            sys.stderr.write('%s %s\n' % (self.address_string(), fmt % a))

    def repondre(self, code, corps=b'', genre='text/plain; charset=utf-8', **plus):
        self.send_response(code)
        if code != 304:
            self.send_header('Content-Type', genre)
            self.send_header('Content-Length', str(len(corps)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        for k, v in plus.items():
            self.send_header(k.replace('_', '-'), v)
        self.end_headers()
        if code != 304 and self.command != 'HEAD':
            self.wfile.write(corps)

    def permis(self):
        if not PASS:
            return True
        try:
            genre, val = self.headers.get('Authorization', '').split(' ', 1)
            u, p = base64.b64decode(val).decode().split(':', 1)
            if genre.lower() == 'basic' and hmac.compare_digest(u.encode(), USER.encode()) & hmac.compare_digest(p.encode(), PASS.encode()):
                return True
        except ValueError:
            pass
        self.close_connection = True
        self.repondre(401, 'Identifiant et mot de passe demandés.'.encode(), WWW_Authenticate='Basic realm="ZePatch", charset="UTF-8"', Connection='close')
        return False

    def do_GET(self):
        if not self.permis():
            return
        chemin = unquote(urlsplit(self.path).path)
        if chemin == '/api/studio':
            b = STUDIO.read_bytes() if STUDIO.exists() else b'{}'
            genre, plus = 'application/json; charset=utf-8', {'X_ZePatch': '1'}
        else:
            f = (RACINE / (chemin.lstrip('/') or 'index.html')).resolve()
            public = f in (RACINE / 'index.html', RACINE / 'favicon.svg') or f.parent in (RACINE / 'css', RACINE / 'js')
            if not public or not f.is_file():
                return self.repondre(404, b'Introuvable')
            b, plus = f.read_bytes(), {}
            genre = mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
            if genre.startswith('text/') or 'javascript' in genre:
                genre += '; charset=utf-8'
        e = etag(b)
        if self.headers.get('If-None-Match') == e:
            return self.repondre(304, ETag=e, **plus)
        self.repondre(200, b, genre, ETag=e, **plus)

    do_HEAD = do_GET

    def do_PUT(self):
        if not self.permis():
            return
        self.close_connection = True
        # l'en-tête X-ZePatch empêche une autre page web d'écrire à votre place
        if urlsplit(self.path).path != '/api/studio' or self.headers.get('X-ZePatch') != '1':
            return self.repondre(403, b'Refus', Connection='close')
        try:
            n = int(self.headers.get('Content-Length', ''))
        except ValueError:
            return self.repondre(411, b'Taille inconnue', Connection='close')
        if not 0 < n <= MAX:
            return self.repondre(413, b'Trop gros', Connection='close')
        try:
            d = json.loads(self.rfile.read(n))
            s = json.loads(d['json'])
            if not all(isinstance(s[k], list) for k in ('rooms', 'devs', 'ties', 'conns')):
                raise ValueError
            doc = {'json': d['json'], 'by': str(d.get('by', ''))[:40], 'at': int(d.get('at', 0))}
        except (ValueError, KeyError, TypeError):
            return self.repondre(400, b'Studio illisible', Connection='close')
        self.repondre(200, b'{"ok":true}', 'application/json', ETag=etag(enregistrer(doc)), Connection='close')


if __name__ == '__main__':
    DATA.mkdir(parents=True, exist_ok=True)
    if not PASS:
        print('Attention : ZEPATCH_PASS est vide, aucun mot de passe ne sera demandé.', flush=True)
    print(f'ZePatch sur le port {PORT}, données dans {DATA}', flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORT), Page).serve_forever()
