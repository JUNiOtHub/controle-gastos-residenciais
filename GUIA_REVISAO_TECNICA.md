# Controle de Gastos Residenciais

## Meu guia para apresentar o projeto

Criei este material para me ajudar a lembrar dos pontos principais durante a conversa com o recrutador. Não é um roteiro para decorar palavra por palavra. A ideia é entender o que eu fiz, explicar do meu jeito e, se surgir uma pergunta mais técnica, saber mostrar onde aquela decisão aparece no projeto.

## Como eu apresentaria o sistema

Este é um sistema de controle de gastos residenciais. Nele eu consigo cadastrar as pessoas da casa e registrar receitas ou despesas para cada uma. A tela calcula quanto cada pessoa recebeu, quanto gastou e qual é o saldo. Também existe um total geral da residência.

Eu coloquei uma regra específica para menores de 18 anos: eles podem ter despesas registradas, mas não receitas. Essa validação aparece na interface para orientar quem está usando, mas também existe no backend. Então a regra continua valendo mesmo se alguém tentar chamar a API diretamente.

O projeto foi separado em duas partes:

- o backend foi feito em .NET 8, com ASP.NET Core, Entity Framework Core e SQLite;
- o frontend foi feito com React, TypeScript, Tailwind CSS e Vite.

Escolhi essa separação porque deixa cada parte com uma responsabilidade bem clara. O frontend cuida da experiência do usuário, enquanto o backend valida as regras e salva os dados.

## Perguntas que podem aparecer na conversa

### O que esse projeto resolve?

Ele resolve um controle básico de movimentações financeiras dentro de uma residência. Em vez de deixar receitas e despesas soltas, o sistema liga cada lançamento a uma pessoa e já mostra os valores individuais e o resultado geral da casa.

Eu procurei manter o projeto pequeno, mas completo. Preferi entregar o fluxo funcionando de ponta a ponta: cadastro, validação, persistência, cálculo dos totais e exclusão.

### Como você organizou o projeto?

Eu separei em `backend` e `frontend`. No backend ficam os controladores, os DTOs, as entidades e a configuração do banco. No frontend, dividi a tela em componentes para cadastro de pessoa, cadastro de transação e resumo dos valores.

O `App` coordena o carregamento dos dados e as operações principais. Os componentes cuidam de suas próprias partes da interface. Para o tamanho atual do sistema, achei uma divisão simples e suficiente.

### Por que você não criou mais camadas no backend?

Eu pensei no tamanho real do projeto. Criar repository genérico, vários serviços e projetos separados deixaria a estrutura maior, mas não necessariamente melhor.

Hoje os controladores ainda conseguem ser entendidos com facilidade e as responsabilidades principais já estão separadas por DTOs, entidades e contexto do banco. Se as regras começassem a crescer, eu tiraria a lógica dos controladores e criaria uma camada de serviço ou de aplicação. Não quis adicionar complexidade antes de ela ser necessária.

### Por que você escolheu .NET 8?

Porque é uma versão LTS e oferece uma base moderna e estável para a API. Também gosto da integração do ASP.NET Core com validação, injeção de dependência, documentação da API e Entity Framework.

No projeto consegui manter a configuração enxuta e usar operações assíncronas no acesso ao banco sem precisar montar muita infraestrutura.

### O que os controladores fazem?

O `PessoasController` lista, cadastra e exclui pessoas. O `TransacoesController` lista e registra transações.

Além de receber as requisições, eles verificam situações que dependem do sistema, como confirmar se a pessoa realmente existe e impedir uma receita para alguém menor de idade. Depois disso, coordenam a gravação no banco e devolvem o código HTTP adequado.

### Por que usar DTOs em vez de receber as entidades diretamente?

Usei DTOs para deixar explícito o que a API aceita. No cadastro de pessoa, por exemplo, o cliente informa nome e idade, mas não controla o identificador.

