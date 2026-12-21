"""Praça SCC — servidor da prévia e da produção.

Serve a pasta praça/ como página inicial, /dados/catalogo.json como fonte dos
dados reais e a aplicação anterior em /app/ (preservada, sem alteração).
"""
import os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlparse

RAIZ = os.path.dirname(os.path.abspath(__file__))
PORTA = int(os.environ.get('PORT', '8080'))

MIME = {'.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
        '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
        '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8'}


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        caminho_url = urlparse(self.path).path
        # a raiz redireciona para /praca/ para os caminhos relativos do pacote
        # resolverem dentro da pasta dele (praca.png, three.js, interior/...)
        if caminho_url in ('', '/'):
            self.send_response(302)
            self.send_header('Location', '/praca/')
            self.end_headers()
            return
        super().do_GET()

    def translate_path(self, path):
        p = urlparse(path).path
        p = unquote(p)
        if p == '/praca':
            p = '/praca/index.html'
        caminho = os.path.join(RAIZ, p.lstrip('/'))
        if os.path.isdir(caminho):
            caminho = os.path.join(caminho, 'index.html')
        return caminho

    def end_headers(self):
        if self.path.endswith('.json'):
            self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        return MIME.get(ext) or super().guess_type(path)

    def log_message(self, fmt, *args):
        print('%s - %s' % (self.address_string(), fmt % args), flush=True)


if __name__ == '__main__':
    print('Praca SCC na porta', PORTA, flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORTA), Handler).serve_forever()
