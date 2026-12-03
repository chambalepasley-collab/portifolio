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
- Limite de ficheiros: 20 MB cada. O plano gratuito dá 1 GB de armazenamento no total.
- Um projeto gratuito do Supabase fica em pausa se estiver 1 semana sem qualquer uso. Basta entrar no painel para o reativar.
