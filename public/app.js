'use strict';
const $ = (s, el = document) => el.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const short = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const money = (c) => brl.format(c / 100);
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mName = (m) => MONTHS[Number(m.slice(5, 7)) - 1];
const mYear = (m) => `${mName(m)} de ${m.slice(0, 4)}`;
const dShort = (d) => `${d.slice(8)}/${d.slice(5, 7)}`;
const METHODS = ['Pix', 'Crédito', 'Débito', 'Dinheiro', 'Boleto', 'Transferência'];
const TABS = {
  resumo: ['Resumo', 'Resumo', 'chart'], lancamentos: ['Lançamentos', 'Lançamentos', 'list'], contas: ['Contas e cartões', 'Contas', 'wallet'], fixos: ['Fixos', 'Fixos', 'repeat'], planejar: ['Planejamento', 'Planejar', 'target'],
  analise: ['Análise', 'Análise', 'pie'], parcelas: ['Parcelas', 'Parcelas', 'layers'], dividas: ['Dívidas', 'Dívidas', 'percent'], simular: ['Simulação', 'Simulação', 'calc'], economizar: ['Onde economizar', 'Economizar', 'piggy'], dicas: ['Dicas', 'Dicas', 'bulb'],
};
// Ícones de traço único, 24×24, sempre decorativos: o texto ao lado dá o significado.
const ICONS = {
  percent: 'M19 5L5 19M7 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M17 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',
  calc: 'M5 3h14v18H5zM8 7h8v3H8zM8.500 14h.01M12 14h.01M15.500 14h.01M8.500 17.500h.01M12 17.500h.01M15.500 17.500h.01',
  menu: 'M4 6h16M4 12h16M4 18h16',
  piggy: 'M4 12a6 6 0 0 1 6-6h4l3-2v4a6 6 0 0 1 2 3h2v4h-2a6 6 0 0 1-2 2v3h-3v-2h-4v2H7v-3a6 6 0 0 1-3-5zM10 9.500h3M16 11h.01',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.7.700 1 1.500 1 2.500h6c0-1 .300-1.800 1-2.500A6 6 0 0 0 12 3z', alert: 'M12 4L2.500 20h19zM12 10v4M12 17h.01', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01',
  pie: 'M12 3a9 9 0 1 0 9 9h-9zM16 3.500A9 9 0 0 1 20.500 8H16z',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S10 2 12 7c2-5 5-4 5-2.500S15 7 12 7', shirt: 'M8 3L3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-1 3-7 3-8 0z', device: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  layers: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5', down: 'M6 9l6 6 6-6',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', wallet: 'M20 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6M17 14h.01',
  list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 12h.01', plus: 'M12 5v14M5 12h14', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10',
  card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20M6 15h4', bank: 'M3 10l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18',
  home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', cart: 'M2 3h3l3 12h11l2-8H6M9 20h.01M18 20h.01', food: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7h-3V8c0-3 1-5 3-5z',
  car: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M6 16v3M18 16v3', heart: 'M12 20C5 15 3 12 3 8.500a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1C21 12 19 15 12 20z', book: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5', moon: 'M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z', screen: 'M3 4h18v12H3zM8 20h8M12 16v4',
  play: 'M4 4h16v16H4zM10 9l5 3-5 3z', smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14c2 3 6 3 8 0M9 9h.01M15 9h.01', bag: 'M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2', tag: 'M3 3h9l9 9-9 9-9-9zM8 8h.01', income: 'M12 4v12M6 11l6 6 6-6M4 21h16',
  shield: 'M12 3l8 3v6c0 5-3 8-8 9-5-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const CAT_ICONS = { 'Moradia': 'home', 'Contas da casa': 'bolt', 'Mercado': 'cart', 'Restaurantes e delivery': 'food', 'Transporte': 'car', 'Saúde': 'heart', 'Educação': 'book', 'Lazer': 'smile', 'Assinaturas': 'play', 'Compras': 'bag', 'Presentes': 'gift', 'Roupas': 'shirt', 'Eletrônicos': 'device', 'Desenvolvimento pessoal': 'book', 'Reserva': 'shield' };
const isoMonth = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

let S;
let month = isoMonth(new Date());
let tab = 'resumo';
// O endereço guarda a seção e o mês, para o botão Voltar do navegador funcionar.
function readUrl() {
  const [t, m] = location.hash.slice(1).split('/');
  tab = TABS[t] ? t : { limites: 'planejar', metas: 'planejar' }[t] || 'resumo';
  month = /^20\d\d-(0[1-9]|1[0-2])$/.test(m || '') ? m : isoMonth(new Date());
}
const writeUrl = () => { const h = `#${tab}/${month}`; if (location.hash !== h) history.pushState(null, '', h); };
readUrl();
const filter = { q: '', cat: '', kind: '' };

// Aceita "1.234,56", "1234,56", "1234.56" e "1.234". Devolve centavos ou NaN.
function parseMoney(s) {
  s = String(s).replace(/[R$\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : NaN;
}
// Saldos podem ser zero ou negativos.
function parseBalance(s) {
  const neg = /^\s*[-−]/.test(s);
  const c = parseMoney(String(s).replace(/[-−]/, ''));
  if (Number.isNaN(c)) throw new Error('Informe o saldo, por exemplo 1.500,00. Use - se estiver negativo.');
  return neg ? -c : c;
}
const pad = (n) => String(n).padStart(2, '0');
function addMonths(m, n) {
  const i = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + n;
  return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
}
const dateIn = (m, day) => `${m}-${pad(Math.min(day, new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0).getDate()))}`;
// Mesma regra do servidor (db.js): no dia do fechamento a compra vai para a próxima fatura.
function invoiceMonth(card, date) {
  const m = date.slice(0, 7);
  const closes = date < dateIn(m, card.closing_day) ? m : addMonths(m, 1);
  return card.due_day > card.closing_day ? closes : addMonths(closes, 1);
}
const cardOf = (id) => S.cards.find((c) => c.id === id);
const dueDate = (card, m) => dateIn(m, card.due_day);
const closeDate = (card, m) => dateIn(card.due_day > card.closing_day ? m : addMonths(m, -1), card.closing_day);
const invoice = (id, m) => S.invoices.find((i) => i.card_id === id && i.month === m) || { card_id: id, month: m, total: 0, open: 0, pending: 0 };
const sourceName = (t) => (t.card_id ? cardOf(t.card_id)?.name : t.account_id ? S.accounts.find((a) => a.id === t.account_id)?.name : null);
const plainMoney = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 });
const moneyInput = (c) => (c ? plainMoney.format(c / 100) : '');

async function api(method, path, body) {
  const r = await Banco.api(method, path, body);
  if (method !== 'GET') localStorage.setItem('gastos-mudou', String(Date.now()));
  if (method !== 'GET' && !localStorage.getItem('gastos-inicio')) {
    localStorage.setItem('gastos-inicio', String(Date.now()));
    // Pede ao navegador para não apagar os dados sozinho quando faltar espaço.
    navigator.storage?.persist?.().catch(() => {});
  }
  return r;
}
function download(name, type, content) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
// Cópia para guardar ou levar os dados para outro lugar. A data dentro dela evita trocar dados novos por antigos.
const hour = (at) => new Date(at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(', ', ' às ');
const senha = (name, label, attrs) => field(label, input(name, '', `type="password" data-senha autocapitalize="off" autocorrect="off" spellcheck="false" ${attrs}`), 'wide');
const showSenha = '<label class="check wide"><input type="checkbox" data-mostrar>Mostrar senha</label>';
// "then" roda depois de baixar: volta para a restauração que estava em andamento.
function backupForm(then) {
  if ($('#dialog').open) $('#dialog').close();
  openForm({
    title: 'Baixar cópia', submit: 'Baixar com senha', done: 'Cópia baixada. Guarde bem a senha.', next: then,
    body: `<p class="wide muted">Com senha, só abre o arquivo quem souber. Uma frase curta funciona bem.</p>${senha('senha', 'Crie uma senha', `autocomplete="new-password" ${req('Crie uma senha com pelo menos 8 caracteres.')}`)}${senha('senha2', 'Repita a senha', `autocomplete="new-password" ${req('Repita a senha.')}`)}${showSenha}<p class="alert wide">${ic('alert')}<span><b>Não dá para recuperar a senha.</b> Se você esquecer, esta cópia não abre mais.</span></p>`,
    buttons: [{ label: 'Baixar sem senha', skip: true, run: () => saveBackup(), done: 'Cópia sem senha baixada.', next: then }],
    save: (f) => {
      if (f.senha.length < 8) throw new Error('Use pelo menos 8 caracteres na senha.');
      if (f.senha !== f.senha2) throw new Error('As duas senhas estão diferentes.');
      return saveBackup(f.senha);
    },
  });
}
async function saveBackup(password) {
  const at = Date.now(), d = new Date(at), two = (n) => String(n).padStart(2, '0');
  const plain = JSON.stringify({ ...await api('GET', 'backup.json'), saved_at: d.toISOString(), split: splitName() });
  const text = password ? await Cofre.lock(plain, password) : plain;
  const name = `gastos-${isoMonth(d)}-${two(d.getDate())}-${two(d.getHours())}h${two(d.getMinutes())}${password ? '-com-senha' : ''}.json`;
  // No aplicativo do iPhone, a folha de compartilhar é o caminho para salvar em Arquivos.
  const file = new File([text], name, { type: 'application/json' });
  if (isIOS && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') throw new Error('A cópia não foi salva.'); download(name, 'application/json', text); }
  } else download(name, 'application/json', text);
  localStorage.setItem('gastos-copia', String(at));
  localStorage.setItem('gastos-sync', String(at));
  localStorage.removeItem('gastos-mudou');
  render();
}
async function restoreForm(file) {
  let b;
  try { b = JSON.parse(await file.text()); } catch { /* tratado abaixo */ }
  if (b?.app === 'gastos' && b.cofre) {
    let plain;
    if ($('#dialog').open) $('#dialog').close();
    openForm({
      title: 'Esta cópia tem senha', submit: 'Abrir', body: `<p class="wide muted">Digite a senha criada ao baixar a cópia.</p>${senha('senha', 'Senha', `autocomplete="off" ${req('Digite a senha.')}`)}${showSenha}`,
      save: async (f) => { plain = await Cofre.open(b, f.senha); }, next: () => guard(confirmRestore(plain)),
    });
    return;
  }
  await confirmRestore(b);
}
async function confirmRestore(b) {
  if (b?.app !== 'gastos' || !Array.isArray(b.tx)) throw new Error('Este arquivo não é um backup deste sistema.');
  const here = (await api('GET', 'backup.json')).tx.length, at = Date.parse(b.saved_at) || 0;
  const sync = Number(localStorage.getItem('gastos-sync')) || 0, changed = Number(localStorage.getItem('gastos-mudou')) || 0;
  const count = (n) => (n === 1 ? '1 lançamento' : `${n} lançamentos`);
  const lose = here && (changed || !sync), old = here && at && at < sync;
  const warn = [old ? `Este arquivo é mais antigo que a última cópia usada aqui, de ${hour(sync)}.` : '', lose ? (changed ? `Você mudou coisas aqui em ${hour(changed)}, depois da última cópia. Isso será perdido.` : 'O que está aqui ainda não tem cópia e será perdido.') : ''].filter(Boolean).join(' ');
  if ($('#dialog').open) $('#dialog').close();
  openForm({
    title: 'Restaurar cópia', submit: 'Substituir', done: 'Cópia restaurada.', undo: { label: 'Desfazer', run: () => api('POST', 'restore/undo').then(load) },
    body: `<dl class="swap wide"><div><dt>No arquivo${at ? `, de ${hour(at)}` : ''}</dt><dd>${count(b.tx.length)}</dd></div><div><dt>Aqui, agora</dt><dd>${here ? count(here) : 'Vazio'}</dd></div></dl>${warn ? `<p class="alert wide">${ic('alert')}<span>${warn}</span></p>` : ''}<p class="wide muted">O arquivo troca tudo o que está aqui. Os dois não se juntam.</p>`,
    buttons: lose ? [{ label: 'Baixar cópia daqui', run: () => {}, next: () => backupForm(() => guard(confirmRestore(b))) }] : [],
    save: async () => {
      await api('POST', 'restore', b);
      localStorage.setItem('gastos-sync', String(at || Date.now())); localStorage.removeItem('gastos-mudou');
      localStorage.setItem('gastos-copia', String(at || Date.now()));
      if (validSplit(b.split)) localStorage.setItem('gastos-divisao', b.split);
      // Mês vazio logo depois de restaurar parece erro: abre no seguinte se é lá que os dados começam.
      const next = addMonths(month, 1), has = (m) => b.tx.some((t) => t.month === m);
      if (!has(month) && has(next)) { month = next; writeUrl(); }
    },
  });
}
// Os dados só existem neste navegador: lembra da cópia após 7 dias de uso e, depois, a cada 30.
function backupNote() {
  const at = (k) => Number(localStorage.getItem(k)) || 0, day = 864e5, last = at('gastos-copia');
  if (!at('gastos-inicio') || Date.now() < at('gastos-adiar') || Date.now() - (last || at('gastos-inicio')) < (last ? 30 : 7) * day) return '';
  return `<section class="panel"><div class="head" style="margin:0"><div><h2>Baixe uma cópia dos seus dados</h2><p class="muted">${last ? `A última foi há ${Math.floor((Date.now() - last) / day)} dias.` : 'Você ainda não tem nenhuma.'} Tudo fica só neste navegador: se ele for limpo, a cópia é o que recupera seus lançamentos.</p></div><div class="actions" style="margin:0"><button class="link" data-act="snooze">Agora não</button><button class="primary" data-act="backup">Baixar cópia</button></div></div></section>`;
}
let loads = 0;
async function load() {
  const n = ++loads;
  const s = await api('GET', `state?month=${month}`);
  if (n === loads) { const before = S; S = s; render(); warnLimits(before); }
}
let toastTimer;
// action: { label, run } — por exemplo, Desfazer.
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${action.label}</button>` : ''}`;
  if (action) $('button', t).onclick = () => { t.hidden = true; guard(action.run()); };
  // Um diálogo aberto cobre a página; o aviso precisa ficar dentro dele para aparecer.
  ($('#dialog').open ? $('#dialog') : document.body).append(t);
  t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, action ? 8000 : 4000);
}
const guard = (p) => p.catch((e) => { toast(e.message); });
const catName = (id) => S.categories.find((c) => c.id === id)?.name || 'Sem categoria';
const sum = (list) => list.reduce((a, t) => a + t.amount, 0);
const label = (t) => esc(t.description) + (t.parcels ? ` <span class="muted small">${t.parcel} de ${t.parcels}</span>` : '');

// ---------- telas ----------
const row = ({ icon, title, meta = '', late, value, cls = '', attrs, act = '' }) => {
  const body = `<span class="ico">${ic(icon)}</span><span class="grow"><span class="t">${title}</span>${meta ? `<span class="meta ${late ? 'late' : ''}">${meta}</span>` : ''}</span><span class="num ${cls}">${value}</span>`;
  return `<li class="${act ? 'has' : ''}">${attrs ? `<button class="rowbtn" ${attrs}>${body}</button>` : `<div class="rowtxt">${body}</div>`}${act}</li>`;
};
const list = (rows) => `<ul class="list">${rows.join('')}</ul>`;
const catIcon = (t) => (t.kind === 'entrada' ? 'income' : CAT_ICONS[catName(t.category_id)] || 'tag');
const mShort = (m) => `${mName(m).slice(0, 3)}/${m.slice(0, 4)}`;
const nth = (t) => (t.parcels ? `parcela ${t.parcel} de ${t.parcels}${t.parcel < t.parcels ? `, termina em ${mShort(addMonths(t.month, t.parcels - t.parcel))}` : ', última'}` : t.recurring_id ? 'fixo' : '');
const signedMoney = (t) => `${t.kind === 'entrada' ? '+ ' : ''}${money(t.amount)}`;
const paidButton = (t) => {
  const word = t.kind === 'entrada' ? 'recebido' : 'pago';
  return `<button class="act" data-paid="${t.id}" aria-pressed="${!!t.paid}" aria-label="${t.paid ? `${esc(t.description)}: ${word}. Desmarcar` : `Marcar ${esc(t.description)} como ${word}`}">${t.paid ? `${ic('check')}${word[0].toUpperCase()}${word.slice(1)}` : `Marcar ${word}`}</button>`;
};

// No celular a barra comporta 5 itens: as telas principais e o botão que abre o menu com todas.
const MAIN_TABS = ['resumo', 'lancamentos', 'contas', 'planejar'];
// Telas parecidas dividem um item do menu e trocam entre si por dois botões no topo.
const DUOS = [['Parcelas e dívidas', 'parcelas', 'dividas'], ['Economizar e dicas', 'economizar', 'dicas']];
const duoOf = (k) => DUOS.find((d) => d.includes(k));
const tabLinks = () => Object.entries(TABS).filter(([k]) => duoOf(k)?.[2] !== k).map(([k, [l, s, i]]) => [k, [duoOf(k)?.[0] || l, s, i]]).map(([k, [l, s, i]]) => `<a href="#${k}/${month}" data-tab="${k}" class="${MAIN_TABS.includes(k) ? '' : 'extra'}" aria-label="${l}" ${k === tab || duoOf(tab)?.[1] === k ? 'aria-current="page"' : ''}>${ic(i)}<span class="l">${l}</span><span class="s">${s}</span></a>`).join('');
function openMenu() {
  const m = $('#menu');
  m.innerHTML = `<div class="drawer"><div class="head"><p class="brand">Meus gastos</p><button data-act="closeMenu" aria-label="Fechar menu">${ic('x')}</button></div><nav aria-label="Todas as seções">${tabLinks()}</nav><button class="item" data-act="install">${ic('device')}Adicionar app à tela inicial</button><div class="look"><p class="muted small">Aparência</p>${themePick('tema-menu', true)}</div></div>`;
  m.showModal();
  ($('[aria-current]', m) || m).focus();
}

function render() {
  // Redesenhar troca os elementos; guarda qual estava em foco para devolver o foco a ele.
  const f = document.activeElement;
  const key = f && !f.closest('dialog') && Object.entries(f.dataset || {}).filter(([k]) => k !== 'tip').map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(v)}"]`).join('');
  $('#tabs').innerHTML = `${tabLinks()}<button class="more ${MAIN_TABS.includes(tab) ? '' : 'on'}" data-act="menu" aria-haspopup="dialog">${ic('menu')}Menu</button>`;
  $('#title').textContent = TABS[tab][0];
  $('#new').innerHTML = `${ic('plus')}<span>${tab === 'parcelas' ? 'Nova<span class="wide-only"> compra parcelada</span>' : 'Novo<span class="wide-only"> lançamento</span>'}</span>`;
  $('#new').setAttribute('aria-label', tab === 'parcelas' ? 'Nova compra parcelada' : 'Novo lançamento');
  document.title = `${TABS[tab][0]} · Meus gastos`;
  const duo = duoOf(tab);
  $('#duo').hidden = !duo;
  $('#duo').innerHTML = duo ? duo.slice(1).map((k) => `<a href="#${k}/${month}" data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${TABS[k][0]}</a>`).join('') : '';
  $('#period').hidden = ['fixos', 'parcelas', 'dividas', 'dicas', 'simular'].includes(tab);
  $('#mname').textContent = mYear(month);
  $('#year').textContent = month.slice(0, 4);
  $('#now').hidden = month === S.today.slice(0, 7);
  $('#months').innerHTML = S.months.map((m) => {
    const left = m.entrada - m.gasto;
    const has = m.entrada || m.gasto;
    return `<button data-month="${m.month}" ${has ? `data-tip="${esc(`${mYear(m.month)}\n${left < 0 ? 'Falta' : 'Sobra'} ${money(Math.abs(left))}`)}"` : ''} class="${left < 0 ? 'neg' : ''}" aria-pressed="${m.month === month}" aria-label="${mYear(m.month)}, ${has ? `sobra ${money(left)}` : 'sem lançamentos'}">${mName(m.month).slice(0, 3)}</button>`;
  }).join('');
  $('#main').innerHTML = views[tab]();
  if (tab === 'resumo') drawYear();
  if (tab === 'lancamentos') drawTx();
  if (tab === 'analise') { drawMap(); drawStack(); }
  if (tab === 'dividas') drawPlan();
  if (tab === 'simular') drawSim(f?.form?.id === 'sim' && f.name);
  if (key) document.querySelector(key)?.focus({ preventScroll: true });
}

// ---------- parcelas ----------
let planFilter = '';
const openedPlans = new Set();
const openPlans = () => S.installments.filter((p) => p.kind === 'gasto' && p.n);
const sourceKey = (p) => (p.card_id ? `c${p.card_id}` : p.account_id ? `a${p.account_id}` : 'x');
// Uma marca por parcela: cheia = paga, contorno = a próxima, clara = ainda por vir.
function pips(p) {
  const paid = p.next - 1;
  if (p.parcels > 24) return `<span class="track" style="flex:1"><i style="width:${paid / p.parcels * 100}%"></i></span>`;
  return Array.from({ length: p.parcels }, (_, i) => `<i class="${i < paid ? 'ok' : i === paid ? 'now' : ''}"></i>`).join('');
}
function planRow(p) {
  const before = p.parcels - p.items.length;
  const nextId = p.items.find((t) => !t.paid).id;
  return `<details class="plan-row" data-plan="${esc(p.group_id)}" ${openedPlans.has(p.group_id) ? 'open' : ''}>
    <summary><span class="ico">${ic(catIcon(p))}</span><span class="grow"><span class="t">${esc(p.description)}</span><span class="meta">${esc([sourceName(p), catName(p.category_id)].filter(Boolean).join(', '))}</span></span>
      <span class="prog"><span class="pips" aria-hidden="true">${pips(p)}</span><span class="meta">Parcela ${p.next} de ${p.parcels} em ${mName(p.next_month)}</span></span>
      <span class="val"><b>${money(p.amount)}</b><span class="meta">${p.n === 1 ? 'última parcela' : `faltam ${money(p.rest)}`}</span></span><span class="chev">${ic('down')}</span></summary>
    <div class="plan-body">${before ? `<p class="muted small">${before === 1 ? 'A 1ª parcela foi paga' : `As ${before} primeiras parcelas foram pagas`} antes de você começar a usar o sistema.</p>` : ''}
      <ol class="sched">${p.items.map((t) => `<li class="${t.paid ? 'ok' : t.id === nextId ? 'now' : ''}"><span>${t.parcel} de ${p.parcels}</span><b>${mShort(t.month)}</b><span>${t.paid ? 'Paga' : money(t.amount)}</span></li>`).join('')}</ol>
      <div class="actions"><button class="link danger" data-drop="${nextId}" data-name="${esc(p.description)}">Excluir as que faltam</button><button data-goto="${p.next_month}">${p.card_id ? `Ver fatura de ${mName(p.next_month)}` : `Ver ${mName(p.next_month)}`}</button></div></div></details>`;
}
const finished = (done) => (done.length ? `<details class="panel"><summary>Compras já quitadas (${done.length})</summary>${list(done.map((p) => row({ icon: catIcon(p), title: esc(p.description), meta: `${esc(sourceName(p) || '')}${sourceName(p) ? ', ' : ''}${p.parcels} parcelas, terminou em ${mYear(p.end)}`, value: money(p.amount) })))}</details>` : '');