Isso evita receber campos que não deveriam vir de fora e também diminui o acoplamento entre o formato da API e as classes salvas no banco. Se eu precisar mudar uma entidade depois, não sou obrigado a quebrar o contrato do frontend.

### Como os dados de entrada são validados?

Usei Data Annotations nos DTOs para regras como campos obrigatórios, limite de caracteres, faixa de idade e valor mínimo. O ASP.NET Core já transforma essas falhas em uma resposta `400`.

Também fiz verificações no controlador quando a validação depende de algo além do formato do campo. É o caso de procurar a pessoa no banco e conferir a idade dela antes de aceitar uma receita.

### Por que validar a regra de menor no frontend e no backend?

No frontend, a validação melhora a experiência. Quando uma pessoa menor é escolhida, a opção de receita fica indisponível e a tela explica o motivo imediatamente.

Mas eu não posso confiar somente na interface. Alguém pode chamar a API sem usar o site. Por isso o backend repete a verificação e é ele quem dá a decisão final. Para mim, a interface orienta e o servidor garante.

### Uma pessoa com 18 anos pode cadastrar receita?

Pode. A condição bloqueia somente quem tem menos de 18 anos. Com 18 anos ou mais, tanto receita quanto despesa são aceitas.

### Por que você usou `decimal` para dinheiro?

Porque `float` e `double` trabalham com representação binária e podem gerar pequenas diferenças de precisão em valores decimais. Para dinheiro, prefiro `decimal`, que tem um comportamento mais previsível nesse tipo de cálculo.

Também deixei o valor mínimo em um centavo. Despesas não são salvas como números negativos: o campo `tipo` é que diz se o lançamento é receita ou despesa.

### Por que os métodos do banco são assíncronos?

Porque consultar e gravar no banco envolve tempo de espera. Com `async` e `await`, o servidor não precisa manter uma thread parada enquanto espera a operação terminar.

Em um projeto pequeno isso talvez não apareça visualmente, mas é uma prática que ajuda a API a lidar melhor com várias requisições.

### Para que serve o `CancellationToken`?

Ele permite interromper a operação se a própria requisição for cancelada. Se o cliente fechar a conexão, por exemplo, o backend não precisa continuar uma consulta que já não terá mais utilidade.

### Por que usar `AsNoTracking` nas consultas?

Nas listagens eu só preciso ler e devolver os dados. Não vou alterar aquelas entidades depois. O `AsNoTracking` evita que o Entity Framework mantenha esses objetos no controle de mudanças, economizando um pouco de memória e processamento.

### Por que usar `Select` antes de devolver os dados?

Com o `Select`, eu monto exatamente a resposta que quero enviar. Assim não exponho a entidade inteira e o banco busca somente os campos necessários para aquela tela.

Isso também deixa mais claro o contrato da resposta e facilita mudar a estrutura interna sem afetar quem consome a API.

### Como você escolheu os códigos HTTP?

Tentei seguir o significado de cada operação:

- `200` para consultas que deram certo;
- `201` quando um cadastro foi criado;
- `204` depois de uma exclusão sem conteúdo para devolver;
- `400` quando os dados são inválidos;
- `404` quando a pessoa informada não existe.

Isso ajuda o frontend e qualquer outro cliente a entenderem o resultado sem depender apenas do texto da mensagem.

## Banco de dados

### Por que SQLite?

O SQLite combina com a proposta do projeto porque funciona em um arquivo e não exige instalar um servidor de banco. Para quem for baixar e avaliar, basta iniciar a aplicação.

Os dados ficam no arquivo `gastos.db`, dentro do backend, e continuam salvos depois que o sistema é fechado. Para um sistema local e com o volume esperado aqui, ele atende bem.

### O que o `EnsureCreated` faz?

Na inicialização, ele verifica se o banco existe e cria a estrutura necessária quando ainda não existe. Usei isso porque o projeto tem um esquema inicial pequeno e precisava ser simples de executar.

