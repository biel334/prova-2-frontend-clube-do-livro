# Arquitetura · Clube do Livro

Cada entrypoint é um processo, com container próprio e a sua unidade de execução.
Tudo abaixo bate com o `docker-compose.yml`.

## Entrypoints e unidades de execução

| Entrypoint | Container | Unidade | Pasta |
| --- | --- | --- | --- |
| `_web.js` | `nodeweb-container` | Controller (+ Middleware) | `app/Http/Controllers`, `app/Http/Middlewares` |
| `_websocket.js --exchange=notifications` | `nodewebsocket-container` | Event (`chat:join`, `chat:message`, `chat:typing`) | `app/Events/Chat` |
| `_worker.js --queue=save-message` | `nodeworkersavemessage-container` | Job `SaveMessageJob` | `app/Jobs` |
| `_worker.js --queue=sync-elastic` | `nodeworkersyncelastic-container` | Job `SyncElasticJob` | `app/Jobs` |
| `_command.js` | `nodecommand-container` (efêmero) | Command (`migrate`, `seed`, `reindex`) | `app/Commands` |
| `_mcp.js` | `nodemcp-container` | Tool (`buscar_usuarios`, `listar_clubes`, `ultimas_mensagens_do_clube`) | `app/Tools` |

Regra de negócio compartilhada em `app/Services` (ex.: `ElasticService` indexa pelo Job e busca pelo Controller e pela Tool;
`ClubService.isMember` é usado pelo Event `chat:join` e pelo Controller do histórico).

## Containers, redes e portas

```mermaid
flowchart LR
    browser(["Navegador"])
    ai(["IA / harness MCP"])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 → 80"]
        grafana["grafana-container<br/>:3002 → 3000"]
    end

    subgraph bridge["nas DUAS redes (ponte)"]
        web["nodeweb-container<br/>_web.js · Controllers"]
        ws["nodewebsocket-container<br/>_websocket.js · Events"]
        mcp["nodemcp-container<br/>_mcp.js · Tools<br/>:3003 → 3003"]
    end

    subgraph data["data-network (dados) · nada daqui é alcançado de fora"]
        pg[("postgres-container")]
        es[("elasticsearch-container")]
        redis[("redis-container")]
        rabbit[["rabbitmq-container<br/>painel :15672"]]
        wsave["nodeworkersavemessage-container<br/>_worker.js --queue=save-message"]
        wsync["nodeworkersyncelastic-container<br/>_worker.js --queue=sync-elastic"]
        cmd["nodecommand-container<br/>_command.js (efêmero)"]
        prom["prometheus-container"]
    end

    vite["nodevitecompiler-container<br/>vite build --watch<br/>(sem rede)"]
    vol[("public-volume")]

    browser -- "http :8080" --> nginx
    browser -- ":3002" --> grafana
    ai -- "http :3003/mcp" --> mcp
    vite -- escreve --> vol
    vol -- "lê (ro)" --> nginx
    nginx -- "/api/* (remove /api)" --> web
    nginx -- "/socket.io/" --> ws

    web --> pg
    web --> redis
    web --> es
    web -- "SyncElasticJob" --> rabbit
    ws -- "exchange notifications + SaveMessageJob" --> rabbit
    ws --> pg
    mcp --> pg
    mcp --> es
    rabbit -- "fila save-message" --> wsave
    rabbit -- "fila sync-elastic" --> wsync
    wsave --> pg
    wsync --> pg
    wsync --> es
    cmd --> pg
    cmd -- "reindex: SyncElasticJob" --> rabbit
    prom -- "pull /metrics" --> web
    grafana --> prom
```

| Container | edge-network | data-network | Porta publicada |
| --- | --- | --- | --- |
| nginx-container | sim | não | 8080 |
| nodevitecompiler-container | não | não (`network_mode: none`) | não |
| nodeweb-container, nodewebsocket-container | sim | sim | não |
| nodemcp-container | sim | sim | 3003 |
| nodeworkersavemessage-container, nodeworkersyncelastic-container, nodecommand-container | não | sim | não |
| postgres, rabbitmq, elasticsearch, redis | não | sim | não (RabbitMQ: só o painel 15672) |
| prometheus-container | não | sim | não |
| grafana-container | sim | sim | 3002 |

## Caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    autonumber
    participant B as Navegador (aba A)
    participant N as Nginx
    participant WS as nodewebsocket (_websocket.js)
    participant X as RabbitMQ exchange "notifications" (fanout)
    participant Q as Fila dinâmica do websocket
    participant S as Fila save-message
    participant W as nodeworkersavemessage (_worker.js)
    participant P as Postgres
    participant C as Clientes da sala (abas A e B)

    B->>N: /socket.io/ (cookie auth_token no handshake)
    N->>WS: upgrade websocket
    WS->>WS: io.use: valida o JWT do cookie → socket.data.userId
    B->>WS: chat:join { roomId }
    WS->>P: ClubService.isMember(userId, roomId)
    B->>WS: chat:message { roomId, text }
    WS->>X: notify("chat:message", { roomId, userId, name, text, sentAt })
    WS->>S: SaveMessageJob.dispatch({ roomId, userId, text, sentAt })
    X->>Q: cópia (fanout)
    Q->>WS: consome
    WS->>C: io.to("club:roomId").emit("chat:message")
    S->>W: consome o Job
    W->>P: MessageService.save → INSERT INTO messages
```
