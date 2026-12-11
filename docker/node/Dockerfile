# Uma imagem para todos os containers Node (web, websocket, workers, mcp, command e o compilador do Vite).
# Cada container muda só o "command:" no docker-compose.yml.
FROM node:24-slim

# netcat: usado nos testes de rede do README (nc -zv postgres_host 5432 de dentro do nodeweb)
RUN apt-get update \
    && apt-get install -y --no-install-recommends netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependências em tempo de build (camada em cache enquanto o package.json não muda)
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# O código da aplicação (o .dockerignore deixa de fora node_modules, public, .env e as fotos)
COPY . .

ENV NODE_ENV=production
