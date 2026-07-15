# Controle de Gastos Residenciais

Aplicação para cadastrar pessoas, registrar receitas e despesas e acompanhar o saldo individual e consolidado da residência.

## Tecnologias

- .NET 8, ASP.NET Core e Entity Framework Core
- SQLite
- React, TypeScript e Tailwind CSS
- Vite

## Estrutura

```text
backend/   API, regras de negócio e persistência
frontend/  interface web responsiva
```

## Como executar

### API

É necessário ter o SDK do .NET 8 instalado.

```bash
cd backend
dotnet restore
dotnet run
```

A API estará disponível em `http://localhost:5080`. No ambiente de desenvolvimento, a documentação interativa pode ser acessada em `http://localhost:5080/swagger`.

O banco `gastos.db` é criado automaticamente dentro da pasta `backend` na primeira execução. Os dados permanecem no arquivo entre execuções.

### Interface web

É necessário ter o Node.js instalado.

```bash
cd frontend
npm install
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

Se a API estiver em outro endereço, copie `.env.example` para `.env.local` e altere `VITE_API_URL`.

## Regras de negócio

- Cada transação pertence a uma pessoa previamente cadastrada.
- Pessoas menores de 18 anos podem registrar somente despesas.
- Ao excluir uma pessoa, todas as transações vinculadas são excluídas na mesma operação.
- O saldo corresponde ao total de receitas menos o total de despesas.
- O resumo apresenta os valores por pessoa e um consolidado geral.

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/pessoas` | Lista as pessoas |
| `POST` | `/api/pessoas` | Cadastra uma pessoa |
| `DELETE` | `/api/pessoas/{id}` | Exclui a pessoa e suas transações |
| `GET` | `/api/transacoes` | Lista as transações |
| `POST` | `/api/transacoes` | Registra uma transação |

## Verificação de produção

```bash
dotnet build ControleGastos.sln --configuration Release
cd frontend
npm run lint
npm run build
```

