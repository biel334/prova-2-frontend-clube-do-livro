# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Gabriel de Souza Oliveira | 6325262 | https://github.com/biel334 | Tudo (grupo de 1 pessoa): API, os 5 entrypoints, Docker e redes, Elasticsearch, Redis, observabilidade, MCP e as 9 views |

## Tema

**Clube do Livro**: leitores montam a própria estante e participam de clubes de leitura, cada clube com a sua sala de chat.
Entidades: **users**, **books**, **clubs** (+ a pivô **club_user** e **messages**).
Relação 1×N: **users → books** (`books.id_user`). Relação N×N: **users ↔ clubs** (pivô `club_user`).
Imagem: campo **`picture`** da entidade **users** (foto de perfil). A sala do chat é um **clube**, e só entra quem participa dele.

## Como rodar (do zero)

```sh
git clone https://github.com/biel334/prova-2-frontend-clube-do-livro.git
cd prova-2-frontend-clube-do-livro
cp .env.example .env
# preencha no .env as 4 variáveis listadas logo abaixo
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

Na primeira subida o build demora alguns minutos (imagens + `vite build` dentro do Docker). O `reindex` só despacha os Jobs: o worker `sync-elastic` indexa em seguida, então espere uns segundos antes de testar a busca.

Variáveis do `.env` que **precisam ser preenchidas** (qualquer valor serve; o `docker compose` para com uma mensagem clara se faltar alguma):

| Variável | Exemplo |
| --- | --- |
| `POSTGRES_PASSWORD` | `senha-postgres` |
| `RABBITMQ_PASSWORD` | `senha-rabbit` |
| `JWT_SECRET` | `um-texto-longo-e-aleatorio` |
| `GRAFANA_PASSWORD` | `admin123` |

> O primeiro `up --build` baixa as imagens e compila; leva alguns minutos. O Elasticsearch é o último a ficar pronto:
> os containers Node esperam ele (e Postgres, RabbitMQ e Redis) ficarem *healthy* antes de subir.
> Se a porta 8080 estiver ocupada na sua máquina, troque `NGINX_HOST_PORT` no `.env`.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha = `GRAFANA_PASSWORD` do `.env`) |
| Painel do RabbitMQ | http://localhost:15672 (usuário `clube`, senha = `RABBITMQ_PASSWORD` do `.env`) |
| Servidor MCP | http://localhost:3003/mcp |

Portas publicadas: **só** Nginx (8080), MCP (3003), Grafana (3002) e o **painel** do RabbitMQ (15672, para a banca ver as filas
`save-message` e `sync-elastic` e o exchange `notifications`; a porta AMQP 5672 **não** é publicada).
Postgres, Elasticsearch, Redis e Prometheus não têm `ports:`.

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`

(O seed também cria outros 23 leitores com a mesma senha, por exemplo `ana.souza@exemplo.com`, para testar o chat em duas abas/janelas anônimas.)

## As 9 views

| View | URL | Chamada |
| --- | --- | --- |
| V1 · Login e cadastro | `/login` | `POST /login`, `POST /users` |
| V2 · Lista paginada de leitores (selo `HIT`/`MISS`) | `/users` | `GET /users?page=&limit=` |
| V3 · Meu perfil | `/profile` | `GET /me`, `PUT /me` (e `DELETE /me`) |
| V4 · Minha foto (upload com preview) | `/picture` | `POST /me/picture`, `GET /me/picture` (blob) |
| V5 · Minha estante (entidade do usuário) | `/books` | `GET/POST/PUT/DELETE /me/books` |
| V6 · Clubes (CRUD de outra entidade) | `/clubs` | `GET/POST/PUT/DELETE /clubs` |
| V7 · Minha participação (N×N) | `/membership` | `GET /clubs`, `GET /me/clubs`, `POST /me/clubs`, `DELETE /me/clubs/:id` |
| V8 · Busca (debounce 300 ms) | `/search` | `GET /search/users?q=` |
| V9 · Chat da sala | `/chat` | websocket `chat:join`, `chat:message`, `chat:typing` |

O frontend chama a API por `/api/...`; o Nginx remove o prefixo e repassa ao `nodeweb`.

## Como provar cada servidor

