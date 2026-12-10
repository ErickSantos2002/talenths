import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ChangelogEntry {
  type: "novidade" | "melhoria" | "corrigido";
  text: string;
}

interface ChangelogVersion {
  version: string;
  date: string;
  current?: boolean;
  entries: ChangelogEntry[];
}

const CHANGELOG: ChangelogVersion[] = [
  {
    version: "v1.27.0",
    date: "10/12/2026",
    current: true,
    entries: [
      { type: "novidade", text: "No sorteio do bingo, a faixa \"Últimos sorteados\" mostra os números mais recentes em ordem, e \"Ver todos\" abre a lista completa do sorteio." },
    ],
  },
  {
    version: "v1.26.1",
    date: "10/12/2026",
    entries: [
      { type: "corrigido", text: "No celular, botões e abas que ficavam cortados em Metas, Avaliação, Ponto, Benefícios, Workshops e Documentos agora aparecem inteiros." },
      { type: "melhoria", text: "Tabelas de Vídeos, Adoção do tour, Logs e Ponto ficaram mais fáceis de ler no celular, mostrando só as colunas principais." },
      { type: "corrigido", text: "O título da cartela de bingo (número ou nome) voltou a aparecer no tema claro." },
    ],
  },
  {
    version: "v1.26.0",
    date: "10/12/2026",
    entries: [
      { type: "novidade", text: "Bingo com ganhador marcado na hora: o sistema só sorteia e você marca quem gritou BINGO, depois de conferir que a cartela está cheia." },
      { type: "novidade", text: "Jogos de bingo em rascunho agora podem ser editados: quem decide o ganhador, quantos ganham e quando avisar." },
      { type: "melhoria", text: "A tela do sorteio cabe melhor no celular." },
    ],
  },
  {
    version: "v1.25.0",
    date: "10/12/2026",
    entries: [
      { type: "novidade", text: "Bingo com cartelas numeradas: imprima, distribua na sorte e anuncie o ganhador pelo número da cartela." },
      { type: "novidade", text: "Novo monte de números de 1 a 99." },
    ],
  },
  {
    version: "v1.24.0",
    date: "27/11/2026",
    entries: [
      { type: "novidade", text: "Ausências agora se chama Solicitações: além de pedir para sair, você pode pedir para pagar hora, informando o dia e o horário da hora extra." },
      { type: "melhoria", text: "Cada pedido mostra se é Saída ou Pagar hora, e o relatório de solicitações traz essa informação." },
      { type: "melhoria", text: "No Ponto Eletrônico, a aba de pedidos do RH passou a se chamar Pedidos de ajuste." },
    ],
  },
  {
    version: "v1.23.0",
    date: "26/11/2026",
    entries: [
      { type: "novidade", text: "Na tela Ausências, o histórico agora é dividido em páginas e tem filtros por pessoa, tipo e situação." },
    ],
  },
  {
    version: "v1.22.0",
    date: "26/11/2026",
    entries: [
      { type: "novidade", text: "Em Minhas Ausências, dá para editar um pedido enquanto ele ainda está pendente: clique no lápis ao lado do pedido." },
      { type: "melhoria", text: "Na tela Ausências, o RH vê quando um pedido foi editado depois de enviado." },
    ],
  },
  {
    version: "v1.21.0",
    date: "26/11/2026",
    entries: [
      { type: "novidade", text: "Ausências agora é só o pedido de saída, com três tipos: Ida ao médico, Saída pessoal e Outro. Todos passam pela aprovação do RH." },
      { type: "novidade", text: "O motivo passou a ser obrigatório no pedido de ausência, com pelo menos 20 caracteres." },
      { type: "novidade", text: "Em Ausências, cada pedido mostra quando foi solicitado e, depois de decidido, quem aprovou ou recusou e quando." },
      { type: "melhoria", text: "Pedidos antigos que entraram aprovados sem análise aparecem como \"Aprovada automaticamente\", para não serem confundidos com uma aprovação do gestor." },
      { type: "melhoria", text: "Ausências de parte do dia mostram o horário pedido na tela do RH, em vez de \"(0 dias)\"." },
      { type: "melhoria", text: "O relatório de ausências ganhou as colunas Decidido por e Decidido em." },
    ],
  },
  {
    version: "v1.20.0",
    date: "18/11/2026",
    entries: [
      { type: "novidade", text: "Cada colaborador agora tem um gestor responsável, definido pelo RH no cadastro. Só ele dá a nota de gestor daquela pessoa." },
      { type: "novidade", text: "Gestores avaliam a própria equipe em Minha Avaliação, na nova aba Avaliar minha equipe." },
      { type: "novidade", text: "As etapas do ciclo de avaliação avançam sozinhas pelas datas: a autoavaliação abre no primeiro dia da etapa de Avaliação. O ciclo também pode ser editado depois de criado." },
      { type: "melhoria", text: "A nota final é a média ponderada da nota do gestor (90%) e da autoavaliação (10%), e a tela do RH mostra as duas notas usadas." },
      { type: "melhoria", text: "Cada comportamento da avaliação traz a descrição do que se espera, com o texto oficial da empresa." },
      { type: "corrigido", text: "Recalcular as notas não desfaz mais a posição ajustada à mão no 9Box." },
    ],
  },
  {
    version: "v1.19.0",
    date: "13/11/2026",
    entries: [
      {
        type: "novidade",
        text: "Na tela Capacidade do Guardi, você vê exatamente o que ele consegue consultar e fazer por você no TalentHS, de acordo com o seu acesso aqui.",
      },
    ],
  },
  {
    version: "v1.18.0",
    date: "13/11/2026",
    entries: [
      {
        type: "novidade",
        text: "O Guardi agora também faz pedidos por você — solicitar ausência, ajustar o ponto, responder feedback, se inscrever em workshop — e, para o RH, aprovar pedidos, publicar comunicados, montar PDI e lançar resultado de meta. Ele sempre mostra um cartão e só faz depois que você confirma.",
      },
      {
        type: "corrigido",
        text: "Aprovar ou recusar uma ausência que já tinha sido decidida agora avisa, em vez de mudar a decisão anterior.",
      },
      {
        type: "corrigido",
        text: "Criar um PDI já com prazos nas ações funciona de primeira, e atribuir um onboarding com modelo que não existe mais avisa, em vez de criar um checklist vazio.",
      },
      {
        type: "melhoria",
        text: "O registro de atividades descreve com mais precisão o que foi feito, como inscrição em workshop, comentário e resultado de meta.",
      },
    ],
  },
  {
    version: "v1.17.0",
    date: "13/11/2026",
    entries: [
      {
        type: "novidade",
        text: "O Guardi, seu assistente pessoal, passa a responder perguntas sobre o TalentHS — férias, ponto, metas, PDI, cursos e mais — vendo só o que você já vê aqui, e sem alterar nada.",
      },
      {
        type: "melhoria",
        text: "Mais privacidade: salário, CPF, telefone e data de nascimento aparecem só para o próprio colaborador e para o RH.",
      },
      {
        type: "melhoria",
        text: "No registro de atividades, as consultas feitas pelo assistente aparecem identificadas.",
      },
    ],
  },
  {
    version: "v1.16.0",
    date: "29/10/2026",
    entries: [
      {
        type: "novidade",
        text: "A Universidade agora importa o arquivo exportado da plataforma de cursos, do jeito que ele vem, sem precisar ajustar a planilha.",
      },
      {
        type: "novidade",
        text: "As trilhas em andamento aparecem com o percentual concluído e a data da última atualização, para o RH e para o próprio colaborador em Minha Universidade.",
      },
      {
        type: "melhoria",
        text: "Trilhas concluídas entram sozinhas no histórico de cursos, e importar o mesmo arquivo de novo não duplica nada.",
      },
    ],
  },
  {
    version: "v1.15.0",
    date: "29/10/2026",
    entries: [
      {
        type: "novidade",
        text: "Em Vídeos, o RH pode registrar quem já assistiu a um vídeo antes do sistema, informando a data. A pessoa aparece como concluída, com a marca Registrado pelo RH, e não precisa assistir de novo.",
      },
      {
        type: "melhoria",
        text: "Um registro feito por engano pode ser desfeito no próprio detalhe do vídeo.",
      },
    ],
  },
  {
    version: "v1.14.0",
    date: "29/10/2026",
    entries: [
      {
        type: "novidade",
        text: "O RH agora pode desligar quem saiu da empresa, registrando a data e o motivo. A pessoa perde o acesso e deixa de aparecer nas listas e contagens, mas todo o histórico continua guardado.",
      },
      {
        type: "novidade",
        text: "As telas de gestão ganharam a opção Mostrar desligados, para consultar o histórico de quem saiu.",
      },
      {
        type: "melhoria",
        text: "Quem foi desligado pode ser reativado, por exemplo numa recontratação, e volta a entrar com a mesma senha.",
      },
      {
        type: "corrigido",
        text: "O relatório Colaboradores voltou a ser baixado e agora pode incluir quem foi desligado.",
      },
    ],
  },
  {
    version: "v1.13.0",
    date: "21/10/2026",
    entries: [
      {
        type: "novidade",
        text: "O RH agora define a ordem dos vídeos, com as setas da coluna Ordem na tela Vídeos.",
      },
      {
        type: "melhoria",
        text: "Em Vídeos, os obrigatórios aparecem na ordem do RH, com o número ao lado do título (1º, 2º…). Dá para assistir na ordem que quiser.",
      },
    ],
  },
  {
    version: "v1.12.0",
    date: "21/10/2026",
    entries: [
      {
        type: "novidade",
        text: "Botão Mostrar nesta tela na ajuda (botão ?) de seis telas: um passeio rápido pelos blocos da tela.",
      },
      {
        type: "novidade",
        text: "Quando o tour ganha algo novo, um ponto no botão ? mostra só o que mudou.",
      },
      {
        type: "novidade",
        text: "Nova tela Adoção do tour para o RH acompanhar quem já fez o tour de boas-vindas.",
      },
    ],
  },
  {
    version: "v1.11.0",
    date: "21/10/2026",
    entries: [
      {
        type: "novidade",
        text: "A página Ajuda virou uma central de ajuda: tem um guia para cada tela do TalentHS, com passo a passo e imagens, e uma busca para achar o que você procura.",
      },
      {
        type: "novidade",
        text: "Novo botão ? no topo da página: ele abre o guia da tela em que você está, sem sair dela.",
      },
      {
        type: "melhoria",
        text: "O tour de boas-vindas ganhou um último passo mostrando o botão ?.",
      },
      {
        type: "corrigido",
        text: "Meus Testes: ao clicar em Iniciar, as perguntas voltaram a abrir normalmente.",
      },
      {
        type: "corrigido",
        text: "Correções de permissão no PDI e no Onboarding.",
      },
      {
        type: "corrigido",
        text: "Cadastro de colaboradores: a senha agora é obrigatória, com pelo menos 6 caracteres (também ao redefinir), e a tela não promete mais um convite por e-mail.",
      },
    ],
  },
  {
    version: "v1.10.0",
    date: "20/10/2026",
    entries: [
      {
        type: "novidade",
        text: "Tour de boas-vindas: no primeiro acesso, um passeio guiado mostra as principais telas do TalentHS, incluindo onde encontrar os vídeos que você precisa assistir. Se parar no meio, ele volta na próxima vez que você entrar até ser concluído.",
      },
      {
        type: "novidade",
        text: "Nova página Ajuda no menu, de onde você refaz o tour quando quiser.",
      },
    ],
  },
  {
    version: "v1.9.0",
    date: "20/10/2026",
    entries: [
      {
        type: "novidade",
        text: "Nova página de Vídeos: o RH publica vídeos de integração e apresentação da empresa e escolhe quem precisa assistir.",
      },
      {
        type: "novidade",
        text: "Na página Vídeos você vê os vídeos que precisa assistir, com prazo, e todos os vídeos da empresa.",
      },
      {
        type: "novidade",
        text: "O RH acompanha quem já assistiu até o fim, quem está pendente e quem está atrasado.",
      },
      {
        type: "melhoria",
        text: "O sino de notificações agora aparece no topo da tela, com os avisos do sistema.",
      },
    ],
  },
  {
    version: "v1.8.5",
    date: "06/07/2026",
    entries: [
      {
        type: "novidade",
        text: "Tabelas: agora você escolhe quantos itens aparecem por página — 10, 30, 50 ou 100 — em Colaboradores, Trilha de Carreira e Logs de Auditoria. A escolha fica salva no navegador para a próxima vez.",
      },
    ],
  },
  {
    version: "v1.8.4",
    date: "03/07/2026",
    entries: [
      {
        type: "melhoria",
        text: "Bingo: cartelas impressas maiores — agora são 4 por folha (2×2) em vez de 9, com números bem maiores dentro das casas, mais fáceis de ler e marcar no papel.",
      },
    ],
  },
  {
    version: "v1.8.3",
    date: "03/07/2026",
    entries: [
      {
        type: "novidade",
        text: "Bingo: no jogo ao vivo, clicar no nome de qualquer pessoa (em Participantes, Quase lá ou Ganhadores) abre a cartela dela no estado atual — dá para ver os números marcados e o que falta.",
      },
    ],
  },
  {
    version: "v1.8.2",
    date: "03/07/2026",
    entries: [
      {
        type: "novidade",
        text: "Bingo: agora dá para remover um participante de um jogo já criado (ex.: alguém que precisou sair) pelo botão 'Participantes', sem mexer nas cartelas dos outros — não precisa recriar o jogo nem reimprimir. Não é possível remover quem já ganhou.",
      },
    ],
  },
  {
    version: "v1.8.1",
    date: "03/07/2026",
    entries: [
      {
        type: "novidade",
        text: "Bingo: quando alguém bate a cartela durante o sorteio, aparece um aviso de 'Parabéns' com o nome do ganhador — e o modo automático pausa, para dar tempo de entregar o prêmio antes de continuar.",
      },
      {
        type: "novidade",
        text: "Bingo: novo tamanho de monte '1 a 120', ideal para grupos grandes (ainda menos chance de empates).",
      },
    ],
  },
  {
    version: "v1.8.0",
    date: "02/07/2026",
    entries: [
      {
        type: "novidade",
        text: "Bingo: nova função de bingo para confraternizações! O RH cria jogos (definindo o monte de números, quantos ganhadores e os participantes), o sistema gera uma cartela única para cada pessoa e conduz o sorteio pela tela — com marcação automática, avisos de 'quase lá', ranking de ganhadores e desempate rolando um dado quando dá empate.",
      },
      {
        type: "novidade",
        text: "Bingo: dá para imprimir as cartelas (9 por folha, em paisagem) para distribuir no papel, além de jogar pelo sistema.",
      },
      {
        type: "novidade",
        text: "Bingo: cada colaborador acompanha a própria cartela ao vivo em Pessoal › Bingo, vendo os números marcarem sozinhos e o quanto falta para bater.",
      },
    ],
  },
  {
    version: "v1.7.3",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: o peso total do time passou a exibir o ponderado (sempre 100%), sem o aviso de 'pesos não somam 100%' — já que o sistema redistribui automaticamente. O peso informado de cada meta continua visível na coluna Peso.",
      },
    ],
  },
  {
    version: "v1.7.2",
    date: "29/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: a coluna Peso mostra dois valores — o peso informado (o que você digitou) e o peso ponderado, recalculado para o time somar 100% (peso ÷ soma dos pesos do time).",
      },
    ],
  },
  {
    version: "v1.7.1",
    date: "29/06/2026",
    entries: [
      {
        type: "corrigido",
        text: "Metas: a nota pela curva agora é limitada entre 0 e 120 — acima do ponto de 120% ela trava em 120 (em vez de extrapolar para valores como 175) e não fica negativa abaixo do mínimo. O cálculo dentro da curva permanece o mesmo.",
      },
    ],
  },
  {
    version: "v1.7.0",
    date: "29/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: opção de 'curva de nota' por meta. Ao criar/editar, você pode ativar e definir quais percentuais do 'Do ano' correspondem às notas 80, 100 e 120 — entre eles a nota é interpolada. A nota aparece no detalhe da meta.",
      },
    ],
  },
  {
    version: "v1.6.10",
    date: "29/06/2026",
    entries: [
      {
        type: "corrigido",
        text: "Metas: os campos de valor (peso, valor alvo e os meses da mensalização) deixam de vir com '0' preenchido — agora começam vazios e podem ser apagados normalmente.",
      },
    ],
  },
  {
    version: "v1.6.9",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: o Desvio (mensal e acumulado) agora mostra também o percentual de atingimento entre parênteses — ex.: '+5 (150%)', onde 150% = realizado ÷ meta.",
      },
    ],
  },
  {
    version: "v1.6.8",
    date: "29/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: cada meta agora tem um menu (⋮) à direita com Editar, Mover para cima, Mover para baixo e Excluir. A ordem das metas dentro do time fica salva.",
      },
    ],
  },
  {
    version: "v1.6.7",
    date: "29/06/2026",
    entries: [
      {
        type: "corrigido",
        text: "Metas: ao criar/editar uma meta, mudar Objetivo, Expressão de cálculo ou Tipo de resultado e navegar entre as etapas (Próximo/Voltar) não reverte mais a seleção para o valor padrão.",
      },
    ],
  },
  {
    version: "v1.6.6",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: no progresso mensal, os meses ainda sem valor realizado passam a mostrar '—' nas colunas de realizado e desvio (não repetem mais o valor acumulado do mês anterior). A 'Meta acumulado' continua sendo exibida.",
      },
      {
        type: "melhoria",
        text: "Metas: adicionada uma divisória visual entre as colunas pontuais e as acumuladas, para facilitar a leitura da tabela.",
      },
    ],
  },
  {
    version: "v1.6.5",
    date: "29/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: na mensalização, agora há três modos de distribuir o valor pelos meses — dividir igualmente (alvo ÷ 12), repetir o valor alvo em todos os meses, ou personalizado (você digita cada mês).",
      },
    ],
  },
  {
    version: "v1.6.4",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: removido o botão 'Nova Meta' duplicado que aparecia dentro de cada time — o botão do topo da página continua disponível.",
      },
    ],
  },
  {
    version: "v1.6.3",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: ao criar ou editar um ciclo, a escolha de data inicial e final passou a usar um calendário próprio no tema do sistema (escuro), com seletor de mês e ano, no lugar do calendário padrão do navegador.",
      },
    ],
  },
  {
    version: "v1.6.2",
    date: "29/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Campos de busca (Time, Responsável e demais seletores): agora dá para digitar direto no campo. Basta dar TAB e começar a digitar para filtrar — sem precisar do mouse. Use as setas para navegar e Enter para escolher.",
      },
    ],
  },
  {
    version: "v1.6.1",
    date: "16/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: é possível excluir um ciclo pelo seletor. Por segurança, só apaga ciclos sem metas (se houver metas, o sistema avisa para movê-las ou excluí-las antes).",
      },
    ],
  },
  {
    version: "v1.6.0",
    date: "16/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: botão para exportar a visão geral do ciclo em planilha (CSV) com os indicadores de cada time e meta.",
      },
      {
        type: "novidade",
        text: "Metas: dá para editar um ciclo (nome, datas, status) direto no seletor de ciclos.",
      },
      {
        type: "melhoria",
        text: "Metas: a divisão por 'Departamento' passou a se chamar 'Time'.",
      },
    ],
  },
  {
    version: "v1.5.0",
    date: "16/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: o histórico de cada meta agora tem comentários, com possibilidade de anexar arquivos (PDF, Excel, imagem) e baixá-los.",
      },
    ],
  },
  {
    version: "v1.4.1",
    date: "16/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: ao atualizar o realizado de um mês, o sistema mostra o planejado ('/ meta') e permite limpar o mês.",
      },
      {
        type: "melhoria",
        text: "Metas: ao criar uma meta, a opção 'Dividir o valor alvo igualmente entre os meses' virou um marcador que distribui automaticamente.",
      },
    ],
  },
  {
    version: "v1.4.0",
    date: "16/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: seletor de mês na visão geral — escolha o mês de referência e os indicadores (Mês / Até o mês / Do ano) se ajustam.",
      },
      {
        type: "novidade",
        text: "Metas: cada time passa a exibir os indicadores agregados no topo (média ponderada pelo peso das metas).",
      },
    ],
  },
  {
    version: "v1.3.2",
    date: "16/06/2026",
    entries: [
      {
        type: "melhoria",
        text: "Metas: os três indicadores agora se chamam Mês, Até o mês e Do ano, deixando mais claro o que cada um representa.",
      },
      {
        type: "melhoria",
        text: "Metas: o indicador 'Do ano' mostra o realizado acumulado sobre o valor alvo do ano. A curva de nota foi removida para simplificar.",
      },
      {
        type: "melhoria",
        text: "Metas: a tabela de detalhe foi renomeada para Meta pontual, Realizado pontual, Meta acumulado e Realizado acumulado.",
      },
    ],
  },
  {
    version: "v1.3.1",
    date: "15/06/2026",
    entries: [
      {
        type: "corrigido",
        text: "Ponto: dias com batida faltando (ex.: esqueceu a saída) aparecem como 'Incompleto' para correção, em vez de 'Trabalhando'. A contagem de entrada/saída reseta corretamente a cada dia.",
      },
      {
        type: "corrigido",
        text: "Ponto: a sequência entrada/saída agora é sempre alternada pela ordem dos horários, corrigindo casos com duas 'Entrada' (ou duas 'Saída') seguidas após ajustes ou registros manuais — o total de horas também passa a refletir o pareamento correto.",
      },
    ],
  },
  {
    version: "v1.3.0",
    date: "15/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Ponto: o colaborador pode registrar uma batida manualmente (ex.: esquecimento) e solicitar o ajuste do horário de uma batida — ambos vão para aprovação do RH.",
      },
      {
        type: "novidade",
        text: "Ponto: o RH tem uma aba 'Solicitações' para confirmar ou cancelar registros manuais e aprovar ou negar ajustes de horário.",
      },
      {
        type: "novidade",
        text: "Ponto: cada batida ajustada guarda o histórico completo (horário anterior, novo horário, motivo e quem aprovou) — nenhuma informação é perdida.",
      },
    ],
  },
  {
    version: "v1.2.0",
    date: "15/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Ponto Eletrônico: colaboradores habilitados podem bater ponto pelo sistema (entrada/saída), com horário, localização e observação opcional.",
      },
      {
        type: "novidade",
        text: "Ponto: o RH define quem bate ponto e a jornada diária de cada colaborador (padrão 8h30, configurável).",
      },
      {
        type: "novidade",
        text: "Ponto: o gestor acompanha as batidas do dia e por período, com total de horas trabalhadas, e pode corrigir ou adicionar batidas.",
      },
    ],
  },
  {
    version: "v1.1.0",
    date: "15/06/2026",
    entries: [
      {
        type: "novidade",
        text: "Metas: nota de atingimento por curva — o realizado vira uma nota (%), com 100% sempre no valor alvo total. Funciona também em metas de redução.",
      },
      {
        type: "novidade",
        text: "Metas: agora é possível editar e excluir uma meta, e reabrir um mês já fechado.",
      },
      {
        type: "corrigido",
        text: "Metas: corrigido o cálculo das metas de média, que mostrava desvios acumulados incorretos.",
      },
      {
        type: "novidade",
        text: "Benefícios: o Vale-Transporte ganhou um ajuste de dias úteis no catálogo (+/-), para meses que precisam de um dia a mais ou a menos.",
      },
      {
        type: "melhoria",
        text: "Campos de seleção de pessoa e de departamento agora permitem buscar por texto, facilitando achar o nome em listas grandes.",
      },
      {
        type: "melhoria",
        text: "Adicionados pontos de ajuda (?) explicando os conceitos das Metas (nota, curva, tipos de cálculo, peso e colunas).",
      },
    ],
  },
  {
    version: "v1.0.0",
    date: "21/05/2026",
    entries: [
      {
        type: "novidade",
        text: "Lançamento do TalentHS — sistema de gestão de pessoas da Health & Safety Tech.",
      },
      {
        type: "novidade",
        text: "Módulo de Colaboradores com cadastro, edição e gestão de perfis.",
      },
      {
        type: "novidade",
        text: "Módulo de Feedbacks com envio por RH e resposta pelos colaboradores.",
      },
      {
        type: "novidade",
        text: "Módulo de Documentos com upload, filtros por destino e download autenticado.",
      },
      {
        type: "novidade",
        text: "Módulo de Ausências com solicitação, aprovação e tipos configuráveis.",
      },
      {
        type: "novidade",
        text: "Módulo de Benefícios com categorias e gestão individual.",
      },
      {
        type: "novidade",
        text: "Módulo de Onboarding com checklists e acompanhamento por colaborador.",
      },
      {
        type: "novidade",
        text: "Dashboard do colaborador com visão personalizada de desenvolvimento.",
      },
      {
        type: "novidade",
        text: "Sistema de avaliações psicométricas DISC + Big Five com histórico de resultados.",
      },
      {
        type: "novidade",
        text: "Chat IA contextualizado com perfil comportamental do colaborador.",
      },
    ],
  },
];