// ---------- guia de boas-vindas ----------
// iPad se apresenta como Mac.
const isIOS = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(navigator.userAgent);
const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || !!localStorage.getItem('gastos-instalado');
const needsInstall = () => isIOS && !installed();
// O Chrome avisa quando dá para instalar com um toque; nos outros, fica o passo a passo.
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; localStorage.removeItem('gastos-instalado'); const box = $('#dialog .install'); if ($('#dialog').open && box) box.outerHTML = installSteps(!$('[name=os]', box)); else if (S && !$('#dialog').open) render(); });
addEventListener('appinstalled', () => { installEvent = null; localStorage.setItem('gastos-instalado', '1'); if (S) render(); toast('Instalado. Procure o ícone Gastos na tela inicial.'); });
async function installNow() {
  const e = installEvent;
  if (!e) return;
  installEvent = null;
  await e.prompt();
  if ((await e.userChoice).outcome === 'accepted' && $('#dialog .install')) $('#dialog').close();
}
const stepList = (...items) => `<ol class="steps">${items.map((x, i) => `<li><span class="mark" aria-hidden="true">${i + 1}</span><span>${x}</span></li>`).join('')}</ol>`;
function installSteps(only) {
  const on = isIOS ? 'ios' : 'android', opts = [['android', 'Android'], ['ios', 'iPhone ou iPad']];
  const now = installEvent ? `<button type="button" class="primary" data-act="installNow">Instalar agora</button>` : '';
  return `<div class="install">${only ? '' : `<div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="os" value="${v}" ${v === on ? 'checked' : ''}>${l}</label>`).join('')}</div>`}
    <div data-os="android" ${on === 'android' ? '' : 'hidden'}>${now}${stepList('Abra este site no <b>Chrome</b>.', 'Toque nos <b>três pontos</b>, no canto da tela.', 'Toque em <b>Adicionar à tela inicial</b> e depois em <b>Instalar</b>.', 'Abra pelo ícone <b>Gastos</b>.')}<p class="muted small">Seus dados continuam os mesmos no Chrome e no aplicativo.</p></div>
    <div data-os="ios" ${on === 'ios' ? '' : 'hidden'}>${stepList('Abra este site no <b>Safari</b>.', 'Toque em <b>Compartilhar</b>, o quadrado com uma seta para cima. Se não aparecer, toque antes nos <b>três pontos</b>.', 'Role e toque em <b>Adicionar à Tela de Início</b>. Se aparecer <b>Abrir como App Web</b>, deixe ligado.', 'Toque em <b>Adicionar</b> e abra pelo ícone <b>Gastos</b>.')}<p class="muted small">${S.tx.length || S.accounts.length ? 'O aplicativo começa vazio, separado do Safari. Baixe uma cópia aqui e restaure por lá.' : 'Faça isso antes de começar: o que você lançar no Safari não aparece no aplicativo, e o Safari pode apagar dados de sites que ficam dias sem uso.'}</p></div></div>`;
}
// "then" roda ao fechar: na primeira visita, é o guia de como usar. "both" mostra Android e iPhone, para ajudar outra pessoa.
function installForm(then, both) {
  const d = $('#dialog');
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = `<form method="dialog"><header><h2 id="dtitle">Adicionar app à tela inicial</h2><button aria-label="Fechar">${ic('x')}</button></header><p class="wide">Abre como aplicativo e funciona sem internet. Seus dados ficam só no seu aparelho: não temos acesso a eles.</p><div class="wide">${installSteps(!both && (isIOS || isAndroid))}</div><div class="actions wide"><button>${then ? 'Agora não' : 'Entendi'}</button></div></form>`;
  d.addEventListener('close', () => { localStorage.setItem('gastos-instalar', 'visto'); if (then) then(); }, { once: true });
  d.showModal();
}
const installPanel = () => (installed() ? '' : `<section class="panel wide-only"><div class="head"><h2>Usar como aplicativo</h2></div><p class="muted">Ícone na tela inicial, tela cheia e uso sem internet.</p><div class="actions" style="justify-content:start;margin-top:14px"><button data-act="install">${ic('device')}Ver passo a passo</button></div></section>`);
// ---------- novidades ----------
const newsPanel = () => `<section class="panel"><div class="head" style="margin:0"><div><h2>Novidades</h2><p class="muted small">Última versão: ${NEWS[0].date}</p></div><button data-act="news">Ver novidades</button></div></section>`;
// Um item pode ter um botão que leva à tela: o quarto campo é o nome dele em NEWS_GO.
const NEWS_GO = {
  dividas: () => ({ label: 'Ver Dívidas', info: '', run: () => goTab('dividas') }),
  simular: () => ({ label: 'Simular uma compra', info: '', run: () => goTab('simular') }),
  economizar: () => ({ label: 'Ver sugestões', info: '', run: () => goTab('economizar') }),
  divisao: () => {
    const k = localStorage.getItem('gastos-divisao');
    return { label: 'Personalizar divisão', info: SPLITS[k] ? `Você escolheu a divisão ${k}. Agora pode trocar pelas suas próprias porcentagens ou usar sem limites.` : '', run: () => { ruleForm(); $('#dialog [value=outra]').click(); } };
  },
};
const newsItem = ([icon, title, info, to]) => {
  const go = NEWS_GO[to]?.();
  return point(icon, title, (go?.info || info) + (go ? `<button type="button" class="primary" data-act="newsGo" data-to="${to}">${go.label}</button>` : ''));
};
function newsForm(list = NEWS) {
  const d = $('#dialog');
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = `<form method="dialog"><header><h2 id="dtitle">Novidades</h2><button aria-label="Fechar">${ic('x')}</button></header>${list.map((n) => `<section class="wide news"><p class="muted small">${n.date}</p>${points(...n.items.map(newsItem))}</section>`).join('')}<div class="actions wide"><button class="primary">Entendi</button></div></form>`;
  localStorage.setItem('gastos-versao', String(NEWS[0].v));
  d.showModal();
}
// Quem deixa o site aberto por dias só recebe a versão nova ao recarregar; este aviso oferece isso.
let checkedAt = Date.now();
async function checkVersion() {
  if (document.hidden || Date.now() - checkedAt < 10 * 60000) return;
  try {
    const r = await fetch('/news.js', { cache: 'no-store' });
    if (!r.ok) return;
    checkedAt = Date.now();
    if (Number((await r.text()).match(/\{ v: (\d+)/)?.[1]) > NEWS[0].v) {
      $('#update').innerHTML = '<span><b>Tem versão nova no ar.</b> Seus dados continuam aqui.</span><button class="primary" data-act="update">Atualizar</button>';
      $('#update').hidden = false;
    }
  } catch { /* sem internet: tenta de novo depois */ }
}
// Uma janela por vez. Primeira visita: instalar (no celular) e depois o guia. Quem já usa: as novidades.
function openings() {
  const empty = ![S.accounts, S.cards, S.recurring, S.tx].some((x) => x.length), first = empty && !localStorage.getItem('gastos-boas-vindas');
  const install = (isIOS || isAndroid) && !installed() && !localStorage.getItem('gastos-instalar');
  if (first) {
    localStorage.setItem('gastos-versao', String(NEWS[0].v));
    if (install) installForm(tour); else tour();
    return;
  }
  const seen = Number(localStorage.getItem('gastos-versao')) || 1, fresh = NEWS.filter((n) => n.v > seen);
  if (fresh.length) newsForm(fresh); else if (install) installForm();
}
const point = (icon, title, info) => `<li><span class="ico">${ic(icon)}</span><span class="grow"><b>${title}</b><span class="muted">${info}</span></span></li>`;
const points = (...p) => `<ul class="points">${p.join('')}</ul>`;
const PRIVATE = 'Não temos acesso a nenhum dado financeiro seu';
const privacyBody = () => `<p>Quem criou este site não vê, não recebe e não guarda suas informações.</p>${points(
  point('shield', 'Nada chega até nós', 'Salário, saldos, gastos e dívidas não são enviados para ninguém.'),
  point('device', 'Fica salvo só neste aparelho', 'Os dados só saem daqui se você baixar uma cópia.'),
  point('lock', 'Sem cadastro e sem senha de banco', 'Nunca pedimos CPF, número de cartão nem acesso à sua conta.'),
  point('help', 'Quer conferir?', 'Ligue o modo avião: depois de aberto, o site continua funcionando, porque não depende de nós.'))}`;
function privacyForm() {
  const d = $('#dialog');
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = `<form method="dialog"><header><h2 id="dtitle">${PRIVATE}</h2><button aria-label="Fechar">${ic('x')}</button></header><div class="wide news">${privacyBody()}<p class="muted small">Quem usa este mesmo navegador consegue ver seus dados. Prefira um aparelho só seu.</p></div><div class="actions wide"><button class="primary">Entendi</button></div></form>`;
  d.showModal();
}
function tourSteps(first) {
  const income = () => sum(S.tx.filter((t) => t.kind === 'entrada')) || salaryOf()?.amount || 0;
  const values = (v) => !splitParts() ? '' : `<dl class="split-mini">${Object.keys(GROUPS).map((k, i) => `<div><dt>${GROUPS[k][1]}</dt><dd>${money(Math.round(v * splitParts()[i] / 100))}</dd></div>`).join('')}</dl>`;
  const privacy = { title: PRIVATE, body: privacyBody };
  const rule = { title: 'Como você quer dividir seu dinheiro?', body: () => `<p class="muted">Você pode mudar quando quiser.</p>${ruleCards(splitName())}`, next: async (f) => { saveSplit(f); render(); } };
  const salary = { title: 'Qual é o seu salário?', body: () => `<p class="muted">Fica só neste aparelho. Nós não vemos este valor.</p><div class="fields">${salaryFields(salaryOf())}</div><div class="demo" aria-live="polite"></div>`, later: true,
    ready: (form) => {
      salaryDay(form);
      const show = () => { $('.demo', form).innerHTML = values(parseMoney(form.amount.value) || 0); $('.demo', form).hidden = !splitParts(); };
      show(); form.amount.addEventListener('input', show);
    },
    next: async (f) => { await saveSalary(f, salaryOf()); await load(); } };
  const how = [
    { title: 'Lance seus gastos', body: () => `<p>Toque no botão <b>+</b> sempre que gastar. Em compras divididas, escolha <b>Parcelado</b>: cada parcela entra no mês certo.</p><div class="demo"><span class="row"><b>Tênis</b><b>5 × ${money(8000)}</b></span><span class="pips" aria-hidden="true"><i class="ok"></i><i class="now"></i><i></i><i></i><i></i></span><span class="muted">Parcela 2 de 5, termina em abril</span></div>` },
    { title: 'No cartão, vale o mês da fatura', body: () => `<p>A compra conta no mês em que você paga a fatura, não no dia da compra.</p><div class="demo"><ol class="flow"><li><span class="muted">Você compra</span><b>20 de janeiro</b></li><li><span class="muted">Fatura fecha</span><b>25 de janeiro</b></li><li class="on"><span class="muted">Conta em</span><b>fevereiro</b></li></ol></div><p>Ao pagar, toque em <b>Pagar fatura</b>.</p>` },
    { title: 'Guarde uma cópia', body: () => points(
      point('shield', 'Limpar o navegador apaga tudo', 'Em Planejamento, toque em Baixar cópia de vez em quando. Ela também leva seus dados para outro aparelho.'),
      point('chart', 'Onde ver o resto', 'No celular, toque em Menu, na barra de baixo, para ver todas as telas.')) },
  ];
  const ready = { title: () => (income() ? 'Pronto, você já tem uma base' : 'Tudo pronto'), body: () => `${!splitParts() ? '<p>Você escolheu acompanhar sem limites. Dá para mudar em Planejamento.</p>' : income() ? `<p>Pela divisão ${splitName()}, por mês:</p><div class="demo">${values(income())}</div>` : '<p>Quando cadastrar seu salário, você verá aqui quanto vai para cada parte.</p>'}${points(
      point('plus', 'Lance seus gastos', splitParts() ? 'Toque no botão +. O sistema avisa se passar do limite.' : 'Toque no botão +. Você vê na hora quanto ainda sobra.'),
      point('help', 'Ficou com dúvida?', 'Toque em Como usar, no alto da tela.'))}` };
  const welcome = { title: 'Saiba quanto sobra no fim do mês', body: () => `<p>Em dois passos você já tem uma base:</p>${points(
      point('pie', 'Escolha como dividir seu dinheiro', 'Entre o essencial, o pessoal e o que vai guardar.'),
      point('income', 'Informe seu salário', 'O sistema calcula quanto vai para cada parte.'),
      point('shield', 'Só você vê seus dados', 'Não temos acesso a nenhum dado financeiro seu.'))}<div><button type="button" class="link" style="margin-left:-10px" data-act="restore">Já tenho uma cópia dos meus dados</button></div>` };
  return first ? [welcome, privacy, rule, salary, ready] : [privacy, rule, ...(salaryOf() ? [] : [salary]), ...how];
}
function tour() {
  const d = $('#dialog'), first = !S.recurring.length && !S.accounts.length && !S.tx.length, steps = tourSteps(first);
  let i = 0, busy = false;
  // Pular, concluir ou apertar Esc: o guia não abre mais sozinho.
  const seen = () => localStorage.setItem('gastos-boas-vindas', 'visto'), end = () => { seen(); d.close(); };
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = '<form class="tour" novalidate></form>';
  const box = $('.tour', d);
  const draw = () => {
    const s = steps[i], last = i === steps.length - 1;
    box.innerHTML = `<header><span class="pips" role="img" aria-label="Passo ${i + 1} de ${steps.length}">${steps.map((_, j) => `<i class="${j <= i ? 'ok' : ''}"></i>`).join('')}</span><button type="button" class="link" data-go="end">${last ? 'Fechar' : 'Pular'}</button></header>
      <div class="tour-body"><h2 id="dtitle" tabindex="-1">${typeof s.title === 'function' ? s.title() : s.title}</h2>${s.body()}</div><p class="error" role="alert" hidden></p>
      <div class="actions">${i ? '<button type="button" class="link back" data-go="back">Voltar</button>' : ''}${s.later ? '<button type="button" class="link" data-go="later">Agora não</button>' : ''}<button class="primary">${last ? (first ? 'Começar' : 'Concluir') : 'Continuar'}</button></div>`;
    s.ready?.(box);
    d.scrollTop = 0;
  };
  const go = (n) => { i += n; draw(); $('#dtitle').focus(); };
  draw();
  box.onclick = (e) => {
    const to = e.target.closest('[data-go]')?.dataset.go;
    if (!to || busy) return;
    if (to === 'end') end(); else go(to === 'back' ? -1 : 1);
  };
  box.oninput = (e) => { if (e.target.getAttribute('aria-invalid')) showError(e.target); };
  // Continuar salva a etapa antes de avançar.
  box.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const bad = [...box.querySelectorAll('.tour-body input, .tour-body select')].filter(showError);
    if (bad.length) { bad[0].focus(); return; }
    busy = true;
    try {
      await steps[i].next?.(Object.fromEntries(new FormData(box)));
      if (!d.open) return;
      if (i === steps.length - 1) end(); else go(1);
    } catch (err) { const p = $('.error', box); p.textContent = err.message; p.hidden = false; } finally { busy = false; }
  };
  d.addEventListener('close', seen, { once: true });
  d.showModal();
  $('#dtitle').focus();
}

const skipped = () => { try { return JSON.parse(localStorage.getItem('gastos-pulei')) || []; } catch { return []; } };
const salaryOf = () => S.recurring.find((r) => r.kind === 'entrada');
// Ordem de quem está começando: a regra e o salário já dão uma base; contas e cartões vêm depois.
const setupSteps = () => [
  [localStorage.getItem('gastos-divisao') || S.recurring.length, 'rule', 'Escolha como dividir seu dinheiro', 'Você pode mudar quando quiser.', 'Escolher divisão'],
  [salaryOf(), 'salary', 'Cadastre seu salário', splitParts() ? 'Com ele, o sistema calcula seus limites do mês.' : 'Com ele, você vê quanto sobra no mês.', 'Cadastrar salário'],
  [S.accounts.length, 'account', 'Cadastre suas contas', 'Cada banco, com o saldo de hoje.', 'Nova conta'],
  [S.cards.length, 'card', 'Cadastre seus cartões de crédito', 'Cada compra vai para a fatura certa.', 'Novo cartão'],
  [S.recurring.some((r) => r.kind === 'gasto'), 'recurring', 'Cadastre as contas que se repetem', 'Aluguel, internet, assinaturas.', 'Novo fixo'],
  [S.goals.some((g) => g.reserve_months), 'reserve', 'Planeje sua reserva de emergência', 'Dinheiro separado para imprevistos.', 'Planejar'],
  ...(isIOS || isAndroid ? [[installed(), 'install', 'Coloque na tela inicial', 'Abre como aplicativo e funciona sem internet.', 'Ver como']] : []),
];
const nextStep = () => setupSteps().find((s) => !s[0] && !skipped().includes(s[1]));
// Mostra só o próximo passo, um de cada vez.
function firstSteps() {
  const step = localStorage.getItem('gastos-guia') === 'oculto' ? null : nextStep();
  if (!step) return '';
  const all = setupSteps(), i = all.findIndex((s) => s[1] === step[1]);
  return `<section class="panel next"><div class="grow"><span class="muted small">Passo ${i + 1} de ${all.length}</span><h2>${step[2]}</h2><p class="muted">${step[3]}</p>${needsInstall() && step[1] !== 'install' ? '<button class="link" style="margin-left:-10px" data-act="install">No iPhone, coloque na tela inicial antes</button>' : ''}</div>
    <div class="actions"><button class="link" data-act="skipStep">Pular</button><button class="primary" data-act="${step[1]}">${step[4]}</button></div></section>`;
}

// Quantos meses de custo a reserva cobre.
const covers = (g) => { const n = g.saved / g.monthly_cost; return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${n >= 0.95 && n < 1.05 ? 'mês' : 'meses'}`; };
function goalInfo(g) {
  const rest = Math.max(0, g.target - g.saved);
  if (!rest) return g.reserve_months ? 'Reserva completa' : 'Meta alcançada';
  let info = `Faltam ${money(rest)}`;
  if (g.deadline) {
    const { need } = goalPace(g);
    info += need !== null ? `. Guarde ${money(need)} por mês até ${mYear(g.deadline)}` : `. O prazo era ${mYear(g.deadline)}`;
  }
  return info;
}
const progress = (g) => `<div class="track" role="img" aria-label="${Math.floor(g.saved / g.target * 100)}% guardado"><i style="width:${Math.min(100, g.saved / g.target * 100)}%"></i></div>`;

