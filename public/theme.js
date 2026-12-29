// Tema claro ou escuro. Roda antes de a página aparecer, para não piscar na cor errada.
// Sem escolha guardada, segue o aparelho, inclusive quando ele muda sozinho à noite.
const Tema = (() => {
  const KEY = 'gastos-tema', VALUES = ['auto', 'light', 'dark'], COLORS = { light: '#f7f8fa', dark: '#0b1220' };
  const get = () => { const v = localStorage.getItem(KEY); return VALUES.includes(v) ? v : 'auto'; };
  function apply() {
    const v = get();
    document.documentElement.style.colorScheme = v === 'auto' ? '' : v;
    // Cor da barra do navegador no celular.
    for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = COLORS[v === 'auto' ? (m.media.includes('dark') ? 'dark' : 'light') : v];
    for (const r of document.querySelectorAll('[data-tema]')) r.checked = r.value === v;
  }
  function set(v) { if (v === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); apply(); }
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) apply(); });
  apply();
  return { get, set, apply };
})();

// Tela de abertura: só no app instalado e só ao abrir do zero. Fica até o app carregar.
const Abertura = (() => {
  const html = document.documentElement, SHOW = 700, FADE = 220, LIMIT = 5000;
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!app || sessionStorage.getItem('gastos-abriu')) return { end: () => Promise.resolve() };
  sessionStorage.setItem('gastos-abriu', '1');
  html.classList.add('splash');
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = '#1e40af';
  // No iPhone a página começa abaixo da barra de status: sobe o desenho para bater com a imagem do sistema.
  if (navigator.standalone) html.style.setProperty('--up', `${-Math.min(40, Math.max(0, (screen.height - innerHeight) / 2))}px`);
  const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); }), shown = wait(SHOW);
  let ending;
  const end = () => (ending ||= (async () => {
    await shown;
    Tema.apply();
    html.classList.add('splash-out');
    await wait(FADE);
    html.classList.remove('splash', 'splash-out');
  })());
  // Vale mesmo se o resto da página falhar.
  setTimeout(end, LIMIT);
  return { end };
})();
