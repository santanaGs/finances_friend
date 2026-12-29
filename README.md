# finances_friend

Controle de gastos que roda inteiro no navegador: contas, cartões e faturas, compras parceladas, gastos fixos, análise por categoria, metas, reserva de emergência e plano para sair das dívidas.

## Onde ficam os dados

- Quem mantém o site não tem acesso a nenhum dado financeiro das pessoas.
- Só no navegador de quem usa (IndexedDB). Não há login, servidor de dados nem estatísticas de uso, e o site é impedido de enviar dados para outros endereços.
- Cada navegador tem os seus dados: eles não passam do computador para o celular sozinhos.
- Limpar os dados do navegador apaga tudo. Em Planejamento, use **Baixar cópia** e, para recuperar ou mudar de aparelho, **Restaurar cópia**.
- A cópia pode ter senha (AES-GCM, chave por PBKDF2). A senha não fica guardada em lugar nenhum: sem ela, a cópia não abre.
- No iPhone, adicione o site à Tela de Início antes de começar e use sempre por lá. O passo a passo para Android e iPhone está no celular, em **Menu**, **Adicionar app à tela inicial**.
- A cópia também serve para levar os dados de um lugar para outro. Ela substitui tudo: os dois lados não se juntam.

## Publicar na Vercel

Importe este repositório na Vercel e publique. O `vercel.json` já define tudo: não há build nem variáveis de ambiente.

## Avisar sobre uma versão nova

Acrescente um item no começo de `public/news.js` com o próximo número. Quem estiver com o site aberto vê o botão **Atualizar** e, depois, a lista de novidades uma vez. Sem esse item, a mudança vai ao ar sem aviso.

## Rodar no computador

`npx serve public`

## Arquivos

- `public/db.js`: banco e regras (faturas, parcelas, fixos, dias úteis).
- `public/dividas.js`: contas das dívidas (saldo, juros e ordem para quitar).
- `public/app.js`: telas.
- `public/cofre.js`: senha da cópia dos dados.
- `public/news.js`: novidades de cada versão.
- `public/sw.js`: funcionamento sem internet.
- `public/theme.js`: tema claro ou escuro e tela de abertura do app instalado.
- `public/splash/`: imagem de abertura para cada tamanho de iPhone.
