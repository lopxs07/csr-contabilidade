# CSR Contabilidade

Site institucional e painel administrativo da CSR Contabilidade.

- **Site público:** `/`, `/a-empresa`, `/servicos`, `/conteudos`, `/contato`
- **Painel administrativo:** `/admin` (login em `/admin/login`)
- **Tecnologia:** TanStack Start (React 19, Vite, Tailwind CSS 4) e Supabase (banco de dados e login)

O projeto roda em qualquer conta de GitHub, Vercel e Supabase. O Lovable não é necessário em desenvolvimento, build ou produção: imagens ficam em `public/images`, os dados e o login ficam no seu Supabase
e toda a configuração vem de variáveis de ambiente.

## 1. Requisitos

- Node.js 22 ou superior e [Bun](https://bun.sh) (ou npm)
- Uma conta no [Supabase](https://supabase.com)
- Uma conta na [Vercel](https://vercel.com) e um repositório no GitHub

## 2. Preparar o Supabase

1. Use o projeto Supabase que será exclusivo da CSR (não crie outro se este projeto já foi reservado para ela).
2. Antes de executar SQL, confira se as tabelas `services`, `categories`, `articles`, `contact_requests`, `site_settings` e `user_roles` já existem. Se já existirem, não execute a migração novamente. Se o banco estiver vazio, abra **SQL Editor**, cole todo o conteúdo de
   [`drizzle/migrations/0000_create_csr_institutional.sql`](drizzle/migrations/0000_create_csr_institutional.sql)
   e execute. Isso cria as tabelas, as regras de acesso, os seis serviços e as categorias iniciais.
3. Em **Authentication → Sign In / Providers**, mantenha **Email** ativado e desative o cadastro de
   novos usuários (*Allow new users to sign up*). O site não tem tela de cadastro; contas são criadas
   somente por você, no painel do Supabase.
4. Em **Authentication → URL Configuration**, informe o endereço final do site em **Site URL**.

### Criar o primeiro administrador

Feito inteiramente no Supabase, sem código nem senha no projeto:

1. **Authentication → Users → Add user → Create new user**. Informe e-mail e senha e marque
   *Auto Confirm User*.
2. No **SQL Editor**, execute (troque o e-mail):

   ```sql
   select public.provision_first_admin(
     (select id from auth.users where email = 'voce@suaempresa.com.br')
   );
   ```

   O resultado `true` confirma o acesso. A função só funciona enquanto não existir nenhum
   administrador e só pode ser chamada por quem tem acesso ao banco; o site não consegue chamá-la.

Para **outros administradores**, crie o usuário do mesmo modo e execute:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'colega@suaempresa.com.br';
```

Para **remover** um administrador:

```sql
delete from public.user_roles
where user_id = (select id from auth.users where email = 'colega@suaempresa.com.br');
```

Troca de senha: **Authentication → Users**, no menu do usuário.

## 3. Variáveis de ambiente

Os nomes estão em [`.env.example`](.env.example). Os valores ficam em **Project Settings → API** do
Supabase.

| Variável | Onde é usada | Valor |
| --- | --- | --- |
| `SUPABASE_URL` | servidor | endereço do projeto |
| `VITE_SUPABASE_URL` | navegador | o mesmo endereço |
| `SUPABASE_PUBLISHABLE_KEY` | servidor | chave pública (publishable / anon) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | navegador | a mesma chave pública |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor | chave secreta (secret / service_role) |

A chave secreta grava as solicitações do formulário de contato. Ela nunca vai para o navegador e
nunca deve receber o prefixo `VITE_`.

> O arquivo `.env` do repositório contém apenas o endereço e a chave **pública** do ambiente de
> desenvolvimento. As variáveis cadastradas na Vercel têm prioridade sobre ele. Cadastre **todas** as
> cinco; se faltar uma `VITE_`, o site publicado apontaria para o ambiente de desenvolvimento.

## 4. Rodar no computador

```sh
npm install
cp .env.example .env.local   # preencha com os valores do seu Supabase
npm run dev
```

Outros comandos: `npm run build`, `npm run test`, `npm run lint`.

## 5. Publicar na Vercel

1. Envie o código para um repositório no GitHub.
2. Na Vercel, **Add New → Project** e importe o repositório. Não é preciso alterar comando de build
   nem pasta de saída: o build detecta a Vercel e gera a saída no formato dela.
3. Em **Settings → Environment Variables**, cadastre as cinco variáveis da seção 3 para
   *Production* (e *Preview*, se usar).
4. Faça o deploy. Depois de mudar qualquer variável, faça um novo deploy.
5. Conecte o domínio em **Settings → Domains** e atualize o **Site URL** no Supabase.

## 6. Conferir depois de publicar

- As páginas públicas abrem e mostram os serviços.
- O formulário em `/contato` mostra "Mensagem recebida!" e a solicitação aparece em
  `/admin` → Solicitações.
- `/admin/login` aceita o administrador criado na seção 2.
- Uma conta sem permissão vê "Conta sem permissão" e não acessa o painel.

## 7. Trazer dados de outro ambiente

Exporte as tabelas `services`, `categories`, `articles`, `contact_requests` e `site_settings` em CSV
e importe no Supabase em **Table Editor → Import data**, nessa ordem (categorias antes de artigos).
Usuários não são copiados: recrie os administradores pela seção 2.

## 8. Estrutura

```text
public/images/          logotipo e fotos do site
src/routes/             páginas (uma por arquivo); admin/ é o painel
src/components/         cabeçalho, rodapé, cartões, formulários e painel
src/lib/site.functions.ts   leitura e gravação de dados no servidor
src/lib/validation.ts   regras de validação dos formulários
src/integrations/supabase/  conexão com o Supabase
drizzle/migrations/     estrutura do banco de dados (SQL)
```

## 9. Segurança

- Nenhuma senha ou chave secreta fica no código.
- Visitantes leem apenas conteúdo publicado. Só administradores criam, editam e excluem.
- Cada ação do painel confere a permissão no servidor e no banco (RLS).
- O formulário de contato é validado no servidor e tem proteção contra envios automáticos.
- O aviso por e-mail de novas solicitações foi desativado por escolha do proprietário; elas ficam no
  painel.
