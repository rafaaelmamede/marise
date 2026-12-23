-- Sincronização do site da Marise.
-- O servidor guarda só o texto já embaralhado pelo aparelho. A tabela não tem acesso direto:
-- tudo passa pelas duas funções, e só quem conhece o endereço (32 bytes derivados do código) chega à linha.
create table if not exists public.marise_copias (
  id text primary key check (id ~ '^[0-9a-f]{64}$'),
  dados text not null check (length(dados) <= 2000000),
  versao bigint not null default 1,
  atualizado timestamptz not null default now()
);
alter table public.marise_copias enable row level security;
revoke all on public.marise_copias from public, anon, authenticated;

-- Devolve null se não existir; sem "dados" se o aparelho já tem a versão atual.
create or replace function public.marise_ler(p_id text, p_versao bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when c.versao = p_versao then jsonb_build_object('versao', c.versao)
              else jsonb_build_object('versao', c.versao, 'dados', c.dados) end
  from public.marise_copias c where c.id = p_id;
$$;

-- Grava só se ninguém gravou antes (p_versao = versão lida; 0 = primeira vez). Devolve a versão nova ou null.
-- O teto de 10 cópias impede que um estranho encha o banco.
create or replace function public.marise_gravar(p_id text, p_dados text, p_versao bigint)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  if p_versao = 0 then
    perform pg_advisory_xact_lock(hashtext('marise_copias'));
    if (select count(*) from public.marise_copias) >= 10 then raise exception 'limite de copias'; end if;
    insert into public.marise_copias (id, dados) values (p_id, p_dados) on conflict (id) do nothing returning versao into v;
  else
    update public.marise_copias set dados = p_dados, versao = versao + 1, atualizado = now()
      where id = p_id and versao = p_versao returning versao into v;
  end if;
  return v;
end $$;

revoke all on function public.marise_ler(text, bigint), public.marise_gravar(text, text, bigint) from public;
grant execute on function public.marise_ler(text, bigint), public.marise_gravar(text, text, bigint) to anon, authenticated;
