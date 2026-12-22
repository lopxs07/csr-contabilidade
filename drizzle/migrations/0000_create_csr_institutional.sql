create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy own_roles on public.user_roles
for select to authenticated
using (user_id = (select auth.uid()));

create function public.provision_first_admin(_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform pg_advisory_xact_lock(741103);
  if exists (select 1 from public.user_roles where role = 'admin') then
    return false;
  end if;
  if not exists (
    select 1 from auth.users
    where id = _user_id and email_confirmed_at is not null
  ) then
    raise exception 'confirmed_email_required';
  end if;
  insert into public.user_roles (user_id, role) values (_user_id, 'admin');
  return true;
end;
$$;
revoke all on function public.provision_first_admin(uuid) from public, anon, authenticated;
grant execute on function public.provision_first_admin(uuid) to service_role;

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  details text not null default '',
  benefits text not null default '',
  icon text not null default 'briefcase',
  image_url text not null default '',
  published boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  image_url text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  reading_minutes integer not null default 3,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now()
);
create index articles_category_idx on public.articles(category_id);
create index articles_published_idx on public.articles(published, published_at desc, id);
create index services_published_idx on public.services(published, position, id);

create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  phone text not null default '',
  subject text not null default '',
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'novo' check (status in ('novo', 'em atendimento', 'atendido')),
  created_at timestamptz not null default now()
);
create index contacts_created_idx on public.contact_requests(created_at desc, id);

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  name text not null default 'CSR Contabilidade',
  description text not null default 'Experiência, proximidade e soluções contábeis para decisões mais seguras.',
  logo_url text not null default '',
  whatsapp text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default 'Rua Manoel Castro e Silva, 113, Centro, Horizonte, Ceará, Brasil.',
  instagram text not null default 'csrcontabil',
  hours text not null default '',
  footer text not null default 'Construindo histórias de sucesso ao lado dos nossos clientes.',
  history text not null default 'Há mais de 20 anos, a CSR Contabilidade atua ao lado de empresas, unindo experiência e proximidade em soluções contábeis. Em Horizonte, Ceará, nossa atuação é orientada pela organização e pelo atendimento às necessidades de cada negócio.',
  mission text not null default '',
  vision text not null default '',
  values_text text not null default ''
);

grant select on public.services, public.categories, public.articles, public.site_settings to anon;
grant select, insert, update, delete on public.services, public.categories, public.articles, public.site_settings, public.contact_requests to authenticated;
grant all on public.services, public.categories, public.articles, public.site_settings, public.contact_requests to service_role;

alter table public.services enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_requests enable row level security;

create policy services_public on public.services for select to anon using (published);
create policy services_read on public.services for select to authenticated
using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy services_insert on public.services for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy services_update on public.services for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy services_delete on public.services for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy articles_public on public.articles for select to anon using (published);
create policy articles_read on public.articles for select to authenticated
using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy articles_insert on public.articles for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy articles_update on public.articles for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy articles_delete on public.articles for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy categories_public on public.categories for select to anon using (true);
create policy categories_read on public.categories for select to authenticated using (true);
create policy categories_insert on public.categories for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy categories_update on public.categories for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy categories_delete on public.categories for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy settings_public on public.site_settings for select to anon using (true);
create policy settings_read on public.site_settings for select to authenticated using (true);
create policy settings_insert on public.site_settings for insert to authenticated
with check (id = 1 and (select public.has_role((select auth.uid()), 'admin')));
create policy settings_update on public.site_settings for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check (id = 1 and (select public.has_role((select auth.uid()), 'admin')));

create policy contacts_admin_select on public.contact_requests for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));
create policy contacts_admin_update on public.contact_requests for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy contacts_admin_delete on public.contact_requests for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

do $$
begin
  if exists (
    select 1 from pg_policies
    where roles && array['public', 'anon']::name[]
      and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\('
  ) then
    raise exception 'a policy that calls has_role still applies to anon';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

insert into public.categories(name) values
  ('Contabilidade'),
  ('Fiscal e tributário'),
  ('Imposto de renda'),
  ('Gestão empresarial'),
  ('Empreendedorismo');
insert into public.site_settings(id) values (1);
insert into public.services(slug, name, description, details, benefits, icon, published, position) values
  ('fiscal-e-tributario', 'Fiscal e tributário', 'Sua empresa em dia, com clareza e segurança nas obrigações fiscais.', 'Acompanhamento da escrituração fiscal, apuração de tributos e obrigações acessórias. Organizamos as informações do seu negócio para apoiar o cumprimento das exigências fiscais.', 'Organização das rotinas fiscais
Acompanhamento das obrigações
Informações para decisões mais seguras', 'scale', true, 1),
  ('departamento-pessoal', 'Departamento pessoal', 'Cuidado com as pessoas e organização para a sua rotina trabalhista.', 'Apoio às rotinas de folha de pagamento, admissões, férias, desligamentos e obrigações trabalhistas. Atendimento próximo para orientar sua empresa nos processos do departamento pessoal.', 'Rotinas trabalhistas organizadas
Apoio na gestão da folha
Orientação para a empresa', 'users', true, 2),
  ('abertura-e-regularizacao', 'Abertura e regularização de empresas', 'Do primeiro passo à regularização, estamos ao lado do seu negócio.', 'Orientação nos processos de abertura, alteração cadastral e regularização empresarial, considerando a atividade e as necessidades do negócio.', 'Orientação em cada etapa
Apoio na organização documental
Acompanhamento do processo', 'file-check', true, 3),
  ('imposto-de-renda', 'Imposto de renda', 'Orientação e atenção aos detalhes na sua declaração.', 'Apoio na organização dos documentos e na elaboração da declaração do imposto de renda, com atenção às informações e as exigências aplicáveis.', 'Organização dos documentos
Apoio no preenchimento
Orientação sobre a declaração', 'calculator', true, 4),
  ('consultoria-empresarial', 'Consultoria empresarial', 'Informações contábeis que ajudam a enxergar novos caminhos.', 'Análise das informações contábeis e apoio à gestão para compreender a situação do negócio e tomar decisões com mais clareza.', 'Visão das informações do negócio
Apoio à gestão
Atendimento próximo', 'briefcase', true, 5),
  ('planejamento-tributario', 'Planejamento tributário', 'Estratégia e análise para decisões tributárias bem fundamentadas.', 'Análise do enquadramento e dos cenários tributários da empresa, respeitando a legislação e as características de cada atividade.', 'Análise de cenários
Orientação sobre enquadramento
Decisões fundamentadas', 'chart', true, 6);
insert into public.articles(slug, title, excerpt, body, category_id, published) values
  ('organizacao-contabil', 'Organização contábil: um passo importante para a gestão', 'Saiba como a organização das informações pode apoiar sua empresa.', 'CONTEÚDO DEMONSTRATIVO — sujeito à revisão administrativa.

Manter documentos e registros organizados facilita a análise das informações contábeis. Antes de publicar, a equipe CSR deve revisar e complementar este artigo.', (select id from public.categories where name = 'Contabilidade'), false),
  ('planejamento-da-empresa', 'Planejamento e informação na rotina da empresa', 'Uma introdução à importância de informações claras para a gestão.', 'CONTEÚDO DEMONSTRATIVO — sujeito à revisão administrativa.

Informações contábeis organizadas ajudam a compreender a rotina do negócio. Este texto deve ser revisado pela CSR antes da publicação.', (select id from public.categories where name = 'Gestão empresarial'), false);