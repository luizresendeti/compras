# API de Compras

API REST em JavaScript (Node.js + Express) para controlar compras: uma compra é uma lista de produtos e quantidades que o usuário quer levar para casa. Usa autenticação com tokens JWT e um banco de dados **em memória** (nada para instalar; os dados voltam ao estado inicial a cada reinício).

## Como instalar e executar

Requisitos: Node.js 18+.

```bash
npm install
npm start          # ou: npm run dev (reinicia ao salvar arquivos)
```

A API sobe em `http://localhost:3000`.

Variáveis de ambiente opcionais:

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta HTTP |
| `JWT_SECRET` | segredo de desenvolvimento | Segredo de assinatura do JWT (**troque em produção**) |
| `JWT_EXPIRES_IN` | `1h` | Validade do token |
| `LOG_LEVEL` | `debug` | `debug`, `info`, `warn` ou `error` |
| `LOG_TO_FILE` | `true` | `false` desativa a gravação em `logs/` |

## Arquitetura

```
src/
  server.js         # Server: sobe o app, carrega seed, shutdown
  app.js            # Monta middlewares e controllers
  config/           # Configuração via env
  controllers/      # Camada HTTP: registram rotas e verbos
  middlewares/      # Autenticação JWT, log de requisições, tratamento de erros
  services/         # Regras de negócio
  models/           # Formato das entidades
  repositories/     # Acesso aos dados (banco em memória)
  database/         # Banco em memória + seed de teste
  utils/            # Logger e erros
swagger.json        # Especificação OpenAPI
```

Fluxo: `Controller → Service → Repository → Banco em memória`. As rotas e verbos são registrados diretamente nos controllers.

## Endpoints

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/health` | não | Saúde da API |
| GET | `/docs` | não | Swagger UI |
| GET | `/docs.json` | não | Especificação OpenAPI |
| POST | `/auth/register` | não | Cadastro de usuário |
| POST | `/auth/login` | não | Login (retorna JWT) |
| GET | `/products` | sim | Lista produtos |
| GET | `/products/:id` | sim | Detalhe do produto |
| POST | `/purchases` | sim | Realiza uma compra |
| GET | `/purchases` | sim | Lista compras do usuário logado |
| GET | `/purchases/:id` | sim | Detalhe de uma compra do usuário logado |

Rotas autenticadas exigem o header `Authorization: Bearer <token>`.

### Exemplo rápido

```bash
# 1. Login
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"senha123"}'

# 2. Comprar (use o token retornado)
curl -X POST http://localhost:3000/purchases \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2},{"productId":3,"quantity":1}]}'
```

### Regras da compra

- `items` deve ter ao menos um item, com `productId` e `quantity` inteiros positivos.
- Itens repetidos do mesmo produto são somados.
- Todos os itens são validados (existência e estoque) antes de qualquer alteração; se algum falhar, nada é alterado.
- Nome e preço do produto ficam gravados na compra (não mudam se o produto mudar depois).
- Cada usuário só enxerga as próprias compras.

## Dados de teste

Usuários:

| Nome | E-mail | Senha |
|---|---|---|
| Alice Silva | alice@example.com | `senha123` |
| Bruno Souza | bruno@example.com | `senha456` |
| Carla Lima | carla@example.com | `senha789` |

Produtos: 8 itens (ids 1–8). O produto **8** ("Produto quase esgotado") tem só 2 unidades, útil para testar erro de estoque.

Compras: Alice tem 2 compras e Bruno tem 1 (Carla não tem nenhuma). O estoque já reflete essas compras.

## Logs

Cada evento interno é registrado em JSON, com a camada de origem (`server`, `controller`, `middleware`, `service`, `repository`). Saem no console e em `logs/`:

- `logs/app.log`: todos os eventos
- `logs/<camada>.log`: um arquivo por camada (ex.: `logs/service.log`)

Exemplo de linha:

```json
{"timestamp":"2026-12-01T12:00:00.000Z","level":"warn","layer":"service","message":"[PurchaseService] Compra rejeitada: estoque insuficiente","meta":{"userId":1}}
```

Senhas e tokens nunca são registrados. Use `LOG_LEVEL` para ajustar o volume.

## URLs importantes

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/docs
- OpenAPI JSON: http://localhost:3000/docs.json
- Health check: http://localhost:3000/health

## Notas finais

- Os dados são perdidos ao reiniciar (banco em memória). Para persistir, basta trocar a implementação dos repositories.
- Senhas são guardadas com hash (bcrypt). Troque o `JWT_SECRET` fora de ambiente de desenvolvimento.
- Não há testes automatizados, por decisão do projeto; a estrutura em camadas facilita criá-los depois.
- Não há rate limiting nem HTTPS; adicione-os antes de expor a API publicamente.
