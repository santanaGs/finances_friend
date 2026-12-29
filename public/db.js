// Banco de dados e regras, tudo no navegador (IndexedDB). Nada é enviado para servidor nenhum.
// Valores em centavos. O registro guardado tem o mesmo formato do arquivo de cópia de segurança.
const Banco = (() => {
  class Bad extends Error {}
  const Calc = typeof Dividas === 'undefined' ? require('./dividas.js') : Dividas;
  const need = (ok, msg) => { if (!ok) throw new Bad(msg); };

  // ---------- datas ----------
  const pad = (n) => String(n).padStart(2, '0');
  function addMonths(month, n) {
    const [y, m] = month.split('-').map(Number);
    const i = y * 12 + m - 1 + n;
    return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
  }
  // Dia 31 vira o último dia nos meses mais curtos.
  function dateIn(month, day) {
    const [y, m] = month.split('-').map(Number);
    return `${month}-${pad(Math.min(day, new Date(y, m, 0).getDate()))}`;
  }
  // Mês de vencimento da fatura em que uma compra entra. No dia do fechamento ela já vai para a próxima.
  function invoiceMonth(card, date) {
    const m = date.slice(0, 7);
    const closes = date < dateIn(m, card.closing_day) ? m : addMonths(m, 1);
    return card.due_day > card.closing_day ? closes : addMonths(closes, 1);
  }
  // Dias sem expediente bancário no país: feriados nacionais, Carnaval, Sexta-feira Santa e Corpus Christi.
  function holidays(year) {
    const set = new Set(['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25']);
    // Páscoa (algoritmo gregoriano de Meeus).
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    for (const off of [-48, -47, -2, 60]) {
      const d = new Date(year, Math.floor(k / 31) - 1, (k % 31) + 1 + off);
      set.add(`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
    }
    return set;
  }
  function businessDate(month, n) {
    const [y, m] = month.split('-').map(Number);
    const off = holidays(y);
    for (let d = 1; ; d++) {
      const week = new Date(y, m - 1, d).getDay();
      if (week !== 0 && week !== 6 && !off.has(`${pad(m)}-${pad(d)}`) && --n === 0) return `${month}-${pad(d)}`;
    }
  }
  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  // ---------- estrutura ----------
  const isMonth = (v) => typeof v === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(v);
  const isDate = (v) => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && isMonth(v.slice(0, 7)) && Number(v.slice(8)) >= 1 && dateIn(v.slice(0, 7), Number(v.slice(8))) === v;
  const int = (min, max = Number.MAX_SAFE_INTEGER) => (v) => Number.isSafeInteger(v) && v >= min && v <= max;
  const str = (v) => typeof v === 'string';
  const filled = (v) => str(v) && v.length > 0;
  const kind = (v) => v === 'gasto' || v === 'entrada';
  const opt = (f) => (v) => v === null || f(v);
  const id = int(1), signedInt = int(-Number.MAX_SAFE_INTEGER);
  const TABLES = {
    categories: { id, name: filled, kind, budget: opt(int(1)), bucket: opt((v) => ['essencial', 'pessoal', 'guardar'].includes(v)) },
    accounts: { id, name: filled, opening: signedInt },
    cards: { id, name: filled, closing_day: int(1, 31), due_day: int(1, 31), credit_limit: opt(int(1)), account_id: opt(id) },
    recurring: { id, kind, description: str, amount: int(1), category_id: opt(id), method: str, day: int(1, 31), start_month: isMonth, end_month: opt(isMonth), account_id: opt(id), card_id: opt(id), business_day: opt(int(1, 15)), bucket: opt((v) => ['essencial', 'pessoal', 'guardar'].includes(v)) },
    tx: { id, kind, description: str, amount: int(1), date: isDate, category_id: opt(id), method: str, paid: int(0, 1), group_id: opt((v) => str(v) && /^[\w-]+$/.test(v)), parcel: opt(int(1)), parcels: opt(int(1)), recurring_id: opt(id), recurring_month: opt(isMonth), account_id: opt(id), card_id: opt(id), month: isMonth, bucket: opt((v) => ['essencial', 'pessoal', 'guardar'].includes(v)) },
    recurring_gen: { recurring_id: id, month: isMonth },
    goals: { id, name: str, target: int(1), saved: int(0), deadline: opt(isMonth), reserve_months: opt(int(1, 24)), monthly_cost: opt(int(1)) },
    debts: { id, name: filled, kind: (v) => ['rotativo', 'parcelado', 'simples'].includes(v), initial: int(1), balance: int(0), since: isMonth, settled: int(0), rate: int(0, 10000), recurring_id: opt(id) },
  };
  // Dados guardados antes de existirem dívidas continuam valendo.
  const upgrade = (d) => { if (d.debts === undefined) d.debts = []; return d; };
  const REFS = { category_id: 'categories', account_id: 'accounts', card_id: 'cards', recurring_id: 'recurring' };

  function empty() {
    const d = { app: 'gastos', version: 2 };
    for (const t of Object.keys(TABLES)) d[t] = [];
    for (const [k, names] of Object.entries({
      gasto: ['Moradia', 'Contas da casa', 'Mercado', 'Restaurantes e delivery', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Assinaturas', 'Compras', 'Outros'],
      entrada: ['Salário', 'Renda extra', 'Outras entradas'],
    })) for (const name of names) insert(d, 'categories', { name, kind: k, budget: null, bucket: null });
    insert(d, 'categories', { name: 'Reserva', kind: 'gasto', budget: null, bucket: 'guardar' });
    return d;
  }
  // Aceita só o que as telas sabem mostrar: tipos certos, códigos únicos e referências que existem.
  function clean(b) {
    need(b && b.app === 'gastos', 'Este arquivo não é um backup deste sistema.');
    // Cópias feitas antes de existirem contas e cartões continuam valendo.
    if (b.version === 1) b = { ...b, accounts: [], cards: [], tx: Array.isArray(b.tx) ? b.tx.map((t) => ({ ...t, month: String(t?.date).slice(0, 7) })) : null };
    b = upgrade({ ...b });
    need(Object.keys(TABLES).every((t) => Array.isArray(b[t])), 'Este arquivo não é um backup deste sistema.');
    const out = { app: 'gastos', version: 2 };
    const ok = (v) => need(v, 'O backup tem dados inválidos. Nada foi alterado.');
    for (const [t, cols] of Object.entries(TABLES)) {
      out[t] = b[t].map((row) => {
        ok(row && typeof row === 'object');
        return Object.fromEntries(Object.entries(cols).map(([c, valid]) => { const v = row[c] ?? null; ok(valid(v)); return [c, v]; }));
      });
      const key = t === 'recurring_gen' ? (r) => `${r.recurring_id} ${r.month}` : (r) => r.id;
      ok(new Set(out[t].map(key)).size === out[t].length);
    }
    for (const t of Object.keys(TABLES)) for (const [c, target] of Object.entries(REFS)) {
      if (!TABLES[t][c]) continue;
      const ids = new Set(out[target].map((r) => r.id));
      ok(out[t].every((r) => r[c] === null || ids.has(r[c])));
    }
    ok(new Set(out.categories.map((c) => `${c.kind} ${c.name}`)).size === out.categories.length);
    const links = out.debts.filter((x) => x.recurring_id !== null).map((x) => x.recurring_id);
    ok(new Set(links).size === links.length);
    ok(out.goals.filter((g) => g.reserve_months !== null).length <= 1);
    return out;
  }

  function insert(d, table, row) {
    row = { id: d[table].reduce((a, r) => Math.max(a, r.id), 0) + 1, ...row };
    d[table].push(row);
    return row;
  }
  const find = (d, table, key) => { const r = d[table].find((x) => x.id === Number(key)); need(r, 'Registro não encontrado.'); return r; };
  function remove(d, table, key) {
    const { id } = find(d, table, key);
    d[table] = d[table].filter((r) => r.id !== id);
    const col = Object.keys(REFS).find((c) => REFS[c] === table);
    if (!col) return;
    if (table === 'recurring') d.recurring_gen = d.recurring_gen.filter((g) => g.recurring_id !== id);
    for (const t of ['cards', 'recurring', 'tx', 'debts']) for (const r of d[t]) if (r[col] === id) r[col] = null;
  }

  // ---------- validação ----------
  const text = (v, label, max = 120) => {
    need(typeof v === 'string' && v.trim(), `Preencha ${label}.`);
    need(v.trim().length <= max, `O texto de ${label} é longo demais.`);
    return v.trim();
  };
  const cents = (v, label = 'o valor') => { need(int(1, 1e12)(v), `Informe ${label} maior que zero.`); return v; };
  const kindOf = (v) => { need(kind(v), 'Tipo inválido.'); return v; };
  const month = (v) => { need(isMonth(v), 'Mês inválido.'); return v; };
  const date = (v) => { need(isDate(v), 'Data inválida.'); return v; };
  const signed = (v) => { need(int(-1e12, 1e12)(v), 'Informe o saldo, por exemplo 1.500,00.'); return v; };
  const dayOf = (v, label) => { need(int(1, 31)(v), `O dia de ${label} precisa estar entre 1 e 31.`); return v; };
  const ref = (d, table, key) => (key == null ? null : find(d, table, key).id);
  const category = (d, key, k) => {
    if (key == null) return null;
    need(d.categories.find((c) => c.id === Number(key))?.kind === k, 'Categoria inválida.');
    return Number(key);
  };
  function common(d, b) {
    const k = kindOf(b.kind), card = ref(d, 'cards', b.card_id);
    return {
      kind: k, description: text(b.description, 'a descrição'), amount: cents(b.amount), category_id: category(d, b.category_id, k),
      method: card ? 'Crédito' : text(b.method, 'a forma de pagamento', 30), account_id: card ? null : ref(d, 'accounts', b.account_id), card_id: card, bucket: k === 'gasto' ? bucketOf(b) : null,
    };
  }
  function recurringFields(d, b) {
    const start = month(b.start_month), end = b.end_month ? month(b.end_month) : null, nth = b.business_day ?? null;
    need(!end || end >= start, 'O último mês precisa vir depois do primeiro.');
    need(int(1, 31)(b.day), 'O dia precisa estar entre 1 e 31.');
    need(nth === null || int(1, 15)(nth), 'O dia útil precisa estar entre 1 e 15.');
    return { ...common(d, b), day: b.day, start_month: start, end_month: end, business_day: nth };
  }
  const cardFields = (d, b) => ({
    name: text(b.name, 'o nome', 40), closing_day: dayOf(b.closing_day, 'fechamento'), due_day: dayOf(b.due_day, 'vencimento'),
    credit_limit: b.credit_limit == null ? null : cents(b.credit_limit, 'um limite'), account_id: ref(d, 'accounts', b.account_id),
  });
  const bucketOf = (b) => { const v = b.bucket ?? null; need(v === null || ['essencial', 'pessoal', 'guardar'].includes(v), 'Tipo de gasto inválido.'); return v; };
  const budgetOf = (b) => (b.budget == null ? null : cents(b.budget, 'um limite'));
  const uniqueCategory = (d, name, k, self) => need(!d.categories.some((c) => c.name === name && c.kind === k && c.id !== self), 'Já existe uma categoria com esse nome.');
  function goalFields(b) {
    const deadline = b.deadline ? month(b.deadline) : null;
    if (b.reserve_months == null) return { name: text(b.name, 'o nome da meta'), target: cents(b.target, 'um valor de meta'), deadline, reserve_months: null, monthly_cost: null };
    const n = b.reserve_months;
    need(int(1, 24)(n), 'Escolha de 1 a 24 meses de reserva.');
    const cost = cents(b.monthly_cost, 'um custo mensal');
    return { name: 'Reserva de emergência', target: cents(cost * n), deadline, reserve_months: n, monthly_cost: cost };
  }

  // ---------- operações ----------
  const signedAmount = (t) => (t.kind === 'entrada' ? t.amount : -t.amount);
  const moved = (d, key) => d.tx.reduce((a, t) => (t.account_id === key && t.paid ? a + signedAmount(t) : a), 0);
  const by = (...keys) => (a, b) => { for (const k of keys) { if (a[k] < b[k]) return -1; if (a[k] > b[k]) return 1; } return 0; };

  // Cria os lançamentos dos fixos que ainda faltam até o mês indicado. Um excluído à mão não volta.
  function materialize(d, until) {
    const done = new Set(d.recurring_gen.map((g) => `${g.recurring_id} ${g.month}`));
    let added = false;
    for (const r of d.recurring) {
      const card = d.cards.find((c) => c.id === r.card_id);
      const end = r.end_month && r.end_month < until ? r.end_month : until;
      for (let m = r.start_month; m <= end; m = addMonths(m, 1)) {
        if (done.has(`${r.id} ${m}`)) continue;
        added = true;
        d.recurring_gen.push({ recurring_id: r.id, month: m });
        const day = r.business_day ? businessDate(m, r.business_day) : dateIn(m, r.day);
        insert(d, 'tx', {
          kind: r.kind, description: r.description, amount: r.amount, date: day, category_id: r.category_id, method: r.method, paid: 0,
          group_id: null, parcel: null, parcels: null, recurring_id: r.id, recurring_month: m, account_id: r.account_id, card_id: r.card_id, month: card ? invoiceMonth(card, day) : m, bucket: r.bucket,
        });
      }
    }
    return added;
  }
  // Remove as ocorrências em aberto deste mês em diante (o histórico pago fica intacto).
  function clearPending(d, key) {
    const from = today().slice(0, 7);
    const gone = d.tx.filter((t) => t.recurring_id === key && !t.paid && t.recurring_month >= from);
    const ids = new Set(gone.map((t) => t.id)), months = new Set(gone.map((t) => t.recurring_month));
    d.tx = d.tx.filter((t) => !ids.has(t.id));
    d.recurring_gen = d.recurring_gen.filter((g) => g.recurring_id !== key || !months.has(g.month));
  }

  // ---------- dívidas ----------
  function paidBy(d, key) {
    const m = new Map();
    if (key !== null) for (const t of d.tx) if (t.recurring_id === key && t.kind === 'gasto' && t.paid) m.set(t.recurring_month, (m.get(t.recurring_month) || 0) + t.amount);
    return [...m].map(([at, total]) => ({ month: at, total })).sort(by('month'));
  }
  const paidTotal = (d, key) => paidBy(d, key).reduce((a, p) => a + p.total, 0), thisMonth = () => today().slice(0, 7);
  function debtFields(b) {
    need(['rotativo', 'parcelado', 'simples'].includes(b.kind), 'Tipo de dívida inválido.');
    need(int(0, 10000)(b.rate), 'Os juros precisam estar entre 0% e 100% ao mês.');
    return { name: text(b.name, 'o nome da dívida', 40), kind: b.kind, balance: cents(b.balance, 'quanto você deve'), rate: b.rate };
  }
  // Usa um gasto fixo que já existe ou cria um para o pagamento.
  function debtPayment(d, b, name, self = 0) {
    if (b.fixed) return insert(d, 'recurring', recurringFields(d, { ...b.fixed, kind: 'gasto', description: name })).id;
    if (b.recurring_id == null) return null;
    const r = find(d, 'recurring', b.recurring_id);
    need(r.kind === 'gasto', 'Escolha um gasto fixo, não uma entrada.');
    need(!d.debts.some((x) => x.recurring_id === r.id && x.id !== self), 'Este gasto fixo já paga outra dívida.');
    if (b.amount != null && cents(b.amount) !== r.amount) { r.amount = b.amount; clearPending(d, r.id); }
    return r.id;
  }
  // Antes de excluir o fixo, a dívida guarda o saldo de hoje: os pagamentos feitos deixam de estar ligados a ela.
  function releaseDebt(d, key) {
    const x = d.debts.find((y) => y.recurring_id === key);
    if (x) Object.assign(x, { balance: Calc.owed({ ...x, paid: paidBy(d, key) }, thisMonth()), since: thisMonth(), settled: 0, recurring_id: null });
  }

  // Compras parceladas, cada uma com o cronograma completo. n e rest contam só o que está em aberto.
  function installments(d) {
    const groups = new Map();
    for (const t of d.tx.filter((x) => x.group_id !== null).sort(by('parcel', 'id'))) groups.set(t.group_id, [...(groups.get(t.group_id) || []), t]);
    return [...groups.values()].map((ts) => {
      const open = ts.filter((t) => !t.paid);
      const t = open[0] || ts[ts.length - 1];
      return {
        group_id: t.group_id, kind: t.kind, description: t.description, card_id: t.card_id, account_id: t.account_id, category_id: t.category_id,
        parcels: t.parcels, amount: t.amount, next: t.parcel, next_month: t.month, end: ts.map((x) => x.month).sort().pop(),
        n: open.length, rest: open.reduce((a, x) => a + x.amount, 0),
        items: ts.map(({ id: key, parcel, month: m, amount, paid }) => ({ id: key, parcel, month: m, amount, paid })),
      };
    }).sort((a, b) => a.end.localeCompare(b.end) || b.amount - a.amount);
  }

  // O uso mais recente de cada descrição, para sugerir ao lançar. Os fixos ficam de fora: já aparecem sozinhos.
  function recent(rows) {
    const seen = new Map();
    for (const t of rows) {
      if (t.recurring_id !== null) continue;
      const k = `${t.kind} ${t.description.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}`;
      if (!seen.has(k)) seen.set(k, { kind: t.kind, description: t.description, category_id: t.category_id, bucket: t.bucket, method: t.method, account_id: t.account_id, card_id: t.card_id });
      if (seen.size === 200) break;
    }
    return [...seen.values()];
  }
  function state(d, m) {
    const year = m.slice(0, 4), now = today(), before = addMonths(`${year}-01`, -1);
    const months = Array.from({ length: 12 }, (_, i) => ({ month: `${year}-${pad(i + 1)}`, entrada: 0, gasto: 0 }));
    const invoices = new Map(), cats = new Map(), groups = new Map(), used = new Map();
    for (const t of d.tx) {
      if (t.month.slice(0, 4) === year) months[Number(t.month.slice(5)) - 1][t.kind] += t.amount;
      if (t.kind === 'gasto' && t.month >= before && t.month <= `${year}-12`) {
        const k = `${t.month} ${t.category_id}`;
        if (!cats.has(k)) cats.set(k, { month: t.month, category_id: t.category_id, total: 0 });
        cats.get(k).total += t.amount;
        const g = `${k} ${t.bucket}`;
        if (t.month.slice(0, 4) === year) groups.set(g, { month: t.month, category_id: t.category_id, bucket: t.bucket, total: (groups.get(g)?.total || 0) + t.amount });
      }
      if (t.card_id === null) continue;
      const k = `${t.card_id} ${t.month}`, v = 0 - signedAmount(t);
      if (!invoices.has(k)) invoices.set(k, { card_id: t.card_id, month: t.month, total: 0, open: 0, pending: 0 });
      const i = invoices.get(k);
      i.total += v;
      if (t.paid) continue;
      i.open += v; i.pending++;
      // Fixos futuros ainda não ocupam o limite do cartão; parcelas futuras, sim.
      if (t.recurring_id === null || t.date <= now) used.set(t.card_id, (used.get(t.card_id) || 0) + v);
    }
    return {
      month: m, today: now, months,
      tx: d.tx.filter((t) => t.month === m).sort(by('date', 'id')).reverse(),
      late: d.tx.filter((t) => t.kind === 'gasto' && !t.paid && t.card_id === null && t.date < now).sort(by('date', 'id')),
      categories: [...d.categories].sort(by('id')),
      accounts: [...d.accounts].sort(by('id')).map((a) => ({ ...a, balance: a.opening + moved(d, a.id) })),
      cards: [...d.cards].sort(by('id')).map((c) => ({ ...c, used: used.get(c.id) || 0 })),
      invoices: [...invoices.values()].sort(by('month', 'card_id')),
      // Gasto por categoria em cada mês do ano, mais o dezembro anterior para comparar com janeiro.
      byCategory: [...cats.values()].sort(by('month', 'category_id')),
      // O mesmo gasto separado também pelo tipo escolhido no lançamento, para os limites do salário.
      byGroup: [...groups.values()].sort(by('month', 'category_id', 'bucket')),
      installments: installments(d),
      recent: recent([...d.tx].sort(by('id')).reverse()),
      unassigned: d.tx.filter((t) => !t.paid && t.account_id === null && t.card_id === null).length,
      recurring: [...d.recurring].sort(by('kind', 'day', 'id')),
      goals: [...d.goals].sort(by('id')),
      debts: [...d.debts].sort(by('id')).map((x) => ({ ...x, paid: paidBy(d, x.recurring_id) })),
    };
  }

  const invoiceOf = (d, b, card, day) => (!card ? day.slice(0, 7) : b.invoice ? month(b.invoice) : invoiceMonth(find(d, 'cards', card), day));
  function createTx(d, b) {
    const base = common(d, b), day = date(b.date), card = base.card_id, amount = base.amount;
    // Compra já em andamento: só cria da parcela "start" em diante. A data é sempre a da compra.
    const n = b.parcels ?? 1, start = b.start ?? 1;
    need(int(1, 120)(n), 'Use de 1 a 120 parcelas.');
    need(int(1, n)(start), 'A parcela inicial não pode passar do total de parcelas.');
    need(b.each || amount >= n, 'Valor baixo demais para tantas parcelas.');
    // b.invoice é a fatura da parcela "start"; sem ela, calcula pela data da compra.
    const first = card && b.invoice ? month(b.invoice) : addMonths(invoiceOf(d, {}, card, day), start - 1);
    const group = n > 1 ? crypto.randomUUID() : null, part = Math.floor(amount / n);
    for (let i = start - 1; i < n; i++) {
      insert(d, 'tx', {
        // Os centavos que sobram da divisão ficam na primeira parcela.
        ...base, amount: b.each ? amount : i === 0 ? amount - part * (n - 1) : part, date: dateIn(addMonths(day.slice(0, 7), i), Number(day.slice(8))),
        paid: i === start - 1 && b.paid && !card ? 1 : 0, group_id: group, parcel: n > 1 ? i + 1 : null, parcels: n > 1 ? n : null,
        recurring_id: null, recurring_month: null, month: addMonths(first, i - start + 1),
      });
    }
  }

  function csv(d, year) {
    const name = (t, key) => d[t].find((r) => r.id === key)?.name;
    // O apóstrofo impede que o Excel execute um texto como fórmula.
    const q = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const lines = d.tx.filter((t) => t.month.slice(0, 4) === year).sort(by('date', 'id')).map((r) => [r.date.split('-').reverse().join('/'), q(r.kind), q(r.description), q(name('categories', r.category_id) || 'Sem categoria'), q(r.method),
      (r.amount / 100).toFixed(2).replace('.', ','), r.parcels ? q(`${r.parcel} de ${r.parcels}`) : '', r.paid ? 'sim' : 'não', q(name('cards', r.card_id) ?? name('accounts', r.account_id)), r.month.split('-').reverse().join('/')].join(';'));
    return '\ufeff' + ['Data;Tipo;Descrição;Categoria;Forma;Valor;Parcela;Pago;Conta ou cartão;Conta no mês', ...lines].join('\r\n');
  }

  // Última exclusão de lançamentos, para o Desfazer (só enquanto a página está aberta).
  let trash = [];
  const routes = {
    'POST tx': (d, _, b) => createTx(d, b),
    'PUT tx': (d, key, b) => {
      const old = find(d, 'tx', key), f = common(d, b), day = date(b.date), card = f.card_id, m = invoiceOf(d, b, card, day);
      // Compra que continua na mesma fatura mantém a situação de pagamento dela.
      const same = card && old.card_id === card && old.month === m;
      Object.assign(old, f, { account_id: same ? old.account_id : f.account_id, date: day, month: m, paid: card ? (same ? old.paid : 0) : b.paid ? 1 : 0 });
      // O tipo é da compra: vale para todas as parcelas.
      if (old.group_id && f.kind === 'gasto') for (const t of d.tx) if (t.group_id === old.group_id && t.kind === 'gasto') t.bucket = f.bucket;
    },
    'POST tx/paid': (d, key, b) => { const t = find(d, 'tx', key); need(!t.card_id, 'Compras no cartão são pagas pela fatura.'); t.paid = b.paid ? 1 : 0; },
    'DELETE tx': (d, key, b) => {
      const t = find(d, 'tx', key);
      // As próximas que já foram pagas ficam: são histórico e contam no saldo.
      const gone = b.following && t.group_id ? d.tx.filter((x) => x === t || (x.group_id === t.group_id && x.parcel > t.parcel && !x.paid)) : [t];
      d.tx = d.tx.filter((x) => !gone.includes(x));
      return () => { trash = gone; };
    },
    'POST tx/undo': (d) => {
      need(trash.length, 'Não há exclusão para desfazer.');
      const valid = trash.every((r) => !d.tx.some((t) => t.id === r.id) && Object.entries(REFS).every(([c, t]) => r[c] === null || d[t].some((x) => x.id === r[c])));
      need(valid, 'Não foi possível desfazer. Lance de novo.');
      d.tx.push(...trash);
      return () => { trash = []; };
    },
    'POST recurring': (d, _, b) => { insert(d, 'recurring', recurringFields(d, b)); },
    'PUT recurring': (d, key, b) => { Object.assign(find(d, 'recurring', key), recurringFields(d, b)); clearPending(d, key); },
    'DELETE recurring': (d, key) => { find(d, 'recurring', key); releaseDebt(d, key); clearPending(d, key); remove(d, 'recurring', key); },
    'POST accounts': (d, _, b) => {
      const a = insert(d, 'accounts', { name: text(b.name, 'o nome', 40), opening: signed(b.balance) });
      if (!b.adopt) return;
      for (const t of d.tx) if (!t.paid && t.account_id === null && t.card_id === null) t.account_id = a.id;
      for (const r of d.recurring) if (r.account_id === null && r.card_id === null) r.account_id = a.id;
    },
    // O saldo informado é o de agora; o inicial é recalculado para bater com ele.
    'PUT accounts': (d, key, b) => { Object.assign(find(d, 'accounts', key), { name: text(b.name, 'o nome', 40), opening: signed(b.balance) - moved(d, key) }); },
    'POST accounts/transfer': (d, key, b) => {
      const from = find(d, 'accounts', key), to = find(d, 'accounts', b.to), v = cents(b.amount);
      need(from !== to, 'Escolha duas contas diferentes.');
      from.opening -= v; to.opening += v;
    },
    'DELETE accounts': (d, key) => remove(d, 'accounts', key),
    'POST cards': (d, _, b) => { insert(d, 'cards', cardFields(d, b)); },
    'PUT cards': (d, key, b) => {
      const c = find(d, 'cards', key), f = cardFields(d, b), moves = c.closing_day !== f.closing_day || c.due_day !== f.due_day;
      Object.assign(c, f);
      if (moves) for (const r of d.recurring) if (r.card_id === key) clearPending(d, r.id);
    },
    'DELETE cards': (d, key) => remove(d, 'cards', key),
    // Pagar a fatura marca as compras dela como pagas e desconta da conta escolhida.
    'POST cards/pay': (d, key, b) => {
      find(d, 'cards', key); month(b.month);
      const account = ref(d, 'accounts', b.account_id), open = d.tx.filter((t) => t.card_id === key && t.month === b.month && !t.paid);
      need(open.length, 'Esta fatura não tem nada em aberto.');
      for (const t of open) { t.paid = 1; t.account_id = account; }
    },
    'POST cards/unpay': (d, key, b) => { find(d, 'cards', key); month(b.month); for (const t of d.tx) if (t.card_id === key && t.month === b.month) { t.paid = 0; t.account_id = null; } },
    'POST categories': (d, _, b) => { const f = { name: text(b.name, 'o nome', 40), kind: kindOf(b.kind), budget: budgetOf(b), bucket: bucketOf(b) }; uniqueCategory(d, f.name, f.kind); insert(d, 'categories', f); },
    'PUT categories': (d, key, b) => { const c = find(d, 'categories', key), f = { name: text(b.name, 'o nome', 40), budget: budgetOf(b), bucket: bucketOf(b) }; uniqueCategory(d, f.name, c.kind, key); Object.assign(c, f); },
    'DELETE categories': (d, key) => remove(d, 'categories', key),
    'POST goals': (d, _, b) => {
      const saved = b.saved ?? 0;
      need(int(0, 1e12)(saved), 'Informe quanto já tem guardado.');
      need(b.reserve_months == null || !d.goals.some((g) => g.reserve_months !== null), 'Você já tem uma reserva de emergência.');
      insert(d, 'goals', { ...goalFields(b), saved });
    },
    'PUT goals': (d, key, b) => { const g = find(d, 'goals', key); need((g.reserve_months === null) === (b.reserve_months == null), 'Meta inválida.'); Object.assign(g, goalFields(b)); },
    'POST goals/move': (d, key, b) => {
      const g = find(d, 'goals', key);
      need(signedInt(b.delta) && b.delta !== 0 && Math.abs(b.delta) <= 1e12, 'Informe um valor maior que zero.');
      need(g.saved + b.delta >= 0, 'Você não pode retirar mais do que guardou.');
      g.saved += b.delta;
    },
    'DELETE goals': (d, key) => remove(d, 'goals', key),
    'POST debts': (d, _, b) => {
      const f = debtFields(b), link = debtPayment(d, b, f.name);
      insert(d, 'debts', { ...f, initial: f.balance, since: thisMonth(), settled: paidTotal(d, link), recurring_id: link });
    },
    // O saldo informado é o de agora: a conta recomeça a partir dele.
    'PUT debts': (d, key, b) => {
      const x = find(d, 'debts', key), f = debtFields(b), link = debtPayment(d, b, f.name, key);
      Object.assign(x, f, { initial: Math.max(x.initial, f.balance), since: thisMonth(), settled: paidTotal(d, link), recurring_id: link });
    },
    // "fixed" encerra também o gasto fixo; o que já foi pago continua no histórico.
    'DELETE debts': (d, key, b) => {
      const link = find(d, 'debts', key).recurring_id;
      remove(d, 'debts', key);
      if (b.fixed && link !== null) { clearPending(d, link); remove(d, 'recurring', link); }
    },
  };

  // Executa um pedido sobre os dados. Devolve { result, dirty, after }; em erro, quem chama descarta "d".
  function run(d, method, path, body = {}) {
    const url = new URL(path, 'http://x/'), [, name, key, action] = url.pathname.split('/');
    if (method === 'GET') {
      if (name === 'state') { const m = month(url.searchParams.get('month')); const dirty = materialize(d, `${m.slice(0, 4)}-12`); return { result: state(d, m), dirty }; }
      if (name === 'business-days') {
        const from = month(url.searchParams.get('from')), n = Number(url.searchParams.get('n'));
        need(int(1, 15)(n), 'O dia útil precisa estar entre 1 e 15.');
        return { result: [0, 1, 2].map((i) => businessDate(addMonths(from, i), n)) };
      }
      if (name === 'export.csv') { const y = url.searchParams.get('year') || ''; need(/^20\d\d$/.test(y), 'Ano inválido.'); const dirty = materialize(d, `${y}-12`); return { result: csv(d, y), dirty }; }
      if (name === 'backup.json') return { result: d };
    }
    const fn = routes[`${method} ${name}${action ? `/${action}` : ''}`];
    need(fn, 'Não encontrado.');
    const after = fn(d, Number(key), body);
    return { result: { ok: true }, dirty: true, after };
  }

  // ---------- IndexedDB ----------
  let opening;
  const open = () => opening || (opening = new Promise((resolve, reject) => {
    const r = indexedDB.open('gastos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('dados');
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opening = null; }; r.result.onclose = () => { opening = null; }; resolve(r.result); };
    r.onerror = () => { opening = null; reject(r.error); };
  }));
  // Lê, altera e grava dentro de uma única transação: duas abas abertas não sobrescrevem uma à outra.
  async function change(fn) {
    let db, t;
    const connect = async () => {
      try { db = await open(); } catch { throw new Bad('O navegador não deixou guardar os dados. Saia da janela anônima ou libere o armazenamento deste site.'); }
    };
    await connect();
    // O iPhone pode derrubar a conexão com o aplicativo em segundo plano: abre outra e tenta mais uma vez.
    try { t = db.transaction('dados', 'readwrite'); } catch {
      opening = null;
      await connect();
      try { t = db.transaction('dados', 'readwrite'); } catch { opening = null; throw new Bad('Não consegui abrir seus dados. Feche o site e abra de novo.'); }
    }
    return new Promise((resolve, reject) => {
      const store = t.objectStore('dados');
      let out, failed;
      t.oncomplete = () => resolve(out);
      t.onabort = () => { if (!failed) opening = null; reject(failed || new Bad(t.error?.name === 'QuotaExceededError' ? 'Não há espaço no aparelho para salvar. Nada foi alterado.' : 'Não consegui salvar. Nada foi alterado.')); };
      const all = store.getAll(IDBKeyRange.bound('anterior', 'atual'));
      all.onsuccess = () => {
        const keys = store.getAllKeys(IDBKeyRange.bound('anterior', 'atual'));
        keys.onsuccess = () => {
          try { out = fn(Object.fromEntries(keys.result.map((k, i) => [k, all.result[i]])), store); } catch (e) { failed = e; t.abort(); }
        };
      };
    });
  }
  async function api(method, path, body) {
    let after;
    // A cópia restaurada troca tudo; a versão anterior fica guardada para o Desfazer.
    if (path === 'restore') {
      const next = clean(body);
      return change(({ atual }, store) => { if (atual) store.put(atual, 'anterior'); store.put(next, 'atual'); return { ok: true }; });
    }
    if (path === 'restore/undo') return change(({ anterior }, store) => { need(anterior, 'Não há cópia para desfazer.'); store.put(anterior, 'atual'); store.delete('anterior'); return { ok: true }; });
    const result = await change(({ atual }, store) => {
      const d = atual ? upgrade(atual) : empty(), r = run(d, method, path, body);
      if (r.dirty) store.put(d, 'atual');
      after = r.after;
      return r.result;
    });
    after?.();
    return result;
  }
  return { api, run, clean, empty };
})();
if (typeof module !== 'undefined') module.exports = Banco;
