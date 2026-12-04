# Relatório de testes de JSON Schema: API de Compras

- Execução: 2026-12-03T00:54:22.420Z
- Base: http://localhost:3000
- Especificação: `swagger.json` (raiz do projeto)
- Resultado: **24 aprovados, 0 reprovados** de 24

## Critérios

- Um teste por combinação de operação (verbo + endpoint) e status code documentado.
- Reprova se o status for diferente do esperado, se o corpo não for JSON ou se violar o schema (`type`, `items`, `properties`, `required`, `format: date-time`).
- Campos ausentes ou não descritos são registrados como observação, sem reprovar, pois os schemas de resposta não definem `required` nem `additionalProperties: false`.
- Senhas e tokens aparecem como `***`; a validação usa o valor original.

## Testes executados

| ID | Operação | Status esperado | Status recebido | Resultado | Observações |
|---|---|---|---|---|---|
| CT01 | GET /health | 200 | 200 | Aprovado | 0 |
| CT02 | POST /auth/register | 201 | 201 | Aprovado | 0 |
| CT03 | POST /auth/register | 400 | 400 | Aprovado | 0 |
| CT04 | POST /auth/register | 409 | 409 | Aprovado | 1 |
| CT05 | POST /auth/login | 200 | 200 | Aprovado | 0 |
| CT06 | POST /auth/login | 400 | 400 | Aprovado | 1 |
| CT07 | POST /auth/login | 401 | 401 | Aprovado | 1 |
| CT08 | GET /products | 200 | 200 | Aprovado | 0 |
| CT09 | GET /products | 401 | 401 | Aprovado | 1 |
| CT10 | GET /products/{id} | 200 | 200 | Aprovado | 0 |
| CT11 | GET /products/{id} | 400 | 400 | Aprovado | 1 |
| CT12 | GET /products/{id} | 401 | 401 | Aprovado | 1 |
| CT13 | GET /products/{id} | 404 | 404 | Aprovado | 1 |
| CT14 | POST /purchases | 201 | 201 | Aprovado | 0 |
| CT15 | POST /purchases | 400 | 400 | Aprovado | 1 |
| CT16 | POST /purchases | 401 | 401 | Aprovado | 1 |
| CT17 | POST /purchases | 404 | 404 | Aprovado | 1 |
| CT18 | POST /purchases | 409 | 409 | Aprovado | 0 |
| CT19 | GET /purchases | 200 | 200 | Aprovado | 0 |
| CT20 | GET /purchases | 401 | 401 | Aprovado | 1 |
| CT21 | GET /purchases/{id} | 200 | 200 | Aprovado | 0 |
| CT22 | GET /purchases/{id} | 400 | 400 | Aprovado | 1 |
| CT23 | GET /purchases/{id} | 401 | 401 | Aprovado | 1 |
| CT24 | GET /purchases/{id} | 404 | 404 | Aprovado | 1 |

## Detalhes

### CT01: GET /health → 200

**1) Requisição enviada**

```http
GET http://localhost:3000/health
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "example": "ok"
    },
    "uptimeSeconds": {
      "type": "integer",
      "example": 42
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "database": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "example": "in-memory"
        },
        "users": {
          "type": "integer"
        },
        "products": {
          "type": "integer"
        },
        "purchases": {
          "type": "integer"
        }
      }
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
{
  "status": "ok",
  "uptimeSeconds": 5741,
  "timestamp": "2026-12-03T00:54:22.222Z",
  "database": {
    "type": "in-memory",
    "users": 4,
    "products": 8,
    "purchases": 3
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT02: POST /auth/register → 201

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Teste Schema",
  "email": "schema.1796259262224@example.com",
  "password": "***"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Nome do Usuário"
    },
    "email": {
      "type": "string",
      "example": "usuario@dominio.com"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 5,
  "name": "Teste Schema",
  "email": "schema.1796259262224@example.com",
  "createdAt": "2026-12-03T00:54:22.278Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT03: POST /auth/register → 400

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "Dados de cadastro inválidos",
  "details": [
    "name é obrigatório",
    "email inválido",
    "password deve ter ao menos 6 caracteres"
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT04: POST /auth/register → 409

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "Teste Schema",
  "email": "alice@example.com",
  "password": "***"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 409, `application/json; charset=utf-8`)

```json
{
  "error": "E-mail já cadastrado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT05: POST /auth/login → 200

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "***"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Nome do Usuário"
        },
        "email": {
          "type": "string",
          "example": "usuario@dominio.com"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
{
  "token": "***",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Alice Silva",
    "email": "alice@example.com",
    "createdAt": "2026-12-02T23:18:41.931Z"
  }
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT06: POST /auth/login → 400

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "email e password são obrigatórios"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT07: POST /auth/login → 401

**1) Requisição enviada**

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "***"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Credenciais inválidas"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT08: GET /products → 200

**1) Requisição enviada**