const views = {
  resumo() {
    const out = S.tx.filter((t) => t.kind === 'gasto');
    const income = sum(S.tx.filter((t) => t.kind === 'entrada'));
    const spent = sum(out);
    const left = income - spent;
    const open = out.filter((t) => !t.paid && !t.card_id);
    const dues = S.invoices.filter((i) => i.open > 0).map((i) => ({ ...i, card: cardOf(i.card_id), date: dueDate(cardOf(i.card_id), i.month) }));
    const bills = [...S.late.filter((t) => t.month !== month), ...open, ...dues.filter((i) => i.month === month || i.date < S.today)].sort((a, b) => a.date.localeCompare(b.date));
    let note = income ? (left >= 0 ? `${Math.round(left / income * 100)}% do que entra no mês` : 'Os gastos passam do que entra neste mês') : 'Registre suas entradas para saber quanto sobra';
    if (month === S.today.slice(0, 7) && left > 0) {
      const [y, m, d] = S.today.split('-').map(Number);
      const days = new Date(y, m, 0).getDate() - d + 1;
      note += `. Dá ${money(Math.floor(left / days))} por dia até o fim do mês`;
    }
    const totals = new Map();
    for (const t of out) totals.set(t.category_id, (totals.get(t.category_id) || 0) + t.amount);
    const cats = [...totals].sort((a, b) => b[1] - a[1]);
    // As 3 maiores, mais qualquer uma perto ou acima do limite.
    const topCats = cats.filter(([id, v], i) => i < 3 || v >= 0.8 * (S.categories.find((c) => c.id === id)?.budget || Infinity));
    const max = Math.max(1, ...totals.values(), ...cats.map(([id]) => S.categories.find((c) => c.id === id)?.budget || 0));
    const toPay = sum(open) + dues.filter((i) => i.month === month).reduce((a, i) => a + i.open, 0);
    const paid = sum(out.filter((t) => t.paid));
    const reserve = S.goals.find((g) => g.reserve_months);
    const parts = [['Já pago', paid, '#fff'], ['A pagar', toPay, 'rgb(255 255 255 / .55)'], ...(left > 0 ? [['Sobra', left, 'rgb(255 255 255 / .2)']] : [])];
    const bill = (t) => {
      const late = t.date < S.today;
      return `<li><span class="grow"><span class="t">${t.card ? `Fatura ${esc(t.card.name)}` : label(t)}</span><span class="small ${late ? 'late' : 'muted'}">${late ? 'Atrasada, venceu ' : ''}${dShort(t.date)}</span></span><span class="num">${money(t.card ? t.open : t.amount)}</span>${t.card ? `<button class="link" data-pay="${t.card.id}" data-invoice="${t.month}" aria-label="Pagar fatura ${esc(t.card.name)}">Pagar</button>` : `<button class="link" data-paid="${t.id}" aria-pressed="false" aria-label="Marcar ${esc(t.description)} como pago">Pagar</button>`}</li>`;
    };
    // As 3 primeiras e todas as atrasadas ficam à vista.
    const shown = Math.max(3, bills.filter((t) => t.date < S.today).length), rest = bills.slice(shown);
    const toDo = `<section class="panel o1"><div class="head"${bills.length ? '' : ' style="margin:0"'}><h2>Contas a pagar</h2>${bills.length ? '' : '<span class="muted small">Nada em aberto</span>'}</div>
        ${bills.length ? `<ul class="steps bills">${bills.slice(0, shown).map(bill).join('')}</ul>${rest.length ? `<details class="more-list" data-plan="bills" ${openedPlans.has('bills') ? 'open' : ''}><summary>Mais ${rest.length} ${rest.length === 1 ? 'conta' : 'contas'}, ${money(rest.reduce((a, t) => a + (t.card ? t.open : t.amount), 0))}</summary><ul class="steps bills">${rest.map(bill).join('')}</ul></details>` : ''}` : ''}</section>`;
    const where = `<section class="panel o3"><div class="head"><h2>Para onde vai o dinheiro</h2><button class="link" data-tab="analise">Ver análise</button></div>
        ${cats.length ? topCats.map(([id, v]) => meter(id, v, max)).join('') + (cats.length > topCats.length ? `<button class="link" style="margin:4px 0 0 -10px" data-tab="analise">Ver mais ${cats.length - topCats.length} ${cats.length - topCats.length === 1 ? 'categoria' : 'categorias'}</button>` : '') : `<div class="empty">Nenhum gasto em ${mName(month)}. Comece pelas contas que se repetem, como aluguel e internet: você cadastra uma vez e elas aparecem todo mês.<br><button data-act="recurring">Cadastrar gasto fixo</button></div>`}
      </section>`;
    const side = divisionCard() + (reserve ? `<section class="panel o4"><div class="head" style="margin-bottom:4px"><h2>Reserva de emergência</h2><button class="link" data-tab="planejar">Ver</button></div><p><b>${covers(reserve)}</b> <span class="muted">de ${reserve.reserve_months} planejados</span></p>${progress(reserve)}</section>` : '');
    return `${firstSteps()}${closingNote()}${backupNote()}
    <section class="panel top">
      <div class="hero"><div><h2 class="muted" style="font-weight:500">${left < 0 ? 'Falta' : 'Sobra'} em ${mYear(month)}</h2><b>${money(Math.abs(left))}</b><span class="muted">${note}</span></div>
      ${S.accounts.length ? `<div class="side"><span class="muted">Em conta hoje</span><b>${money(S.accounts.reduce((a, c) => a + c.balance, 0))}</b></div>` : ''}</div>
      ${income || spent ? `<div class="split" aria-hidden="true">${parts.filter((p) => p[1] > 0).map((p) => `<i style="--c:${p[2]};flex:${p[1]} 0 0"></i>`).join('')}</div>` : ''}
      <dl class="parts"><div><dt class="plain">Entradas</dt><dd>${money(income)}</dd></div>${parts.slice(0, 2).map((p) => `<div><dt style="--c:${p[2]}">${p[0]}</dt><dd>${money(p[1])}</dd></div>`).join('')}</dl>
    </section>
    ${side ? `<div class="cols home"><div class="stack">${toDo}${where}</div><div class="stack">${side}</div></div>` : toDo + where}
    <section class="panel"><div class="head"><h2>Entradas e gastos em ${month.slice(0, 4)}</h2><div class="legend"><span style="--c:var(--in)">Entradas</span><span style="--c:var(--out)">Gastos</span></div></div>
      <div id="chart"></div>
      <details><summary>Ver em tabela</summary><div class="scroll"><table><thead><tr><th>Mês</th><th class="num">Entradas</th><th class="num">Gastos</th><th class="num">Sobra</th></tr></thead><tbody>
      ${S.months.map((m) => `<tr><td>${mName(m.month)}</td><td class="num">${money(m.entrada)}</td><td class="num">${money(m.gasto)}</td><td class="num">${money(m.entrada - m.gasto)}</td></tr>`).join('')}</tbody></table></div></details>
    </section>`;
  },

  analise() {
    const out = S.tx.filter((t) => t.kind === 'gasto'), total = sum(out), income = sum(S.tx.filter((t) => t.kind === 'entrada'));
    if (!total) return `<section class="panel"><div class="empty">Nenhum gasto em ${mYear(month)}. Escolha outro mês ou lance um gasto para ver a análise.<br><button data-act="tx">${ic('plus')}Novo lançamento</button></div></section>`;
    const cats = monthCats(), colors = catColors();
    if (!cats.some(([k]) => k === catPick)) catPick = (cats.find(([k]) => out.filter((t) => catKey(t.category_id) === k).length > 1) || cats[0])[0];
    const fixed = sum(out.filter((t) => t.recurring_id)), parcels = sum(out.filter((t) => t.parcels)), loose = total - fixed - parcels, tied = fixed + parcels, left = income - total;
    const parts = [['Fixos', fixed, 'var(--k1)', 'fixos'], ['Parcelas', parcels, 'var(--k2)', 'parcelas'], ['Compras do mês', loose, 'var(--k3)', 'lancamentos'], ...(left > 0 ? [['Sobra', left, 'var(--track)', '']] : [])];
    const base = Math.max(income, total);
    const by = new Map();
    for (const t of out) { const n = sourceName(t) || 'Não informado'; by.set(n, (by.get(n) || 0) + t.amount); }
    const sources = [...by].sort((a, b) => b[1] - a[1]);
    const big = [...out].sort((a, b) => b.amount - a.amount).slice(0, 6), diff = versus(total);
    return `${closingBar()}<section class="panel">
      <div class="hero"><div><h2 class="muted" style="font-weight:500">Já comprometido em ${mYear(month)}</h2><b>${money(tied)}</b><span class="muted">em fixos e parcelas${income ? `, ${share(tied, income)} do que entra no mês` : ''}</span></div><div class="side"><span class="muted">Total de gastos</span><b>${money(total)}</b>${diff ? `<span class="muted small">${diff}</span>` : ''}</div></div>
      <div class="split" aria-hidden="true">${parts.filter((p) => p[1] > 0).map((p) => `<i style="--c:${p[2]};flex:${p[1]} 0 0"></i>`).join('')}</div>
      <dl class="parts">${parts.map((p) => `<div><dt style="--c:${p[2]}">${p[0]}</dt><dd>${money(p[1])} <span class="muted small" style="font-weight:400">${share(p[1], base)}</span></dd></div>`).join('')}</dl>
    </section>
    <div class="cols"><section class="panel"><div class="head"><div><h2>Para onde vai cada real</h2><p class="muted small">Clique em um bloco para ver o que tem dentro.</p></div></div><div id="map" class="map"></div>
        <details><summary>Ver em tabela</summary><div class="scroll"><table><thead><tr><th>Categoria</th><th class="num">Gasto</th><th class="num">Parte do total</th></tr></thead><tbody>${cats.map(([k, v]) => `<tr><td>${esc(catName(catById(k)))}</td><td class="num">${money(v)}</td><td class="num">${share(v, total)}</td></tr>`).join('')}</tbody></table></div></details></section>
      <section class="panel" id="pick" aria-live="polite">${pickDetail(total)}</section></div>
    <section class="panel"><div class="head"><div><h2>Categorias ao longo de ${month.slice(0, 4)}</h2><p class="muted small">Os meses futuros mostram só os fixos e as parcelas já lançados.</p></div></div>
      <div class="legend">${[...colors].map(([k, c]) => `<span style="--c:${c}">${esc(catName(catById(k)))}</span>`).join('')}<span style="--c:var(--c0)">Outras categorias</span></div><div id="stack" style="margin-top:12px"></div>
      <details><summary>Ver em tabela</summary><div class="scroll"><table><thead><tr><th>Categoria</th>${S.months.map((m) => `<th class="num">${mName(m.month).slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${yearTable()}</tbody></table></div></details></section>
    <div class="cols even"><section class="panel"><div class="head"><h2>Por onde o dinheiro sai</h2></div><ul class="bars" style="--c:var(--in)">${sources.map(([n, v]) => bar(n, v, sources[0][1])).join('')}</ul></section>
      <section class="panel"><div class="head"><h2>Maiores gastos do mês</h2></div><ul class="bars" style="--c:var(--in)">${big.map((t) => bar(t.description, t.amount, big[0].amount, `data-edit-tx="${t.id}"`)).join('')}</ul></section></div>`;
  },

  simular: () => simulation(),

  economizar: () => savings(),

  dividas: () => debtsView(),

  dicas() {
    return `${tipsPanel()}
    <section class="panel next"><div class="grow"><h2>Sair das dívidas</h2><p class="muted">Veja qual pagar primeiro e quando termina.</p></div><button data-tab="dividas">Montar meu plano</button></section>
    <div class="links">${LINKS.map(([title, items]) => `<section class="panel"><h2>${title}</h2><ul>${items.map(([t, from, info, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer"><b>${t}${ic('out')}</b><span class="small">${from}</span><span class="muted">${info}</span></a></li>`).join('')}</ul></section>`).join('')}</div>
    <p class="muted small">Os links abrem em outra aba e levam a sites de terceiros. Este sistema não tem ligação com eles. As dicas são regras gerais de educação financeira, não uma recomendação para o seu caso.</p>`;
  },

  contas() {
    const total = S.accounts.reduce((a, c) => a + c.balance, 0);
    const now = S.today;
    return `<section class="panel"><div class="head"><div><h2>Contas</h2></div><div class="actions" style="margin:0">${S.accounts.length > 1 ? '<button data-act="transfer">Transferir</button>' : ''}<button data-act="account">Nova conta</button></div></div>
      ${S.accounts.length ? `${list(S.accounts.map((a) => row({ icon: 'bank', title: esc(a.name), value: money(a.balance), cls: `big ${a.balance < 0 ? 'late' : ''}`, attrs: `data-edit-account="${a.id}"` })))}<div class="total"><span>Total em conta</span><span class="num">${money(total)}</span></div>` : '<p class="empty">Cadastre cada banco com o saldo que você tem hoje. Vale também para carteira e poupança.</p>'}
    </section>
    <div class="head" style="margin:8px 0 -6px"><div><h2>Cartões de crédito</h2><p class="muted small">Faturas de ${mYear(month)}</p></div><button data-act="card">Novo cartão</button></div>
    ${S.cards.length ? S.cards.map((c) => {
      const inv = invoice(c.id, month);
      const due = dueDate(c, month), closes = closeDate(c, month);
      const items = S.tx.filter((t) => t.card_id === c.id);
      const current = invoiceMonth(c, now);
      const status = !items.length ? 'Sem compras' : !inv.pending ? 'Paga' : due < now ? `<span class="late">Atrasada, venceu em ${dShort(due)}</span>` : `${closes <= now ? 'Fechada' : `Fecha em ${dShort(closes)}`}, vence em ${dShort(due)}`;
      const lim = c.credit_limit, p = lim ? c.used / lim : 0;
      return `<section class="panel"><div class="head"><h3 style="margin:0;font-size:var(--t16)"><button class="link" style="margin-left:-10px;font-weight:650;color:var(--ink)" data-edit-card="${c.id}" aria-label="Editar ${esc(c.name)}">${ic('card')}${esc(c.name)}</button></h3><div class="actions" style="margin:0"><button data-buy="${c.id}">Lançar compra</button>${inv.pending ? `<button data-pay="${c.id}" data-invoice="${month}">Pagar fatura</button>` : items.length ? `<button data-unpay="${c.id}">Reabrir fatura</button>` : ''}</div></div>
        <div class="cols even"><div class="stat"><span class="muted small">Fatura de ${mName(month)}</span><b>${money(inv.total)}</b><span class="small muted">${status}${inv.pending && inv.open !== inv.total ? `. Em aberto: ${money(inv.open)}` : ''}</span></div>
        <div>${lim ? `<div class="head small" style="margin:0"><span class="${p > 1 ? 'late' : 'muted'}">${p > 1 ? 'Passou do limite' : 'Limite usado'}</span><span>${money(c.used)} <span class="muted">de ${money(lim)}</span></span></div><div class="track ${p > 1 ? 'bad' : p >= 0.8 ? 'warn' : ''}"><i style="width:${Math.max(0, Math.min(100, p * 100))}%"></i></div>` : '<span class="muted small">Sem limite cadastrado</span>'}</div></div>
        ${items.length ? `<details class="more-list" data-plan="card-${c.id}" ${openedPlans.has(`card-${c.id}`) ? 'open' : ''}><summary>Ver ${items.length === 1 ? '1 lançamento' : `${items.length} lançamentos`}</summary>${current !== month ? `<p class="muted small">Compras de hoje entram na fatura de ${mName(current)}.</p>` : ''}${list(items.map((t) => row({ icon: catIcon(t), title: esc(t.description), meta: groupTag(t) + [dShort(t.date), esc(catName(t.category_id)), nth(t), t.kind === 'entrada' ? 'estorno' : ''].filter(Boolean).join(', '), value: `${t.kind === 'entrada' ? '− ' : ''}${money(t.amount)}`, attrs: `data-edit-tx="${t.id}"` })))}</details>` : ''}
      </section>`;
    }).join('') : '<section class="panel"><p class="empty">Cadastre seus cartões com os dias de fechamento e vencimento. Cada compra vai sozinha para a fatura certa, inclusive as parcelas.</p></section>'}
    ${openPlans().length ? `<section class="panel narrow-only"><div class="head" style="margin:0"><div><h2>Compras parceladas</h2><p class="muted small">${openPlans().length === 1 ? '1 compra em andamento' : `${openPlans().length} compras em andamento`}, faltam ${money(openPlans().reduce((a, p) => a + p.rest, 0))}.</p></div><button data-tab="parcelas">Ver parcelas</button></div></section>` : ''}`;
  },

  parcelas() {
    const all = openPlans();
    const sources = [...new Map(all.map((p) => [sourceKey(p), sourceName(p) || 'Sem conta ou cartão']))];
    if (planFilter && !sources.some(([k]) => k === planFilter)) planFilter = '';
    const plans = all.filter((p) => !planFilter || sourceKey(p) === planFilter);
    const done = S.installments.filter((p) => p.kind === 'gasto' && !p.n);
    if (!all.length) return `<section class="panel"><p class="empty">Nenhuma parcela em aberto. Ao lançar uma compra, marque Parcelado e ela aparece aqui, com a data em que termina.</p></section>${finished(done)}`;

    const byMonth = new Map();
    for (const p of plans) for (const t of p.items) if (!t.paid) byMonth.set(t.month, (byMonth.get(t.month) || 0) + t.amount);
    const keys = [...byMonth.keys()].sort(), first = keys[0], last = keys[keys.length - 1];
    const months = [];
    for (let m = first; m <= last && months.length < 12; m = addMonths(m, 1)) months.push([m, byMonth.get(m) || 0]);
    const max = Math.max(...months.map((m) => m[1]));
    const groups = new Map();
    for (const p of plans) groups.set(p.end, [...(groups.get(p.end) || []), p]);
    const rest = plans.reduce((a, p) => a + p.rest, 0);
    const picker = sources.length > 1 ? `<select id="pfilter" aria-label="Conta ou cartão">${option('', 'Todos os cartões e contas', !planFilter)}${sources.map(([k, l]) => option(k, l, k === planFilter)).join('')}</select>` : '';

    return `
    <section class="panel">
      <div class="hero"><div><h2 class="muted" style="font-weight:500">Falta pagar</h2><b>${money(rest)}</b><span class="muted">em ${plans.length === 1 ? '1 compra' : `${plans.length} compras`}, até ${mYear(last)}</span></div>${picker}</div>
      <h3 class="cap">Parcelas por mês, em reais</h3>
      <div class="fall" style="--n:${months.length}">${months.map(([m, v]) => `<button data-goto="${m}" aria-label="${mYear(m)}: ${money(v)} em parcelas. Ver faturas" data-tip="${esc(`${mYear(m)}\n${money(v)} em parcelas`)}"><span class="v">${v ? Math.round(v / 100).toLocaleString('pt-BR') : '–'}</span><span class="b" style="--v:${v / max}"></span><span class="m">${mName(m).slice(0, 3)}</span></button>`).join('')}</div>
      ${last > addMonths(first, 11) ? `<p class="muted small">Mostrando os próximos 12 meses. A última parcela é em ${mYear(last)}.</p>` : ''}
    </section>
    ${[...groups].map(([end, ps]) => {
      const free = ps.reduce((a, p) => a + p.items[p.items.length - 1].amount, 0);
      return `<section class="panel plans"><div class="head"><h2>${ps.length === 1 ? 'Termina' : 'Terminam'} em ${mYear(end)}</h2><span class="free">Libera ${money(free)} por mês a partir de ${mName(addMonths(end, 1))}</span></div>${ps.map(planRow).join('')}</section>`;
    }).join('')}
    ${finished(done)}`;
  },

  lancamentos() {
    return `<section class="panel">
      <div class="filters ${filter.open || filter.kind || filter.cat ? 'open' : ''}"><input id="q" type="search" placeholder="Buscar pela descrição" aria-label="Buscar pela descrição" value="${esc(filter.q)}"><button class="link narrow-only" data-act="filters" aria-expanded="${!!(filter.open || filter.kind || filter.cat)}">Filtros</button>
      <select id="fkind" aria-label="Tipo"><option value="">Todos os tipos</option><option value="gasto">Só gastos</option><option value="entrada">Só entradas</option></select>
      <select id="fcat" aria-label="Categoria"><option value="">Todas as categorias</option>${S.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="none">Sem categoria</option></select></div>
      <div id="txs"></div></section>`;
  },

  fixos() {
    const now = S.today.slice(0, 7);
    const active = S.recurring.filter((r) => !r.end_month || r.end_month >= now);
    const group = (kind, title) => {
      const rows = S.recurring.filter((r) => r.kind === kind);
      return rows.length ? `<section class="panel"><div class="head"><h2>${title}</h2><span class="num"><b>${money(sum(active.filter((r) => r.kind === kind)))}</b> <span class="muted small">por mês</span></span></div>
        ${list(rows.map((r) => row({ icon: catIcon(r), title: esc(r.description), meta: groupTag(r) + [r.business_day ? `${r.business_day}º dia útil` : `Dia ${r.day}`, esc(catName(r.category_id)), esc(sourceName(r) || r.method), r.start_month > now ? `desde ${mShort(r.start_month)}` : '', r.end_month ? `até ${mShort(r.end_month)}` : ''].filter(Boolean).join(', '), value: signedMoney(r), cls: kind === 'entrada' ? 'plus' : '', attrs: `data-edit-recurring="${r.id}"` })))}</section>` : '';
    };
    return `<div class="head" style="margin:0"><p class="muted">Cadastre uma vez e entra sozinho todo mês.</p><button data-act="recurring">${ic('plus')}Novo fixo</button></div>
      ${S.recurring.length ? group('entrada', 'Entradas') + group('gasto', 'Gastos') : '<section class="panel"><p class="empty">Cadastre aqui salário, aluguel, internet, academia e assinaturas. O ano inteiro já fica previsto.</p></section>'}`;
  },

  planejar() {
    const g = S.goals.find((x) => x.reserve_months);
    const goals = S.goals.filter((x) => !x.reserve_months);
    const spent = (id) => sum(S.tx.filter((t) => t.category_id === id));
    const total = S.categories.reduce((a, c) => a + (c.budget || 0), 0);
    const cats = (kind) => list(S.categories.filter((c) => c.kind === kind).map((c) => {
      const v = spent(c.id), over = c.budget && v > c.budget;
      return row({ icon: kind === 'entrada' ? 'income' : CAT_ICONS[c.name] || 'tag', title: esc(c.name), late: over, meta: kind === 'entrada' ? '' : GROUPS[groupOf(c)][0] + (!c.budget ? '' : '. ') + (!c.budget ? '' : over ? `Passou ${money(v - c.budget)} do limite de ${money(c.budget)}` : `Limite de ${money(c.budget)}, restam ${money(c.budget - v)}`), value: money(v), attrs: `data-edit-category="${c.id}"` });
    }));
    return `${divisionPanel()}
    <section class="panel"><div class="head"><h2>Reserva de emergência</h2>${g ? `<div class="actions"><button data-edit-goal="${g.id}">Editar plano</button><button data-move="${g.id}">Guardar ou retirar</button></div>` : ''}</div>
      ${g ? `<div class="hero"><div class="stat"><span class="muted">Você está coberto por</span><b style="font-size:32px">${covers(g)}</b></div><div class="side"><span class="muted">Guardado</span><b>${money(g.saved)}</b><span class="muted small">de ${money(g.target)}</span></div></div>${progress(g)}<p class="muted small">${goalInfo(g)}. Plano: ${g.reserve_months} ${g.reserve_months === 1 ? 'mês' : 'meses'} de ${money(g.monthly_cost)}.</p>`
        : `<div class="empty">Dinheiro separado para imprevistos, como perder a renda ou um problema de saúde. O comum é guardar de 3 a 6 meses do que você gasta; quem tem renda variável costuma preferir de 6 a 12.<br><button data-act="reserve">${ic('shield')}Planejar minha reserva</button></div>`}
    </section>
    <section class="panel"><div class="head"><div><h2>Metas</h2></div><button data-act="goal">${ic('plus')}Nova meta</button></div>
      ${goals.length ? `<ul class="steps">${goals.map((x) => `<li><div class="grow"><div class="head" style="margin:0"><button class="link" style="margin-left:-10px" data-edit-goal="${x.id}" aria-label="Editar ${esc(x.name)}">${esc(x.name)}</button><span>${money(x.saved)} de ${money(x.target)}</span></div>${progress(x)}<div class="head" style="margin:4px 0 0"><span class="muted small">${goalInfo(x)}</span><button data-move="${x.id}">Guardar ou retirar</button></div></div></li>`).join('')}</ul>` : '<p class="empty">Uma viagem, um curso, a troca do celular. Defina o valor e o prazo, e veja quanto guardar por mês.</p>'}
    </section>
    <div class="cols"><section class="panel"><div class="head"><div><h2>Limites por categoria</h2><p class="muted small">${total ? `Seus limites somam ${money(total)} por mês.` : 'Clique em uma categoria para definir quanto quer gastar por mês.'} Valores de ${mName(month)}.</p></div><button data-act="category">${ic('plus')}Nova categoria</button></div>${cats('gasto')}</section>
      <div class="stack"><section class="panel"><div class="head"><h2>Categorias de entrada</h2></div>${cats('entrada')}</section>
      <section class="panel"><div class="head"><h2>Seus dados</h2></div><p><b>Não temos acesso a nenhum dado financeiro seu.</b></p><p class="muted" style="margin-top:4px">Tudo fica salvo só neste navegador e não aparece em outro aparelho. Se ele for limpo, tudo se perde, então baixe uma cópia de tempos em tempos.</p><div class="actions" style="justify-content:start;margin-top:14px"><button data-act="csv">Planilha de ${month.slice(0, 4)}</button><button data-act="backup">Baixar cópia</button><button data-act="restore">Restaurar cópia</button></div><details><summary>Usar em dois lugares</summary><ol class="steps"><li><span class="mark" aria-hidden="true">1</span><span>Onde estão os dados mais novos, toque em <b>Baixar cópia</b> e crie uma senha.</span></li><li><span class="mark" aria-hidden="true">2</span><span>Se for outro aparelho, envie o arquivo para ele.</span></li><li><span class="mark" aria-hidden="true">3</span><span>No outro lugar, em Planejamento, toque em <b>Restaurar cópia</b> e digite a senha.</span></li></ol><p class="muted small">Vale nos dois sentidos, entre o computador e o site. A cópia troca tudo, então use um lugar de cada vez.</p></details></section>${installPanel()}${newsPanel()}</div></div>`;
  },
};

function meter(id, v, max) {
  const c = S.categories.find((x) => x.id === id);
  const b = c?.budget;
  const p = b ? v / b : 0;
  const cls = !b ? '' : p > 1 ? 'bad' : p >= 0.8 ? 'warn' : '';
  const info = !b ? '' : p > 1 ? `<span class="late">Passou ${money(v - b)} do limite de ${money(b)}</span>` : `${p >= 0.8 ? 'Perto do limite: restam' : 'Restam'} ${money(b - v)} de ${money(b)}`;
  return `<button class="meter" data-cat="${id ?? 'none'}" title="Ver os lançamentos"><span class="row"><span class="cat">${ic(CAT_ICONS[catName(id)] || 'tag')}${esc(catName(id))}</span><span class="num">${money(v)}</span></span><span class="bullet ${cls}">${b ? `<u style="width:${b / max * 100}%"></u>` : ''}<i style="width:${v / max * 100}%"></i>${p > 1 ? `<s style="left:${b / max * 100}%"></s>` : ''}</span>${info ? `<span class="muted small">${info}</span>` : ''}</button>`;
}

const groupTag = (t) => { if (t.kind !== 'gasto') return ''; const g = groupOfTx(t); return `<span class="tag ${g}">${GROUPS[g][1]}</span>`; };
// Sem acentos e sem maiúsculas, para comparar textos.
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function drawTx() {
  $('#fkind').value = filter.kind; $('#fcat').value = filter.cat;
  const rows = S.tx.filter((t) => plain(t.description).includes(plain(filter.q)) && (!filter.kind || t.kind === filter.kind)
    && (!filter.cat || String(t.category_id ?? 'none') === filter.cat));
  const byDay = new Map();
  for (const t of rows) byDay.set(t.date, [...(byDay.get(t.date) || []), t]);
  const dayName = (d) => { const s = new Date(`${d}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return d === S.today ? `Hoje, ${s}` : s[0].toUpperCase() + s.slice(1); };
  const inc = sum(rows.filter((t) => t.kind === 'entrada')), out = sum(rows.filter((t) => t.kind === 'gasto'));
  $('#txs').innerHTML = rows.length ? `<p class="muted small" style="margin-top:14px">${rows.length} ${rows.length === 1 ? 'lançamento' : 'lançamentos'}. Entradas: ${money(inc)}. Gastos: ${money(out)}.</p>${[...byDay].map(([d, ts]) => `<h3 class="day" style="margin:0">${dayName(d)}</h3>${list(ts.map((t) => row({ icon: catIcon(t), title: esc(t.description), meta: groupTag(t) + [esc(catName(t.category_id)), esc(sourceName(t) || t.method), nth(t)].filter(Boolean).join(', '), value: signedMoney(t), cls: t.kind === 'entrada' ? 'plus' : '', attrs: `data-edit-tx="${t.id}"`, act: t.card_id ? `<span class="act muted">${t.paid ? 'Fatura paga' : `Fatura de ${mName(t.month)}`}</span>` : paidButton(t) })))}`).join('')}`
    : `<div class="empty">${S.tx.length ? 'Nenhum lançamento com esses filtros.<br><button data-act="clear">Limpar filtros</button>' : `Nenhum lançamento em ${mName(month)}.<br><button data-act="tx">${ic('plus')}Novo lançamento</button>`}</div>`;
}

// ---------- divisão do salário ----------
const GROUPS = {
  essencial: ['Essencial', 'Essenciais', 'home', 'Moradia, comida, contas, transporte e saúde'],
  pessoal: ['Pessoal', 'Pessoais', 'smile', 'Lazer, restaurantes, compras e assinaturas'],
  guardar: ['Guardar', 'Guardar', 'shield', 'Reserva, metas e investimentos'],
};
const GROUP_OF = {
  Moradia: 'essencial', 'Contas da casa': 'essencial', Mercado: 'essencial', Transporte: 'essencial', 'Saúde': 'essencial', 'Educação': 'essencial',
  Reserva: 'guardar', 'Reserva de emergência': 'guardar', Investimentos: 'guardar', 'Poupança': 'guardar',
};
// Vale o tipo escolhido na categoria; sem escolha, um palpite pelo nome.
const groupOf = (c) => c?.bucket || GROUP_OF[c?.name] || 'pessoal';
// O tipo escolhido no próprio lançamento ou fixo vem antes do tipo da categoria.
const groupOfTx = (t) => t.bucket || groupOf(S.categories.find((c) => c.id === t.category_id));
const SPLITS = { '50-30-20': [50, 30, 20], '60-30-10': [60, 30, 10] };
// Guardada como "50-30-20", com qualquer trio que some 100, ou "nenhum" para usar sem limites.
const validSplit = (k) => k === 'nenhum' || (/^\d{1,3}-\d{1,3}-\d{1,3}$/.test(k) && k.split('-').reduce((a, v) => a + Number(v), 0) === 100);
const splitName = () => { const k = localStorage.getItem('gastos-divisao'); return validSplit(k) ? k : '50-30-20'; };
const splitParts = () => (splitName() === 'nenhum' ? null : splitName().split('-').map(Number));
function division() {
  const income = sum(S.tx.filter((t) => t.kind === 'entrada')), out = S.tx.filter((t) => t.kind === 'gasto');
  const rows = Object.keys(GROUPS).map((k, i) => {
    const goal = splitParts()?.[i] ?? 0;
    return { k, goal, value: sum(out.filter((t) => groupOfTx(t) === k)), target: Math.round(income * goal / 100) };
  });
  return { income, rows, left: income - sum(out), parcels: sum(out.filter((t) => t.parcels)) };
}
// Meses do ano aberto em que um grupo com limite passou dele. Guardar não tem limite: quanto mais, melhor.
function overLimits(s) {
  const group = new Map(s.categories.map((c) => [c.id, groupOf(c)])), out = new Map(), parts = splitParts();
  if (!parts) return out;
  for (const m of s.months) {
    if (!m.entrada) continue;
    ['essencial', 'pessoal'].forEach((g, i) => {
      const spent = s.byGroup.filter((r) => r.month === m.month && (r.bucket || group.get(r.category_id) || 'pessoal') === g).reduce((a, r) => a + r.total, 0);
      const over = spent - Math.round(m.entrada * parts[i] / 100);
      if (over > 0) out.set(`${m.month} ${g}`, over);
    });
  }
  return out;
}
const groupText = { essencial: 'gastos essenciais', pessoal: 'gastos pessoais' };
// Avisa na hora em que um lançamento faz um grupo passar do limite.
function warnLimits(before) {
  if (!before || before.months[0].month !== S.months[0].month || (!$('#toast').hidden && /Desfazer/.test($('#toast').textContent))) return;
  const old = overLimits(before), fresh = [...overLimits(S)].filter(([k]) => !old.has(k)).sort();
  if (!fresh.length) return;
  const [m, g] = fresh[0][0].split(' '), more = new Set(fresh.map(([k]) => k.slice(0, 7))).size - 1;
  toast(`Atenção: os ${groupText[g]} de ${mName(m)} passaram do limite em ${money(fresh[0][1])}.${more ? ` ${more === 1 ? 'Outro mês também passou' : `Outros ${more} meses também passaram`}.` : ''}`,
    { label: 'Ver', run: async () => { $('#dialog').close(); if (m !== month) { month = m; await load(); } goTab('planejar'); } });
}
function splitInfo(r, left) {
  const gap = r.target - r.value;
  if (r.k === 'guardar') return gap <= 0 ? 'Mínimo atingido' : `Faltam ${money(gap)} para o mínimo${left > 0 ? `. Ainda sobram ${money(left)} no mês` : ''}`;
  return gap < 0 ? `Passou ${money(-gap)} do limite` : `Restam ${money(gap)}`;
}
const isOver = (r) => !!splitParts() && r.k !== 'guardar' && r.value > r.target;
const splitBar = (r, max) => `<span class="bullet ${isOver(r) ? 'bad' : ''}"><u style="width:${r.target / max * 100}%"></u><i style="width:${r.value / max * 100}%"></i><s style="left:${r.target / max * 100}%"></s></span>`;
const splitNote = (r, left) => `<span class="${isOver(r) ? 'late' : r.k === 'guardar' && r.value >= r.target ? 'free' : 'muted'}">${splitInfo(r, left)}</span>`;
function splitRow(r, income, left, max) {
  if (!splitParts()) return `<li><div class="grow"><span class="row"><b>${GROUPS[r.k][1]}</b><b class="num">${money(r.value)}</b></span><span class="muted small">${GROUPS[r.k][3]}</span><span class="bullet">${r.value ? `<i style="width:${r.value / max * 100}%"></i>` : ''}</span><span class="muted small">${r.value ? share(r.value, income) : '0%'} do que entra</span></div></li>`;
  return `<li><div class="grow"><span class="row"><b>${GROUPS[r.k][1]}</b><span class="num"><b>${money(r.value)}</b> <span class="muted small">de ${money(r.target)}</span></span></span>
    ${splitBar(r, max)}<span class="row small">${splitNote(r, left)}<span class="muted num">${r.k === 'guardar' ? 'mínimo de' : 'até'} ${r.goal}%</span></span></div></li>`;
}
function divisionPanel() {
  const { income, rows, left } = division(), parts = splitParts();
  const head = `<div class="head"><div><h2>${parts ? 'Limites do seu salário' : 'Para onde vai seu salário'}</h2><p class="muted small">${parts ? `Divisão ${splitName()}` : 'Sem divisão'}${income ? ` de ${money(income)}` : ''}</p></div><button data-act="rule">${parts ? 'Mudar divisão' : 'Escolher divisão'}</button></div>`;
  if (!income) return `<section class="panel">${head}<div class="empty">Cadastre seu salário, já com os descontos, ${parts ? 'para ver quanto isso dá em reais e receber um aviso quando passar do limite' : 'para ver quanto dele vai para cada parte'}.<br><button data-act="salary">Cadastrar salário</button></div></section>`;
  const max = Math.max(...rows.flatMap((r) => [r.value, r.target]), 1);
  return `<section class="panel">${head}<ul class="split-list">${rows.map((r) => splitRow(r, income, left, max)).join('')}</ul></section>`;
}
// Resumo: quanto cada parte vale em reais e quanto já foi usado.
function divisionCard() {
  const { income, rows } = division();
  if (!income || !splitParts()) return '';
  return `<section class="panel o2"><div class="head"><h2>Limites do seu salário</h2><button class="link" data-tab="planejar" aria-label="Ver limites, divisão ${splitName()}">${splitName()}</button></div>
    <ul class="split-cards">${rows.map((r) => `<li><span class="row"><span>${GROUPS[r.k][1]}</span><span class="num"><b>${money(r.value)}</b> <span class="muted small">de ${money(r.target)}</span></span></span>${splitBar(r, Math.max(r.value, r.target, 1))}${isOver(r) ? `<span class="small late">Passou ${money(r.value - r.target)} do limite</span>` : ''}</li>`).join('')}</ul></section>`;
}

// ---------- fechamento do mês ----------
// A meta com prazo mais próximo; sem ela, a reserva de emergência.
function objective() {
  const open = S.goals.filter((g) => g.saved < g.target);
  return open.filter((g) => g.deadline).sort((a, b) => a.deadline.localeCompare(b.deadline))[0] || open.find((g) => g.reserve_months) || open[0];
}
// Quanto cada categoria mudou em relação ao mês anterior, das que mais subiram para as que mais caíram.
function changes(s, m) {
  const before = addMonths(m, -1), diff = new Map();
  if (!s.byCategory.some((r) => r.month === before)) return [];
  for (const r of s.byCategory) if (r.month === m || r.month === before) diff.set(r.category_id, (diff.get(r.category_id) || 0) + (r.month === m ? r.total : -r.total));
  return [...diff].filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
}
async function closingForm(m) {
  const s = await api('GET', `state?month=${m}`), d = $('#dialog'), t = s.months.find((x) => x.month === m), left = t.entrada - t.gasto;
  const saved = sum(s.tx.filter((x) => x.kind === 'gasto' && groupOfTx(x) === 'guardar')), over = [...overLimits(s)].filter(([k]) => k.startsWith(m));
  const diff = changes(s, m), up = diff.filter(([, v]) => v > 0).slice(0, 3), down = diff.filter(([, v]) => v < 0).reverse().slice(0, 3);
  const bills = s.tx.filter((x) => x.kind === 'gasto' && !x.paid && !x.card_id), cards = s.invoices.filter((i) => i.month === m && i.open > 0);
  const n = bills.length + cards.length, owed = sum(bills) + cards.reduce((a, i) => a + i.open, 0), goal = objective();
  const names = (xs) => xs.map(([id, v]) => `${esc(catName(id))} ${money(Math.abs(v))}`).join(', ');
  const facts = [
    point('shield', saved ? `Você guardou ${money(saved)}` : 'Nada foi guardado', saved ? (t.entrada ? `${share(saved, t.entrada)} do que entrou.` : 'Mesmo sem entradas no mês.') : 'Conta o que foi lançado com o tipo Guardar.'),
    ...(!splitParts() || !t.entrada ? [] : [over.length ? point('alert', 'Passou do limite', `${over.map(([k, v], i) => `${i ? 'os' : 'Os'} ${groupText[k.slice(8)]} em ${money(v)}`).join(' e ')}.`) : point('check', 'Dentro dos limites', `Os gastos essenciais e pessoais couberam na divisão ${splitName()}.`)]),
    ...(up.length ? [point('chart', `Subiram em relação a ${mName(addMonths(m, -1))}`, `${names(up)} a mais.`)] : []),
    ...(down.length ? [point('down', `Caíram em relação a ${mName(addMonths(m, -1))}`, `${names(down)} a menos.`)] : []),
    ...(n ? [point('list', n === 1 ? 'Ficou 1 conta em aberto' : `Ficaram ${n} contas em aberto`, `Total de ${money(owed)}.`)] : []),
  ];
  localStorage.setItem('gastos-fechou', m);
  render();
  if (d.open) d.close();
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = `<form method="dialog"><header><h2 id="dtitle">Fechamento de ${mYear(m)}</h2><button aria-label="Fechar">${ic('x')}</button></header>
    <div class="wide stat"><span class="muted">${left < 0 ? 'Faltou' : 'Sobrou'}</span><b style="font-size:32px">${money(Math.abs(left))}</b><span class="muted small">Entraram ${money(t.entrada)} e saíram ${money(t.gasto)}.</span></div>
    <div class="wide news">${points(...facts)}</div>
    <div class="actions wide">${left > 0 && goal ? `<button type="button" data-act="keepLeft" data-goal="${goal.id}" data-cents="${left}">Guardar a sobra</button>` : ''}<button class="primary">Entendi</button></div></form>`;
  d.showModal();
}
// Convida a ver o mês que acabou, nos 10 primeiros dias do seguinte.
function closingNote() {
  const now = S.today.slice(0, 7), last = addMonths(now, -1), had = S.months.find((x) => x.month === last);
  if (month !== now || Number(S.today.slice(8)) > 10 || localStorage.getItem('gastos-fechou') === last) return '';
  if (!(had ? had.entrada || had.gasto : S.byCategory.some((r) => r.month === last))) return '';
  const name = mName(last);
  return `<section class="panel next"><div class="grow"><h2>${name[0].toUpperCase() + name.slice(1)} terminou</h2><p class="muted">Veja quanto sobrou e o que mudou.</p></div><div class="actions"><button class="link" data-act="skipClosing" data-closed="${last}">Agora não</button><button class="primary" data-act="closing" data-closed="${last}">Ver fechamento</button></div></section>`;
}
const closingBar = () => (month < S.today.slice(0, 7) ? `<section class="panel next"><div class="grow"><h2>Fechamento de ${mName(month)}</h2><p class="muted">Quanto sobrou e o que mudou no mês.</p></div><button data-act="closing" data-closed="${month}">Ver fechamento</button></section>` : '');

// ---------- simulação ----------
// O que foi digitado, para continuar lá ao trocar de tela. Nada é salvo até lançar.
let sim = null;
const simStart = () => ({ kind: 'gasto', date: month === S.today.slice(0, 7) ? S.today : `${month}-01`, method: 'Pix', account_id: S.accounts[0]?.id });
function simulation() {
  const x = simStart();
  return `<div class="cols"><section class="panel"><div class="head"><div><h2>A compra</h2><p class="muted small">Nada é salvo enquanto você simula.</p></div><button class="link" data-act="simClear">Limpar</button></div>
    <form id="sim" novalidate><input type="hidden" name="kind" value="gasto">${field('Valor (R$)', amount())}${field('<span class="datel">Data</span>', input('date', x.date, 'type="date"'))}${field('Descrição (opcional)', input('description', '', 'maxlength="120" autocomplete="off"'), 'wide')}${payFields(x)}</form></section>
    <section class="panel" id="simout"><h2>Onde vai afetar</h2><p class="empty" id="simsay" role="status"></p><div></div></section></div>`;
}
function drawSim(focus) {
  const form = $('#sim');
  if (sim) fillBuy(form, sim);
  form.onsubmit = (e) => e.preventDefault();
  form.onchange = (e) => { if (e.target.name === 'bucket') form.dataset.bucket = '1'; else if (e.target.name === 'category_id') syncBucket(form); };
  linkPay(form, simStart(), null, !!sim);
  watchEffect(form, (e) => showSim(form, e), simTips);
  const keep = () => { sim = readBuy(form); };
  form.addEventListener('input', keep);
  form.addEventListener('change', keep);
  if (focus) form[focus]?.focus?.({ preventScroll: true });
}
// Uma frase com o que mais importa: mês no vermelho, depois limites, depois se cabe.
function simVerdict({ rows, all, roomy, group, cat, worst, free, card }) {
  const red = rows.filter((r) => r.income && r.after < 0).sort((a, b) => a.after - b.after), up = (s) => s[0].toUpperCase() + s.slice(1);
  if (red.length) {
    const r = red[0], m = nearMonth(r.month), debt = money(-r.after);
    return [true, red.length > 1 ? `${red.length} meses ficam no vermelho. O pior é ${m}, em ${debt}.` : r.before < 0 ? `${up(m)} já estava no vermelho e passa a faltar ${debt}.` : `${up(m)} fica no vermelho em ${debt}.`];
  }
  const over = [roomy?.room < 0 && `${roomy.room + roomy.value < 0 ? 'Aumenta o que já passou do' : 'Passa do'} limite de ${groupText[group]} em ${nearMonth(roomy.month)}`, cat?.budget && worst.cat > cat.budget && `Passa do limite de ${esc(cat.name)} em ${nearMonth(worst.month)}`, free !== null && free < 0 && `Passa do limite do ${esc(card.name)}`].filter(Boolean);
  if (over.length) return [true, `${over[0]}.`];
  const known = rows.filter((r) => r.income).length;
  if (!known) return [false, 'Sem entradas cadastradas nesses meses, não dá para saber se cabe.'];
  if (known < rows.length) return [false, 'Cabe nos meses que têm entrada cadastrada.'];
  return [false, rows.length === 1 ? `Cabe em ${nearMonth(rows[0].month)}.` : all.length > 12 ? 'Cabe nos 12 primeiros meses.' : 'Cabe em todos os meses.'];
}
// Procura um jeito melhor de fazer a mesma compra: outro mês (até 6 à frente) ou mais parcelas (até 12, sem juros).
// Primeiro com folga de 10% do que entra no mês; sem achar, aceita o que só não deixa no vermelho nem passa dos limites.
async function simTips(form, { rows, all, group, cat, free, card }) {
  if (Number(form.start.value) !== 1 && form.plan.value === 'parcelado') return [];
  if (!rows[0].income) return [];
  if (free !== null && free < 0) return [{ icon: 'card', title: 'Use outra forma de pagamento', info: `O limite livre do ${esc(card.name)} não cobre essa compra.` }];
  const from = all[0].month, now = all.length, total = all.reduce((a, p) => a + p.value, 0), catId = form.category_id.value;
  // Menor sobra da compra em n vezes a partir de um mês, ou nulo se não couber com a folga pedida.
  const lowest = async (start, n, slack) => {
    const base = Math.floor(total / n);
    let low = null;
    for (let k = 0; k < Math.min(n, 12); k++) {
      const v = k ? base : total - base * (n - 1), f = await monthFacts(addMonths(start, k), group, catId), after = f.before - v;
      if (!f.income || after < f.income * slack || (f.left !== null && v > f.left) || (cat?.budget && f.cat + v > cat.budget)) return null;
      if (!low || after < low.after) low = { month: f.month, after };
    }
    return low;
  };
  const keeps = (r) => `ainda sobram ${money(r.after)} em ${nearMonth(r.month)}`, worst = (r, n) => (n > 1 ? `${keeps(r)}, o mês mais apertado` : keeps(r));
  if (await lowest(from, now, 0.1)) {
    const cash = now > 1 && await lowest(from, 1, 0.1);
    return cash ? [{ icon: 'wallet', title: 'Dá para pagar à vista', info: `Assim ${keeps(cash)} e os meses seguintes ficam livres. Vale pedir desconto.`, n: 1 }] : [];
  }
  const fits = await lowest(from, now, 0), at = (k) => `${card ? 'a fatura de ' : ''}${nearMonth(addMonths(from, k))}`;
  for (const slack of fits ? [0.1] : [0.1, 0]) {
    const out = [];
    for (let k = 1; k <= 6 && !out.length; k++) {
      const r = await lowest(addMonths(from, k), now, slack);
      if (r) out.push({ icon: 'repeat', title: `Deixe essa compra para ${at(k)}`, info: `${now > 1 ? `Em ${now}x` : 'À vista'}, ${worst(r, now)}.`, wait: k });
    }
    for (let n = now + 1; n <= 12; n++) {
      const r = await lowest(from, n, slack);
      if (r) { out.push({ icon: 'layers', title: `Parcele em ${n}x de ${money(Math.floor(total / n))}`, info: `Se for sem juros, ${worst(r, n)}.`, n }); break; }
    }
    // Esperar e parcelar: só quando esperar não basta e sai em menos vezes do que parcelar já.
    const most = out.find((t) => t.n)?.n || 13;
    if (!out.some((t) => t.wait)) for (const cap of [3, 6, 12]) {
      for (let k = 1; k <= 6 && !out.some((t) => t.wait); k++) {
        for (let n = now + 1; n <= cap && n < most; n++) {
          const r = await lowest(addMonths(from, k), n, slack);
          if (r) { out.unshift({ icon: 'repeat', title: `Deixe para ${at(k)} e parcele em ${n}x`, info: `São ${n}x de ${money(Math.floor(total / n))}. Se for sem juros, ${worst(r, n)}.`, n, wait: k }); break; }
        }
      }
    }
    if (out.length) return out;
  }
  if (fits) return [];
  // Sem as entradas dos próximos meses não dá para dizer que a compra não cabe.
  for (let k = 1; k <= 6; k++) if (!(await monthFacts(addMonths(from, k), group, catId)).income) return [{ icon: 'repeat', title: 'Cadastre as entradas dos próximos meses', info: `Falta a de ${nearMonth(addMonths(from, k))}. Com elas, dá para sugerir um mês melhor ou um número de parcelas.` }];
  return [{ icon: 'target', title: 'Junte antes de comprar', info: 'Essa compra não cabe nos seus limites, nem esperando até 6 meses e parcelando em até 12x. Vale criar uma meta ou procurar um valor menor.' }];
}
// Aplica a dica no formulário, para ver o efeito.
function simTry({ n, wait }) {
  const form = $('#sim'), fire = (el, type = 'change') => el.dispatchEvent(new Event(type, { bubbles: true })), invoice = form.invoice.value;
  if (n) {
    form.amount.value = moneyInput(purchaseMonths(form).reduce((a, p) => a + p.value, 0));
    form.each.value = '';
    form.plan.value = Number(n) > 1 ? 'parcelado' : 'vista';
    form.parcels.value = Math.max(2, Number(n));
    fire([...form.plan].find((r) => r.checked));
  }
  if (wait) {
    form.date.value = dateIn(addMonths(form.date.value.slice(0, 7), Number(wait)), Number(form.date.value.slice(8)));
    fire(form.date);
  }
  // A fatura pode ter sido escolhida à mão: mantém a escolha, andando os mesmos meses.
  if (invoice && cardOf(sourceOf(form.source.value).card_id)) { form.invoice.value = addMonths(invoice, Number(wait || 0)); fire(form.invoice); }
  $('#simout').scrollIntoView({ block: 'nearest' });
}
// Mesmo total à vista ou parcelado: a menor sobra em cada forma, nos mesmos meses.
function simCompare(form, { rows, all }) {
  if (form.plan.value !== 'parcelado' || Number(form.start.value) !== 1 || !rows[0].income) return '';
  const total = all.reduce((a, p) => a + p.value, 0), low = (after) => rows.map((r, i) => ({ month: r.month, income: r.income, after: after(r, i) })).filter((r) => r.income).sort((a, b) => a.after - b.after)[0];
  const box = (title, r, how) => `<div><dt>${title}</dt><dd class="${r.after < 0 ? 'late' : ''}"><span>${r.after < 0 ? 'Faltam' : 'Sobram'}</span> <b>${money(Math.abs(r.after))}</b> <span>em ${nearMonth(r.month)}</span></dd><dd class="how">${how}</dd></div>`;
  return `<h3 class="cap">À vista ou parcelado?</h3><p class="muted small">Mostra o mês em que sobra menos dinheiro.</p><dl class="versus">${box('À vista', low((r, i) => (i ? r.before : r.before - total)), `Paga ${money(total)} de uma vez`)}${box(`Em ${all.length}x`, low((r) => r.after), `Paga ${money(all.at(-1).value)} por mês, até ${nearMonth(all.at(-1).month)}`)}</dl><p class="muted small">A conta usa o mesmo valor total nos dois casos, sem juros nem desconto.</p>`;
}
function showSim(form, e) {
  const say = $('#simsay'), out = $('#simout > div');
  if (!e) {
    say.className = 'empty';
    say.textContent = parseMoney(form.amount.value) > 0 ? 'Confira a data e as parcelas.' : 'Informe o valor da compra para ver como ficam os próximos meses e os seus limites.';
    out.innerHTML = '';
    return;
  }
  const [bad, text] = simVerdict(e), limits = effectLimits(e);
  say.className = bad ? 'alert' : 'alert fine';
  say.innerHTML = `${ic(bad ? 'alert' : 'check')}<span>${text}</span>`;
  out.innerHTML = `${e.tips?.length ? `<h3 class="cap">${e.tips.length > 1 ? 'Dicas' : 'Dica'}</h3>${points(...e.tips.map((t) => point(t.icon, t.title, `${t.info}${t.n || t.wait ? `<button type="button" data-act="simTry" data-n="${t.n || ''}" data-wait="${t.wait || ''}">Simular assim</button>` : ''}`)))}` : ''}<h3 class="cap">Sobra mês a mês</h3><dl class="lines">${e.rows.map((r) => effectMonth(r, `<span class="mon">${nearMonth(r.month)}</span>${!r.income ? ', só gastos' : r.after < 0 ? ', falta' : ''}`)).join('')}</dl>${e.all.length > 12 ? '<p class="muted small">Considera os 12 primeiros meses.</p>' : ''}
    ${limits ? `<h3 class="cap">Limites</h3><dl class="lines">${limits}</dl>` : ''}${simCompare(form, e)}
    <button class="primary" data-act="simLaunch">Lançar esta compra</button>`;
}

// ---------- dívidas ----------
const DEBT_KINDS = { rotativo: ['Cartão ou cheque especial', 'card'], parcelado: ['Empréstimo ou financiamento', 'bank'], simples: ['Conta atrasada ou dívida com alguém', 'list'] };
const rateText = (r) => `${(r / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% ao mês`;
const parseRate = (s) => { const v = String(s).replace(/[%\s]/g, '').replace(',', '.'); return /^\d{1,3}(\.\d{1,2})?$/.test(v) && Number(v) <= 100 ? Math.round(Number(v) * 100) : NaN; };
// O que foi digitado no plano, para continuar lá ao trocar de tela. Nada é salvo.
const boost = { extra: '', order: 'juros' };
const debtFixed = (d) => S.recurring.find((r) => r.id === d.recurring_id);
function debts() {
  const now = S.today.slice(0, 7);
  return S.debts.map((d) => {
    const r = debtFixed(d), on = r && (!r.end_month || r.end_month >= now), next = Dividas.nextMonth(d, r?.start_month || now, now);
    return { ...d, fixed: r, balance: Dividas.owed(d, now), payment: on ? r.amount : 0, next };
  });
}
// Diferença entre o que se paga e os juros: negativa quando a dívida cresce.
const debtGain = (d) => d.payment - Dividas.interest(d.balance, d.rate);
const endText = (end) => (end ? mYear(end) : 'Sem previsão');
const spare = () => { const m = S.months.find((x) => x.month === month); return m?.entrada ? m.entrada - m.gasto : null; };
function debtCard(d, end) {
  const due = Dividas.interest(d.balance, d.rate), gain = debtGain(d), done = Math.max(0, 1 - d.balance / d.initial);
  const warn = !d.balance ? '' : !d.payment ? 'Nenhum pagamento cadastrado. Toque em Editar para dizer quanto vai pagar por mês.'
    : gain < 0 ? `Assim a dívida cresce ${money(-gain)} por mês. Para diminuir, pague mais de ${money(due)}.`
      : gain === 0 ? `O pagamento cobre só os juros. Para diminuir, pague mais de ${money(due)}.` : '';
  const info = [d.payment ? `Paga ${money(d.payment)} por mês` : '', d.rate ? `juros de ${rateText(d.rate)}` : d.kind === 'simples' ? 'sem juros' : 'juros não informados', end ? `termina em ${mYear(end)}` : ''].filter(Boolean).join(', ');
  return `<section class="panel debt"><div class="head"><h2><span class="ico">${ic(DEBT_KINDS[d.kind][1])}</span>${esc(d.name)}</h2><div class="actions" style="margin:0">${d.balance ? `<button data-act="fixDebt" data-id="${d.id}" aria-label="Corrigir saldo de ${esc(d.name)}">Corrigir saldo</button>` : ''}<button data-act="editDebt" data-id="${d.id}" aria-label="Editar ${esc(d.name)}">Editar</button></div></div>
    ${d.balance ? `<div class="stat"><b>${money(d.balance)}</b><span class="muted small">${info[0].toUpperCase() + info.slice(1)}</span></div>
      <div class="track" role="img" aria-label="${Math.floor(done * 100)}% pago"><i style="width:${done * 100}%"></i></div>${done >= 0.01 ? `<p class="muted small">${Math.floor(done * 100)}% já pago</p>` : ''}
      ${warn ? `<p class="alert">${ic('alert')}<span>${warn}</span></p>` : !d.rate && d.kind !== 'simples' ? '<p class="muted small">Sem os juros, o plano pode errar. Eles aparecem na fatura, no contrato ou no aplicativo do banco.</p>' : ''}`
      : `<p class="alert fine">${ic('check')}<span>Quitada. ${d.payment ? `Libera ${money(d.payment)} por mês: some esse valor à próxima dívida ou guarde.` : 'Parabéns!'}</span></p>${d.payment ? `<div class="actions" style="justify-content:start"><button data-act="closeDebt" data-id="${d.id}">Encerrar o gasto fixo</button></div>` : ''}`}</section>`;
}
function debtsView() {
  const all = debts(), open = all.filter((d) => d.balance), paid = all.filter((d) => !d.balance), now = S.today.slice(0, 7);
  const add = `<button data-act="debt">${ic('plus')}Nova dívida</button>`;
  if (!all.length) return `<section class="panel"><h2>Um plano para sair das dívidas</h2><p class="empty">Cadastre o que você deve e veja qual pagar primeiro, quanto custam os juros e quando termina.<br>${add}</p></section>
    <section class="panel"><h2>Antes de começar</h2><div style="margin-top:16px">${points(point('list', 'Junte tudo em um lugar', 'Fatura atrasada, cheque especial, empréstimo, conta vencida e o que deve a alguém.'), point('help' in ICONS ? 'help' : 'bulb', 'Procure os juros ao mês', 'Estão na fatura, no contrato ou no aplicativo do banco. Se não achar, dá para completar depois.'), point('layers', 'Compras parceladas ficam em Parcelas', 'Se estão em dia e sem juros, não precisam entrar aqui.'))}</div></section>`;
  const s = Dividas.simulate(open, now), monthly = open.reduce((a, d) => a + d.payment, 0), due = open.reduce((a, d) => a + Dividas.interest(d.balance, d.rate), 0);
  return `${open.length ? `<section class="panel top"><div class="hero"><div><h2 class="muted" style="font-weight:500">Total que você deve</h2><b>${money(open.reduce((a, d) => a + d.balance, 0))}</b><span class="muted">em ${open.length === 1 ? '1 dívida' : `${open.length} dívidas`}</span></div><div class="side"><span class="muted">Você paga por mês</span><b>${money(monthly)}</b></div></div>
      <dl class="parts"><div><dt class="plain">Juros por mês, hoje</dt><dd>${money(due)}</dd></div><div><dt class="plain">Termina em</dt><dd>${endText(s.end)}</dd></div></dl></section>
    <section class="panel"><div class="head"><div><h2>Seu plano</h2><p class="muted small">Teste um valor. Nada muda até você confirmar.</p></div></div>
      <form id="plan" novalidate><label>Quanto dá para pagar a mais por mês (R$)<input name="extra" value="${esc(boost.extra)}" inputmode="numeric" placeholder="0,00" autocomplete="off" data-money="opt"></label>
        <div class="order" role="radiogroup" aria-label="Qual pagar primeiro"><span>Pagar primeiro</span><div class="seg">${[['juros', 'Maior juros'], ['menor', 'Menor dívida']].map(([v, l]) => `<label><input type="radio" name="order" value="${v}" ${v === boost.order ? 'checked' : ''}>${l}</label>`).join('')}</div></div>
        ${spare() > 0 ? `<div class="wide"><button type="button" class="link" style="margin-left:-10px" data-act="useSpare">Usar a sobra de ${mName(month)}, ${money(spare())}</button></div>` : ''}</form><div id="planout" aria-live="polite"></div></section>` : ''}
    <div class="head" style="margin:8px 0 -6px"><h2>${open.length ? 'Suas dívidas' : 'Tudo quitado'}</h2>${add}</div>
    ${(s.order.map((id) => open.find((d) => d.id === id)).concat(paid)).map((d) => debtCard(d, s.ends.get(d.id))).join('')}
    <p class="muted small">As contas são uma estimativa: o valor certo é o do banco. Antes de pagar, peça o valor para quitar e pergunte por desconto. Trocar uma dívida cara por outra com juros menores também pode ajudar.</p>`;
}
const inYears = (n) => (n < 12 ? `${n} ${n === 1 ? 'mês' : 'meses'}` : `${Math.floor(n / 12)} ${n < 24 ? 'ano' : 'anos'}${n % 12 ? ` e ${n % 12} ${n % 12 === 1 ? 'mês' : 'meses'}` : ''}`);
function drawPlan() {
  const form = $('#plan');
  if (!form) return;
  const show = () => {
    boost.extra = form.extra.value; boost.order = form.order.value;
    const now = S.today.slice(0, 7), open = debts().filter((d) => d.balance), extra = parseMoney(boost.extra) || 0, name = (id) => esc(open.find((d) => d.id === id).name);
    const today = Dividas.simulate(open, now), mine = Dividas.simulate(open, now, { extra, order: boost.order }), other = Dividas.simulate(open, now, { extra, order: boost.order === 'juros' ? 'menor' : 'juros' });
    const left = spare(), box = (title, x) => `<div><dt>${title}</dt><dd><span>Termina em</span> <b>${endText(x.end)}</b></dd><dd class="how">${x.end ? `${money(x.cost)} de juros` : 'O pagamento não vence os juros'}</dd></div>`;
    const steps = mine.order.map((id) => `<li><span class="mark" aria-hidden="true">${mine.order.indexOf(id) + 1}</span><span class="grow"><b>${name(id)}</b><span class="muted small">${mine.ends.get(id) ? `Quitada em ${mYear(mine.ends.get(id))}` : 'Sem previsão'}</span></span></li>`).join('');
    const months = today.end && mine.end ? Dividas.between(mine.end, today.end) : 0, saves = today.end && mine.end ? today.cost - mine.cost : 0;
    const gain = !mine.end ? 'Com esse valor, as dívidas ainda não terminam. Tente um valor maior ou renegocie os juros.'
      : !today.end ? `Com este plano, você termina em ${mYear(mine.end)}.`
        : months > 0 || saves > 0 ? `Você ${[months > 0 ? `termina ${inYears(months)} antes` : '', saves > 0 ? `economiza ${money(saves)} em juros` : ''].filter(Boolean).join(' e ')}.` : extra ? 'Esse valor não muda o prazo.' : 'Informe um valor para ver quanto tempo e juros você economiza.';
    let versus = '';
    if (open.length > 1 && mine.end && other.end) {
      const cost = other.cost - mine.cost, time = Dividas.between(mine.end, other.end), alt = boost.order === 'juros' ? 'a menor dívida' : 'a de maior juros';
      const diff = [cost ? `${money(Math.abs(cost))} ${cost > 0 ? 'a mais' : 'a menos'} em juros` : '', time ? `${inYears(Math.abs(time))} ${time > 0 ? 'depois' : 'antes'}` : ''].filter(Boolean);
      versus = `<p class="muted small">${diff.length ? `Pagando primeiro ${alt}: ${diff.join(' e ')}.` : `Pagar primeiro ${alt} dá no mesmo.`}</p>`;
    }
    const first = open.find((d) => d.id === mine.order[0]);
    $('#planout').innerHTML = `<p class="alert ${mine.end ? 'fine' : ''}">${ic(mine.end ? 'check' : 'alert')}<span>${gain}</span></p>
      ${extra || open.length > 1 ? `<dl class="versus">${box('Só o que paga hoje', today)}${box('Seguindo o plano', mine)}</dl>` : ''}
      ${open.length > 1 ? `<h3 class="cap">Ordem para quitar</h3><ol class="steps queue">${steps}</ol><p class="muted small">Quando uma termina, o valor dela passa para a próxima.</p>${versus}` : ''}
      ${extra && left !== null && extra > left ? `<p class="alert">${ic('alert')}<span>${left > 0 ? `Em ${mName(month)} sobram ${money(left)}: faltam ${money(extra - left)} para esse valor.` : `Em ${mName(month)} não sobra dinheiro para esse valor.`}</span></p>` : ''}
      ${extra && mine.end ? `<button class="primary" data-act="usePlan">Usar este plano</button><p class="muted small">Soma ${money(extra)} ao pagamento de ${name(first.id)}.</p>` : ''}`;
  };
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = show;
  form.onchange = show;
  show();
}
const debtById = (id) => debts().find((d) => d.id === Number(id));
// Dados da dívida como estão hoje, para enviar com uma mudança.
const debtBody = (d) => ({ name: d.name, kind: d.kind, balance: d.balance, rate: d.rate, recurring_id: d.recurring_id });
function usePlan() {
  const extra = parseMoney(boost.extra) || 0, now = S.today.slice(0, 7), first = debtById(Dividas.simulate(debts().filter((d) => d.balance), now, { extra, order: boost.order }).order[0]);
  if (!first.payment) { toast(`Antes, toque em Editar e diga quanto vai pagar por mês em ${first.name}.`); return; }
  openForm({
    title: 'Usar este plano', submit: 'Confirmar', done: 'Plano aplicado.',
    body: `<p class="wide">O pagamento de <b>${esc(first.name)}</b> passa de ${money(first.payment)} para <b>${money(first.payment + extra)}</b> por mês.</p><p class="muted small wide">Muda o gasto fixo nos meses ainda em aberto. O que já foi pago não muda. Quando ela terminar, volte aqui para passar o valor para a próxima.</p>`,
    save: async () => { await api('PUT', `debts/${first.id}`, { ...debtBody(first), amount: first.payment + extra }); boost.extra = ''; },
  });
}
function fixDebtForm(d) {
  openForm({
    title: `Corrigir saldo de ${esc(d.name)}`, done: 'Saldo corrigido.',
    body: field('Quanto você deve hoje (R$)', amount(d.balance, 'balance'), 'wide') + '<p class="muted small wide">Use o valor que aparece no banco. A conta dos juros recomeça a partir dele.</p>',
    save: (f) => api('PUT', `debts/${d.id}`, { ...debtBody(d), balance: cents(f.balance) }),
  });
}
function closeDebtForm(d) {
  openForm({ title: 'Encerrar o gasto fixo', submit: 'Encerrar', done: 'Gasto fixo encerrado.', body: `<p class="wide">Os próximos pagamentos de <b>${esc(d.name)}</b> saem das contas a pagar. O que já foi pago continua no histórico.</p>`, save: () => api('DELETE', `recurring/${d.recurring_id}`) });
}
function debtForm(d) {
  const now = S.today.slice(0, 7), linked = d?.fixed, free = S.recurring.filter((r) => r.kind === 'gasto' && (!r.end_month || r.end_month >= now) && !S.debts.some((x) => x.recurring_id === r.id));
  const cat = S.categories.find((c) => c.kind === 'gasto' && ['Dívidas', 'Outros'].includes(c.name))?.id;
  const rate = (name, on, extra = '') => `<input name="${name}" value="${on ? (d.rate / 100).toLocaleString('pt-BR') : ''}" inputmode="decimal" placeholder="Ex.: 12,5" autocomplete="off" data-rate="${extra}">`;
  const form = openForm({
    title: d ? 'Editar dívida' : 'Nova dívida', done: 'Dívida salva.',
    body: field('Tipo de dívida', `<select name="dkind">${Object.entries(DEBT_KINDS).map(([k, x]) => option(k, x[0], k === d?.kind)).join('')}</select>`, 'wide')
      + field('Nome', input('name', d?.name, `maxlength="40" autocomplete="off" placeholder="Fatura do cartão" ${req('Dê um nome à dívida.')}`), 'wide')
      + field('Quanto você deve hoje (R$)', amount(d?.balance, 'balance'), 'f-balance')
      + field('Você sabe os juros?', `<select name="know">${option('nao', 'Não sei')}${option('juros', 'Sei os juros ao mês')}${option('quitar', 'Sei o valor para quitar')}</select>`, 'wide f-loan')
      + field('Quantas parcelas faltam', input('n', '', `type="number" inputmode="numeric" min="1" max="600" ${req('Informe quantas faltam.')}`), 'f-loan')
      + field('Juros ao mês (%)', rate('rate', d?.rate, 'opt'), 'f-rate') + field('Valor para quitar hoje (R$)', amount(0, 'payoff'), 'f-payoff')
      + (linked ? '' : free.length ? field('Pagamento por mês', `<select name="link">${option('', 'Criar um gasto fixo', true)}<optgroup label="Já está em Fixos">${free.map((r) => option(r.id, `${r.description}, ${money(r.amount)}`)).join('')}</optgroup></select>`, 'wide') : '')
      + field('<span class="payl">Quanto vai pagar por mês (R$)</span>', amount(linked ? linked.amount : 0, 'pay'), linked ? 'wide' : 'f-pay')
      + (linked ? '' : field('Primeiro pagamento', input('first', `${S.today}`, `type="date" ${req('Informe a data.')}`), 'f-new')
        + `<details class="wide f-new"><summary>Categoria e conta</summary><div class="pair">${field('Categoria', `<select name="category_id">${catOptions('gasto', cat)}</select>`)}${field('Conta', accountPick(S.accounts[0]?.id))}</div></details>`)
      + '<p class="wide muted small" id="debtsay" aria-live="polite" hidden></p>',
    save: (f) => {
      const linkId = linked ? d.recurring_id : Number(f.link) || null, old = S.recurring.find((r) => r.id === linkId), loan = !d && f.dkind === 'parcelado';
      const pay = linked || !linkId ? cents(f.pay, 'Informe quanto vai pagar por mês.') : old.amount, n = Number(f.n), start = old ? old.start_month : f.first.slice(0, 7);
      let bal = loan ? 0 : cents(f.balance, 'Informe quanto você deve.'), r = f.dkind === 'parcelado' && loan && f.know !== 'juros' ? 0 : parseRate(f.rate || '0');
      if (loan) {
        const wait = Math.max(0, Dividas.between(now, Dividas.nextMonth({ paid: [] }, start, now)));
        if (f.know === 'quitar') {
          bal = cents(f.payoff, 'Informe o valor para quitar.'); r = Dividas.rateFor(bal, pay, n, wait);
          if (r === null) throw new Error(`O valor para quitar não combina com ${n}x de ${money(pay)}. Confira os três.`);
        } else bal = Dividas.present(pay, n, r, wait);
      }
      const body = { name: f.name, kind: f.dkind, balance: bal, rate: r };
      if (linkId) Object.assign(body, { recurring_id: linkId }, linked ? { amount: pay } : {});
      else body.fixed = { amount: pay, category_id: f.category_id ? Number(f.category_id) : null, account_id: f.account_id ? Number(f.account_id) : null, method: 'Boleto', bucket: 'essencial', day: Number(f.first.slice(8)), start_month: start, end_month: loan ? addMonths(start, n - 1) : null };
      return api(d ? 'PUT' : 'POST', d ? `debts/${d.id}` : 'debts', body);
    },
    buttons: d ? [{ label: 'Excluir', skip: true, done: '', run: () => {}, next: () => dropDebtForm(d) }] : [],
  });
  const sync = () => {
    const loan = !d && form.dkind.value === 'parcelado', know = form.know.value, link = form.link?.value, hide = (c, v) => form.querySelectorAll(c).forEach((x) => { x.hidden = v; });
    hide('.f-balance', loan); hide('.f-loan', !loan); hide('.f-rate', loan && know !== 'juros'); hide('.f-payoff', !loan || know !== 'quitar'); hide('.f-pay', !!link); hide('.f-new', !!link);
    $('.payl', form).textContent = form.dkind.value === 'parcelado' ? 'Valor da parcela (R$)' : 'Quanto vai pagar por mês (R$)';
    // Confere na hora se o pagamento vence os juros.
    const p = $('#debtsay', form), pay = link ? S.recurring.find((r) => r.id === Number(link)).amount : parseMoney(form.pay.value), n = Number(form.n.value), payoff = parseMoney(form.payoff.value);
    let say = '';
    if (loan) {
      const start = link ? S.recurring.find((r) => r.id === Number(link)).start_month : form.first.value.slice(0, 7), wait = start ? Math.max(0, Dividas.between(now, start > now ? start : now)) : 0;
      if (pay > 0 && n >= 1 && n <= 600) { const r = know === 'quitar' && payoff > 0 ? Dividas.rateFor(payoff, pay, n, wait) : null; say = `Ao todo, ${n}x de ${money(pay)} são ${money(pay * n)}.${r ? ` Os juros são de cerca de ${rateText(r)}.` : ''}`; }
    } else {
      const due = Dividas.interest(parseMoney(form.balance.value) || 0, parseRate(form.rate.value || '0') || 0);
      if (due && pay > 0) say = pay <= due ? `Só de juros são ${money(due)} por mês. Com esse pagamento, a dívida não diminui.` : `Desse valor, ${money(due)} são juros no primeiro mês.`;
    }
    p.textContent = say; p.hidden = !say;
  };
  form.addEventListener('input', sync); form.addEventListener('change', sync); sync();
}
function dropDebtForm(d) {
  openForm({
    title: `Excluir ${esc(d.name)}`, submit: 'Excluir', done: 'Dívida excluída.',
    body: `<p class="wide">Ela sai do plano. O que você já pagou continua no histórico.</p>${d.fixed ? '<label class="check wide"><input type="checkbox" name="fixed" checked>Encerrar também o gasto fixo dos próximos meses</label>' : ''}`,
    save: (f) => api('DELETE', `debts/${d.id}`, { fixed: !!f.fixed }),
  });
}

// ---------- onde economizar ----------
// Quanto falta e em quantos meses, contando o atual; n é nulo sem prazo.
function goalPace(g) {
  const now = S.today.slice(0, 7), rest = Math.max(0, g.target - g.saved);
  const n = g.deadline ? (Number(g.deadline.slice(0, 4)) - Number(now.slice(0, 4))) * 12 + Number(g.deadline.slice(5)) - Number(now.slice(5)) + 1 : null;
  return { rest, n, need: n > 0 ? Math.ceil(rest / n) : null };
}
// De onde pode sair dinheiro no mês aberto. Só entram gastos pessoais; parcelas já compradas não são corte.
function cuts() {
  const now = S.today.slice(0, 7), mine = S.tx.filter((t) => t.kind === 'gasto' && groupOfTx(t) === 'pessoal'), loose = new Map(), total = new Map(), out = [];
  for (const t of mine) {
    total.set(t.category_id, (total.get(t.category_id) || 0) + t.amount);
    if (!t.parcels && !t.recurring_id) loose.set(t.category_id, (loose.get(t.category_id) || 0) + t.amount);
  }
  // Meses do ano aberto, já terminados e com gastos, para saber o costume.
  const past = S.months.filter((m) => m.month < month && m.month < now && m.gasto).map((m) => m.month);
  const usual = (id) => S.byGroup.filter((r) => past.includes(r.month) && r.category_id === id && (r.bucket || groupOf(S.categories.find((c) => c.id === id))) === 'pessoal').reduce((a, r) => a + r.total, 0) / past.length;
  const above = past.length < 2 ? undefined : [...loose].filter(([id]) => usual(id) > 0).map(([id, v]) => [id, Math.min(v, Math.round(total.get(id) - usual(id)))]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];
  if (above) out.push({ gain: above[1], icon: 'chart', title: `${esc(catName(above[0]))}: volte ao seu costume`, info: `Está ${money(above[1])} acima da sua média.` });
  const big = [...loose].filter(([id]) => id !== above?.[0]).sort((a, b) => b[1] - a[1])[0], ten = big ? Math.round(big[1] / 10) : 0;
  if (ten) out.push({ gain: ten, icon: 'tag', title: `${esc(catName(big[0]))}: gaste 10% menos`, info: `Foram ${money(big[1])} em ${mName(month)}. Reduzir 10% libera ${money(ten)} por mês.` });
  const ends = new Map(), limit = addMonths(now, 6);
  for (const i of S.installments) if (i.kind === 'gasto' && i.n && i.end >= now && i.end <= limit) ends.set(i.end, [...(ends.get(i.end) || []), i]);
  const end = [...ends].sort((a, b) => sum(b[1]) - sum(a[1]))[0];
  if (end) out.push({ gain: 0, icon: 'layers', title: `${money(sum(end[1]))} por mês livres a partir de ${mName(addMonths(end[0], 1))}`, info: `${end[1].length === 1 ? `É quando termina ${esc(end[1][0].description)}` : `É quando terminam ${end[1].length} compras parceladas`}. Direcione esse valor para a meta antes de assumir outra parcela.` });
  const fixed = S.recurring.filter((r) => r.kind === 'gasto' && groupOfTx(r) === 'pessoal' && r.start_month <= month && (!r.end_month || r.end_month >= month)), cost = sum(fixed);
  if (cost) out.push({ gain: 0, icon: 'repeat', title: `Revise ${fixed.length === 1 ? 'seu gasto fixo pessoal' : `seus ${fixed.length} gastos fixos pessoais`}`, info: `${fixed.length === 1 ? 'Custa' : 'Custam'} ${money(cost)} por mês, ${money(cost * 12)} por ano. Cancele o que você não usa.` });
  return out.slice(0, 3);
}
const inMonths = (n) => (n > 600 ? 'mais de 50 anos' : n === 1 ? '1 mês' : `${n} meses`);
function savings() {
  const wrap = (title, info, body, act = '') => `<section class="panel"><div class="head"><div><h2>${title}</h2>${info ? `<p class="muted small">${info}</p>` : ''}</div>${act}</div>${body}</section>`;
  const g = objective(), { income, rows, left } = division(), saved = rows[2].value;
  if (!g) return wrap('Escolha um objetivo', '', S.goals.length ? '<p class="empty">Suas metas estão completas. Crie outra para receber novas sugestões.</p>' : `<div class="empty">Crie uma meta ou planeje sua reserva para ver quanto falta por mês e de onde pode sair.<br><button data-act="goal">${ic('plus')}Nova meta</button></div>`);
  const { rest, n, need } = goalPace(g), name = esc(g.name), edit = `<button data-edit-goal="${g.id}">${g.reserve_months ? 'Editar plano' : 'Editar meta'}</button>`;
  if (!income) return wrap(name, `${money(g.saved)} de ${money(g.target)}`, `<div class="empty">Nenhuma entrada em ${mName(month)}. Cadastre seu salário para calcular quanto dá para guardar.<br><button data-act="salary">Cadastrar salário</button></div>`, edit);
  const tips = cuts(), gain = tips.reduce((a, t) => a + t.gain, 0), extra = Math.max(0, left), gap = need === null ? 0 : Math.max(0, need - saved);
  const facts = need === null
    ? [['Falta juntar', money(rest)], ['Você guarda por mês', money(saved)], ['Completa em', saved ? inMonths(Math.ceil(rest / saved)) : 'Sem previsão']]
    : [['Precisa guardar por mês', money(need)], ['Você já guarda', money(saved)], ['Falta por mês', money(gap)]];
  const all = saved + extra + gain;
  let end;
  if (n !== null && n <= 0) end = `O prazo era ${mYear(g.deadline)}. Escolha um novo para calcular quanto guardar por mês.`;
  else if (need === null) end = gain ? `Com ${tips.filter((t) => t.gain).length === 1 ? 'a redução abaixo' : 'as reduções abaixo'}, você guardaria ${money(saved + gain)} por mês${Math.ceil(rest / (saved + gain)) < Math.ceil(rest / saved) ? ` e chegaria ao objetivo em ${inMonths(Math.ceil(rest / (saved + gain)))}` : `, ou ${money(gain * 12)} a mais em um ano`}.` : '';
  else if (!gap) end = 'Você já guarda o que precisa. O que economizar a mais adianta o prazo.';
  else if (extra >= gap) end = `A sobra de ${mName(month)}, de ${money(extra)}, já cobre o que falta. Separe esse valor assim que receber.`;
  else if (all >= need) end = `${extra ? `Juntando a sobra de ${money(extra)} e as reduções abaixo` : 'Com as reduções abaixo'}, você cobre o que falta.`;
  else end = `${extra || gain ? `${[extra ? `a sobra de ${money(extra)}` : '', gain ? `as reduções abaixo, de ${money(gain)},` : ''].filter(Boolean).join(' e ').replace(/^a/, 'A')} ${extra && gain ? 'cobrem' : extra ? 'cobre' : 'cobrem'} ${money(extra + gain)}, e ainda faltam ${money(gap - extra - gain)} por mês. ` : ''}${all ? `Guardando ${money(all)} por mês, você chega ao objetivo em ${inMonths(Math.ceil(rest / all))}. Vale aumentar o prazo em vez de apertar o essencial.` : 'Vale aumentar o prazo em vez de apertar o essencial.'}`;
  return wrap(name, `${money(g.saved)} de ${money(g.target)}`, `${progress(g)}<dl class="parts">${facts.map(([k, v]) => `<div><dt class="plain">${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${end ? `<p style="margin-top:16px;font-weight:500">${end}</p>` : ''}`, edit)
    + wrap('De onde pode sair', `Com os seus gastos de ${mName(month)}.`, `${tips.length ? points(...tips.map((t) => point(t.icon, t.title, t.info))) : '<p class="muted">Nenhum gasto pessoal para reduzir neste mês.</p>'}<p class="muted small" style="margin-top:16px">Nenhuma sugestão corta o que é essencial. São contas com os seus números, não uma recomendação de investimento.</p>`);
}

// ---------- dicas ----------
// Endereços conferidos em dezembro de 2026.
const LINKS = [
  ['Para começar', [
    ['Curso Gestão de Finanças Pessoais', 'Banco Central', 'Vídeos animados sobre planejar, poupar e usar o crédito. Gratuito, 20 horas, com certificado.', 'https://www.bcb.gov.br/cidadaniafinanceira/cursos'],
    ['Regra 50-30-20 na prática', 'Sicoob', 'Como separar o salário em três partes e adaptar à realidade brasileira.', 'https://www.sicoob.com.br/web/blog/b/regra-50-30-20'],
    ['Caderno de Educação Financeira', 'Banco Central, PDF', 'Material para ler no seu ritmo: orçamento, dívidas, consumo e poupança.', 'https://www.bcb.gov.br/pre/pef/port/caderno_cidadania_financeira.pdf'],
  ]],
  ['Sair das dívidas', [
    ['Veja todas as suas dívidas com bancos', 'Banco Central', 'Relatório gratuito com saldo e situação de cada dívida. Pede conta gov.br prata ou ouro.', 'https://www.gov.br/pt-br/servicos/obter-relatorio-do-sistema-de-informacoes-de-credito-scr'],
    ['Como sair do superendividamento', 'Meu Bolso em Dia, da Febraban', 'Por onde começar quando as contas básicas já não cabem no mês, com curso gratuito.', 'https://meubolsoemdia.com.br/Materias/como-sair-do-superendividamento'],
    ['Quanto da renda pode ir para dívidas', 'B3', 'Por que especialistas recomendam no máximo 30% da renda líquida.', 'https://borainvestir.b3.com.br/objetivos-financeiros/organizar-as-contas/qual-o-valor-maximo-da-renda-que-uma-pessoa-pode-comprometer/'],
  ]],
  ['Guardar e planejar', [
    ['E-book Reserva de Emergência', 'Meu Bolso em Dia, da Febraban, PDF', 'Guia curto para montar a sua reserva.', 'https://meubolsoemdia.com.br/pdf/Ebook-Reserva-de-Emergencia.pdf'],
    ['Meça sua saúde financeira', 'Meu Bolso em Dia, da Febraban', 'Conheça o índice gratuito que mostra como você está e o que melhorar.', 'https://meubolsoemdia.com.br/Materias/como-anda-a-sua-saude-financeira'],
    ['Guia de Planejamento Financeiro', 'CVM, PDF', 'Passo a passo para definir objetivos e planejar os próximos anos.', 'https://www.gov.br/investidor/pt-br/educacional/publicacoes-educacionais/guias/guia-de-planejamento-financeiro/guia-planejamento-financeiro.pdf/@@download/file'],
  ]],
];
function tipsPanel() {
  const { income, rows, parcels } = division(), saved = rows[2].value, ten = Math.round(income / 10), reserve = S.goals.find((g) => g.reserve_months), p = income ? parcels / income : 0;
  const tips = [
    ['shield', 'Guarde assim que receber', income && saved >= ten ? `Você já separou ${share(saved, income)} do que entra em ${mName(month)}. Fazer isso no dia do salário evita gastar antes.` : `Comece com 10%${income ? `, que são ${money(ten)}` : ''}, no dia do salário. Se pesar, comece com menos: guardar todo mês importa mais que o valor.`],
    ['bolt', 'Juros altos vêm primeiro', 'Se você deve no rotativo do cartão ou no cheque especial, quite isso antes de completar a reserva. E pague sempre a fatura inteira.'],
    ['layers', 'Dívidas em até 30% da renda', `Some parcelas, empréstimos e financiamentos.${p ? ` Só as parcelas lançadas em ${mName(month)} são ${share(parcels, income)} do que entra${p > 0.3 ? ': evite novas até algumas terminarem' : ''}.` : ''}`],
    ['target', 'Monte uma reserva de 3 a 6 meses', reserve ? `Seu plano é de ${reserve.reserve_months} ${reserve.reserve_months === 1 ? 'mês' : 'meses'} do essencial, e você já cobre ${covers(reserve)}.` : 'É o que você precisa para viver esse tempo sem renda. Com renda variável, o comum é mirar de 6 a 12. Planeje a sua em Planejamento.'],
  ];
  return `<section class="panel"><h2>Quatro passos para se organizar</h2><ul class="points tips" style="margin-top:16px">${tips.map(([i, t, x]) => `<li><span class="ico">${ic(i)}</span><span class="grow"><b>${t}</b><span class="muted">${x}</span></span></li>`).join('')}</ul></section>`;
}

// ---------- análise ----------
let catPick = null;
const catKey = (id) => String(id ?? 'none');
const catById = (k) => (k === 'none' ? null : Number(k));
const share = (v, total) => { const p = v / total * 100; return p > 0 && p < 1 ? 'menos de 1%' : `${Math.round(p)}%`; };
// As 5 maiores categorias do ano recebem uma cor, a mesma em toda a tela; as demais ficam em cinza.
function catColors() {
  const year = new Map();
  for (const r of S.byCategory) if (r.month.slice(0, 4) === month.slice(0, 4)) year.set(catKey(r.category_id), (year.get(catKey(r.category_id)) || 0) + r.total);
  const top = [...year].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k).sort((a, b) => (Number(a) || 1e9) - (Number(b) || 1e9));
  return new Map(top.map((k, i) => [k, `var(--c${i + 1})`]));
}
const colorOf = (colors, k) => colors.get(k) || 'var(--c0)';
function monthCats() {
  const m = new Map();
  for (const t of S.tx) if (t.kind === 'gasto') m.set(catKey(t.category_id), (m.get(catKey(t.category_id)) || 0) + t.amount);
  return [...m].sort((a, b) => b[1] - a[1]);
}
const prevTotal = (k) => { const p = addMonths(month, -1); return S.byCategory.filter((r) => r.month === p && (k == null || catKey(r.category_id) === k)).reduce((a, r) => a + r.total, 0); };
// Só compara meses que já começaram: os futuros ainda estão incompletos.
function versus(v, k) {
  const p = prevTotal(k);
  if (!p || month > S.today.slice(0, 7)) return '';
  const d = v - p, name = mName(addMonths(month, -1));
  return d === 0 ? `Igual a ${name}` : `${money(Math.abs(d))} ${d > 0 ? 'a mais' : 'a menos'} que em ${name}`;
}

// Mapa de blocos (treemap "squarified"): a área de cada bloco é proporcional ao valor.
function squarify(items, W, H) {
  const total = items.reduce((a, i) => a + i[1], 0), out = [];
  let rest = items.map(([k, v]) => [k, v / total * W * H]), x = 0, y = 0, w = W, h = H;
  const worst = (row, side) => { const s = row.reduce((a, r) => a + r[1], 0); return Math.max(...row.map((r) => Math.max(side * side * r[1] / (s * s), s * s / (side * side * r[1])))); };
  while (rest.length) {
    const side = Math.min(w, h);
    let n = 1;
    while (n < rest.length && worst(rest.slice(0, n + 1), side) <= worst(rest.slice(0, n), side)) n++;
    const row = rest.slice(0, n), thick = row.reduce((a, r) => a + r[1], 0) / side;
    let off = 0;
    for (const [k, area] of row) {
      const len = area / thick;
      out.push(w >= h ? { k, x, y: y + off, w: thick, h: len } : { k, x: x + off, y, w: len, h: thick });
      off += len;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
    rest = rest.slice(n);
  }
  return out;
}
function drawMap() {
  const box = $('#map');
  if (!box) return;
  const cats = monthCats(), W = box.clientWidth, H = W < 480 ? 440 : 400, total = cats.reduce((a, c) => a + c[1], 0), colors = catColors(), sums = new Map(cats);
  box.style.height = `${H}px`;
  box.innerHTML = squarify(cats, W, H).map(({ k, x, y, w, h }) => {
    const v = sums.get(k), name = catName(catById(k)), tip = `${name}\n${money(v)}, ${share(v, total)} dos gastos`;
    const roomy = w > 90 && h > 74, some = w > 74 && h > 40;
    return `<button data-pick="${k}" aria-pressed="${k === catPick}" aria-label="${esc(tip)}" data-tip="${esc(tip)}" style="left:${x}px;top:${y}px;width:${w - 3}px;height:${h - 3}px;--c:${colorOf(colors, k)}">${some ? `<span class="n">${esc(name)}</span>` : w > 30 && h > 30 ? ic(k === 'none' ? 'tag' : CAT_ICONS[name] || 'tag') : ''}${roomy ? `<b${w < 116 ? ' style="font-size:var(--t14)"' : ''}>${money(v)}</b><span class="p">${share(v, total)}</span>` : ''}</button>`;
  }).join('');
}
function drawStack() {
  const box = $('#stack');
  if (!box) return;
  const colors = catColors(), W = Math.max(280, box.clientWidth), H = 260, L = 52, B = 24, T = 10;
  const cols = S.months.map((m) => {
    const rows = S.byCategory.filter((r) => r.month === m.month).map((r) => [catKey(r.category_id), r.total]);
    const parts = [...colors.keys()].map((k) => [catName(catById(k)), rows.find((r) => r[0] === k)?.[1] || 0, colors.get(k)]);
    const other = rows.filter((r) => !colors.has(r[0])).reduce((a, r) => a + r[1], 0);
    return { m: m.month, total: m.gasto, parts: [...parts, ['Outras categorias', other, 'var(--c0)']].filter((p) => p[1]) };
  });
  const { step, n } = ticks(Math.max(...cols.map((c) => c.total)) / 100);
  const y = (v) => H - B - v / (n * step) * (H - B - T), band = (W - L) / 12, w = Math.min(24, band - 6);
  let g = gridLines(n, step, y, L, W);
  cols.forEach((c, i) => {
    const mid = L + band * (i + 0.5);
    let acc = 0;
    c.parts.forEach(([, v, color], j) => {
      const y1 = y(acc / 100), y0 = y((acc + v) / 100), last = j === c.parts.length - 1, h = Math.max(1, y1 - y0 - (last ? 0 : 2)), r = last ? Math.min(4, h) : 0;
      g += `<path fill="${color}" d="M${mid - w / 2} ${y0 + (last ? 0 : 2) + h}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`;
      acc += v;
    });
    const tip = [`${mYear(c.m)}: ${money(c.total)}`, ...[...c.parts].reverse().map((p) => `${p[0]}: ${money(p[1])}`)].join('\n');
    g += `<text x="${mid}" y="${H - 6}" text-anchor="middle" ${c.m === month ? 'class="on"' : ''}>${mName(c.m).slice(0, band < 32 ? 1 : 3)}</text><rect class="hit" tabindex="0" role="button" x="${L + band * i}" y="0" width="${band}" height="${H}" rx="6" data-month="${c.m}" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>`;
  });
  box.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" height="${H}" role="group" aria-label="Gastos por categoria em cada mês">${g}</svg>`;
}
// Detalhe da categoria escolhida no mapa.
function pickDetail(total) {
  const k = catPick, id = catById(k), items = S.tx.filter((t) => t.kind === 'gasto' && catKey(t.category_id) === k).sort((a, b) => b.amount - a.amount), v = sum(items);
  const max = items[0].amount, shown = items.slice(0, 7), diff = versus(v, k);
  return `<div class="head"><h2>${esc(catName(id))}</h2><span class="muted small">${items.length === 1 ? '1 gasto' : `${items.length} gastos`}</span></div>
    <div class="stat"><b>${money(v)}</b><span class="muted small">${share(v, total)} dos gastos do mês${diff ? `. ${diff}` : ''}</span></div>
    <ul class="bars" style="--c:${colorOf(catColors(), k)}">${shown.map((t) => bar(t.description, t.amount, max, `data-edit-tx="${t.id}"`)).join('')}</ul>
    ${items.length > shown.length ? `<button class="link" style="margin-left:-10px" data-cat="${k}">Ver os ${items.length} lançamentos</button>` : ''}`;
}
function yearTable() {
  const rows = new Map();
  for (const r of S.byCategory) { const k = catKey(r.category_id); if (r.month.slice(0, 4) === month.slice(0, 4)) rows.set(k, { ...rows.get(k), [r.month]: r.total }); }
  const tot = (o) => Object.values(o).reduce((a, v) => a + v, 0);
  return [...rows].sort((a, b) => tot(b[1]) - tot(a[1])).map(([k, o]) => `<tr><td>${esc(catName(catById(k)))}</td>${S.months.map((m) => `<td class="num">${o[m.month] ? Math.round(o[m.month] / 100).toLocaleString('pt-BR') : '–'}</td>`).join('')}</tr>`).join('');
}
const bar = (name, v, max, attrs) => `<li>${attrs ? `<button ${attrs}>` : '<div>'}<span class="row"><span>${esc(name)}</span><span class="num">${money(v)}</span></span><span class="line"><i style="width:${v / max * 100}%"></i></span>${attrs ? '</button>' : '</div>'}</li>`;

function ticks(top) {
  const raw = (top || 1000) / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((k) => k * mag >= raw) * mag;
  return { step, n: Math.ceil((top || 1000) / step - 1e-9) };
}
const gridLines = (n, step, y, L, W) => Array.from({ length: n + 1 }, (_, i) => `<line x1="${L}" x2="${W}" y1="${y(i * step)}" y2="${y(i * step)}" stroke="var(--${i ? 'grid' : 'axis'})"/><text x="${L - 8}" y="${y(i * step) + 4}" text-anchor="end">${short.format(i * step)}</text>`).join('');

function drawYear() {
  const box = $('#chart');
  if (!box) return;
  const W = Math.max(300, box.clientWidth), H = 230, L = 52, B = 24, T = 10;
  const { step, n } = ticks(Math.max(...S.months.flatMap((m) => [m.entrada, m.gasto])) / 100);
  const y = (v) => H - B - v / (n * step) * (H - B - T);
  const band = (W - L) / 12, w = Math.min(24, (band - 10) / 2);
  const col = (x, v, c) => {
    if (!v) return '';
    const h = Math.max(1, y(0) - y(v / 100)), r = Math.min(4, h, w / 2);
    return `<path fill="var(--${c})" d="M${x} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`;
  };
  let g = gridLines(n, step, y, L, W);
  S.months.forEach((m, i) => {
    const mid = L + band * (i + 0.5);
    const tip = `${mYear(m.month)}\nEntradas: ${money(m.entrada)}\nGastos: ${money(m.gasto)}\nSobra: ${money(m.entrada - m.gasto)}`;
    g += col(mid - w - 1, m.entrada, 'in') + col(mid + 1, m.gasto, 'out')
      + `<text x="${mid}" y="${H - 6}" text-anchor="middle">${mName(m.month).slice(0, band < 32 ? 1 : 3)}</text>`
      + `<rect class="hit" tabindex="0" role="button" x="${L + band * i}" y="0" width="${band}" height="${H}" rx="6" data-month="${m.month}" data-tip="${esc(tip)}" aria-label="${esc(tip)}"/>`;
  });
  box.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" height="${H}" role="group" aria-label="Entradas e gastos por mês">${g}</svg>`;
}

// ---------- formulários ----------
const field = (l, html, cls = '') => `<label class="${cls}">${l}${html}</label>`;
const input = (name, value, attrs = '') => `<input name="${name}" value="${esc(value)}" ${attrs}>`;
const amount = (v, name = 'amount', rule = 'req') => input(name, moneyInput(v), `inputmode="numeric" placeholder="0,00" autocomplete="off" data-money="${rule}"`);
const req = (msg) => `data-req="${msg}"`;
// Fica na barra lateral no computador e no menu no celular.
const themePick = (name, icons) => `<div class="seg three ${icons ? 'icons' : ''}" role="radiogroup" aria-label="Tema">${[['auto', 'Automático', 'screen', 'Automático, igual ao aparelho'], ['light', 'Claro', 'sun', 'Claro'], ['dark', 'Escuro', 'moon', 'Escuro']].map(([v, l, i, full]) => `<label title="${full}"><input type="radio" name="${name}" value="${v}" data-tema ${v === Tema.get() ? 'checked' : ''} aria-label="${full}">${icons ? ic(i) : l}</label>`).join('')}</div>`;
const kindPick = (k) => `<div class="seg wide">${[['gasto', 'Gasto'], ['entrada', 'Entrada']].map(([v, l]) => `<label><input type="radio" name="kind" value="${v}" ${v === k ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const catOptions = (kind, id) => `<option value="">Sem categoria</option>${S.categories.filter((c) => c.kind === kind).map((c) => `<option value="${c.id}" ${c.id === id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}`;
// Já vem com o tipo da categoria; a escolha da pessoa vale mais.
const bucketPick = (x, hint) => `<div class="wide bucket" role="radiogroup" aria-label="Tipo de gasto" ${x.kind === 'gasto' ? '' : 'hidden'}><span>Tipo de gasto</span><div class="seg three">${Object.entries(GROUPS).map(([k, g]) => `<label><input type="radio" name="bucket" value="${k}" ${k === groupOfTx(x) ? 'checked' : ''}>${g[1]}</label>`).join('')}</div>${hint ? `<p class="muted small">${hint}</p>` : ''}</div>`;
function syncBucket(form) {
  $('.bucket', form).hidden = form.kind.value !== 'gasto';
  if (!form.dataset.bucket) form.bucket.value = groupOf(S.categories.find((c) => c.id === Number(form.category_id.value)));
}
const option = (v, l, on) => `<option value="${v}" ${on ? 'selected' : ''}>${esc(l)}</option>`;
const accountPick = (id, name = 'account_id') => `<select name="${name}">${option('', 'Sem conta', !id)}${S.accounts.map((a) => option(a.id, a.name, a.id === id)).join('')}</select>`;
// Um só campo para conta ("a1") ou cartão ("c1").
const sourcePick = (x) => `<select name="source">${option('', 'Não informar', !x.account_id && !x.card_id)}${S.accounts.length ? `<optgroup label="Contas">${S.accounts.map((a) => option(`a${a.id}`, a.name, !x.card_id && a.id === x.account_id)).join('')}</optgroup>` : ''}${S.cards.length ? `<optgroup label="Cartões de crédito">${S.cards.map((c) => option(`c${c.id}`, c.name, c.id === x.card_id)).join('')}</optgroup>` : ''}</select>`;
const sourceOf = (v) => ({ account_id: v[0] === 'a' ? Number(v.slice(1)) : null, card_id: v[0] === 'c' ? Number(v.slice(1)) : null });
const methodField = (m) => field('Forma de pagamento', `<select name="method">${[...new Set([...METHODS, m].filter(Boolean))].map((x) => `<option ${x === m ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><span class="muted small mhint" aria-live="polite" hidden></span>`);
// Crédito e cartão andam juntos: escolher um ajusta o outro, para a compra cair na fatura certa.
function linkCredit(form) {
  const { source, method } = form, hint = $('.mhint', form), isCard = () => source.value[0] === 'c';
  let account = isCard() ? (S.accounts[0] ? `a${S.accounts[0].id}` : '') : source.value, before = isCard() || method.value === 'Crédito' ? 'Pix' : method.value;
  const show = () => {
    const card = cardOf(sourceOf(source.value).card_id);
    hint.textContent = card ? `Vai para a fatura do ${card.name}.` : method.value === 'Crédito' && !S.cards.length ? 'Para controlar a fatura, cadastre o cartão em Contas e cartões.' : '';
    hint.hidden = !hint.textContent;
  };
  const move = (v) => { if (source.value !== v) { source.value = v; source.dispatchEvent(new Event('change', { bubbles: true })); } };
  if (isCard()) method.value = 'Crédito';
  show();
  source.addEventListener('change', () => {
    if (isCard()) method.value = 'Crédito';
    else if (method.value === 'Crédito' && S.cards.length) method.value = before;
    show();
  });
  // Guarda a conta escolhida pela pessoa, para voltar a ela se sair do crédito.
  source.addEventListener('input', () => { if (!isCard()) account = source.value; });
  method.addEventListener('change', () => {
    if (method.value === 'Crédito') { if (!isCard()) move(S.cards.length ? `c${S.cards[0].id}` : ''); }
    else { before = method.value; if (isCard() || !source.value) move(account); }
    show();
  });
}

// Máscara de valor: os números entram pelos centavos (1, 12, 123 → 0,01, 0,12, 1,23).
function maskMoney(e) {
  const el = e.target;
  if (!el.dataset?.money && !el.dataset?.balance) return;
  const v = el.value;
  // Saldo pode ser negativo; digitar "-" de novo volta para positivo.
  const neg = el.dataset.balance && (v.match(/[-−]/g) || []).length % 2 === 1 ? '-' : '';
  let c;
  if (e.inputType === 'insertFromPaste' || e.inputType === 'insertFromDrop') { try { c = Math.abs(parseBalance(v)); } catch { /* cai na leitura por dígitos */ } }
  const after = v.slice(el.selectionEnd ?? v.length).replace(/\D/g, '').length;
  const digits = v.replace(/\D/g, '').slice(0, 11);
  c ??= Number(digits);
  el.value = !digits || (!c && e.inputType?.startsWith('delete')) ? neg : neg + plainMoney.format(c / 100);
  // Mantém o cursor à mesma distância do fim, contando só os números.
  let pos = el.value.length;
  for (let n = after; n > 0 && pos > 0; pos--) if (/\d/.test(el.value[pos - 1])) n--;
  if (document.activeElement === el) el.setSelectionRange(pos, pos);
}
document.addEventListener('input', maskMoney, true);

// Devolve a mensagem de erro do campo, ou vazio se estiver certo.
function fieldError(el) {
  if (el.closest('[hidden]')) return '';
  const v = el.value.trim(), d = el.dataset;
  if (el.validity.badInput) return 'Confira este valor.';
  if (d.req && !v) return d.req;
  if (el.type === 'number' && v && !el.validity.valid) return `Use um número inteiro de ${el.min} a ${el.max}.`;
  if (d.money && !(v === '' && d.money === 'opt') && !(parseMoney(v) > 0)) return 'Informe um valor, por exemplo 49,90.';
  if (d.rate && v && Number.isNaN(parseRate(v))) return 'Informe os juros, por exemplo 12,5.';
  if (d.balance && v) { try { parseBalance(v); } catch (e) { return e.message; } }
  return '';
}
function showError(el) {
  const msg = fieldError(el), box = el.parentElement;
  let p = $('.ferr', box);
  if (!msg) { p?.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); return false; }
  if (!p) { p = document.createElement('span'); p.className = 'ferr'; p.id = `erro-${el.name}`; box.append(p); }
  p.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id);
  return true;
}

// buttons: [{ label, run, danger, keep, done }]. "danger" pede um segundo clique, exceto se der para desfazer (undo).
function openForm({ title, body, submit = 'Salvar', save, buttons = [], done, next }) {
  const d = $('#dialog');
  if ($('#toast', d)) document.body.append($('#toast'));
  d.innerHTML = `<form novalidate><header><h2 id="dtitle">${title}</h2><button type="button" data-close aria-label="Fechar">${ic('x')}</button></header>${body}<p class="error wide" role="alert" hidden></p><div class="actions wide">${buttons.map((b, i) => `<button type="button" class="${b.danger ? 'link danger' : ''}" data-i="${i}">${b.label}</button>`).join('')}<button class="primary">${submit}</button></div></form>`;
  const form = $('form', d);
  let busy = false;
  const go = async (def) => {
    if (busy) return;
    if (!def.danger && !def.skip) {
      const bad = [...form.querySelectorAll('input, select')].filter(showError);
      if (bad.length) { bad.forEach((el) => { const box = el.closest('details'); if (box) box.open = true; }); bad[0].focus(); return; }
    }
    busy = true;
    const btns = form.querySelectorAll('.actions button');
    const fail = $('.error', form);
    fail.hidden = true;
    btns.forEach((b) => { b.disabled = true; });
    try {
      const f = Object.fromEntries(new FormData(form));
      await def.run(f, form);
      const msg = def.done ?? done;
      if (def.keep) def.keep(form); else d.close();
      if (msg) toast(typeof msg === 'function' ? msg(f) : msg, def.undo);
      await load();
      def.next?.();
    } catch (e) { fail.textContent = e.message; fail.hidden = false; if (!d.open) toast(e.message); }
    finally { busy = false; btns.forEach((b) => { b.disabled = false; }); }
  };
  form.onsubmit = (e) => { e.preventDefault(); go({ run: save, next }); };
  form.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('close' in b.dataset) d.close();
    if (b.dataset.i) {
      const def = buttons[b.dataset.i];
      if (def.danger && !def.undo && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = `Confirmar: ${def.label.toLowerCase()}`; } else go(def);
    }
  };
  form.onchange = (e) => {
    const el = e.target;
    if (el.name === 'kind' && form.category_id) form.category_id.innerHTML = catOptions(el.value);
    if ($('.bucket', form)) { if (el.name === 'bucket') form.dataset.bucket = '1'; else if (el.name === 'kind' || el.name === 'category_id') syncBucket(form); }
    if ('mostrar' in el.dataset) form.querySelectorAll('[data-senha]').forEach((x) => { x.type = el.checked ? 'text' : 'password'; });
    if ((el.dataset.money || el.dataset.balance) && el.value.trim() && !fieldError(el)) el.value = plainMoney.format(parseBalance(el.value) / 100);
  };
  // Depois do primeiro erro, o campo se corrige enquanto a pessoa digita.
  form.oninput = (e) => { if (e.target.getAttribute('aria-invalid')) showError(e.target); };
  d.showModal();
  if (matchMedia('(pointer: fine)').matches) form.querySelector('input:not([type=radio], [type=checkbox])')?.focus();
  return form;
}
const cents = (v, msg = 'Informe o valor, por exemplo 49,90.') => { const c = parseMoney(v); if (!(c > 0)) throw new Error(msg); return c; };
// Só guarda o tipo quando ele difere do da categoria; assim, mudar a categoria continua valendo para o resto.
const bucketOfForm = (f) => (f.kind === 'gasto' && f.bucket && f.bucket !== groupOf(S.categories.find((c) => c.id === Number(f.category_id))) ? f.bucket : null);
const common = (f) => ({ bucket: bucketOfForm(f), kind: f.kind, description: f.description, amount: cents(f.amount), category_id: f.category_id ? Number(f.category_id) : null, method: f.method, ...sourceOf(f.source) });

const undoDelete = { label: 'Desfazer', run: () => api('POST', 'tx/0/undo').then(load) };
// Sugere o que já foi lançado enquanto a pessoa digita. "own" guarda os campos que ela mudou: esses não são trocados.
function suggest(form, own) {
  const box = $('#sugs', form);
  let found = [], filling = false;
  const has = (el, v) => [...el.options].some((o) => o.value === v);
  const set = (el, v) => { el.value = v; for (const type of ['input', 'change']) el.dispatchEvent(new Event(type, { bubbles: true })); };
  const draw = () => {
    const q = plain(form.description.value.trim());
    const at = (r) => { const d = plain(r.description); return d.startsWith(q) ? 0 : d.includes(` ${q}`) ? 1 : d.includes(q) ? 2 : 3; };
    found = q.length < 2 ? [] : S.recent.filter((r) => r.kind === form.kind.value && at(r) < 3).sort((a, b) => at(a) - at(b)).slice(0, 4);
    box.hidden = !found.length;
    box.innerHTML = found.map((r, i) => `<button type="button" data-sug="${i}"><b>${esc(r.description)}</b><span class="muted small">${esc([catName(r.category_id), sourceName(r)].filter(Boolean).join(', '))}</span></button>`).join('');
  };
  form.addEventListener('change', (e) => { if (!filling) own.add(e.target.name); if (e.target.name === 'kind') draw(); });
  form.description.addEventListener('input', draw);
  box.addEventListener('click', (e) => {
    const r = found[e.target.closest('[data-sug]')?.dataset.sug];
    if (!r) return;
    filling = true;
    form.description.value = r.description;
    showError(form.description);
    const cat = String(r.category_id ?? '');
    if (!own.has('category_id') && has(form.category_id, cat)) {
      if (!own.has('bucket')) delete form.dataset.bucket;
      set(form.category_id, cat);
      if (r.bucket && !own.has('bucket')) { form.bucket.value = r.bucket; form.dataset.bucket = '1'; }
    }
    // Crédito sem cartão é de um cartão que foi excluído: mantém o que está na tela.
    const source = r.card_id ? `c${r.card_id}` : r.account_id ? `a${r.account_id}` : '';
    if (!own.has('source') && !own.has('method') && has(form.source, source) && (r.card_id || r.method !== 'Crédito')) {
      set(form.source, source);
      if (!r.card_id && has(form.method, r.method)) set(form.method, r.method);
    }
    filling = false;
    box.hidden = true;
    (form.amount.value ? form.description : form.amount).focus();
  });
}
// ---------- efeito da compra ----------
// Em que meses a compra cai e quanto em cada um. A divisão é a mesma usada ao salvar: os centavos ficam na 1ª parcela.
function purchaseMonths(form) {
  const v = parseMoney(form.amount.value), card = cardOf(sourceOf(form.source.value).card_id);
  if (form.kind.value !== 'gasto' || !(v > 0)) return [];
  const split = form.plan.value === 'parcelado', n = split ? Number(form.parcels.value) : 1, s = split ? Number(form.start.value) : 1;
  const from = card ? form.invoice.value : form.date.value && addMonths(form.date.value.slice(0, 7), s - 1);
  if (!from || !Number.isInteger(n) || !Number.isInteger(s) || n < 1 || n > 120 || s < 1 || s > n || (!form.each.value && v < n)) return [];
  const base = Math.floor(v / n);
  return Array.from({ length: n - s + 1 }, (_, k) => ({ month: addMonths(from, k), value: form.each.value && split ? v : k + s === 1 ? v - base * (n - 1) : base }));
}
// Os números de cada mês com a compra, até 12 meses à frente. Usado no lançamento e na simulação.
let effectYears = { from: null, map: new Map() };
async function yearOf(m) {
  const y = m.slice(0, 4);
  if (effectYears.from !== S) effectYears = { from: S, map: new Map() };
  if (S.month.slice(0, 4) === y) return S;
  const { map } = effectYears;
  if (!map.has(y)) map.set(y, await api('GET', `state?month=${m}`));
  return map.get(y);
}
// Como está um mês hoje: sobra, gastos do tipo e da categoria escolhidos e o limite do tipo.
async function monthFacts(at, group, catId) {
  const s = await yearOf(at), m = s.months.find((x) => x.month === at), i = ['essencial', 'pessoal'].indexOf(group), parts = splitParts();
  const used = s.byGroup.filter((r) => r.month === at && (r.bucket || groupOf(S.categories.find((c) => c.id === r.category_id))) === group).reduce((a, r) => a + r.total, 0);
  const cat = s.byCategory.filter((r) => r.month === at && String(r.category_id) === catId).reduce((a, r) => a + r.total, 0);
  return { month: at, income: m.entrada, spent: m.gasto, before: m.entrada - m.gasto, cat, left: parts && i >= 0 && m.entrada ? Math.round(m.entrada * parts[i] / 100) - used : null };
}
async function purchaseEffect(form) {
  const all = purchaseMonths(form), rows = [], group = form.bucket.value, catId = form.category_id.value;
  const card = cardOf(sourceOf(form.source.value).card_id);
  if (!all.length) return null;
  for (const p of all.slice(0, 12)) {
    const f = await monthFacts(p.month, group, catId);
    rows.push({ ...f, value: p.value, after: f.before - p.value, cat: f.cat + p.value, room: f.left === null ? null : f.left - p.value });
  }
  return { all, rows, group, card,
    tight: rows.filter((r) => r.income).sort((a, b) => a.after - b.after)[0],
    roomy: rows.filter((r) => r.room !== null).sort((a, b) => a.room - b.room)[0],
    cat: S.categories.find((c) => c.id === Number(catId)), worst: [...rows].sort((a, b) => b.cat - a.cat)[0],
    free: card?.credit_limit ? card.credit_limit - card.used - all.reduce((a, p) => a + p.value, 0) : null };
}
const nearMonth = (m) => ([S.today.slice(0, 4), month.slice(0, 4)].includes(m.slice(0, 4)) ? mName(m) : mYear(m));
const effectLine = (label, value, bad) => `<div><dt>${label}</dt><dd class="${bad ? 'late' : ''}">${value}</dd></div>`;
const effectMonth = (r, label) => (r.income ? effectLine(label || `Sobra em ${nearMonth(r.month)}`, `<span class="muted">${money(r.before)}</span> → ${money(r.after)}`, r.after < 0) : effectLine(label || `Gastos em ${nearMonth(r.month)}`, `<span class="muted">${money(r.spent)}</span> → ${money(r.spent + r.value)}`));
const effectLimits = ({ roomy, group, cat, worst, free, card }) => `${roomy ? effectLine(`Limite de ${groupText[group]} em ${nearMonth(roomy.month)}`, roomy.room < 0 ? `Passa ${roomy.room + roomy.value < 0 ? `<span class="muted">${money(-roomy.room - roomy.value)}</span> → ` : ''}${money(-roomy.room)}` : `Restam ${money(roomy.room)}`, roomy.room < 0) : ''}${cat?.budget ? effectLine(`Limite de ${esc(cat.name)} em ${nearMonth(worst.month)}`, worst.cat > cat.budget ? `Passa ${money(worst.cat - cat.budget)}` : `Restam ${money(cat.budget - worst.cat)}`, worst.cat > cat.budget) : ''}${free !== null ? effectLine(`Limite do ${esc(card.name)}`, free < 0 ? `Passa ${money(-free)}` : `Restam ${money(free)}`, free < 0) : ''}`;
// Chama "show" com o efeito, ou com nulo, um instante depois de cada mudança no formulário.
function watchEffect(form, show, more) {
  let asked = 0, timer;
  const draw = async () => {
    const id = ++asked, e = await purchaseEffect(form).catch(() => null);
    if (e && more) e.tips = await more(form, e).catch(() => []);
    if (id === asked && form.isConnected) show(e);
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(draw, 250); };
  form.addEventListener('input', later);
  form.addEventListener('change', later);
  draw();
}
// No lançamento: os três primeiros meses, o mais apertado e os limites.
function linkEffect(form) {
  const box = $('#effect', form);
  watchEffect(form, (e) => {
    box.hidden = !e;
    if (!e) return;
    const { rows, tight, all } = e;
    box.innerHTML = `<b>O que essa compra muda</b><dl>${rows.slice(0, 3).map((r) => effectMonth(r)).join('')}${tight && rows.indexOf(tight) > 2 ? effectMonth(tight, `Mês mais apertado, ${nearMonth(tight.month)}`) : ''}${effectLimits(e)}</dl>${all.length > 12 ? '<p class="muted small">Considera os 12 primeiros meses.</p>' : ''}`;
  });
}

// Categoria, conta ou cartão, tipo, forma de pagamento, fatura e parcelas. Usados no lançamento e na simulação.
const payFields = (x, t) => mainFields(x) + moreFields(x, t) + planFields(t);
const mainFields = (x) => field('Categoria', `<select name="category_id">${catOptions(x.kind, x.category_id)}</select>`) + field('Conta ou cartão', sourcePick(x));
const moreFields = (x, t) => bucketPick(x, t?.parcels ? 'Vale para todas as parcelas.' : t?.recurring_id ? 'Vale só para este mês. Para mudar todos, edite em Fixos.' : '')
      + methodField(x.method) + field('<span class="invl">Fatura que vence em</span>', input('invoice', x.card_id && t ? t.month : '', `type="month" ${req('Escolha o mês da fatura.')}`));
const planFields = (t) => (t ? '' : `<div class="seg wide" role="group" aria-label="Pagamento">${[['vista', 'À vista'], ['parcelado', 'Parcelado']].map(([v, l], i) => `<label><input type="radio" name="plan" value="${v}" ${i ? '' : 'checked'}>${l}</label>`).join('')}</div>
        <div class="wide plan" hidden>${field('Número de parcelas', input('parcels', 2, `type="number" inputmode="numeric" min="2" max="120" ${req('Informe as parcelas.')}`))}${field('O valor informado é', '<select name="each"><option value="">O total</option><option value="1">Cada parcela</option></select>')}${field('Lançar a partir da parcela', input('start', 1, `type="number" inputmode="numeric" min="1" max="120" ${req('Informe a parcela.')}`))}<p class="muted small" style="align-self:end;padding-bottom:10px">Se a compra já está em andamento, coloque a próxima parcela a pagar.</p><p class="plan-sum" aria-live="polite"></p></div>`);
// Na linha fechada, o que está valendo nos campos de Mais opções.
function linkMore(form) {
  const show = () => {
    const d = form.date.value, out = form.kind.value === 'gasto', card = cardOf(sourceOf(form.source.value).card_id), later = form.plan.value === 'parcelado' && !card;
    const day = !d ? 'Sem data' : d === S.today ? 'Hoje' : d.slice(0, 4) === S.today.slice(0, 4) || d.slice(0, 4) === month.slice(0, 4) ? dShort(d) : `${dShort(d)}/${d.slice(0, 4)}`;
    $('.now', form).textContent = [later ? `1ª parcela ${day === 'Hoje' ? 'hoje' : `em ${day}`}` : day, out ? GROUPS[form.bucket.value][1] : '',
      ...(card ? [form.invoice.value ? `fatura de ${nearMonth(form.invoice.value)}` : 'sem fatura'] : [form.method.value, form.paid.checked ? (out ? 'já pago' : 'já recebido') : out ? 'a pagar' : 'a receber'])].filter(Boolean).join(', ');
  };
  for (const type of ['input', 'change', 'click']) form.addEventListener(type, show);
  show();
}
// Liga fatura, parcelas e datas. "filled": os campos já vieram preenchidos e a fatura fica como está.
function linkPay(form, x, t, filled) {
  const plan = () => !t && form.plan.value === 'parcelado';
  const start = () => (plan() ? Math.max(1, Number(form.start.value) || 1) : 1);
  const syncCard = (reset) => {
    const card = cardOf(sourceOf(form.source.value).card_id);
    if (form.paid) form.paid.parentElement.hidden = !!card;
    form.invoice.parentElement.hidden = !card;
    if (card && reset && form.date.value) form.invoice.value = addMonths(invoiceMonth(card, form.date.value), start() - 1);
    syncPlan();
  };
  // Resumo das parcelas: valor de cada uma, primeira e última.
  function syncPlan() {
    if (t) return;
    const on = plan(), card = cardOf(sourceOf(form.source.value).card_id), s = start(), n = Number(form.parcels.value), v = parseMoney(form.amount.value);
    $('.plan', form).hidden = !on;
    $('.datel', form).textContent = !on ? 'Data' : card ? 'Data da compra' : 'Data da 1ª parcela';
    $('.invl', form).textContent = s > 1 ? `Fatura da parcela ${s} vence em` : 'Fatura que vence em';
    form.start.max = n || 120;
    const from = card ? form.invoice.value : form.date.value && addMonths(form.date.value.slice(0, 7), s - 1);
    const p = $('.plan-sum', form);
    if (!on || !(n >= 2 && n <= 120) || s > n || !from) { p.textContent = ''; return; }
    const each = form.each.value ? v : Math.floor(v / n);
    const where = card ? 'na fatura de' : 'em';
    const left = n - s + 1;
    p.innerHTML = `${v > 0 ? `<b>${n}x de ${money(each)}</b>. ` : ''}${left === 1 ? `Falta só a última, ${where} <b>${mYear(from)}</b>.` : `${s > 1 ? `Da parcela ${s} à ${n}, faltam ${left}${v > 0 ? ` (${money(each * left)})` : ''}. A próxima cai` : 'A primeira cai'} ${where} ${mYear(from)} e a última, ${where} <b>${mYear(addMonths(from, left - 1))}</b>.`}`;
  }
  syncCard(!t && !filled);
  form.source.addEventListener('change', () => syncCard(true));
  linkCredit(form);
  form.date.addEventListener('change', () => syncCard(true));
  if (!t) {
    // Sem data informada pela pessoa, recua a data para a parcela escolhida cair no mês atual.
    const shiftDate = () => { if (!form.dataset.own) form.date.value = dateIn(addMonths(x.date.slice(0, 7), 1 - start()), Number(x.date.slice(8))); };
    form.date.addEventListener('change', () => { form.dataset.own = '1'; });
    form.addEventListener('input', (e) => {
      if (e.target.name === 'start') {
        shiftDate();
        syncCard(true);
      } else syncPlan();
    });
    form.addEventListener('change', (e) => { if (e.target.name === 'plan') { shiftDate(); syncCard(true); } else syncPlan(); });
  }
}
// Guarda e devolve o que foi digitado em uma compra, para levar da simulação ao lançamento.
const BUY_FIELDS = ['description', 'amount', 'date', 'category_id', 'source', 'method', 'invoice', 'bucket', 'plan', 'parcels', 'each', 'start'];
const readBuy = (form) => ({ values: BUY_FIELDS.map((k) => [k, form[k].value]), bucket: form.dataset.bucket, own: form.dataset.own });
function fillBuy(form, buy) {
  for (const [k, v] of buy.values) { form[k].value = v; if (form[k].selectedIndex === -1) form[k].selectedIndex = 0; }
  if (buy.bucket) form.dataset.bucket = buy.bucket;
  if (buy.own) form.dataset.own = buy.own;
}
function txForm(t, cardId, draft) {
  const own = new Set(draft ? ['category_id', 'bucket', 'source', 'method'] : cardId ? ['source'] : []);
  const day = cardId || month === S.today.slice(0, 7) ? S.today : `${month}-01`;
  const x = t || { kind: 'gasto', date: day, method: 'Pix', paid: day <= S.today, card_id: cardId, account_id: cardId ? null : S.accounts[0]?.id };
  const save = (f) => {
    const b = { ...common(f), date: f.date, paid: !!f.paid, invoice: f.invoice || null };
    if (t) return api('PUT', `tx/${t.id}`, b);
    // Lançada, a compra já conta nos meses: a simulação recomeça.
    return api('POST', 'tx', f.plan === 'parcelado' ? { ...b, parcels: Number(f.parcels), start: Number(f.start), each: f.each === '1' } : b).then(() => { if (draft) sim = null; });
  };
  const date = field('<span class="datel">Data</span>', input('date', x.date, `type="date" ${req('Informe a data.')}`));
  const paid = `<label class="check" style="align-self:end;padding:8px 0"><input type="checkbox" name="paid" ${x.paid ? 'checked' : ''}>Já foi pago ou recebido</label>`;
  const form = openForm({
    title: t ? 'Editar lançamento' : cardId ? `Compra no ${esc(cardOf(cardId).name)}` : 'Novo lançamento',
    done: (f) => (sourceOf(f.source).card_id && f.invoice ? `Lançamento salvo na fatura de ${mYear(f.invoice)}.` : 'Lançamento salvo.'),
    body: kindPick(x.kind) + field('Valor (R$)', amount(x.amount), t ? '' : 'wide') + (t ? date : '')
      + field('Descrição', input('description', x.description, `maxlength="120" autocomplete="off" ${req('Dê um nome, como Supermercado.')}`), 'wide')
      + (t ? '' : '<div class="wide sugs" id="sugs" role="group" aria-label="Usar um lançamento parecido" hidden></div>')
      + (t ? payFields(x, t) + paid : `${mainFields(x)}${planFields()}<details class="wide opts"><summary><b>Mais opções</b><span class="now"></span></summary><div>${date}${moreFields(x)}${paid}</div></details><div class="wide effect" id="effect" aria-live="polite" hidden></div>`),
    save,
    buttons: t ? [{ label: 'Excluir', danger: true, undo: undoDelete, done: `${t.description}: excluído.`, run: () => api('DELETE', `tx/${t.id}`) },
      ...(t.parcels && t.parcel < t.parcels ? [{ label: 'Excluir esta e as próximas', danger: true, undo: undoDelete, done: 'Parcelas excluídas.', run: () => api('DELETE', `tx/${t.id}`, { following: true }) }] : [])]
      : [{ label: 'Salvar e lançar outro', run: (f) => save(f), keep: (el) => { el.amount.value = ''; el.description.value = ''; $('#sugs', el).hidden = true; own.delete('category_id'); own.delete('bucket'); delete el.dataset.bucket; syncBucket(el); if (Number(el.start.value) > 1) { el.date.value = x.date; delete el.dataset.own; } el.plan.value = 'vista'; el.parcels.value = 2; el.start.value = 1; el.plan[0].dispatchEvent(new Event('change', { bubbles: true })); el.amount.focus(); } }],
  });
  if (x.bucket) form.dataset.bucket = '1';
  if (draft) { fillBuy(form, draft); form.paid.checked = form.date.value <= S.today; }
  linkPay(form, x, t, !!draft);
  if (!t) { suggest(form, own); linkEffect(form); }
  let touched = !!t;
  form.paid.addEventListener('change', () => { touched = true; });
  form.date.addEventListener('change', () => { if (!touched) form.paid.checked = form.date.value <= S.today; });
  if (!t) linkMore(form);
}

function recurringForm(r) {
  const debt = r && S.debts.find((d) => d.recurring_id === r.id);
  const x = r || { kind: 'gasto', method: 'Boleto', day: 5, start_month: month, account_id: S.accounts[0]?.id };
  const form = openForm({
    title: r ? 'Editar fixo' : 'Novo fixo', done: 'Fixo salvo.',
    body: (debt ? `<p class="wide muted small">Este é o pagamento da dívida ${esc(debt.name)}. Ao marcar como pago, ela diminui.</p>` : '') + kindPick(x.kind) + field('Descrição', input('description', x.description, `maxlength="120" autocomplete="off" ${req('Dê um nome, como Supermercado.')}`), 'wide')
      + field('Valor por mês (R$)', amount(x.amount)) + field('Quando cai', `<select name="rule">${option('fixo', 'Dia fixo do mês', !x.business_day)}${option('util', 'Dia útil do mês', !!x.business_day)}</select>`)
      + field('<span id="dlabel">Dia do mês</span>', input('day', x.day, `type="number" inputmode="numeric" min="1" max="31" ${req('Informe o dia.')}`))
      + field('Categoria', `<select name="category_id">${catOptions(x.kind, x.category_id)}</select>`) + field('Conta ou cartão', sourcePick(x)) + methodField(x.method) + bucketPick(x)
      + field('Primeiro mês', input('start_month', x.start_month, `type="month" ${req('Escolha o mês.')}`)) + field('Último mês (opcional)', input('end_month', x.end_month, 'type="month"'))
      + '<p class="muted small wide" id="dates" aria-live="polite" hidden></p>'
      + (r ? '<p class="muted small wide">A mudança vale para os lançamentos em aberto deste mês em diante. O que já foi pago não muda.</p>' : ''),
    save: (f) => api(r ? 'PUT' : 'POST', r ? `recurring/${r.id}` : 'recurring', { ...common(f), day: Number(f.day), business_day: f.rule === 'util' ? Number(f.day) : null, start_month: f.start_month, end_month: f.end_month || null }),
    buttons: r ? [{ label: 'Excluir', danger: true, done: 'Excluído.', run: () => api('DELETE', `recurring/${r.id}`) }] : [],
  });
  if (x.bucket) form.dataset.bucket = '1';
  linkCredit(form);
  // Mostra as datas calculadas para a pessoa conferir antes de salvar.
  let asked = 0;
  const syncDay = async () => {
    const util = form.rule.value === 'util', n = ++asked, p = $('#dates', form);
    $('#dlabel', form).textContent = util ? 'Qual dia útil (1 = primeiro)' : 'Dia do mês';
    form.day.max = util ? 15 : 31;
    const ok = util && form.start_month.value && form.day.value && form.day.validity.valid;
    if (!ok) { p.hidden = true; return; }
    try {
      const dates = await api('GET', `business-days?from=${form.start_month.value}&n=${form.day.value}`);
      if (n === asked) { p.textContent = `Primeiras datas: ${dates.map(dShort).join(', ')}. Pula fins de semana, feriados nacionais, Carnaval e Corpus Christi.`; p.hidden = false; }
    } catch { p.hidden = true; }
  };
  form.rule.addEventListener('change', () => { form.day.value = form.rule.value === 'util' ? 1 : 5; syncDay(); });
  form.day.addEventListener('input', syncDay);
  form.start_month.addEventListener('change', syncDay);
  syncDay();
}

// ---------- regra e salário ----------
const RULE_TEXT = { '50-30-20': 'A mais usada', '60-30-10': 'Mais leve, para começar' };
const splitStrip = (parts) => `<span class="strip3" aria-hidden="true">${parts.map((p, i) => `<i style="flex:${p};--c:var(--k${i + 1})"></i>`).join('')}</span>`;
const ruleCard = (k, on, title, tag, rest) => `<label><input type="radio" name="split" value="${k}" ${on ? 'checked' : ''}><span class="grow"><span class="row"><b>${title}</b><span class="muted small">${tag}</span></span>${rest}</span></label>`;
const ruleCards = (on) => `<div class="rules" role="radiogroup" aria-label="Divisão">${Object.entries(SPLITS).map(([k, p]) => ruleCard(k, k === on, k, RULE_TEXT[k], `${splitStrip(p)}<span class="muted small">${p[0]}% essenciais, ${p[1]}% pessoais, ${p[2]}% guardar</span>`)).join('')}${ownRule(on)}${ruleCard('nenhum', on === 'nenhum', 'Nenhum', 'Sem limites', '<span class="muted small">Só acompanhe seus gastos, sem aviso de limite.</span>')}</div>`;
function ownRule(on) {
  const mine = on !== 'nenhum' && !SPLITS[on], parts = on === 'nenhum' ? [50, 30, 20] : on.split('-');
  const part = (i, label) => field(`${label} (%)`, input(`p${i}`, parts[i], `type="number" inputmode="numeric" min="0" max="100" data-part ${req('Informe.')}`));
  return `<div class="own">${ruleCard('outra', mine, 'Personalizado', 'Do seu jeito', '<span class="muted small">Você escolhe quanto vai para cada parte.</span>')}<div class="own-parts" ${mine ? '' : 'hidden'}>${part(0, 'Essenciais')}${part(1, 'Pessoais')}${part(2, 'Guardar')}<p class="small muted" aria-live="polite">Soma 100%. Está certo.</p></div></div>`;
}
function ownSum(box) {
  const total = [...box.querySelectorAll('[data-part]')].reduce((a, x) => a + (Number(x.value) || 0), 0), p = $('[aria-live]', box);
  p.textContent = total === 100 ? 'Soma 100%. Está certo.' : `Soma ${total}%. ${total < 100 ? `Faltam ${100 - total}%` : `Passou ${total - 100}%`}.`;
  p.className = `small ${total === 100 ? 'muted' : 'late'}`;
}
function saveSplit(f) {
  const k = f.split === 'outra' ? [f.p0, f.p1, f.p2].map(Number).join('-') : f.split;
  if (!validSplit(k)) throw new Error('As três partes precisam somar 100%.');
  localStorage.setItem('gastos-divisao', k);
}
function ruleForm() {
  openForm({ title: 'Como dividir seu dinheiro', done: 'Divisão salva.', body: `<div class="wide">${ruleCards(splitName())}</div>`, save: async (f) => saveSplit(f) });
}
const salaryFields = (r) => field('Quanto você recebe por mês, já com os descontos (R$)', amount(r?.amount), 'wide')
  + field('Quando cai', `<select name="rule">${option('util', 'Dia útil', !r || !!r.business_day)}${option('fixo', 'Dia fixo do mês', !!r && !r.business_day)}</select>`)
  + field('Qual dia', input('day', r ? r.business_day || r.day : 5, `type="number" inputmode="numeric" min="1" max="${r && !r.business_day ? 31 : 15}" ${req('Informe o dia.')}`));
// O dia útil só vai até o 15º.
const salaryDay = (form) => form.rule.addEventListener('change', () => { form.day.max = form.rule.value === 'util' ? 15 : 31; if (Number(form.day.value) > form.day.max) form.day.value = 5; showError(form.day); });
function saveSalary(f, r) {
  const x = r || { kind: 'entrada', description: 'Salário', method: 'Transferência', category_id: S.categories.find((c) => c.kind === 'entrada' && c.name === 'Salário')?.id ?? null, account_id: S.accounts[0]?.id ?? null, card_id: null, start_month: S.today.slice(0, 7), end_month: null };
  const { id, ...rest } = x;
  return api(r ? 'PUT' : 'POST', r ? `recurring/${id}` : 'recurring', { ...rest, amount: cents(f.amount), day: Number(f.day), business_day: f.rule === 'util' ? Number(f.day) : null });
}
function salaryForm() { salaryDay(openForm({ title: 'Seu salário', done: 'Salário salvo.', body: salaryFields(), save: (f) => saveSalary(f) })); }

function accountForm(a) {
  openForm({
    title: a ? 'Editar conta' : 'Nova conta', done: 'Conta salva.',
    body: field('Nome do banco ou da conta', input('name', a?.name, `maxlength="40" placeholder="Banco do salário" autocomplete="off" ${req('Dê um nome à conta.')}`), 'wide')
      + field('Saldo de hoje (R$)', input('balance', a ? plainMoney.format(a.balance / 100) : '', 'placeholder="0,00" autocomplete="off" data-balance="1"'), 'wide')
      + (!a && !S.accounts.length && S.unassigned ? `<label class="check wide"><input type="checkbox" name="adopt" checked>Usar nos lançamentos em aberto e fixos já cadastrados</label>` : '')
      + (a ? '<p class="muted small wide">Se o saldo não bater com o do banco, corrija aqui. Ao excluir a conta, os lançamentos continuam no histórico.</p>' : ''),
    save: (f) => api(a ? 'PUT' : 'POST', a ? `accounts/${a.id}` : 'accounts', { name: f.name, balance: parseBalance(f.balance.trim() || '0'), adopt: !!f.adopt }),
    buttons: a ? [{ label: 'Excluir', danger: true, done: 'Excluído.', run: () => api('DELETE', `accounts/${a.id}`) }] : [],
  });
}
function transferForm() {
  openForm({
    title: 'Transferir entre contas', submit: 'Registrar', done: 'Saldos atualizados.',
    body: field('De', accountPick(S.accounts[0].id, 'from')) + field('Para', accountPick(S.accounts[1].id, 'to')) + field('Valor (R$)', amount(), 'wide')
      + '<p class="muted small wide">Só atualiza os saldos aqui no sistema. A transferência de verdade você faz no banco.</p>',
    save: (f) => {
      if (!f.from || !f.to) throw new Error('Escolha as duas contas.');
      return api('POST', `accounts/${f.from}/transfer`, { to: Number(f.to), amount: cents(f.amount) });
    },
  });
}
function cardForm(c) {
  openForm({
    title: c ? 'Editar cartão' : 'Novo cartão', done: 'Cartão salvo.',
    body: field('Nome do cartão', input('name', c?.name, `maxlength="40" placeholder="Visa do dia a dia" autocomplete="off" ${req('Dê um nome ao cartão.')}`), 'wide')
      + field('Dia do fechamento', input('closing_day', c?.closing_day, `type="number" inputmode="numeric" min="1" max="31" ${req('Informe o dia.')}`)) + field('Dia do vencimento', input('due_day', c?.due_day, `type="number" inputmode="numeric" min="1" max="31" ${req('Informe o dia.')}`))
      + field('Limite (R$, opcional)', amount(c?.credit_limit, 'credit_limit', 'opt')) + field('Conta que paga a fatura', accountPick(c ? c.account_id : S.accounts[0]?.id))
      + (c ? '<p class="muted small wide">Mudar os dias vale para as próximas compras. Ao excluir o cartão, as compras continuam no histórico.</p>' : ''),
    save: (f) => api(c ? 'PUT' : 'POST', c ? `cards/${c.id}` : 'cards', {
      name: f.name, closing_day: Number(f.closing_day), due_day: Number(f.due_day), account_id: f.account_id ? Number(f.account_id) : null,
      credit_limit: f.credit_limit.trim() ? cents(f.credit_limit, 'Informe o limite, por exemplo 3.000,00, ou deixe em branco.') : null,
    }),
    buttons: c ? [{ label: 'Excluir', danger: true, done: 'Excluído.', run: () => api('DELETE', `cards/${c.id}`) }] : [],
  });
}
function payForm(c, m) {
  openForm({
    title: `Pagar fatura de ${mName(m)}`, submit: 'Marcar como paga', done: 'Fatura paga.',
    body: `<p class="wide">${esc(c.name)}: <b>${money(invoice(c.id, m).open)}</b></p>` + field('Descontar da conta', accountPick(c.account_id), 'wide')
      + '<p class="muted small wide">Isto só registra o pagamento aqui. A fatura de verdade você paga no banco.</p>',
    save: (f) => api('POST', `cards/${c.id}/pay`, { month: m, account_id: f.account_id ? Number(f.account_id) : null }),
  });
}
function unpayForm(c) {
  openForm({ title: `Reabrir fatura de ${mName(month)}`, submit: 'Reabrir fatura', done: 'Fatura reaberta.', body: '<p class="wide">As compras voltam a ficar em aberto e o valor volta para o saldo da conta.</p>', save: () => api('POST', `cards/${c.id}/unpay`, { month }) });
}

function categoryForm(c) {
  const form = openForm({
    title: c ? 'Editar categoria' : 'Nova categoria', done: 'Categoria salva.',
    body: (c ? '' : kindPick('gasto')) + field('Nome', input('name', c?.name, `maxlength="40" autocomplete="off" ${req('Dê um nome à categoria.')}`), 'wide')
      + (c?.kind === 'entrada' ? '' : field('Limite de gasto por mês (R$, opcional)', amount(c?.budget, 'budget', 'opt'), 'wide spend')
        + field('Tipo de gasto', `<select name="bucket">${Object.entries(GROUPS).map(([k, x]) => option(k, x[0], k === groupOf(c))).join('')}</select>`, 'wide spend') + '<p class="wide muted small spend">Essencial: moradia, comida e contas. Pessoal: lazer, restaurantes e compras. Guardar: reserva e metas.</p>'),
    save: (f) => {
      const kind = c?.kind || f.kind;
      const budget = kind === 'gasto' && f.budget?.trim() ? cents(f.budget, 'Informe o limite, por exemplo 800,00, ou deixe em branco.') : null;
      return api(c ? 'PUT' : 'POST', c ? `categories/${c.id}` : 'categories', { name: f.name, kind, budget, bucket: kind === 'gasto' ? f.bucket : null });
    },
    buttons: c ? [{ label: 'Excluir', danger: true, done: 'Excluído.', run: () => api('DELETE', `categories/${c.id}`) }] : [],
  });
  // Limite e tipo só valem para gastos.
  if (!c) form.addEventListener('change', () => { form.querySelectorAll('.spend').forEach((x) => { x.hidden = form.kind.value === 'entrada'; }); });
}

function reserveForm(g) {
  // Sugere o maior valor entre os gastos fixos e os gastos do mês aberto.
  const now = S.today.slice(0, 7);
  const fixed = sum(S.recurring.filter((r) => r.kind === 'gasto' && (!r.end_month || r.end_month >= now)));
  const guess = Math.max(fixed, sum(S.tx.filter((t) => t.kind === 'gasto')));
  const n = g?.reserve_months || 6;
  const form = openForm({
    title: g ? 'Editar reserva de emergência' : 'Reserva de emergência', done: 'Reserva salva.',
    body: field('Quanto você precisa para viver um mês (R$)', amount(g?.monthly_cost || guess, 'monthly_cost'), 'wide')
      + `<p class="muted small wide" style="margin-top:-8px">${!g && guess ? `Sugestão pelos seus gastos ${guess === fixed ? 'fixos' : `de ${mName(month)}`}. ` : ''}Conte só o essencial: moradia, comida, contas, transporte e saúde.</p>`
      + field('Meses de proteção', `<select name="reserve_months">${[...new Set([1, 3, 6, 9, 12, 18, 24, n])].sort((a, b) => a - b).map((x) => option(x, x === 1 ? '1 mês' : `${x} meses`, x === n)).join('')}</select>`)
      + field('Prazo (opcional)', input('deadline', g?.deadline, 'type="month"'))
      + (g ? '' : field('Quanto já tem guardado (R$, opcional)', amount(0, 'saved', 'opt'), 'wide'))
      + '<p class="wide" aria-live="polite" id="rtotal"></p>',
    save: (f) => api(g ? 'PUT' : 'POST', g ? `goals/${g.id}` : 'goals', { reserve_months: Number(f.reserve_months), monthly_cost: cents(f.monthly_cost), deadline: f.deadline || null, ...(g ? {} : { saved: f.saved.trim() ? cents(f.saved) : 0 }) }),
    buttons: g ? [{ label: 'Excluir', danger: true, done: 'Reserva excluída.', run: () => api('DELETE', `goals/${g.id}`) }] : [],
  });
  const total = () => { const c = parseMoney(form.monthly_cost.value); $('#rtotal', form).innerHTML = c > 0 ? `Sua reserva ideal: <b>${money(c * Number(form.reserve_months.value))}</b>` : ''; };
  form.addEventListener('input', total); total();
}
function goalForm(g) {
  if (g?.reserve_months) { reserveForm(g); return; }
  openForm({
    title: g ? 'Editar meta' : 'Nova meta', done: 'Meta salva.',
    body: field('Nome', input('name', g?.name, `maxlength="120" placeholder="Viagem de férias" autocomplete="off" ${req('Dê um nome à meta.')}`), 'wide')
      + field('Quanto quer juntar (R$)', amount(g?.target, 'target')) + field('Prazo (opcional)', input('deadline', g?.deadline, 'type="month"')),
    save: (f) => api(g ? 'PUT' : 'POST', g ? `goals/${g.id}` : 'goals', { name: f.name, target: cents(f.target), deadline: f.deadline || null }),
    buttons: g ? [{ label: 'Excluir', danger: true, done: 'Excluído.', run: () => api('DELETE', `goals/${g.id}`) }] : [],
  });
}
function moveForm(g, value) {
  const move = (sign) => (f) => api('POST', `goals/${g.id}/move`, { delta: sign * cents(f.amount) });
  openForm({ title: esc(g.name), submit: 'Guardar', body: field(`Valor (R$). Você já tem ${money(g.saved)}`, amount(value), 'wide'), save: move(1), buttons: [{ label: 'Retirar', run: move(-1) }], done: 'Meta atualizada.' });
}

const ACTS = {
  plan: () => { txForm(null, Number(planFilter.match(/^c(\d+)/)?.[1]) || S.cards[0]?.id); $('#dialog form').plan[1].click(); },
  tour, newsGo: (d) => { $('#dialog').close(); NEWS_GO[d.to]().run(); }, privacy: privacyForm, install: () => { $('#menu').close(); installForm(null, true); }, news: () => newsForm(), update: () => location.reload(), installNow: () => guard(installNow()), tx: () => txForm(), reserve: () => reserveForm(),
  csv: () => { const y = month.slice(0, 4); guard(api('GET', `export.csv?year=${y}`).then((t) => download(`gastos-${y}.csv`, 'text/csv;charset=utf-8', t))); },
  snooze: () => { localStorage.setItem('gastos-adiar', String(Date.now() + 7 * 864e5)); render(); },
  filters: () => { const box = $('.filters'); filter.open = box.classList.toggle('open'); $('[data-act=filters]').setAttribute('aria-expanded', filter.open); },
  clear: () => { Object.assign(filter, { q: '', cat: '', kind: '' }); render(); },
  skipStep: () => { localStorage.setItem('gastos-pulei', JSON.stringify([...skipped(), nextStep()[1]])); render(); },
  debt: () => debtForm(), editDebt: (d) => debtForm(debtById(d.id)), fixDebt: (d) => fixDebtForm(debtById(d.id)), closeDebt: (d) => closeDebtForm(debtById(d.id)), usePlan, useSpare: () => { $('#plan').extra.value = moneyInput(spare()); $('#plan').oninput(); },
  simTry, simClear: () => { sim = null; render(); $('#sim').amount.focus(); }, simLaunch: () => txForm(null, null, readBuy($('#sim'))),
  menu: openMenu, closeMenu: () => $('#menu').close(),
  closing: (d) => guard(closingForm(d.closed)), skipClosing: (d) => { localStorage.setItem('gastos-fechou', d.closed); render(); },
  keepLeft: (d) => { $('#dialog').close(); moveForm(S.goals.find((g) => g.id === Number(d.goal)), Number(d.cents)); },
  rule: () => ruleForm(), salary: () => salaryForm(),
  account: () => accountForm(), card: () => cardForm(), transfer: transferForm,
  recurring: () => recurringForm(), category: () => categoryForm(), goal: () => goalForm(),
  backup: () => backupForm(),
  restore: () => {
    let f = $('#file');
    if (!f) { f = document.createElement('input'); f.type = 'file'; f.id = 'file'; f.accept = '.json,application/json'; f.hidden = true; document.body.append(f); }
    f.click();
  },
};
function goMonth(m) { if (m < '2000-01' || m > '2099-12') return; month = m; writeUrl(); guard(load()); }
function goTab(t) { tab = t; writeUrl(); render(); scrollTo(0, 0); $('#title').focus({ preventScroll: true }); }
async function setPaid(id, paid) {
  const t = [...S.tx, ...S.late].find((x) => x.id === id);
  await api('POST', `tx/${id}/paid`, { paid });
  await load();
  const word = t.kind === 'entrada' ? 'recebido' : 'pago';
  toast(`${t.description}: ${paid ? `marcado como ${word}` : 'em aberto de novo'}.`, { label: 'Desfazer', run: () => api('POST', `tx/${id}/paid`, { paid: !paid }).then(load) });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-pick],[data-goto],[data-drop],[data-paid],[data-tab],[data-month],[data-act],[data-cat],[data-move],[data-pay],[data-unpay],[data-buy],[data-edit-account],[data-edit-card],[data-edit-tx],[data-edit-recurring],[data-edit-category],[data-edit-goal]');
  if (!el || !S) return;
  const d = el.dataset;
  const find = (list, id) => S[list].find((x) => x.id === Number(id));
  if (d.pick) {
    catPick = d.pick;
    document.querySelectorAll('#map button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pick === catPick));
    $('#pick').innerHTML = pickDetail(sum(S.tx.filter((t) => t.kind === 'gasto')));
    if (innerWidth <= 1020) $('#pick').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return;
  }
  if (d.goto) { hideTip(); const p = el.closest('.plan-row'); tab = p && !S.installments.find((x) => x.group_id === p.dataset.plan).card_id ? 'lancamentos' : 'contas'; goMonth(d.goto); scrollTo(0, 0); return; }
  if (d.drop) { guard(api('DELETE', `tx/${d.drop}`, { following: true }).then(load).then(() => toast(`${d.name}: parcelas excluídas.`, undoDelete))); return; }
  if (d.paid) { guard(setPaid(Number(d.paid), el.getAttribute('aria-pressed') !== 'true')); return; }
  if (d.tab) { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); $('#menu').close(); goTab(d.tab); }
  else if (d.month) { hideTip(); goMonth(d.month); }
  else if (d.act) ACTS[d.act](d);
  else if (d.cat) { Object.assign(filter, { q: '', kind: 'gasto', cat: d.cat }); goTab('lancamentos'); }
  else if (d.move) moveForm(find('goals', d.move));
  else if (d.pay) payForm(find('cards', d.pay), d.invoice);
  else if (d.unpay) unpayForm(find('cards', d.unpay));
  else if (d.buy) txForm(null, Number(d.buy));
  else if (d.editAccount) accountForm(find('accounts', d.editAccount));
  else if (d.editCard) cardForm(find('cards', d.editCard));
  else if (d.editTx) txForm(find('tx', d.editTx));
  else if (d.editRecurring) recurringForm(find('recurring', d.editRecurring));
  else if (d.editCategory) categoryForm(find('categories', d.editCategory));
  else if (d.editGoal) goalForm(find('goals', d.editGoal));
});
document.addEventListener('input', (e) => { if ('part' in e.target.dataset) ownSum(e.target.closest('.own-parts')); });
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'split') { const own = $('.own-parts', t.form); own.hidden = t.value !== 'outra'; if (!own.hidden) own.scrollIntoView({ block: 'nearest' }); }
  if (t.id === 'pfilter') { planFilter = t.value; render(); $('#pfilter')?.focus(); }
  if (t.id === 'fkind') { filter.kind = t.value; drawTx(); }
  if (t.id === 'fcat') { filter.cat = t.value; drawTx(); }
  if ('tema' in t.dataset) Tema.set(t.value);
  if (t.id === 'file' && t.files[0]) { const file = t.files[0]; t.value = ''; guard(restoreForm(file)); }
  if (t.name === 'os') t.closest('.install').querySelectorAll('[data-os]').forEach((x) => { x.hidden = x.dataset.os !== t.value; });
});
document.addEventListener('input', (e) => { if (e.target.id === 'q') { filter.q = e.target.value; drawTx(); } });

