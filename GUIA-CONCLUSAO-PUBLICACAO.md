# IPÊ — Guia para concluir, testar e publicar

Este roteiro explica como preparar o ambiente, configurar o Supabase, testar a aplicação e publicar o IPÊ na Vercel. Siga as etapas em ordem e mantenha as chaves fora do Git.

> **Importante:** a compilação corrigida e os testes automatizados validam a base técnica, não substituem testes completos de segurança, privacidade, operação escolar ou conformidade com as regras da rede. O sistema trata dados de crianças: não use dados reais até obter as aprovações institucionais necessárias.

## 1. O que você precisa

- Node.js 20 ou superior e npm.
- Git e uma conta GitHub (repositório privado recomendado).
- Uma conta Supabase e uma conta Vercel.
- Acesso a um endereço de e-mail que possa receber os códigos de autenticação.
- Um computador com terminal e editor de código, como o VS Code.

Confira as versões:

```bash
node --version
npm --version
git --version
```

## 2. Instalar e validar o projeto

1. Extraia o arquivo do projeto e abra a pasta que contém `package.json` no terminal.
2. Instale as dependências:

   ```bash
   npm install
   ```

   Preserve e versione `package-lock.json`, se ele for criado.

3. Rode as verificações:

   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

   Os testes automatizados cobrem funções de autenticação, frequência e planilhas. O build de produção exige que a configuração TypeScript esteja válida. A compilação corrigida não precisa de chaves Supabase para compilar, mas a aplicação não funcionará de ponta a ponta até configurar o Supabase.

4. Inicie localmente:

   ```bash
   npm run dev
   ```

   Abra `http://localhost:3000`. Pare o servidor com `Ctrl+C`.

## 3. Criar e configurar o Supabase

1. Crie um projeto Supabase; escolha uma região adequada e guarde a senha do banco num gerenciador de senhas.
2. No painel, abra **Project Settings → API** e copie a URL do projeto, a chave pública (`anon`/publishable, conforme a interface) e a chave secreta de servidor (`service_role`/secret, conforme a interface).
3. Na raiz do projeto, crie `.env.local` a partir do modelo:

   ```bash
   cp .env.example .env.local
   ```

   No PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Preencha `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
   SUPABASE_SERVICE_ROLE_KEY=SUA_CHAVE_SECRETA
   ```

   Use os valores reais do seu projeto. Não inclua espaços extras nem publique os valores.

**Segurança:** `SUPABASE_SERVICE_ROLE_KEY` concede privilégios elevados. Nunca a coloque em código de navegador, em variável com prefixo `NEXT_PUBLIC_`, em screenshots, mensagens ou no GitHub. `.env.local` deve permanecer ignorado pelo Git. Se uma chave for exposta, revogue-a/rotacione-a no painel Supabase imediatamente.

## 4. Criar as tabelas e políticas do banco

As cinco migrations ficam em `supabase/migrations/` e devem rodar nesta ordem:

1. `20260101000001_schema.sql`
2. `20260101000002_rls.sql`
3. `20260101000003_functions.sql`
4. `20260101000004_access_attempts.sql`
5. `20260101000005_seed_empis.sql`

Para uma primeira instalação, a forma mais simples é abrir **SQL Editor** no Supabase, executar cada arquivo completo, um por vez, na ordem indicada, e confirmar que cada execução terminou sem erro. Não pule uma migration que falhou. Se estiver usando Supabase CLI, faça login, vincule o projeto correto e aplique as migrations com o fluxo apropriado; confira o projeto vinculado antes de executar alterações.

Depois, confira no Table Editor se existem as tabelas do esquema — incluindo `schools`, `users`, `school_users`, `classes`, `students`, `enrollments`, `attendance_sessions`, `attendance_records` e `access_attempts` — e se RLS está habilitado nas tabelas protegidas. A migration de seed inclui a escola EMPIS; confirme os dados e o e-mail de contato antes de solicitar o primeiro acesso.

## 5. Ajustar autenticação e e-mail

No painel Supabase, reveja **Authentication → Providers/Sign in** e as configurações de e-mail. O fluxo do aplicativo usa códigos de verificação de seis dígitos e uma senha de seis números. Configure o provedor e os templates para apresentar `{{ .Token }}` como código, não apenas um link; os nomes/opções exatos do painel podem variar.

Em **Authentication → URL Configuration**, durante o desenvolvimento local:

- Site URL: `http://localhost:3000`
- Redirect URL permitida: `http://localhost:3000/**`

Confirme que o endereço cadastrado para a escola realmente recebe mensagens, inclusive de remetentes externos. O serviço de e-mail padrão pode ter limites de envio; para um piloto, configure e teste SMTP autorizado pela instituição. Nunca teste envio para destinatários sem permissão.

## 6. Primeiro acesso e testes locais

1. Execute `npm run dev`.
2. Abra `http://localhost:3000`, escolha o acesso à escola e siga **Primeiro acesso**.
3. Use o login da escola cadastrado no banco e o e-mail correspondente. Obtenha o código na caixa de entrada e crie uma senha conforme as regras apresentadas pela aplicação.
4. Saia e teste o login normal e, depois, o fluxo de recuperação.
5. Use somente dados fictícios e confira as operações: criar/editar/arquivar turma; cadastrar e pesquisar alunos; baixar e importar o modelo de planilha; registrar e editar frequência; filtrar histórico/relatórios e exportar Excel.
6. Tente entradas inválidas e planilhas malformadas com dados fictícios. Confira mensagens de erro e confirme que a interface funciona em celular.
7. Teste com duas escolas de teste e usuários isolados: confirme que uma escola não consegue ler ou modificar registros da outra. Não considere o RLS validado só porque as páginas parecem separadas; teste também as políticas e acessos no banco, sem usar a chave `service_role` para simular um usuário comum.

