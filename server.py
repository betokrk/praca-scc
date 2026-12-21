"""Praça SCC — servidor da praça e da área de administração.

- `/`                     → 302 para `/praca/`
- `/praca/`               → abertura ilustrada, sede e painel (pacote aprovado)
- `/dados/catalogo.json`  → catálogo lido pela praça (sempre da versão editada)
- `/admin`                → área de edição, com login e permissão no SERVIDOR
- `/app/`                 → aplicação anterior, preservada

Os dados vivos ficam em DADOS (volume). O catálogo do repositório é só a semente:
na primeira subida ele é copiado para o volume, e a partir daí o volume manda.
"""
import base64
import hashlib
import hmac
import json
import os
import secrets
import shutil
import time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlparse

RAIZ = os.path.dirname(os.path.abspath(__file__))
PORTA = int(os.environ.get('PORT', '8080'))
# a semente fica FORA do volume: se o volume for montado em /app/dados, copiar de
# /app/dados para /app/dados seria o mesmo arquivo e falharia
SEMENTE = os.path.join(RAIZ, 'semente', 'catalogo.json')

# volume: /app/dados quando existir; senão a pasta do repositório
DADOS = os.environ.get('DADOS') or ('/app/dados' if os.path.isdir('/app/dados') else os.path.join(RAIZ, 'dados'))
os.makedirs(DADOS, exist_ok=True)
CATALOGO = os.path.join(DADOS, 'catalogo.json')
CONTA = os.path.join(DADOS, 'admin.json')

MIME = {'.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
        '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
        '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8'}


# ---------------------------------------------------------------- dados
def garantir_dados():
    """Semeia o volume na primeira subida. Nunca sobrescreve o que já foi editado."""
    if not os.path.exists(CATALOGO):
        if os.path.abspath(SEMENTE) == os.path.abspath(CATALOGO):
            print('semente e catálogo no mesmo caminho; nada a fazer', flush=True)
            return
        os.makedirs(os.path.dirname(CATALOGO), exist_ok=True)
        shutil.copyfile(SEMENTE, CATALOGO)
        print('catálogo semeado em', CATALOGO, flush=True)


def migrar(cat):
    """Acrescenta ao catálogo gravado só as chaves que faltam, vindas da semente.

    Nunca sobrescreve o que já foi editado na administração: se a chave existe,
    fica como está. Assim uma versão nova do site não apaga o trabalho dele.
    """
    try:
        with open(SEMENTE, encoding='utf-8') as f:
            semente = json.load(f)
    except Exception:
        return cat, []
    novas = []
    for chave, valor in semente.items():
        if chave not in cat:
            cat[chave] = valor
            novas.append(chave)
    if novas:
        gravar_catalogo(cat)
        print('migração: acrescentadas', ', '.join(novas), flush=True)
    return cat, novas


def ler_catalogo():
    with open(CATALOGO, encoding='utf-8') as f:
        return json.load(f)


def gravar_catalogo(cat):
    temporario = CATALOGO + '.tmp'
    with open(temporario, 'w', encoding='utf-8') as f:
        json.dump(cat, f, ensure_ascii=False, indent=2)
    os.replace(temporario, CATALOGO)


def ler_conta():
    """Usuário e senha (hash) da área de administração."""
    if not os.path.exists(CONTA):
        inicial = {
            'usuario': os.environ.get('ADMIN_USUARIO', 'admin'),
            'senha': _hash(os.environ.get('ADMIN_SENHA', 'scc2026')),
            'segredo': secrets.token_hex(32),
            'trocada': False,
        }
        _gravar_conta(inicial)
        return inicial
    with open(CONTA, encoding='utf-8') as f:
        return json.load(f)


def _gravar_conta(conta):
    with open(CONTA, 'w', encoding='utf-8') as f:
        json.dump(conta, f)


def _hash(senha, sal=None):
    sal = sal or secrets.token_hex(8)
    h = hashlib.pbkdf2_hmac('sha256', senha.encode(), sal.encode(), 120_000).hex()
    return sal + '$' + h


def _confere(senha, guardado):
    try:
        sal, h = guardado.split('$', 1)
    except ValueError:
        return False
    alvo = hashlib.pbkdf2_hmac('sha256', senha.encode(), sal.encode(), 120_000).hex()
    return hmac.compare_digest(h, alvo)


# ---------------------------------------------------------------- sessão
def assinar(valor, segredo):
    return hmac.new(segredo.encode(), valor.encode(), hashlib.sha256).hexdigest()[:32]


def nova_sessao(conta):
    expira = int(time.time()) + 8 * 3600
    corpo = f'{conta["usuario"]}|{expira}'
    return base64.urlsafe_b64encode(corpo.encode()).decode() + '.' + assinar(corpo, conta['segredo'])


def sessao_valida(cookie, conta):
    if not cookie or '.' not in cookie:
        return None
    try:
        bruto = base64.urlsafe_b64decode(cookie.split('.', 1)[0].encode()).decode()
    except Exception:
        return None
    if not hmac.compare_digest(cookie.split('.', 1)[1], assinar(bruto, conta['segredo'])):
        return None
    usuario, expira = bruto.split('|')
    if int(expira) < time.time():
        return None
    return usuario


