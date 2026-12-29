// Contas das dívidas, sem mexer na tela. Valores em centavos; juros em centésimos de 1% ao mês (1250 = 12,5%).
const Dividas = (() => {
  const LIMIT = 600;
  function addMonths(m, n) {
    const i = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + n;
    return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
  }
  const between = (a, b) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));
  const interest = (balance, rate) => (balance > 0 ? Math.round(balance * rate / 10000) : 0);

  // Quanto se deve hoje: o saldo informado, mais os juros de cada virada de mês, menos o que foi pago desde então.
  // "paid" traz os pagamentos por mês do gasto fixo; "settled" é quanto já estava pago quando o saldo foi informado.
  function owed(d, now) {
    const last = now > d.since ? now : d.since, by = new Map();
    // Pagamento adiantado vale já; o de um mês anterior ao saldo entra no mês do saldo.
    for (const p of d.paid) { const m = p.month < d.since ? d.since : p.month > last ? last : p.month; by.set(m, (by.get(m) || 0) + p.total); }
    let balance = d.balance + d.settled;
    for (let m = d.since; ; m = addMonths(m, 1)) {
      if (m !== d.since) balance += interest(balance, d.rate);
      balance -= by.get(m) || 0;
      if (m >= last) return Math.max(0, balance);
    }
  }
  // Mês do próximo pagamento: o primeiro ainda não pago, deste mês em diante.
  function nextMonth(d, start, now) {
    let m = start > now ? start : now;
    while (d.paid.some((p) => p.month === m)) m = addMonths(m, 1);
    return m;
  }

  // Valor hoje de n parcelas iguais, a primeira daqui a "wait" meses.
  function present(parcel, n, rate, wait) {
    let v = 0;
    for (let k = 0; k < n; k++) v += parcel / (1 + rate / 10000) ** (wait + k);
    return Math.round(v);
  }
  // Juros que fazem as parcelas valerem o que o banco pede para quitar. Nulo se não houver.
  function rateFor(payoff, parcel, n, wait) {
    if (payoff > parcel * n || payoff < present(parcel, n, 10000, wait)) return null;
    let low = 0, high = 10000;
    while (high - low > 1) { const mid = Math.floor((low + high) / 2); if (present(parcel, n, mid, wait) > payoff) low = mid; else high = mid; }
    return Math.abs(present(parcel, n, low, wait) - payoff) <= Math.abs(present(parcel, n, high, wait) - payoff) ? low : high;
  }

  const ORDERS = {
    juros: (a, b) => b.rate - a.rate || a.balance - b.balance || a.id - b.id,
    menor: (a, b) => a.balance - b.balance || b.rate - a.rate || a.id - b.id,
  };
  // Mês a mês até zerar. Com "order", o valor a mais e o que sobra das quitadas vão para a primeira da fila.
  // list: [{ id, balance, rate, payment, next }]. "end" é nulo quando não termina em 50 anos.
  function simulate(list, now, { extra = 0, order } = {}) {
    const open = list.filter((d) => d.balance > 0).sort(ORDERS[order || 'juros']).map((d) => ({ ...d })), ends = new Map();
    const first = open.filter((d) => d.payment > 0).reduce((a, d) => (a && a < d.next ? a : d.next), null) || now;
    let cost = 0, paid = 0;
    const pay = (d, v, m) => { const x = Math.min(v, d.balance); d.balance -= x; paid += x; if (!d.balance && !ends.has(d.id)) ends.set(d.id, m); return x; };
    for (let t = 0, m = now; t < LIMIT && ends.size < open.length; t++, m = addMonths(m, 1)) {
      let pool = order && m >= first ? extra : 0;
      for (const d of open) {
        if (t) { const i = interest(d.balance, d.rate); d.balance += i; cost += i; }
        if (m < d.next) continue;
        const used = pay(d, d.payment, m);
        if (order) pool += d.payment - used;
      }
      for (const d of open) if (pool > 0 && d.balance) pool -= pay(d, pool, m);
      if (open.some((d) => d.balance > 1e13)) break;
    }
    const done = ends.size === open.length;
    return { order: open.map((d) => d.id), ends, cost, paid, end: done ? [...ends.values()].sort().pop() || null : null };
  }
  return { addMonths, between, interest, owed, nextMonth, present, rateFor, simulate };
})();
if (typeof module !== 'undefined') module.exports = Dividas;
