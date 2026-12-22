-- Conteúdo personalizado por serviço. Apenas acrescenta colunas que faltarem:
-- nenhum dado existente é alterado. Pode ser executada mais de uma vez.
-- "included" já é usada pelo código, mas não constava na migração inicial.
alter table public.services add column if not exists included text not null default '';
alter table public.services add column if not exists page_content jsonb
  check (page_content is null or jsonb_typeof(page_content) = 'object');

-- Atualiza o cache da API do Supabase.
notify pgrst, 'reload schema';