Eu não trataria essa escolha como solução definitiva para produção. Se o banco precisasse evoluir sem perder dados, trocaria por migrations para manter um histórico das mudanças.

### Como pessoa e transação se relacionam?

Uma pessoa pode ter várias transações e cada transação pertence a uma pessoa. O `PessoaId` faz essa ligação e existe uma chave estrangeira protegendo a integridade no banco.

Também há um índice nessa coluna, porque é comum procurar as transações de uma pessoa específica.

### O que acontece ao excluir uma pessoa?

Antes de excluir, o frontend pede uma confirmação e avisa que os lançamentos daquela pessoa também serão removidos.

No backend eu removo primeiro as transações relacionadas e depois a pessoa. Essas operações acontecem dentro de uma transação do banco. Se alguma parte falhar, a operação não fica aplicada pela metade.

### Por que não deixou a exclusão em cascata automática?

Eu configurei como `Restrict` porque quis deixar a regra de exclusão explícita no código. Dessa forma, não dependo de um comportamento escondido do banco para apagar os registros relacionados.

Uma cascata também seria uma escolha possível, mas neste projeto preferi mostrar claramente a ordem da operação e controlar tudo dentro da mesma transação.

## Frontend

### Por que React com TypeScript?

Usei React para separar a tela em componentes e atualizar a interface conforme os dados mudam. O TypeScript me ajuda a manter o formato de pessoas, transações e propriedades dos componentes consistente com a API.

Ele não substitui os testes, mas pega vários erros ainda durante o desenvolvimento e durante o build.

### Como você dividiu os componentes?

O `FormPessoa` cuida do cadastro de pessoas. O `FormTransacao` cuida dos lançamentos e da regra visual relacionada à idade. A `TabelaTotais` monta o resumo, calcula os valores e permite excluir uma pessoa.

O `App` fica responsável por buscar os dados e passar as ações para cada componente. Eu evitei colocar tudo em um único arquivo porque ficaria mais difícil entender e manter.

### Por que a comunicação com a API está em outro arquivo?

Centralizei as requisições em `services/api.ts`. Ali ficam o endereço da API, os cabeçalhos e a leitura das mensagens de erro.

Desse jeito, os componentes não precisam repetir `fetch` e ficam mais focados na interface. Se o endereço, a autenticação ou o formato dos erros mudar, existe um ponto principal para ajustar.

### Como os dados são carregados quando a página abre?

O `App` usa `useEffect` no carregamento inicial. Pessoas e transações são buscadas juntas com `Promise.all`, porque uma consulta não precisa esperar a outra terminar.

Depois disso, os resultados ficam no estado da aplicação e são passados para os componentes.

### Por que não buscar tudo novamente depois de cada cadastro?

A própria API devolve o registro criado. Então eu aproveito essa resposta e adiciono o item ao estado que já existe. Na exclusão faço algo parecido, retirando localmente a pessoa e as transações ligadas a ela.

Para este projeto, que tem um fluxo simples e um único usuário operando a tela, isso evita requisições desnecessárias e deixa a resposta mais rápida.

### Como os totais são calculados?

Para cada pessoa, separo suas receitas e despesas, somo os dois grupos e calculo o saldo. Depois junto os resultados individuais para chegar ao total geral.

Não criei outro estado só para os totais. Eles são derivados das listas de pessoas e transações com `useMemo`. Assim eu não preciso manter três fontes de informação sincronizadas manualmente.

### Por que usar `useMemo`?

O cálculo só precisa ser feito novamente quando pessoas ou transações mudarem. Se o componente renderizar por outro motivo, como o estado do botão de exclusão, o resultado anterior pode ser reaproveitado.

Com poucos registros o ganho de desempenho é pequeno, mas a dependência do cálculo fica clara no código.

### Como os erros da API aparecem para o usuário?

A função que faz as requisições tenta interpretar o formato de erro devolvido pelo ASP.NET Core. Depois transforma a mensagem mais útil em um erro que o componente consegue mostrar perto da ação realizada.

