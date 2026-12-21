# Praça SCC — o que foi importado e o que foi preservado

## O que está no ar

| caminho | o que é |
|---|---|
| `/` → `/praca/` | **a nova página inicial**: o pacote aprovado, servido sem alteração de composição |
| `/praca/` | abertura ilustrada (`praca.png` 1671×941, **um único painel de LED**), 4 alvos (3 sedes + 1 painel), tour de 4 paradas, modo 3D (orbit + portable) |
| `/praca/interior/` | as três sedes em Three.js, com alas por unidade e as fichas |
| `/app/` | **a aplicação anterior, preservada** — mapa de dados completo, editor, busca |
| `/dados/catalogo.json` | o catálogo real: 3 sedes, 22 ambientes, 22 agentes, 24 fluxos, 1 painel |
| `/admin` | **área de administração**: login, edição de ambientes, painel, sistemas, agentes, fluxos e identidade |

## O que eu mudei no pacote (e o que não mudei)

Não mexi em composição, arte, marcas, cores, ordem dos ambientes, alvos, roteiro, Holdy nem no texto aprovado.

Alterações, todas aditivas:

1. `index.html` — **uma linha**: `<script src="dados-scc.js">` antes dos scripts existentes, e o favicon.
2. `plaza.js` — (a) a lista de alvos passa a ter **um** painel: `PAD_ATIVO=3`, o do centro do arco, e o tour tem 4 paradas; (b) os seis painéis restantes recebem uma tampa escura (`.led-off`) porque continuam desenhados na arte aprovada; (c) um bloco no fim carrega o catálogo e expõe `window.SCCDados`.
3. `interior/index.html` — duas linhas: `dados-scc.js` e `fichas-reais.js`.
4. `interior/fichas-reais.js` (novo) — casa cada sala com o catálogo **pelo ID de unidade e setor** e preenche software, agente e conexões com os dados reais.
5. `dados-scc.js` (novo) — a ponte compilada de `src/ponte-praca.ts`.
6. `favicon.svg` (novo).

Conferi por `md5sum` que `praca.png`, `holdy.png`, `three.js`, `portable.js`, `orbit.js`, `interior/sede.js` e `interior/index.html` (esse último exceto as duas linhas de script) estão idênticos aos originais.

## Regra do 2º piso — verificada na tela

Medido no navegador, não no código:

- Tecnologia: 3 setores (TI, Projetos regulatórios, Laboratório) nos centros **−10, −6, −2**
- DITEC: 2 setores (Produto, Comercial) nos centros **3, 9**
- Soma das larguras: **11,9 + 11,9 = 50% / 50%**, transição em X = 0
- Nenhum letreiro DITEC sobre a área de Tecnologia (cada letreiro é gerado dentro da própria sala)

## Mapa unidade → ID real

Nenhum dado cruza de uma rádio para outra. As chaves são por unidade:

- Holding: `terreo-recepcao` · `clube-comercial` · `clube-producao` · `clube-estudio` · `massa-estudio` · `massa-producao` · `massa-comercial` · `eng-ti` · `eng-regulatorio` · `eng-laboratorio` · `ditec-produto` · `ditec-comercial` · `corp-performance` · `corp-financeiro` · `corp-contabilidade` · `corp-rh`
- Nevasca: `nev-comercial` · `nev-producao` · `nev-estudio`
- Gralha: `gra-comercial` · `gra-producao` · `gra-estudio`

## Um painel de LED, como referência para a gestão

Decisão dele em 21/12: **só um painel**, "como uma referência, para entrar na gestão dos LEDs".

- Decisão dele em 21/12 (2ª ordem: "retira todos os outros LEDs"): **os seis painéis foram removidos da própria arte**, não apenas desligados. Sobrou o **LED 01**, no centro do arco (X=0, Z=19), com tela 7,05 × 3,55.
- **Como a arte foi alterada sem ser regerada**: recortei a faixa horizontal dos painéis (0,596)–(1671,846) e mandei **só essa faixa** para edição, pedindo que o piso, os bancos, os vasos e a parede fossem reconstruídos. Depois recomponha a faixa na arte original com rampa de 12 px nas emendas. **Todo o resto da imagem é pixel original** — prédios, marcas, Holdy, disco SCC, céu, vegetação. Conferido: o `praca.png` servido em produção tem o mesmo `md5` do arquivo local (`ca309496…`).
- **Por que não fiz localmente**: sem `cv2`/`torch` no Python 3.14 do sandbox, a difusão própria borrava a geometria do piso. A primeira tentativa com o modelo de imagem **redesenhou a arte inteira** (diferença média de 11,4 níveis fora dos painéis) e foi descartada.
- A ficha do painel deixa de falar de campanha e passa a falar do ativo: identificação, localização, campanha autorizada, horários e comprovação.
- A posição do alvo clicável é a posição real da tela na arte: `pads=[[741,645,192,97]]` em `plaza.js` (medida por borda na imagem) e `arte: {x:741, y:645, largura:192, altura:97}` no catálogo.
- Por onde entrar na gestão: `/app/` tem o mapa e o editor; o cadastro do LED ainda não existe e é o próximo passo.