Antes de marcar como pronto, execute novamente `npm run lint`, `npm run typecheck`, `npm test` e `npm run build`.

## 7. Pontos que ainda exigem decisão ou desenvolvimento

O README do projeto lista itens planejados. Entre eles estão uma tela administrativa completa para criar e gerenciar usuários, recursos adicionais de turmas/alunos, gráficos ou relatórios extras, tipos gerados do banco, automação de testes de RLS e paginação. Confirme no código e teste as necessidades da sua escola; não presuma que uma funcionalidade planejada já existe.

Antes de uso institucional, valide especificamente: perfis e permissões de ponta a ponta; recuperação de senha para todas as contas; política de backup e restauração; monitoramento e suporte; requisitos de disponibilidade; retenção, correção e exclusão de dados; e conformidade com as regras da prefeitura/Secretaria e com a LGPD. Obtenha avaliação da TI e do responsável institucional pelos dados. Faça um piloto controlado apenas após essas aprovações.

## 8. Colocar o código no GitHub com segurança

1. Crie um repositório **privado** no GitHub.
2. Na pasta do projeto:

   ```bash
   git init
   git add .
   git status
   ```

3. Antes do commit, verifique cuidadosamente que `.env.local`, segredos, arquivos de exportação e `node_modules` não estão preparados para envio. Se um segredo já foi commitado, removê-lo do arquivo não basta: rotacione-o e limpe o histórico conforme procedimento seguro.
4. Faça o commit e configure o repositório remoto:

   ```bash
   git commit -m "Preparar primeira versão do IPÊ"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/ipe.git
   git push -u origin main
   ```

## 9. Publicar na Vercel

1. Entre na Vercel com a conta autorizada e importe o repositório GitHub privado.
2. Confirme que a Vercel identificou Next.js e as configurações padrão de build (`npm run build`).
3. Nas variáveis de ambiente do projeto Vercel, adicione as três variáveis de `.env.local` para os ambientes necessários (Preview e Production devem apontar para projetos Supabase separados, quando possível). Não envie o arquivo `.env.local` para a Vercel como artefato público.
4. Inicie o deploy e aguarde a conclusão. Se falhar, consulte o log completo; não copie chaves ou tokens ao pedir ajuda.
5. Copie a URL HTTPS publicada. No Supabase, atualize **Authentication → URL Configuration** com a URL de produção como Site URL e inclua a URL de produção nas Redirect URLs permitidas. Mantenha localhost permitido apenas se ainda for necessário para desenvolvimento.
6. Faça um novo deploy se a alteração de configuração exigir isso e teste login, código por e-mail, cadastro fictício, frequência, relatórios e exportação na URL HTTPS.
7. Só associe domínio próprio depois de verificar DNS e HTTPS; inclua também o domínio final nas URLs permitidas do Supabase.

A publicação hospedada não foi feita neste guia: depende de contas, aprovações, credenciais e configuração nos painéis do usuário.

## 10. Operação e proteção dos dados

- Ative autenticação multifator nas contas GitHub, Vercel e Supabase.
- Use projetos Supabase separados para testes e produção; nunca experimente migrations ou importações em produção sem backup e plano de reversão.
- Estabeleça backups e teste restauração. Uma exportação de banco não substitui um teste de recuperação.
- Restrinja quem pode ver dados e segredos; revise periodicamente usuários e chaves.
- Defina processo institucional para incidentes, pedidos de acesso/correção/exclusão e retenção de dados.
- Monitore logs do Supabase e da hospedagem, evitando registrar dados pessoais desnecessários.
- Forneça treinamento e um canal de suporte aos usuários.

## 11. Diagnóstico rápido

| Sintoma | Verificação inicial |
|---|---|
| Erro de variável Supabase ausente | Confira as três variáveis no `.env.local` local ou nos ambientes Vercel; reinicie o servidor local após editar. |
| Login volta para a tela de acesso | Confira cookies, URL e Redirect URLs do Supabase, além da sessão e vínculo da conta à escola. |
| Código não chega ou chega como link | Confira endereço, spam, limites de envio, SMTP e se o template exibe `{{ .Token }}`. |
| Erro `relation does not exist` | Confira se todas as migrations foram executadas na ordem e no projeto Supabase correto. |
| Acesso negado após autenticar | Confira se o usuário existe e está vinculado à escola e ao perfil necessários. Não desative RLS para contornar. |
| Build falha na Vercel | Leia o primeiro erro do log e reproduza localmente com `npm run typecheck` e `npm run build`. Nunca inclua segredos no relatório. |
| Exportação/importação de planilha falha | Use o modelo fornecido, valide cabeçalhos e dados, e repita com arquivo fictício pequeno. |

## Checklist de publicação

- [ ] Instalação, lint, verificação de tipos, testes e build passam.
- [ ] Migrations e RLS foram conferidos no projeto correto.
- [ ] SMTP, templates e URLs de autenticação foram testados.
- [ ] Fluxos funcionais e isolamento entre escolas foram testados com dados fictícios.
- [ ] Repositório privado sem segredos ou dados pessoais.
- [ ] Variáveis configuradas em cada ambiente Vercel.
- [ ] URL HTTPS final configurada no Supabase e testada.
- [ ] Aprovação institucional, avaliação de privacidade, backup/restauração, suporte e plano de operação concluídos antes de qualquer dado real.

---

Guia de apoio para o projeto IPÊ. Revise as telas do Supabase/Vercel e as políticas da organização, pois interfaces e planos desses serviços podem mudar.