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
  return { get, set };
})();