Também existe um aviso geral quando a aplicação não consegue carregar os dados iniciais, indicando que a API pode não estar em execução.

### A interface funciona em diferentes tamanhos de tela?

Sim. Eu testei o layout desde 320 pixels até telas ultrawide.

No celular, os formulários ficam em uma coluna, os campos ganham espaço suficiente para toque e o resumo aparece em cartões, sem obrigar a pessoa a arrastar uma tabela para o lado. Em tablets e desktops, o resumo volta para o formato de tabela. Quando existe largura suficiente, os dois formulários ficam lado a lado.

Também limitei a largura máxima do conteúdo em telas muito grandes. Assim o sistema aproveita o monitor sem deixar textos e campos exageradamente espalhados.

### Você pensou em acessibilidade?

Sim, dentro do escopo do projeto. Os campos possuem `label`, mensagens importantes usam `role="alert"`, botões que mostram apenas ícones têm `aria-label` e os ícones decorativos não são lidos como conteúdo.

Também mantive foco visível nos campos e desabilitei botões durante operações em andamento para evitar envios repetidos.

## Segurança e integridade

### Quais cuidados de segurança você tomou?

A API não recebe as entidades diretamente, valida os campos e não aceita identificadores controlados pelo cliente nos cadastros. As referências são conferidas no banco e as regras importantes não dependem do frontend.

O Entity Framework gera consultas parametrizadas, o que ajuda a evitar injeção SQL. O CORS também está limitado à origem configurada para o frontend.

### O sistema tem autenticação?

Não. Autenticação não fazia parte do escopo que eu estava resolvendo. Preferi não inventar usuários e permissões sem uma necessidade definida.

Se o sistema fosse publicado ou usado por várias residências, autenticação seria uma das primeiras evoluções. Eu também relacionaria todos os dados à conta autenticada para impedir que um usuário acessasse informações de outro.

### CORS protege a API sozinho?

Não. CORS é uma política aplicada pelo navegador para controlar chamadas feitas por outras origens. Ele não substitui login, autorização nem validação. Um cliente fora do navegador ainda pode tentar chamar a API.

## Testes e decisões que eu reconheço como melhorias

### Como você verificou o projeto?

Eu compilei o backend em modo Release e validei os endpoints com o SQLite em execução. No frontend rodei lint, verificação do TypeScript e build de produção.

Também testei a aplicação funcionando com backend e frontend juntos. Conferi os fluxos de pessoa adulta, pessoa menor, receita, despesa, bloqueio da receita para menor, exclusão e cálculo dos totais. Na parte visual, verifiquei celular, tablet, desktop e tela ultrawide, inclusive procurando rolagem lateral indesejada e erros no console.

### Por que não existem testes automatizados?

Nesta entrega eu priorizei fechar o fluxo completo e testar a integração funcionando. Sei que testes manuais não substituem uma suíte automatizada.

Se eu continuasse o projeto, começaria com testes de integração usando `WebApplicationFactory` e um banco isolado. As primeiras regras seriam receita para menor, pessoa inexistente, valores inválidos e exclusão de uma pessoa com várias transações.

### Por que os totais são calculados no frontend?

As listas de pessoas e transações já são necessárias para a tela e o volume esperado é pequeno. Nesse cenário, calcular no cliente mantém a API simples e não representa um problema.

Se o número de lançamentos crescesse muito, eu mudaria essa decisão. Criaria um endpoint de resumo e faria as somas no banco com agrupamento, devolvendo somente os dados necessários.

### Existe alguma limitação no cálculo atual?

Sim. Para montar cada linha, o frontend percorre as transações daquela pessoa. Isso é tranquilo para um controle doméstico, mas não é a melhor estratégia para milhares de registros.

Nesse caso eu poderia agrupar as transações por `PessoaId` em uma passagem ou fazer toda a agregação no backend.

### Por que as transações não têm uma data?

