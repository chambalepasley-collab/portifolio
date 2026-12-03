# Web Portfólio: ligar à base de dados (Supabase)

Sem isto, o site guarda tudo só no navegador de cada pessoa. Com isto, toda a turma vê os mesmos perfis e trabalhos, e os ficheiros ficam guardados online. É grátis.

## Passos

1. Vai a https://supabase.com, cria conta (pode ser com o GitHub) e clica em **New project**. Escolhe um nome e uma palavra-passe, e espera 1 a 2 minutos.
2. No menu da esquerda abre **SQL Editor** > **New query**. Cola o conteúdo do ficheiro `supabase-setup.sql` e clica em **Run**. Deve aparecer "Success".
3. Abre **Project Settings** (a roda dentada) > **API** (ou **API Keys**). Copia:
   - **Project URL** (algo como `https://abcdxyz.supabase.co`, sem nada depois de `.co`, nem `/rest/v1/`)
   - **anon public key** (uma chave longa que começa por `eyJ...`)
4. Abre o ficheiro `config.js` e cola os dois valores no lugar dos textos `COLA_AQUI...`, mantendo as aspas.
5. Envia a pasta toda para o GitHub (substitui os ficheiros antigos). Passados 1 a 2 minutos o site está a funcionar.

## Notas

- A **anon key** pode ficar no site, foi feita para isso. **Nunca uses a `service_role` key.**
- Como o site é aberto à turma, qualquer pessoa que o abra consegue criar e remover perfis e trabalhos. Se quiseres limitar isto (por exemplo com login ou uma palavra-passe de administrador), é possível acrescentar.
- Limite de ficheiros: 50 MB cada (máximo do plano gratuito do Supabase) e 1 GB de armazenamento no total.
- Um projeto gratuito do Supabase fica em pausa se estiver 1 semana sem qualquer uso. Basta entrar no painel para o reativar.

## Enviar uma pasta inteira de trabalho

No formulário "Novo trabalho", usa o campo **Pasta inteira do trabalho** (só no computador) ou escolhe um **.zip** no campo de ficheiro.

- O site mantém os caminhos originais, por isso o HTML, o CSS, o JS, as imagens e as fontes funcionam em conjunto.
- A página inicial é o `index.html` (ou o primeiro HTML encontrado). Os links entre páginas da pasta funcionam.
- Ignora automaticamente `node_modules`, `.git`, `.DS_Store` e ficheiros executáveis (.exe, .bat, .sh...).
- Limites: 1000 ficheiros, 50 MB por ficheiro, 300 MB por pasta.
- Funciona com sites estáticos. Páginas que precisam de servidor (PHP, bases de dados) ou que pedem ficheiros por JavaScript (`fetch("dados.json")`) podem não funcionar.
- O site da pasta corre com as permissões normais da página, por isso só envies pastas de que confies.
