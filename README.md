# IPÊ — Plataforma de Gestão da Escola Integrada

Aplicação web (mobile-first) para turmas, alunos e frequência de Escolas Integradas. Multi-escola desde o início; a primeira escola é a **EMPIS** (Escola Municipal Professora Isaura Santos), cadastrada no banco por migration.

Desenvolvido por joao.almeida@edu.pbh.gov.br — Todos os direitos reservados.

## Requisitos
Node.js 20+ e npm. Um projeto Supabase (gratuito serve).

## Instalação
```bash
npm install
```

## Configuração do Supabase (resumo)
1. Crie um projeto em https://supabase.com.
2. Copie `.env.example` para `.env.local` e preencha URL, `anon key` e `service_role key` (Project Settings > API).
3. Execute as migrations de `supabase/migrations/` em ordem (SQL Editor ou `npx supabase db push`).
4. Configure o e-mail de código (templates com `{{ .Token }}`, senha mínima 6, OTP de 6 dígitos).
5. Teste em `/primeiro-acesso` com login `empis`.

Guia atualizado para concluir, testar e publicar: [`GUIA-CONCLUSAO-PUBLICACAO.md`](GUIA-CONCLUSAO-PUBLICACAO.md). Detalhes do Supabase: [`docs/configuracao-supabase.md`](docs/configuracao-supabase.md).

## Desenvolvimento
```bash
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
```

## Build e produção
```bash
npm run build
npm start
```
Em hospedagem (ex.: Vercel), cadastre as 3 variáveis de ambiente e a URL do site no Supabase.

## Logo e tipografia
A logo fica em `public/images/logo/logo-ipe.png` (versão sem margens) e `logo-ipe-original.png` (arquivo recebido). O componente `Logo` preserva a proporção. A fonte do site é Montserrat, a mais próxima da tipografia do logotipo; para trocar, edite `src/app/layout.tsx`.

## Estrutura
Veja [`docs/arquitetura.md`](docs/arquitetura.md).

## Funcionalidades
- Landing, login por escola, primeiro acesso e recuperação por código de 6 dígitos (senha de 6 números, política centralizada).
- Multi-escola com RLS no banco; perfis `admin`, `coordenador`, `funcionario`.
- Painel, turmas (criar, editar, arquivar, pesquisar), alunos (cadastro, edição, pesquisa, matrícula única por escola).
- Importação de `.xlsx` com modelo, validação, prévia e erros por linha.
- Chamada otimizada para celular, proteção contra duplicidade, edição da chamada do dia, histórico com filtros.
- Relatórios por período/turma/aluno/situação e exportação `.xlsx` (`frequencia_DD-MM-AAAA_DD-MM-AAAA.xlsx`).

## Próximas etapas
- Tela para o admin criar/gerenciar usuários e perfis.
- Turmas atribuídas por usuário (“minhas turmas”).
- Justificativa de faltas, observações e gráficos.
- Tipos TypeScript gerados do banco (`supabase gen types`) e testes de RLS automatizados.
- Política de senha mais forte e SMTP próprio.
