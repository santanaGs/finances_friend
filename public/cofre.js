// Fecha e abre a cópia dos dados com senha, usando só o que o próprio navegador oferece.
// A senha vira chave com PBKDF2 (lento de propósito, contra tentativas em massa) e os dados são cifrados
// com AES-GCM, que também acusa senha errada ou arquivo alterado. A senha não é guardada em lugar nenhum.
const Cofre = (() => {
  const ROUNDS = 600000, LABEL = new TextEncoder().encode('gastos-cofre-1');
  const to64 = (bytes) => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s); };
  const from64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function keyOf(password, salt, iterations) {
    // A mesma senha com acento pode ser digitada de formas diferentes em cada aparelho; NFKC iguala.
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function lock(text, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: LABEL }, await keyOf(password, salt, ROUNDS), new TextEncoder().encode(text));
    return JSON.stringify({ app: 'gastos', cofre: 1, rounds: ROUNDS, salt: to64(salt), iv: to64(iv), data: to64(data) });
  }
  async function open(box, password) {
    if (box.cofre !== 1) throw new Error('Esta cópia foi feita por uma versão mais nova. Atualize a página e tente de novo.');
    // O número vem do arquivo: um valor absurdo travaria o aparelho.
    if (!Number.isInteger(box.rounds) || box.rounds < 100000 || box.rounds > 5000000) throw new Error('Este arquivo está danificado.');
    try {
      const key = await keyOf(password, from64(box.salt), box.rounds);
      return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: from64(box.iv), additionalData: LABEL }, key, from64(box.data))));
    } catch { throw new Error('Senha errada ou arquivo danificado.'); }
  }
  return { lock, open };
})();
