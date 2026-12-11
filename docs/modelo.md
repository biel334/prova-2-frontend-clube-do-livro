# Modelo de dados · Clube do Livro

Três entidades principais (**users**, **books**, **clubs**), a pivô da N×N (**club_user**) e as mensagens do chat (**messages**).

- **1×N**: `users` → `books` (chave estrangeira `books.id_user`): a estante do usuário.
- **N×N**: `users` ↔ `clubs`, pela tabela pivô **`club_user`** (Model `ClubUserModel`). Só quem tem essa relação entra na sala do chat do clube.
- **Imagem**: campo **`users.picture`** guarda o nome do arquivo gravado em `storage/pictures` (volume `storage-volume`).

```mermaid
erDiagram
    users ||--o{ books : "tem (1×N)"
    users ||--o{ club_user : participa
    clubs ||--o{ club_user : "tem membros"
    clubs ||--o{ messages : "sala do chat"
    users ||--o{ messages : escreve

    users {
        int id PK
        varchar name
        varchar email UK
        text password "hash bcrypt"
        text picture "nome do arquivo da foto (nullable)"
        timestamptz created_at
        timestamptz updated_at
    }

    books {
        int id PK
        int id_user FK "→ users.id"
        varchar title
        varchar author
        int year "nullable"
        varchar status "quero-ler | lendo | lido"
        timestamptz created_at
        timestamptz updated_at
    }

    clubs {
        int id PK
        varchar name UK
        text description "nullable"
        varchar current_book "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    club_user {
        int id PK
        int id_user FK "→ users.id"
        int id_club FK "→ clubs.id"
        timestamptz created_at
    }

    messages {
        int id PK
        int id_club FK "→ clubs.id"
        int id_user FK "→ users.id"
        text text
        timestamptz sent_at
    }
```

`club_user` tem `UNIQUE (id_user, id_club)`. Todas as FKs usam `ON DELETE CASCADE`.

## Índice do Elasticsearch

Índice **`users`**, documento com `_id` = `users.id` e só `{ id, name, email }`. **A senha nunca entra no índice.**
Quem escreve nele é só o `SyncElasticJob` (fila `sync-elastic`).