class Handler(SimpleHTTPRequestHandler):
    # ------------------------------------------------------------ utilidades
    def _json(self, dados, status=200, cabecalhos=None):
        corpo = json.dumps(dados, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        for k, v in (cabecalhos or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(corpo)

    def _corpo(self):
        tam = int(self.headers.get('Content-Length') or 0)
        if tam <= 0 or tam > 2 * 1024 * 1024:
            return None
        try:
            return json.loads(self.rfile.read(tam).decode('utf-8'))
        except Exception:
            return None

    def _cookie(self):
        bruto = self.headers.get('Cookie') or ''
        for parte in bruto.split(';'):
            if parte.strip().startswith('sccpraca='):
                return parte.strip().split('=', 1)[1]
        return None

    def _exige_login(self):
        conta = ler_conta()
        if sessao_valida(self._cookie(), conta):
            return True
        self._json({'erro': 'sem permissão'}, 401)
        return False

    # ------------------------------------------------------------ rotas
    def do_GET(self):
        caminho = urlparse(self.path).path
        if caminho in ('', '/'):
            self.send_response(302)
            self.send_header('Location', '/praca/')
            self.end_headers()
            return
        if caminho in ('/admin', '/admin/'):
            self._arquivo(os.path.join(RAIZ, 'admin.html'))
            return
        if caminho == '/dados/catalogo.json':
            try:
                self._json(ler_catalogo())
            except Exception as e:
                self._json({'erro': str(e)}, 500)
            return
        if caminho == '/api/admin/sessao':
            usuario = sessao_valida(self._cookie(), ler_conta())
            self._json({'autenticado': bool(usuario), 'usuario': usuario})
            return
        if caminho == '/api/admin/catalogo':
            if not self._exige_login():
                return
            self._json(ler_catalogo())
            return
        if caminho == '/api/admin/estado':
            if not self._exige_login():
                return
            self._json({'dados': DADOS, 'arquivo': CATALOGO, 'existe': os.path.exists(CATALOGO),
                        'bytes': os.path.getsize(CATALOGO) if os.path.exists(CATALOGO) else 0})
            return
        super().do_GET()

    def do_POST(self):
        caminho = urlparse(self.path).path
        if caminho == '/api/admin/entrar':
            dados = self._corpo() or {}
            conta = ler_conta()
            if (dados.get('usuario', '').strip() == conta['usuario']
                    and _confere(dados.get('senha', ''), conta['senha'])):
                cookie = nova_sessao(conta)
                self._json({'ok': True, 'usuario': conta['usuario'], 'trocada': conta.get('trocada', False)},
                           cabecalhos={'Set-Cookie': f'sccpraca={cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800'})
            else:
                self._json({'erro': 'usuário ou senha inválidos'}, 401)
            return
        if caminho == '/api/admin/sair':
            self._json({'ok': True}, cabecalhos={'Set-Cookie': 'sccpraca=; Path=/; HttpOnly; Max-Age=0'})
            return
        if caminho == '/api/admin/senha':
            if not self._exige_login():
                return
            dados = self._corpo() or {}
            nova = (dados.get('senha') or '').strip()
            if len(nova) < 6:
                self._json({'erro': 'a senha precisa de ao menos 6 caracteres'}, 400)
                return
            conta = ler_conta()
            conta['senha'] = _hash(nova)
            conta['segredo'] = secrets.token_hex(32)   # derruba as sessões antigas
            conta['trocada'] = True
            _gravar_conta(conta)
            self._json({'ok': True})
            return
        self._json({'erro': 'rota inexistente'}, 404)

    def do_PUT(self):
        caminho = urlparse(self.path).path
        if caminho != '/api/admin/catalogo':
            self._json({'erro': 'rota inexistente'}, 404)
            return
        if not self._exige_login():
            return
        novo = self._corpo()
        if not isinstance(novo, dict):
            self._json({'erro': 'corpo inválido'}, 400)
            return
        # o que a tela consome tem de continuar existindo e coerente
        for chave in ('sedes', 'ambientes', 'sistemas', 'agentes', 'fluxos', 'paineis', 'tour', 'pisos', 'perfis'):
            if chave not in novo:
                self._json({'erro': f'falta a chave {chave}'}, 400)
                return
        ids = [a.get('id') for a in novo['ambientes']]
        if len(ids) != len(set(ids)) or not all(ids):
            self._json({'erro': 'ambiente sem id ou com id repetido'}, 400)
            return
        ids_p = [p.get('id') for p in novo['paineis']]
        if len(ids_p) != len(set(ids_p)) or not all(ids_p):
            self._json({'erro': 'painel sem id ou com id repetido'}, 400)
            return
        novo['atualizadoEm'] = time.strftime('%Y-%m-%dT%H:%M:%S')
        gravar_catalogo(novo)
        self._json({'ok': True, 'atualizadoEm': novo['atualizadoEm'],
                    'ambientes': len(novo['ambientes']), 'paineis': len(novo['paineis'])})

    # ------------------------------------------------------------ estáticos
    def _arquivo(self, caminho):
        if not os.path.isfile(caminho):
            self._json({'erro': 'não encontrado'}, 404)
            return
        with open(caminho, 'rb') as f:
            corpo = f.read()
        self.send_response(200)
        self.send_header('Content-Type', MIME.get(os.path.splitext(caminho)[1], 'application/octet-stream'))
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(corpo)

    def translate_path(self, path):
        p = unquote(urlparse(path).path)
        if p == '/praca':
            p = '/praca/index.html'
        return os.path.join(RAIZ, p.lstrip('/'))

    def end_headers(self):
        if self.path.endswith('.json') or self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def guess_type(self, path):
        return MIME.get(os.path.splitext(path)[1].lower()) or super().guess_type(path)

    def log_message(self, fmt, *args):
        print('%s - %s' % (self.address_string(), fmt % args), flush=True)


if __name__ == '__main__':
    garantir_dados()
    try:
        _, novas = migrar(ler_catalogo())
        if novas:
            print('catálogo migrado:', novas, flush=True)
    except Exception as e:
        print('migração não aplicada:', e, flush=True)
    conta = ler_conta()
    print(f'Praça SCC na porta {PORTA} · dados em {DADOS} · admin: {conta["usuario"]}', flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORTA), Handler).serve_forever()