const TYPE_CONFIG = {
  novidade: { label: "Novidade", className: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  melhoria: { label: "Melhoria", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  corrigido: { label: "Corrigido", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangelogModal({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <DialogTitle className="text-xl font-bold">O que há de novo?</DialogTitle>
          <p className="text-sm text-muted-foreground">Atualizações recentes do TalentHS</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {CHANGELOG.map((version) => (
            <div key={version.version}>
              {/* Version header */}
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold tracking-wide",
                    version.current
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {version.version}
                </span>
                <span className="text-xs text-muted-foreground">{version.date}</span>
                {version.current && (
                  <Badge variant="outline" className="text-[10px] h-5 bg-primary/10 text-primary border-primary/20">
                    Versão atual
                  </Badge>
                )}
              </div>

              {/* Entries */}
              <div className="space-y-2">
                {version.entries.map((entry, i) => {
                  const config = TYPE_CONFIG[entry.type];
                  return (
                    <div
                      key={i}
                      className="flex gap-3 rounded-lg border bg-card p-3"
                    >
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold h-fit mt-0.5",
                          config.className
                        )}
                      >
                        {config.label}
                      </span>
                      <p className="text-sm text-foreground/80 leading-relaxed">{entry.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t shrink-0 text-center">
          <p className="text-[11px] text-muted-foreground/50">
            TalentHS — desenvolvido internamente pela equipe
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