> Os comandos abaixo usam `curl` e `nc` (no Windows, rode no Git Bash ou WSL). Para pegar o cookie de teste:
>
> ```sh
> TOKEN=$(curl -s -X POST http://localhost:8080/api/login -d "email=teste@exemplo.com&password=123456" | sed -E 's/.*"token":"([^"]+)".*/\1/')
> ```

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect clube-edge-network --format '{{range .Containers}}{{.Name}} {{end}}'` e o mesmo para `clube-data-network` | edge: nginx, nodeweb, nodewebsocket, nodemcp, grafana · data: nodeweb, nodewebsocket, nodemcp, grafana, os 2 workers, postgres, rabbitmq, elasticsearch, redis, prometheus |
| Banco escondido (host) | `nc -zv localhost 5432` · `nc -zv localhost 9200` · `nc -zv localhost 6379` | recusa (*connection refused*) |
| Nginx não alcança os dados | `docker compose exec nginx-container nc -zv postgres_host 5432` | falha (*bad address*: o Nginx não está na data-network) |
| `nodeweb` é a ponte | `docker compose exec nodeweb-container nc -zv postgres_host 5432` | *succeeded* / *open* |
| `/metrics` fechado ao navegador | `curl -i http://localhost:8080/api/metrics` | `404` (só o Prometheus, pela data-network) |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` (depois `migrate`, `seed`, `reindex`) | o site volta sozinho: o `nodevitecompiler` reescreve o `public-volume` |
| Fila e worker (Elastic) | `docker compose logs nodeworkersyncelastic-container` | `SyncElasticJob OK ...` / `Usuário N sincronizado no Elasticsearch` |
| Fila e worker (chat) | mandar uma mensagem no chat e `docker compose logs nodeworkersavemessage-container` | `SaveMessageJob OK ...` / `Mensagem N ... salva no clube M` |
| Websocket | duas janelas (uma anônima) logadas com `teste@exemplo.com` e `ana.souza@exemplo.com`, `/chat`, sala **Clássicos Brasileiros** | a mensagem e o "fulano está digitando…" aparecem nas duas; "Online na sala" mostra os dois |
| Websocket sem token | `SID=$(curl -s "http://localhost:8080/socket.io/?EIO=4&transport=polling" \| sed -E 's/.*"sid":"([^"]+)".*/\1/'); curl -s -d 40 "http://localhost:8080/socket.io/?EIO=4&transport=polling&sid=$SID"; curl -s "http://localhost:8080/socket.io/?EIO=4&transport=polling&sid=$SID"` | `44{"message":"Token ausente"}` (o `io.use` recusa a conexão sem o cookie) |
| Elasticsearch | tela `/search` (digite `marina` → acha **Mariana**) ou `curl -s --cookie "auth_token=$TOKEN" "http://localhost:8080/api/search/users?q=marina"` | resultados paginados |
| Cache Redis | `curl -si --cookie "auth_token=$TOKEN" http://localhost:8080/api/users \| grep X-Cache` duas vezes | `X-Cache: MISS` e depois `X-Cache: HIT` (um `PUT /me` ou `POST /users` invalida) |
| MCP `tools/list` | ver abaixo | as 3 Tools |
| MCP `tools/call` | ver abaixo | JSON com os clubes |
| Observabilidade | http://localhost:3002 → dashboard **Clube do Livro · API** (navegue um pouco pelo site antes) | req/s por rota, taxa de erro 4xx/5xx, taxa de acerto do cache, Jobs despachados pelo `nodeweb` (cadastro, `PUT /me`), p95 |

### MCP

```sh
curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"listar_clubes","arguments":{"nome":"clássicos"}}}'
```

Num harness (Claude Code, por exemplo): `claude mcp add --transport http clube-do-livro http://localhost:3003/mcp`.
Pergunta de exemplo: *"O que o pessoal do clube Clássicos Brasileiros anda conversando?"* → a IA chama
`listar_clubes` (para achar o id do clube) e depois `ultimas_mensagens_do_clube`.

| Tool | Service reaproveitado | Quando usar |
| --- | --- | --- |
| `buscar_usuarios` | `ElasticService.search` (o mesmo do `GET /search/users`) | achar leitores por nome/e-mail |
| `listar_clubes` | `ClubService.list` (o mesmo do `GET /clubs`) | quais clubes existem, livro do momento, nº de membros, id do clube |
| `ultimas_mensagens_do_clube` | `MessageService.latest` (o mesmo do `GET /clubs/:id/messages`) | o que foi conversado num clube |

### Modo de desenvolvimento do Vite (opcional)

O compilador (`vite build --watch`) roda sempre e escreve no `public-volume`. O segundo modo, o servidor de **HMR**,
fica num container próprio, fora da subida padrão:

```sh
docker compose --profile dev up -d nodevitehmr-container   # http://localhost:5173
```

Justificativa da porta 5173: só existe no perfil `dev`, para o hot reload durante o desenvolvimento; a banca não precisa dela.

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## Estrutura

```text
_web.js _websocket.js _worker.js _command.js _mcp.js   # os 5 entrypoints
app/Http/Controllers  app/Http/Middlewares            # Controller (+ Middleware)
app/Events/Chat                                       # chat:join, chat:message, chat:typing
app/Jobs                                              # SaveMessageJob (save-message), SyncElasticJob (sync-elastic)
app/Commands                                          # migrate, seed, reindex
app/Tools                                             # buscar_usuarios, listar_clubes, ultimas_mensagens_do_clube
app/Services                                          # regra de negócio compartilhada
app/Models                                            # User, Book, Club, ClubUser (pivô), Message
utils/                                                # createEvent/Job/Tool/Command e loadEvents/Jobs/Commands/Tools
resources/                                            # Vite: uma .html por view + js/(api, components, hooks, pages, types, utils)
docker/                                               # Dockerfiles, Nginx, Prometheus, Grafana (dashboard provisionado)
```

Conferências do frontend: `npx tsc --noEmit` (strict, sem `any`) e `npx vite build` rodam sem erro.

## O que não ficou pronto

Nada.