O modelo inicial não incluía data de criação, então eu não usei o identificador como se ele representasse uma ordem cronológica. Um `Guid` identifica o registro, mas não diz quando ele foi criado.

Uma melhoria importante seria adicionar `CriadoEm` em UTC. Isso abriria espaço para histórico, ordenação correta e filtros por período.

### Por que não tem edição?

Eu mantive o foco nas operações pedidas: cadastrar, listar e excluir pessoas, além de cadastrar e listar transações. Adicionar edição sem estar no escopo aumentaria os casos de validação e o tempo da entrega.

Ela pode ser incluída depois, mas eu preferi entregar menos operações com o fluxo completo funcionando.

### O que você melhoraria primeiro?

Minha ordem seria:

1. testes automatizados de integração;
2. data de criação nas transações;
3. migrations no lugar de `EnsureCreated`;
4. filtros por período e categorias;
5. paginação e cálculo agregado no backend para volumes maiores;
6. autenticação e separação dos dados por usuário ou residência.

### O que mudaria para colocar em produção?

Além das melhorias anteriores, eu adicionaria autenticação e autorização, logs estruturados, tratamento global de exceções, health checks e HTTPS obrigatório.

Também configuraria uma esteira para executar build e testes automaticamente. Dependendo do volume e do tipo de uso, avaliaria trocar o SQLite por um banco servidor.

## Conceitos que eu preciso saber explicar sem complicar

**DTO:** é o objeto que define os dados que entram ou saem da API. Uso para não expor a entidade diretamente.

**DbContext:** é a classe do Entity Framework que representa a sessão com o banco e coordena consultas e alterações.

**DbSet:** representa uma coleção de entidades que posso consultar ou modificar.

**Entity Framework Core:** é o ORM usado para mapear as classes C# para o banco e gerar as consultas.

**SQLite:** é um banco relacional salvo em arquivo. Escolhi porque é simples de executar localmente.

**AsNoTracking:** informa ao Entity Framework que aquela consulta é somente para leitura.

**CancellationToken:** permite cancelar uma operação quando a requisição não precisa mais continuar.

**CORS:** controla, no navegador, quais origens podem chamar a API. Não é uma forma de autenticação.

**ProblemDetails:** é um formato padronizado para a API devolver detalhes de erros HTTP.

**useState:** guarda informações que mudam e precisam atualizar a tela.

**useEffect:** usei para buscar os dados quando a aplicação abre.

**useMemo:** reaproveita um valor calculado enquanto as dependências não mudam.

**Promise.all:** permite iniciar operações independentes juntas e esperar todas terminarem.

## Roteiro simples para a demonstração

1. Começo explicando rapidamente a separação entre API .NET e frontend React.
2. Cadastro uma pessoa adulta.
3. Cadastro uma pessoa menor de idade.
4. Registro uma receita e uma despesa para a pessoa adulta.
5. Seleciono a pessoa menor e mostro que a receita fica bloqueada.
6. Mostro os totais individuais e o total geral.
7. Excluo uma pessoa e explico por que as transações dela também são removidas.
8. Se pedirem código, mostro primeiro os DTOs, o `DbContext` e os controladores.
9. Explico que o SQLite é criado automaticamente e mantém os dados no arquivo.
10. Encerro falando das melhorias que eu faria, principalmente testes automatizados, datas e migrations.

## Como quero conduzir a conversa

Não preciso despejar termos técnicos em toda resposta. Primeiro explico o motivo da decisão de um jeito simples. Se o recrutador quiser aprofundar, mostro como implementei.

Também não preciso fingir que toda decisão é perfeita para qualquer tamanho de sistema. É melhor reconhecer os limites do projeto e explicar quando eu mudaria a abordagem. Isso mostra que eu sei escolher uma solução proporcional ao problema e que consigo enxergar os próximos passos.

Se eu não lembrar o nome exato de algum recurso, posso explicar o raciocínio e abrir o código. O mais importante é demonstrar que entendo o fluxo que construí.

— Ronaldo Junior
