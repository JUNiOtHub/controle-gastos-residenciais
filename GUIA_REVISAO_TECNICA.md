# Controle de Gastos Residenciais

## Sobre o projeto

Meu nome é **Ronaldo Junior** e esse projeto foi desenvolvido para mostrar um pouco da forma como eu programo e resolvo problemas.

A ideia era criar um sistema simples para controlar os gastos de uma casa. Nele é possível cadastrar as pessoas, adicionar receitas e despesas e acompanhar quanto cada pessoa gastou ou recebeu, além de mostrar o total geral da residência.

Durante o desenvolvimento tentei deixar tudo organizado para facilitar tanto o uso quanto a manutenção do código.

---

# Como pensei no projeto

Quando comecei, achei melhor separar o sistema em duas partes.

Fiz um **backend em .NET 8**, onde ficam todas as regras e o banco de dados, e um **frontend em React**, responsável apenas pela interface.

Escolhi fazer assim porque gosto de deixar cada parte fazendo sua função. O frontend mostra as informações para o usuário, enquanto o backend fica responsável por validar os dados e salvar tudo corretamente.

---

# A regra dos menores de idade

Uma regra que achei interessante colocar foi impedir que pessoas menores de 18 anos possam cadastrar receitas.

No React eu já bloqueio essa opção para o usuário entender o motivo, mas também coloquei essa mesma validação no backend.

Fiz isso porque aprendi que não é uma boa prática confiar apenas no frontend. Mesmo que alguém tente acessar a API diretamente, a regra continua funcionando.

---

# Organização do código

Procurei deixar o código o mais organizado possível.

No backend separei Controllers, DTOs, entidades e o banco de dados.

No frontend dividi a aplicação em componentes, como formulário de pessoas, formulário de transações e tabela de resumo.

Achei que dessa forma ficaria mais fácil encontrar as coisas caso eu precise alterar alguma funcionalidade depois.

---

# Banco de dados

Escolhi usar SQLite porque queria um banco simples.

Quem baixar o projeto consegue executar sem instalar um servidor de banco de dados.

Também utilizei o `EnsureCreated()` para criar o banco automaticamente quando ele ainda não existe.

Se esse sistema fosse crescer bastante, provavelmente eu trocaria isso por Migrations.

---

# Por que usei DTOs

Eu usei DTOs porque não queria receber diretamente as entidades do banco.

Assim consigo controlar exatamente quais informações podem ser enviadas para a API.

Além disso, caso eu mude alguma coisa no banco futuramente, fica mais fácil adaptar sem afetar o frontend.

---

# Frontend

No React procurei deixar cada componente responsável por uma tarefa.

Também coloquei todas as chamadas da API em um arquivo separado.

Achei melhor fazer assim porque, se algum dia o endereço da API mudar, preciso alterar apenas um lugar.

---

# Algumas escolhas que fiz

Utilizei `decimal` para trabalhar com dinheiro porque ele é mais indicado para valores financeiros.

Também usei `async` e `await` nas consultas do banco porque já estou acostumando a utilizar programação assíncrona e isso evita bloquear a aplicação enquanto ela espera uma resposta.

---

# O que eu ainda melhoraria

Esse projeto ainda pode evoluir bastante.

Se eu continuasse desenvolvendo ele, as primeiras coisas que faria seriam:

* adicionar autenticação;
* criar testes automatizados;
* colocar filtros por data;
* criar categorias para receitas e despesas;
* usar Migrations no banco;
* adicionar edição das transações.

---

# O que aprendi

Esse projeto me ajudou bastante a entender como funciona a comunicação entre frontend e backend.

Também consegui praticar validações, organização do código, consumo de API e persistência de dados.

Ainda tenho muita coisa para aprender, mas gosto de sempre tentar fazer o projeto da forma mais organizada possível e entender o motivo de cada decisão que tomo.

Meu objetivo não foi só fazer funcionar, mas também aprender durante o desenvolvimento e construir uma base que possa ser melhorada no futuro.

---

**Ronaldo Junior**