## O que continua demonstrativo, e está marcado

- **Campanhas e etapas do LED**: o documento diz que são demonstrativas. A ficha do painel avisa ("estado de exemplo").
- **Sistemas por sala**: vêm do catálogo real do projeto, mas o vínculo sala↔sistema ainda depende de inventário validado por você.
- **Números de audiência, faturamento e audiência**: não existem. Nada foi inventado.

## Próximo passo para o LED

Cada painel já tem posição, tamanho e identificador (LED 01–07). Para ligar o ativo real falta o cadastro: ID do ativo, localização, campanha autorizada, horários e comprovação. Enquanto isso não existir, a ficha exibe `estado: exemplo`.

## Rodar

```bash
PORT=8080 python3 server.py
```

Sem dependências além do Python. O `praca/` funciona sozinho em qualquer servidor estático (foi feito para isso), mas `/app/` e `/dados/` dependem do `server.py` ou de montar as três pastas na mesma raiz.

## Verificação executada

- 1920×1080, 1366×768 e 390×844: abertura com `praca.png` e proporção 1671/941, **4 alvos**, catálogo carregado, 22 ambientes, sede em iframe, 16/16 salas da Holding casadas, **LED 01**, tour de **4 paradas** com encerramento, 3D com **1 painel** ligando no portable sem WebGL, `/app/` respondendo, sem transbordo e sem erro de rede.
- Regra do 2º piso medida no navegador: 50% / 50%.
- Nevasca e Gralha: 3 salas cada, todas com ID real e sistema real, títulos próprios.

## Arte com o painel à esquerda e a pessoa (21/12)

Duas ordens dele: o painel de LED **mais à esquerda** e **uma pessoa com celular e rádio à direita**.

- Método: recortei só a faixa horizontal do piso `(0,590)–(1671,860)`, mandei editar essa faixa e recomponha na arte. Todo o resto é pixel original.
- Painel novo: `(408,650)` · 197 × 113 — medido por borda na imagem, não estimado. `pads=[[408,650,197,113]]`; na maquete, X=−8,9 · Z=19,22 (à esquerda do arco).
- Pessoa: homem de costas, jaqueta escura, fones de ouvido, celular na mão e rádio portátil na cintura, à direita, junto ao arco do SCC. Não é clicável e não interfere em nenhum alvo.

## Área de administração (`/admin`)

- **Login conferido no SERVIDOR** (PBKDF2-SHA256, 120 mil iterações; cookie `HttpOnly` assinado com HMAC; sessão de 8 h). Nenhuma checagem de permissão acontece só no navegador.
- **Senha inicial `scc2026`**, trocável em "Trocar senha" (derruba as sessões antigas). A tela avisa enquanto a senha inicial estiver em uso. Pode ser definida no deploy por `ADMIN_USUARIO` / `ADMIN_SENHA`.
- **7 abas**: Resumo · Ambientes · Painel de LED · Sistemas · Agentes · Fluxos · Sedes e identidade. Salva em `/api/admin/catalogo` (PUT) e a praça passa a ler o que foi salvo.
- **Validação no servidor**: recusa catálogo sem as chaves que a tela consome, recusa ID repetido ou vazio, grava em arquivo temporário e troca por `os.replace` (nunca deixa o catálogo pela metade).
- **Persistência**: o catálogo vive em `DADOS` (`/app/dados` quando existe volume). A semente fica em `semente/catalogo.json`, **fora** do volume, e só é copiada na primeira subida — o que for editado nunca é sobrescrito.
- **Testado em produção só em leitura**: 7 abas renderizam, a ficha real de TI abre com unidade Tecnologia, e a API responde 401 sem sessão (GET e PUT). Nada foi gravado na base real.
