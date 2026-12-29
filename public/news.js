// Novidades de cada versão, da mais nova para a mais antiga.
// Ao publicar algo que as pessoas vão notar, acrescente um item no começo com o próximo número:
// quem estiver com o site aberto recebe o aviso para atualizar e, depois, vê a lista uma vez.
// O quarto campo de um item, opcional, põe um botão que leva à tela (veja NEWS_GO em app.js).
const NEWS = [
  { v: 16, date: '29 de dezembro de 2026', items: [
    ['device', 'Tela de abertura no app', 'Quem abre pelo ícone na tela inicial vê uma abertura rápida enquanto o app carrega.'],
  ] },
  { v: 15, date: '29 de dezembro de 2026', items: [
    ['list', 'Lançar ficou mais rápido', 'O formulário mostra só o principal. Data, tipo de gasto e forma de pagamento já vêm preenchidos em Mais opções.'],
    ['wallet', 'Contas a pagar no começo do Resumo', 'As próximas contas aparecem logo depois da sobra do mês.'],
    ['menu', 'Menu mais curto', 'Parcelas e Dívidas agora ficam juntas, e Onde economizar divide a tela com Dicas.'],
  ] },
  { v: 14, date: '29 de dezembro de 2026', items: [
    ['percent', 'Plano para sair das dívidas', 'Veja qual pagar primeiro, quanto custam os juros e quando termina. Fica no menu, em Parcelas e dívidas.', 'dividas'],
  ] },
  { v: 13, date: '29 de dezembro de 2026', items: [
    ['bolt', 'Abre rápido com sinal fraco', 'Se a internet demorar, o site abre com o que já está no aparelho.'],
    ['layers', 'Parcelas pagas ficam no histórico', 'Ao excluir as próximas parcelas de uma compra, as que você já pagou não são mais apagadas.'],
  ] },
  { v: 12, date: '29 de dezembro de 2026', items: [
    ['smile', 'Visual mais limpo', 'Menos botões e textos repetidos. Em Contas, toque em Ver lançamentos para abrir a fatura. Em Lançamentos, use o botão Filtros no celular.'],
  ] },
  { v: 11, date: '29 de dezembro de 2026', items: [
    ['bulb', 'Dicas na Simulação', 'Se a compra apertar o mês, veja para qual mês deixar ou em quantas vezes parcelar.', 'simular'],
  ] },
  { v: 10, date: '29 de dezembro de 2026', items: [
    ['calc', 'Simule uma compra', 'Veja como ficam os próximos meses e os seus limites antes de comprar, à vista ou parcelado. Fica no menu, em Simulação.', 'simular'],
  ] },
  { v: 9, date: '29 de dezembro de 2026', items: [
    ['device', 'Adicione o app à tela inicial', 'O passo a passo para Android e iPhone agora fica no Menu, na barra de baixo do celular.'],
  ] },
  { v: 8, date: '29 de dezembro de 2026', items: [
    ['menu', 'Menu com todas as telas no celular', 'Toque em Menu, na barra de baixo, para abrir Fixos, Análise, Onde economizar, Parcelas e Dicas. A escolha entre claro e escuro também fica lá.'],
  ] },
  { v: 7, date: '29 de dezembro de 2026', items: [
    ['pie', 'O que a compra muda', 'Ao lançar um gasto, veja antes de salvar como ficam a sobra dos próximos meses e os seus limites.'],
    ['target', 'Onde economizar', 'Uma tela nova mostra quanto falta para o seu objetivo e de onde pode sair o dinheiro.', 'economizar'],
    ['check', 'Fechamento do mês', 'No começo de cada mês, um resumo do anterior: quanto sobrou, o que passou do limite e o que mudou.'],
    ['bolt', 'Lance mais rápido', 'Digite as primeiras letras da descrição e toque na sugestão para preencher o resto.'],
  ] },
  { v: 6, date: '29 de dezembro de 2026', items: [
    ['card', 'Crédito na forma de pagamento', 'Ao escolher Crédito, a compra vai para a fatura do seu cartão.'],
  ] },
  { v: 5, date: '29 de dezembro de 2026', items: [
    ['pie', 'Divida o salário do seu jeito', 'Escolha suas próprias porcentagens ou use sem limites. Dá para mudar quando quiser, em Planejamento.', 'divisao'],
  ] },
  { v: 4, date: '29 de dezembro de 2026', items: [
    ['shield', 'Seus dados são só seus', 'Não temos acesso a nenhum dado financeiro seu. Toque em Entenda, no fim de cada tela, para ver como funciona.'],
  ] },
  { v: 3, date: '29 de dezembro de 2026', items: [
    ['lock', 'Cópia dos dados com senha', 'Ao baixar uma cópia, crie uma senha. Sem ela, ninguém abre o arquivo. As cópias antigas continuam funcionando.'],
  ] },
  { v: 2, date: '29 de dezembro de 2026', items: [
    ['tag', 'Essenciais, Pessoais ou Guardar', 'Escolha o tipo em cada gasto. Os limites do salário acompanham.'],
    ['moon', 'Tema claro e escuro', 'Segue o seu aparelho, ou fixe o que preferir.'],
    ['device', 'Mais fácil no celular', 'Telas mais compactas, com o botão + sempre à mão.'],
    ['shield', 'Leve seus dados para outro aparelho', 'Em Planejamento, baixe uma cópia e restaure no outro.'],
    ['bulb', 'Aviso de novidades', 'Quando sair uma versão nova, você fica sabendo por aqui.'],
  ] },
];
