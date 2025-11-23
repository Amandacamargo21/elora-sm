# 🏥 Clínica Backend API

Backend API para sistema de gestão de clínica médica desenvolvido com Node.js, TypeScript, Express e Prisma.

## 📋 Estrutura do Projeto

Este é um dos 4 repositórios que compõem o sistema completo:

1. **clinica-backend-api** (este repositório) - Backend API
2. **clinica-web-frontend** - Frontend Web
3. **clinica-mobile-professional** - App Mobile para Profissionais
4. **clinica-mobile-client** - App Mobile para Clientes

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **TypeScript** - Superset JavaScript com tipagem estática
- **Express** - Framework web minimalista
- **Prisma** - ORM moderno para Node.js e TypeScript
- **PostgreSQL** - Banco de dados relacional
- **Redis** - Cache e sessões
- **JWT** - Autenticação via tokens
- **Docker** - Containerização

## 📁 Estrutura de Pastas

```
clinica-backend-api/
├── src/
│   ├── config/          # Configurações (database, env, etc)
│   ├── controllers/     # Controladores das rotas
│   ├── middlewares/     # Middlewares (auth, validação, etc)
│   ├── routes/          # Definição de rotas
│   ├── services/        # Lógica de negócio
│   ├── types/           # Tipos TypeScript
│   ├── utils/           # Funções utilitárias
│   └── server.ts        # Arquivo principal do servidor
├── prisma/
│   ├── schema.prisma    # Schema do banco de dados
│   └── seed.ts          # Dados iniciais
├── docker-compose.yml   # Configuração Docker
├── .env.example         # Exemplo de variáveis de ambiente
└── package.json
```

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Node.js 18+ instalado
- Docker e Docker Compose instalados
- Yarn ou npm

### Passo a Passo

1. **Clone o repositório**
```bash
git clone <repository-url>
cd clinica-backend-api
```

2. **Instale as dependências**
```bash
yarn install
# ou
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Inicie os containers Docker (PostgreSQL e Redis)**
```bash
docker-compose up -d
```

5. **Execute as migrations do Prisma**
```bash
yarn prisma:migrate
# ou
npm run prisma:migrate
```

6. **Gere o Prisma Client**
```bash
yarn prisma:generate
# ou
npm run prisma:generate
```

7. **Popule o banco com dados iniciais (opcional)**
```bash
yarn prisma:seed
# ou
npm run prisma:seed
```

## 🏃 Executando o Projeto

### Modo Desenvolvimento
```bash
yarn dev
# ou
npm run dev
```

O servidor estará disponível em `http://localhost:3000`

### Modo Produção
```bash
# Build
yarn build
# ou
npm run build

# Start
yarn start
# ou
npm start
```

## 📝 Scripts Disponíveis

```bash
yarn dev              # Inicia servidor em modo desenvolvimento
yarn build            # Compila TypeScript para JavaScript
yarn start            # Inicia servidor em produção
yarn prisma:generate  # Gera Prisma Client
yarn prisma:migrate   # Executa migrations
yarn prisma:studio    # Abre Prisma Studio (GUI do banco)
yarn prisma:seed      # Popula banco com dados iniciais
yarn lint             # Executa ESLint
yarn test             # Executa testes
```

## 🗄️ Modelos do Banco de Dados

### User
- Base para autenticação
- Roles: ADMIN, PROFESSIONAL, CLIENT

### Professional
- Profissionais de saúde
- Vinculado a User
- Campos: nome, CPF, telefone, especialização, registro profissional

### Client
- Pacientes/Clientes
- Vinculado a User
- Campos: nome, CPF, telefone, data nascimento, endereço

### Schedule
- Horários disponíveis dos profissionais
- Configuração por dia da semana

### Appointment
- Agendamentos
- Status: SCHEDULED, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW

## 🔐 Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação. Inclua o token no header das requisições:

```
Authorization: Bearer <seu-token-jwt>
```

## 🌐 Endpoints (em desenvolvimento)

```
GET  /health                    # Health check
GET  /                          # Informações da API
POST /api/v1/auth/login         # Login
POST /api/v1/auth/register      # Registro
GET  /api/v1/users              # Listar usuários
...
```

## 📦 Docker

O projeto inclui `docker-compose.yml` com:
- PostgreSQL 16
- Redis 7

```bash
# Iniciar containers
docker-compose up -d

# Parar containers
docker-compose down

# Ver logs
docker-compose logs -f
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

## 👥 Usuários de Teste (após seed)

```
Admin:
Email: admin@clinica.com
Senha: admin123

Profissional:
Email: profissional@clinica.com
Senha: prof123

Cliente:
Email: cliente@clinica.com
Senha: client123
```
