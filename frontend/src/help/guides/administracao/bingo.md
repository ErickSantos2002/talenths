---
titulo: Bingo
modulo: administracao
papeis: [manager, master_admin]
telas: [/admin/bingo, /admin/bingo/:gameId/imprimir]
ordem: 160
---

## Para que serve

No **Bingo** você organiza os bingos da empresa: cria o jogo, gera as cartelas, imprime e conduz o sorteio na tela, com o aviso de quem está perto de ganhar e o desempate automático.

O jogo pode ter dois tipos de cartela:

- **Cartelas numeradas:** cada cartela tem um número (Cartela 1, Cartela 2…) e não pertence a ninguém. Você imprime, distribui na sorte e anuncia o ganhador pelo número: "Cartela 20 ganhou!".
- **Por pessoa:** cada cartela sai com o nome de um colaborador, que acompanha o jogo na própria tela.

## Quando usar

- Para preparar um bingo numa confraternização, na Semana de Segurança ou em outro evento.
- Durante o evento, para sortear os números e anunciar os ganhadores.

## Passo a passo

1. No menu, no bloco **Empresa**, em **Comunicação**, clique em **Bingo**.
2. Veja os jogos. Cada um mostra a situação (**Rascunho**, **Em andamento**, **Encerrado** ou **Cancelado**), o monte de números, quantos ganhadores o jogo terá, quantos participantes e quantos números já saíram.

![Tela Bingo com um jogo em andamento e os botões Abrir, Imprimir e Cancelar](/capturas/admin-bingo.webp)

**Para criar um jogo:**

1. Clique em **Novo jogo**.
2. Preencha o **Nome do jogo**.
3. Em **Tipo de cartela**, escolha **Cartelas numeradas** ou **Por pessoa**.
4. Em **Quem decide o ganhador?**, escolha **O sistema avisa e decide** (ele mostra o ganhador e desempata no dado) ou **Eu marco na hora** (o sistema só sorteia e você marca quem gritou BINGO).
5. Em **Monte de números**, escolha de **1 a 30** até **1 a 120**. O padrão é **1 a 99**. Montes maiores espalham os números e reduzem os empates no fim.
6. Em **Ganhadores**, informe quantas cartelas vão ganhar. Não pode passar do total de cartelas.
7. Em **Avisar quando**, escolha **Faltando 1** ou **Faltando 1 e 2**: é quando a cartela aparece em **Quase lá** durante o sorteio.
8. Nas cartelas numeradas, informe a **Quantidade de cartelas** (de 1 a 300). Por pessoa, marque em **Participantes** quem vai jogar.
9. Clique em **Criar jogo**. As cartelas são geradas e o jogo abre na tela.

**Para mudar um jogo que ainda não começou:** na lista, clique em **Editar** no jogo em **Rascunho** (ou em **Editar** no jogo aberto). Dá para trocar **Quem decide o ganhador?**, **Ganhadores** e **Avisar quando**. As cartelas continuam as mesmas, então não precisa reimprimir. Depois de **Iniciar jogo**, nada disso muda.

**Para imprimir as cartelas:**

1. No jogo, clique em **Imprimir**. As cartelas abrem numa aba nova, quatro por folha. Cada uma mostra o número da cartela (ou o nome da pessoa) e um código.
2. Clique em **Baixar cartelas (PDF)** e imprima o arquivo.
3. Clique em **Fechar** para sair.

![Página de impressão do bingo com quatro cartelas numeradas na folha e o botão Baixar cartelas (PDF)](/capturas/admin-bingo-imprimir.webp)

**Antes de começar, com cartelas numeradas:** distribua as cartelas e, se sobrar alguma, abra o jogo, clique em **Cartelas** e remova as que não foram entregues. Cartela que fica no jogo também pode ganhar, mesmo sem dono.

**Para conduzir o sorteio:**

1. No jogo, clique em **Abrir**. Se o jogo ainda é **Rascunho**, clique em **Iniciar jogo**.
2. Clique em **Girar próximo** para sortear um número. O número aparece em destaque e é marcado no quadro de números. Logo abaixo, **Últimos sorteados** mostra os seis mais recentes, do mais novo para o mais antigo, para você repetir um número já falado. Clique em **Ver todos** para ver a lista completa na ordem do sorteio.
3. Para sortear sozinho a cada 5 segundos, clique em **Auto**. Para parar, clique em **Parar auto**.
4. Acompanhe à direita **Quase lá**, com as cartelas perto de completar, e **Ganhadores**. Clique num nome ou número para ver a cartela.
5. Quando uma cartela é completada, aparece **Parabéns!** com o número da cartela (ou o nome) e o lugar. Clique em **Continuar** e siga sorteando.
6. No modo **Eu marco na hora**, o sistema não anuncia ninguém. Quando alguém gritar BINGO, pare o **Auto**, clique em **Marcar ganhador** e digite o número da cartela (ou o nome, no jogo por pessoa). A cartela aparece com os números sorteados marcados. Se estiver cheia, clique em **Confirmar ganhador**: ela fica com o próximo lugar. Se faltar número, o sistema mostra quais faltam e não deixa confirmar. Se duas pessoas gritarem juntas, quem você confirmar primeiro fica com o lugar melhor.
7. No modo **O sistema avisa e decide**, se duas ou mais cartelas completam no mesmo número, abre o **Desempate**. Clique em **Rolar d20**: quem tira o maior valor fica com o lugar melhor. Depois, clique em **Continuar**.

![Jogo de bingo aberto com o último número sorteado, os botões Girar próximo e Auto, o quadro de números e os painéis Quase lá e Ganhadores](/capturas/admin-bingo-jogo.webp)

**Para tirar uma cartela ou um participante:** no jogo aberto, clique em **Cartelas** (ou **Participantes**, no jogo por pessoa), no ícone ao lado e em **Remover**. Só essa cartela sai; as outras continuam iguais e não precisam ser reimpressas. Cartela que já ganhou não pode ser removida.

## O que acontece depois

- No jogo por pessoa, cada participante vê a própria cartela na tela [Bingo](/ajuda/comunicacao/bingo), com os números sorteados marcados. Cartelas numeradas não aparecem nessa tela: são só de papel.
- O jogo passa a **Encerrado** sozinho quando todos os ganhadores saem (ou são marcados, no modo manual) ou quando acabam os números.

## Dúvidas comuns

**O botão Criar jogo não habilita.** Preencha o nome, informe a quantidade de cartelas (de 1 a 300) ou marque ao menos um participante, e um número de ganhadores entre 1 e o total de cartelas.

**Cliquei em Cancelar num jogo em andamento.** O **Cancelar** encerra o jogo na hora, sem confirmação, e o sorteio não pode ser retomado. Para jogar de novo, crie outro jogo.

**Não vejo a lixeira de um jogo.** Um jogo em andamento não pode ser excluído. Cancele o jogo antes. A exclusão pede confirmação e apaga o jogo, as cartelas e o histórico.

**O botão Girar próximo está desabilitado.** Há um desempate pendente. Resolva o **Desempate** com **Rolar d20** e siga sorteando.