document.addEventListener('toggle', (e) => { const id = e.target.dataset?.plan; if (id) openedPlans[e.target.open ? 'add' : 'delete'](id); }, true);

const hideTip = () => { $('#tip').hidden = true; };
function showTip(el, x, y) {
  const t = $('#tip'); t.textContent = el.dataset.tip; t.hidden = false;
  t.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - t.offsetWidth - 8))}px`;
  t.style.top = `${Math.max(8, y - t.offsetHeight - 10)}px`;
}
document.addEventListener('pointermove', (e) => { const el = e.target.closest?.('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else hideTip(); });
document.addEventListener('focusin', (e) => { if (e.target.dataset?.tip) { const r = e.target.getBoundingClientRect(); showTip(e.target, r.left, r.top + 40); } });
document.addEventListener('focusout', hideTip);
document.addEventListener('keydown', (e) => {
  if (e.target.matches?.('.hit') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hideTip(); goMonth(e.target.dataset.month); }
});
$('#new').innerHTML = `${ic('plus')}<span>Novo<span class="wide-only"> lançamento</span></span>`;
$('#new').setAttribute('aria-label', 'Novo lançamento');
$('#privacy').innerHTML = `${ic('lock')}<span>Não temos acesso aos seus dados financeiros. Eles ficam só neste aparelho.</span><button class="link" data-act="privacy">Entenda</button>`;
$('#theme').innerHTML = themePick('tema', true);
// Tocar fora do menu fecha; ao virar tela larga, a barra lateral assume.
$('#menu').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
matchMedia('(max-width: 860px)').addEventListener('change', () => $('#menu').close());
for (const [id, i] of [['prev', 'left'], ['next', 'right'], ['mprev', 'left'], ['mnext', 'right']]) $(`#${id}`).innerHTML = ic(i);
$('#new').onclick = () => S && (tab === 'parcelas' ? ACTS.plan() : txForm());
$('#mprev').onclick = () => goMonth(addMonths(month, -1));
$('#mnext').onclick = () => goMonth(addMonths(month, 1));
$('#now').onclick = () => goMonth(isoMonth(new Date()));
$('#help').innerHTML = `${ic('help')}<span class="wide-only">Como usar</span>`;
$('#skip').onclick = (e) => { e.preventDefault(); $('#main').focus(); };
// Ao voltar para a aba, mostra o que mudou em outra aba e atualiza o dia de hoje.
addEventListener('visibilitychange', () => { if (!document.hidden && S && !$('#dialog').open) guard(load()); checkVersion(); });
addEventListener('online', checkVersion);
setInterval(checkVersion, 15 * 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
addEventListener('popstate', () => { readUrl(); $('#menu').close(); $('#dialog').close(); guard(load()); });
$('#prev').onclick = () => goMonth(`${Number(month.slice(0, 4)) - 1}${month.slice(4)}`);
$('#next').onclick = () => goMonth(`${Number(month.slice(0, 4)) + 1}${month.slice(4)}`);
addEventListener('resize', () => { if (!S) return; if (tab === 'resumo') drawYear(); if (tab === 'analise') { drawMap(); drawStack(); } });
// Sem mês no endereço, e com o mês atual vazio, abre no próximo se ele já tiver lançamentos.
async function start() {
  const explicit = location.hash.includes('/');
  await load();
  // Guia e novidades só abrem depois da tela de abertura.
  const opened = Abertura.end().then(openings);
  if (explicit || S.tx.length) return opened;
  const now = month;
  month = addMonths(now, 1); await load();
  if (!S.tx.length) { month = now; await load(); }
  return opened;
}
start().catch((e) => { Abertura.end(); $('#main').innerHTML = `<p class="empty">${esc(e.message)}</p>`; });
