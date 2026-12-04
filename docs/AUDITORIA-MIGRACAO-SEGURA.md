# Auditoria e plano de migracao segura — LORD BURGER

Data da auditoria: 2026-11-30
Branch: `chore/auditoria-migracao-segura`
Base: `7b648f2793bfdb52b39290f4e9c68d404bd489a8`
Escopo desta branch: documentacao e consultas somente leitura. Nenhuma alteracao no banco ativo, nenhum deploy e nenhuma mudanca nas credenciais.

## Objetivo

Preparar a migracao/regularizacao do backend sem interromper o cardapio, pedidos, pagamentos, impressao ou WhatsApp. O repositorio atual e a referencia de codigo; os dados reais do Base44/Supabase nao estao incluidos no dump versionado localizado.

## Inventario confirmado no repositorio

A migracao `supabase/migrations/20261128143230_create_full_schema.sql` declara 19 tabelas:

- users
- store_configs
- menu_categories
- products
- orders
- customers
- coupons
- campaigns
- ad_events
- reviews
- delivery_zones
- couriers
- fixed_costs
- referrals
- social_posts
- knowledge_entries
- automations
- crm_automations
- whatsapp_conversations

Tambem existem definicoes de entidades em `base44/entities/`, codigo de compatibilidade Base44/Supabase e rotas/servicos do WhatsApp.

## Bloqueio de seguranca — RLS

Na leitura estatica da migracao foram encontradas 77 declaracoes de policy. As expressoes de acesso analisadas usam condicao permissiva `true`; ha policies para roles `anon` e `authenticated`. Isso nao demonstra que o banco ativo esteja com exatamente essas policies, mas demonstra que aplicar esta migracao sem revisao pode conceder acesso excessivo.

Riscos que exigem verificacao no banco real:
- leitura anonima de tabelas que podem conter dados pessoais ou operacionais;
- escrita/alteracao/exclusao por usuarios autenticados sem escopo por proprietario/administrador;
- escrita anonima em pedidos/conversas;
- possivel exposicao de configuracoes e credenciais armazenadas em colunas.

Nao aplicar a migracao original em producao ate concluir a revisao de grants, policies, funcoes, views e colunas sensiveis.

## Consultas de diagnostico somente leitura

Executar no SQL Editor do projeto Supabase correto, sem alterar dados:

```sql
-- 1. Confirmar tabelas existentes
select table_schema, table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;

-- 2. Inventariar policies atualmente ativas no banco
select schemaname, tablename, policyname, permissive, roles,
       cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Inventariar grants por tabela
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'users','store_configs','menu_categories','products','orders',
    'customers','coupons','campaigns','ad_events','reviews',
    'delivery_zones','couriers','fixed_costs','referrals',
    'social_posts','knowledge_entries','automations',
    'crm_automations','whatsapp_conversations'
  )
order by table_name, grantee, privilege_type;

-- 4. Inventariar colunas para comparar schema
select table_name, ordinal_position, column_name, data_type,
       is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
order by table_name, ordinal_position;
```

Estas consultas nao exportam registros de clientes/pedidos e nao alteram o banco. Nao publicar resultados que contenham valores sensiveis.

## Plano de execucao — ordem obrigatoria

### Fase A — preservar estado atual
1. Identificar o projeto Supabase efetivamente usado pela aplicacao (URL/Project Ref, sem compartilhar chaves).
2. Fazer backup/exportacao nativa do banco, incluindo schema e dados; confirmar que o arquivo pode ser restaurado.
3. Registrar migrations aplicadas, extensoes, buckets/storage, triggers, funcoes, views e configuracoes de Auth.
4. Confirmar que o backup contem dados reais e contagens por tabela. Nao guardar PII em Git.

### Fase B — comparar Base44 e Supabase
1. Comparar as 19 entidades e os campos JSONC com as colunas reais.
2. Identificar diferencas de tipos, campos ausentes, defaults, enums, relacionamentos e indices.
3. Mapear quais colunas guardam tokens, app secrets, dados pessoais e mensagens.
4. Nao copiar credenciais para scripts, issues, logs ou commits.

### Fase C — corrigir seguranca em branch separada
1. Definir modelo de identidade e papel administrativo com verificacao server-side; nao confiar em role/profile enviado pelo navegador.
2. Separar dados publicos do cardapio de dados privados de clientes, pedidos e conversas.
3. Definir policies por tabela e operacao, com testes anonimos e autenticados.
4. Revisar grants, RPCs, views, storage policies e funcoes SECURITY DEFINER.
5. Criar migration incremental e rollback documentado; nunca reescrever migrations ja aplicadas.
6. Validar em ambiente de staging com anon, cliente autenticado, admin e chamadas server-side.

### Fase D — integracoes e regressao
- WhatsApp: webhook assinado, deduplicacao, recebimento, IA, envio Meta/Evolution, persistencia e handoff humano.
- Meta: segredos exclusivamente server-side; nunca VITE_ para token/app secret em bundle de navegador.
- Pagamentos: validar webhooks e conciliacao sem alterar pedidos reais.
- Pedidos, calculo de entrega, RawBT/impressao e painel administrativo.
- Testar build e rotas antes de qualquer deploy.

### Fase E — migracao controlada
Somente apos backup restauravel, comparacao, testes e aprovacao: janela de mudanca, plano de rollback, migracao incremental, verificacao de contagens e smoke tests. Manter o sistema antigo disponivel ate a confirmacao final.

## Pontos ainda nao verificados

- Banco Supabase ativo, seu Project Ref e estado atual.
- Existencia/validade de backup restauravel e dados reais exportados do Base44.
- Migrations efetivamente aplicadas no ambiente ativo.
- Secrets e bindings do Cloudflare Worker e logs de producao.
- Estado real das policies RLS no banco ativo.
- Integridade dos dados e testes automatizados apos migracao.

## Regra de seguranca

Esta branch nao aplica SQL e nao altera producao. Nao executar DROP/TRUNCATE, substituir banco, trocar credenciais ou publicar deploy durante a fase de inventario. Qualquer migracao de dados deve ser precedida de backup restauravel e validacao em staging.
