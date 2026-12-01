# Estudaí — Plataforma de Organização Acadêmica

**Conectando estudantes, compartilhando conhecimento.**

O Estudaí é uma plataforma acadêmica desenvolvida por uma equipe de 5 integrantes como projeto universitário. Seu objetivo é facilitar a organização dos estudos e incentivar a colaboração entre estudantes por meio de disciplinas, tarefas, monitorias e agendamentos.

## Funcionalidades

O sistema possui cinco módulos principais:

1. **Estudantes:** gerenciamento dos dados dos estudantes.
2. **Disciplinas:** cadastro e gerenciamento das disciplinas.
3. **Tarefas:** organização de atividades acadêmicas e seus prazos.
4. **Monitorias:** divulgação e gerenciamento de monitorias.
5. **Agendamentos:** solicitação e gerenciamento de agendamentos de monitorias.

## Perfis de acesso

O sistema possui dois perfis:

### Estudante
- Consultar disciplinas e monitorias.
- Visualizar e gerenciar seus próprios agendamentos.
- Não possui permissão para cadastrar, editar ou excluir disciplinas, tarefas e monitorias.
- Não pode consultar ou alterar os dados de outros estudantes.

### Monitor
- Gerenciar estudantes.
- Cadastrar, editar e excluir disciplinas.
- Gerenciar tarefas acadêmicas.
- Cadastrar, editar e excluir monitorias.
- Consultar e gerenciar agendamentos.

**Solicitação de Monitor:** durante o cadastro, o usuário pode solicitar o perfil de Monitor. A solicitação precisa ser aprovada antes da liberação das permissões. Após a aprovação, é necessário entrar novamente na conta para atualizar o perfil de acesso.

## Tecnologias utilizadas

### Frontend
- React 18
- Vite 5
- Bootstrap 5
- Axios
- React Router DOM 6

### Backend
- Node.js
- Express
- MySQL
- mysql2/promise
- JSON Web Token (JWT)
- bcrypt
- dotenv
- cors

## Estrutura do repositório

```text
estudai/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── routes/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── database/
├── .gitignore
└── README.md
```

## Pré-requisitos

- Node.js 18 ou superior.
- npm 9 ou superior.
- MySQL 8.0 ou superior.
- Banco de dados `estudai` criado e configurado.

## Instalação e configuração

### 1. Backend

Entre na pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Configure as credenciais do MySQL:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=estudai
DB_PORT=3306
```

Inicie o servidor:

```bash
npm run dev
```

O backend estará disponível em:

`http://localhost:3001`

### 2. Frontend

Abra outro terminal:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o frontend:

```bash
npm run dev
```

O frontend estará disponível em:

`http://localhost:5173`

## Scripts disponíveis

### Backend

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor em desenvolvimento |
| `npm start` | Inicia o servidor |

### Frontend

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o Vite |
| `npm run build` | Gera a versão de produção |
| `npm run preview` | Visualiza o build de produção |

## Banco de dados

O projeto utiliza o MySQL como sistema gerenciador de banco de dados.

O banco utilizado é `estudai`, contendo as tabelas necessárias para os módulos de estudantes, disciplinas, tarefas, monitorias e agendamentos.

A conexão é realizada pelo backend utilizando `mysql2/promise`.

**Importante:** não execute scripts de criação ou alteração das tabelas sem verificar previamente a estrutura existente do banco.

## Segurança

- Autenticação por JWT.
- Senhas protegidas com bcrypt.
- Controle de acesso conforme o perfil do usuário.
- Validação de permissões no backend.
- Proteção dos dados dos estudantes.
- Arquivos `.env` não devem ser enviados ao repositório.

## Objetivo acadêmico

O Estudaí busca contribuir para a organização acadêmica e a colaboração entre estudantes, facilitando o acesso ao conhecimento e incentivando o compartilhamento de experiências por meio das monitorias.

## Licença

Projeto acadêmico desenvolvido para fins educacionais.