```http
GET http://localhost:3000/products
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "name": {
        "type": "string",
        "example": "Nome do produto"
      },
      "description": {
        "type": "string",
        "example": "Descrição do produto"
      },
      "price": {
        "type": "number",
        "format": "float",
        "example": 10.5
      },
      "stock": {
        "type": "integer",
        "example": 50
      }
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "name": "Arroz 5kg",
    "description": "Arroz branco tipo 1",
    "price": 29.9,
    "stock": 98
  },
  {
    "id": 2,
    "name": "Feijão 1kg",
    "description": "Feijão carioca",
    "price": 8.5,
    "stock": 147
  },
  {
    "id": 3,
    "name": "Café 500g",
    "description": "Café torrado e moído",
    "price": 18.75,
    "stock": 79
  },
  {
    "id": 4,
    "name": "Leite 1L",
    "description": "Leite integral UHT",
    "price": 4.99,
    "stock": 194
  },
  {
    "id": 5,
    "name": "Macarrão 500g",
    "description": "Espaguete",
    "price": 5.49,
    "stock": 118
  },
  {
    "id": 6,
    "name": "Azeite 500ml",
    "description": "Azeite de oliva extra virgem",
    "price": 39.9,
    "stock": 29
  },
  {
    "id": 7,
    "name": "Sabão em pó 1kg",
    "description": "Sabão em pó para roupas",
    "price": 12.9,
    "stock": 60
  },
  {
    "id": 8,
    "name": "Produto quase esgotado",
    "description": "Útil para testar estoque insuficiente",
    "price": 9.99,
    "stock": 2
  }
]
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT09: GET /products → 401

**1) Requisição enviada**

```http
GET http://localhost:3000/products
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação ausente"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT10: GET /products/{id} → 200

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Nome do produto"
    },
    "description": {
      "type": "string",
      "example": "Descrição do produto"
    },
    "price": {
      "type": "number",
      "format": "float",
      "example": 10.5
    },
    "stock": {
      "type": "integer",
      "example": 50
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "name": "Arroz 5kg",
  "description": "Arroz branco tipo 1",
  "price": 29.9,
  "stock": 98
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT11: GET /products/{id} → 400

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "id deve ser um inteiro"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT12: GET /products/{id} → 401

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação ausente"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT13: GET /products/{id} → 404

**1) Requisição enviada**

```http
GET http://localhost:3000/products/9999
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Produto 9999 não encontrado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT14: POST /purchases → 201

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer ***
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "name": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 21
    },
    "status": {
      "type": "string",
      "example": "CONFIRMED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz 5kg",
      "unitPrice": 29.9,
      "quantity": 1,
      "subtotal": 29.9
    }
  ],
  "total": 29.9,
  "status": "CONFIRMED",
  "createdAt": "2026-12-03T00:54:22.401Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT15: POST /purchases → 400

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer ***
Content-Type: application/json

{
  "items": []
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "items deve ser uma lista com ao menos um item"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT16: POST /purchases → 401

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação ausente"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT17: POST /purchases → 404

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer ***
Content-Type: application/json

{
  "items": [
    {
      "productId": 9999,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Produto 9999 não encontrado"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT18: POST /purchases → 409

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer ***
Content-Type: application/json

{
  "items": [
    {
      "productId": 8,
      "quantity": 9999
    }
  ]
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 409, `application/json; charset=utf-8`)

```json
{
  "error": "Estoque insuficiente",
  "details": [
    "Estoque insuficiente para \"Produto quase esgotado\": solicitado 9999, disponível 2"
  ]
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT19: GET /purchases → 200

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number"
            },
            "quantity": {
              "type": "integer"
            },
            "subtotal": {
              "type": "number"
            }
          }
        }
      },
      "total": {
        "type": "number",
        "example": 21
      },
      "status": {
        "type": "string",
        "example": "CONFIRMED"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 29.9,
        "quantity": 2,
        "subtotal": 59.8
      },
      {
        "productId": 3,
        "name": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 78.55,
    "status": "CONFIRMED",
    "createdAt": "2026-12-02T23:18:42.043Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 4,
        "name": "Leite 1L",
        "unitPrice": 4.99,
        "quantity": 6,
        "subtotal": 29.94
      }
    ],
    "total": 29.94,
    "status": "CONFIRMED",
    "createdAt": "2026-12-02T23:18:42.044Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 29.9,
        "quantity": 1,
        "subtotal": 29.9
      }
    ],
    "total": 29.9,
    "status": "CONFIRMED",
    "createdAt": "2026-12-03T00:54:22.401Z"
  }
]
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT20: GET /purchases → 401

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação ausente"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT21: GET /purchases/{id} → 200

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "name": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 21
    },
    "status": {
      "type": "string",
      "example": "CONFIRMED"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz 5kg",
      "unitPrice": 29.9,
      "quantity": 2,
      "subtotal": 59.8
    },
    {
      "productId": 3,
      "name": "Café 500g",
      "unitPrice": 18.75,
      "quantity": 1,
      "subtotal": 18.75
    }
  ],
  "total": 78.55,
  "status": "CONFIRMED",
  "createdAt": "2026-12-02T23:18:42.043Z"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.

### CT22: GET /purchases/{id} → 400

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "id deve ser um inteiro"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT23: GET /purchases/{id} → 401

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação ausente"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)

### CT24: GET /purchases/{id} → 404

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/9999
Authorization: Bearer ***
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string",
      "example": "Mensagem de erro"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```

**3) JSON recebido** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Compra 9999 não encontrada"
}
```

**4) Possíveis erros identificados**

- Nenhum erro de conformidade.
- ⚠️ Observação: $.details: descrito no schema, ausente na resposta (não é obrigatório)
