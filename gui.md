# GUI — Guia para colocar o IPÊ no ar e completá-lo

Siga as etapas **na ordem**. Marque cada caixa quando terminar. Se algo falhar, vá para a seção **12. Problemas comuns** ou envie a mensagem de erro completa para continuar o desenvolvimento.

> Tempo estimado: etapas 1 a 7 (sistema rodando no seu computador) em 1 a 2 horas. Publicação e extras em mais um ou dois dias.

---

## Mapa das etapas

| # | Etapa | Resultado |
|---|-------|-----------|
| 1 | Preparar o computador | Node, Git e VS Code instalados |
| 2 | Instalar e verificar o projeto | `lint`, `build` e testes passando |
| 3 | Criar o Supabase | Projeto e chaves prontos |
| 4 | Executar as migrations | Banco criado com a EMPIS |
| 5 | Configurar a autenticação | E-mail com código funcionando |
| 6 | Primeiro acesso da EMPIS | Você entra no painel |
| 7 | Testar todas as funções | Checklist funcional |
| 8 | Testar o isolamento entre escolas | Segurança comprovada |
| 9 | Criar usuários e perfis | Coordenador e funcionário |
| 10 | Git e GitHub | Código versionado |
| 11 | Publicar na internet | Sistema acessível online |
| 12 | Problemas comuns | Soluções rápidas |
| 13 | O que ainda falta desenvolver | Lista de funcionalidades futuras |
| 14 | Segurança, LGPD e operação | Itens para uso real |
| 15 | Checklist final | Pronto para o piloto |

---

## 1. Preparar o computador

- [ ] **Node.js 20 ou mais novo.** Baixe a versão LTS em https://nodejs.org e instale. Confira no terminal:
  ```bash
  node -v    # deve mostrar v20 ou maior
  npm -v
  ```
- [ ] **VS Code**: https://code.visualstudio.com
- [ ] **Git**: https://git-scm.com/downloads. Confira com `git --version`.
- [ ] Conta no **GitHub** (https://github.com) e no **Supabase** (https://supabase.com).
- [ ] Um e-mail que **realmente receba mensagens** para a EMPIS (veja a etapa 5, item "Atenção com o e-mail da escola").

---

## 2. Instalar e verificar o projeto

1. Extraia o `ipe.zip`. Deve existir a pasta `ipe/` com `src`, `public`, `package.json` etc.
2. Abra a pasta `ipe` no VS Code (**Arquivo > Abrir Pasta**).
3. Abra o terminal do VS Code (**Terminal > Novo Terminal**) e rode:
   ```bash
   npm install
   ```
   Isso cria a pasta `node_modules` e o arquivo `package-lock.json`. **Guarde o `package-lock.json`** (ele será versionado no Git).
4. Verifique a qualidade do código, um comando por vez:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
5. **Se algum comando falhar:** copie a mensagem inteira (não só a última linha) e envie para corrigir. O código foi escrito sem poder ser compilado, então pequenos ajustes de tipos são esperados.

> `npm run build` também pode reclamar de variáveis de ambiente ausentes. Se isso acontecer, faça as etapas 3 e 4 e repita.

- [ ] `npm install` sem erros
- [ ] `npm run lint` sem erros
- [ ] `npm run typecheck` sem erros
- [ ] `npm test` com todos os testes passando
- [ ] `npm run build` concluído

---

## 3. Criar o projeto no Supabase

1. Acesse https://supabase.com/dashboard e clique em **New project**.
2. Escolha a organização, dê o nome **ipe**, crie uma **senha forte para o banco** (guarde em um gerenciador de senhas) e escolha a região mais próxima (ex.: **South America (São Paulo)**).
3. Aguarde o projeto ficar pronto (1 a 2 minutos).
4. Vá em **Project Settings > API** e localize:
   - **Project URL**
   - **anon public** (chave pública)
   - **service_role** (chave **secreta**)
5. Na raiz do projeto, copie o arquivo de exemplo:
   ```bash
   cp .env.example .env.local
   ```
   (No Windows PowerShell: `copy .env.example .env.local`)
6. Abra `.env.local` e preencha:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

**Regras de ouro**
- A `service_role` **nunca** vai em mensagem, print, GitHub ou variável com prefixo `NEXT_PUBLIC_`.
- O arquivo `.env.local` já está no `.gitignore`. Confirme com `git status` mais tarde: ele não pode aparecer.
- Se uma chave vazar, gere outra em **Project Settings > API** (botão de redefinir).

- [ ] Projeto criado
- [ ] `.env.local` preenchido com as 3 variáveis

---

## 4. Executar as migrations (criar o banco)

As migrations ficam em `supabase/migrations/` e **devem ser executadas em ordem**:

| Ordem | Arquivo | O que faz |
|-------|---------|-----------|
| 1 | `20260101000001_schema.sql` | Tabelas, índices e regras |
| 2 | `20260101000002_rls.sql` | Segurança por escola (RLS) |
| 3 | `20260101000003_functions.sql` | Funções de chamada e importação |
| 4 | `20260101000004_access_attempts.sql` | Controle de tentativas de acesso |
| 5 | `20260101000005_seed_empis.sql` | Cadastra a EMPIS |

### Opção A: pelo painel (mais simples)
1. No Supabase, abra **SQL Editor > New query**.
2. Abra o arquivo 1 no VS Code, copie **todo** o conteúdo, cole no editor e clique em **Run**. Deve aparecer "Success".
3. Repita para os arquivos 2, 3, 4 e 5, **um de cada vez, na ordem**.

### Opção B: pelo terminal (Supabase CLI)
```bash
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF   # o código está na URL do projeto
npx supabase db push
```

### Conferir se deu certo
1. **Table Editor**: devem existir `schools`, `users`, `school_users`, `classes`, `students`, `enrollments`, `attendance_sessions`, `attendance_records`, `access_attempts`.
2. Abra a tabela `schools`: deve haver 1 linha (EMPIS, login `empis`, e-mail `empis@edu.pbh.gov.br`, `activated_at` vazio).
3. Em **Authentication > Policies**, todas as tabelas devem mostrar **RLS enabled**.
4. Se alguma migration der erro, **não pule**: envie a mensagem para corrigir, e depois reaplique apenas a que falhou (se necessário, apague as tabelas criadas pela anterior parcial).

- [ ] 5 migrations executadas sem erro
- [ ] EMPIS aparece em `schools`
- [ ] RLS ativo em todas as tabelas

---

## 5. Configurar a autenticação (e-mail com código)

O código de 6 dígitos é gerado e enviado pelo Supabase Auth. Falta configurar o e-mail para **mostrar o código**.

### 5.1 Provedor de e-mail
1. **Authentication > Providers > Email**.
2. Deixe **Enable Email provider** ligado.
3. Ligue **Confirm email**.
4. Defina **Minimum password length = 6** (a v1 usa senha de 6 números).
5. Se houver a opção de tamanho do código (**Email OTP Length**), deixe **6**. Mantenha a expiração curta (ex.: 600 segundos).

### 5.2 Modelos de e-mail (obrigatório)
Em **Authentication > Email Templates**, edite **Magic Link** e **Confirm signup**. Substitua o conteúdo por:

```html
<h2>IPÊ — seu código de acesso</h2>
<p>Use o código abaixo. Ele vale por poucos minutos e só pode ser usado uma vez:</p>
<p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
<p>Se você não pediu este código, ignore este e-mail.</p>
```

Sem `{{ .Token }}` o e-mail chega com link e o sistema não funciona.

### 5.3 Endereços do site
Em **Authentication > URL Configuration**:
- **Site URL**: `http://localhost:3000` por enquanto (troque pela URL real na etapa 11).
- **Redirect URLs**: adicione `http://localhost:3000/**`.

### 5.4 SMTP próprio (fortemente recomendado)
O envio padrão do Supabase tem limite muito baixo e pode cair em spam.
1. **Project Settings > Authentication > SMTP Settings** (ou **Authentication > SMTP**).
2. Ative **Custom SMTP** e preencha com um provedor (Resend, Brevo, Amazon SES, Mailgun, ou o SMTP da própria instituição, se permitir).
3. Remetente sugerido: `IPÊ <nao-responda@seudominio.gov.br>`.
4. Envie um e-mail de teste pelo próprio painel.

### 5.5 Atenção com o e-mail da escola
O primeiro acesso depende de **`empis@edu.pbh.gov.br` receber o e-mail**. Antes de seguir:
- Confirme com a TI se essa caixa existe e recebe mensagens de fora da prefeitura.
- Se não receber, existem duas saídas: (a) pedir liberação do remetente à TI; ou (b) trocar o e-mail da escola no banco por um que receba:
  ```sql
  update public.schools set contact_email = 'novo@email.com' where login = 'empis';
  ```

- [ ] Senha mínima 6 e confirmação de e-mail ligadas
- [ ] Templates com `{{ .Token }}`
- [ ] Site URL configurada
- [ ] SMTP testado (ou ciente do limite do e-mail padrão)
- [ ] Caixa da escola recebe e-mails

---

## 6. Primeiro acesso da EMPIS

1. No terminal: `npm run dev`
2. Abra http://localhost:3000 e clique em **Entrar na minha escola**, depois em **Primeiro acesso**.
3. Preencha: login `empis` e e-mail `empis@edu.pbh.gov.br` (ou o e-mail que você colocou no banco).
4. Abra a caixa de entrada (confira também o spam), copie o código de 6 dígitos e digite.
5. Crie uma senha de **6 números** e confirme.
6. Você deve cair no **painel**. Esse usuário é **admin** da EMPIS.
7. Saia (menu **Configurações > Sair do sistema**) e entre de novo em `/login` com `empis` e a senha criada.
8. Teste **Esqueci minha senha**: login + e-mail, código, nova senha, e depois login.

**Verificações no banco:** `schools.activated_at` deve estar preenchido, e `school_users` deve ter 1 linha com `role = admin`.

- [ ] Primeiro acesso concluído
- [ ] Login com senha funciona
- [ ] Recuperação de acesso funciona
- [ ] Segunda tentativa de primeiro acesso é recusada ("já foi feito")

---

## 7. Testar todas as funções (checklist funcional)

Faça logado como admin, **preferencialmente pelo celular** (veja o endereço da rede no terminal, ou use as ferramentas de dispositivo do navegador).

**Turmas**
- [ ] Criar a turma "1º Grupo" (integral) e a "2º Grupo"
- [ ] Tentar criar nome e turno repetidos: deve avisar
- [ ] Editar, arquivar, mostrar arquivadas e reativar
- [ ] Pesquisar por nome ou responsável

**Alunos**
- [ ] Cadastrar um aluno com turma
- [ ] Tentar repetir a matrícula: deve avisar
- [ ] Editar e inativar aluno
- [ ] Pesquisar por nome e matrícula, filtrar por turma

**Importação de Excel**
- [ ] Em **Alunos > Importar Excel**, baixar o modelo
- [ ] Preencher ~30 alunos e importar: conferir a prévia e o resumo
- [ ] Testar planilha com erros: matrícula vazia, repetida, data inválida, coluna faltando, arquivo `.csv`, arquivo maior que 2 MB
- [ ] Reimportar a mesma planilha: os alunos devem ser **atualizados**, não duplicados

**Chamada**
- [ ] Abrir **Frequência**, escolher a turma, **Marcar todos presentes**, mudar alguns para ausente
- [ ] Tentar finalizar com alunos sem marcação: deve avisar quantos faltam
- [ ] Finalizar e conferir o resumo
- [ ] Abrir a mesma turma e data: deve mostrar o aviso de chamada já registrada, e permitir atualizar sem duplicar
- [ ] No banco, `attendance_sessions` deve ter **uma** linha por turma e dia

**Histórico e relatórios**
- [ ] **Frequência > Histórico**: filtrar por período, turma, aluno e situação
- [ ] **Relatórios**: resumo, chamadas e dados detalhados batem com o que foi marcado
- [ ] **Exportar Excel**: o arquivo se chama `frequencia_DD-MM-AAAA_DD-MM-AAAA.xlsx` e abre no Excel com as colunas Data, Turma, Aluno, Matrícula, Situação, Responsável

**Interface**
- [ ] O logo aparece em login, cabeçalho e menu, sem distorção
- [ ] O rodapé "Desenvolvido por ... Todos os direitos reservados." aparece
- [ ] Sessão expirada (apague os cookies do site e recarregue uma página interna): vai ao login com aviso

---

## 8. Testar o isolamento entre escolas (segurança)

Este teste prova que uma escola **não** vê dados de outra. **Faça antes de usar dados reais.**

1. No **SQL Editor**, crie a escola B:
   ```sql
   insert into public.schools (name, acronym, login, contact_email, activated_at)
   values ('Escola Teste B', 'ETB', 'etb', 'etb@exemplo.com', now());
   ```
2. Em **Authentication > Users > Add user > Create new user**, crie `etb@exemplo.com` com uma senha de 6 números e marque **Auto Confirm User**.
3. Vincule o usuário à escola B como admin:
   ```sql
   insert into public.school_users (school_id, user_id, role)
   select s.id, u.id, 'admin'
   from public.schools s, public.users u
   where s.login = 'etb' and u.email = 'etb@exemplo.com';
   ```
4. Entre no sistema com login `etb` e a senha. O painel deve mostrar **0 turmas e 0 alunos** (nada da EMPIS).
5. Crie uma turma na escola B e confirme que ela **não aparece** na EMPIS, e vice-versa.
6. Teste direto no banco (como se fosse o usuário B). Troque `UUID_DO_USUARIO_B` pelo `id` dele em `public.users`:
   ```sql
   begin;
   set local role authenticated;
   set local request.jwt.claims = '{"sub":"UUID_DO_USUARIO_B"}';
   select count(*) from public.classes;   -- só as da escola B
   select count(*) from public.students;  -- só os da escola B
   rollback;
   ```
7. Tentativa de burlar: ainda como usuário B, tente inserir um aluno com o `school_id` da EMPIS. Deve dar erro de permissão:
   ```sql
   begin;
   set local role authenticated;
   set local request.jwt.claims = '{"sub":"UUID_DO_USUARIO_B"}';
   insert into public.students (school_id, name, registration)
   select id, 'Intruso', '999' from public.schools where login = 'empis';
   rollback;
   ```
8. Apague os dados de teste quando terminar (escola B e o usuário).

- [ ] Escola B não vê dados da EMPIS
- [ ] Inserção cruzada é bloqueada

---

## 9. Criar usuários e perfis (coordenador e funcionário)

Na v1 **não existe tela** para isso. Faça assim:

1. **Authentication > Users > Add user**: informe o e-mail e uma senha de 6 números, marque **Auto Confirm User**.
2. Vincule ao perfil desejado (`admin`, `coordenador` ou `funcionario`):
   ```sql
   insert into public.school_users (school_id, user_id, role)
   select s.id, u.id, 'funcionario'
   from public.schools s, public.users u
   where s.login = 'empis' and u.email = 'funcionario@exemplo.com';
   ```
3. Informe o nome (aparece no painel e nos relatórios):
   ```sql
   update public.users set full_name = 'Maria Souza' where email = 'funcionario@exemplo.com';
   ```
4. Esse usuário entra em `/login` digitando o **próprio e-mail** no campo de login, mais a senha.

**O que cada perfil faz**

| Perfil | Pode |
|--------|------|
| admin | Tudo |
| coordenador | Turmas, alunos, importação, chamada, relatórios |
| funcionario | Fazer chamada, consultar turmas, alunos, histórico e relatórios |

- [ ] Usuário `funcionario` consegue fazer chamada e **não** vê botões de criar turma ou aluno
- [ ] Usuário `coordenador` cria turmas e importa alunos

> Limitação conhecida: a recuperação de senha por código só funciona para a conta da escola. Para os demais, redefina a senha em **Authentication > Users** (ou desenvolva a etapa 13, item A).

---

## 10. Git e GitHub

1. No GitHub, clique em **New repository**, nome `ipe`, deixe **Private**, **sem** README.
2. No terminal, dentro da pasta do projeto:
   ```bash
   git init
   git add .
   git status
   ```
   **Confira:** `.env.local` e `node_modules` **não** podem aparecer na lista.
3. Continue:
   ```bash
   git commit -m "IPÊ: primeira versão"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/ipe.git
   git push -u origin main
   ```
4. Boas práticas: trabalhe em branches (`git checkout -b nome-da-tarefa`) e faça commits pequenos.
5. Ative em **Settings > Code security** o alerta de segredos (secret scanning), se disponível.

- [ ] Repositório privado criado
- [ ] Nenhuma chave no repositório

---

## 11. Publicar na internet (Vercel)

1. Entre em https://vercel.com com sua conta do GitHub e clique em **Add New > Project**.
2. Importe o repositório `ipe`. O framework Next.js é detectado sozinho.
3. Em **Environment Variables**, cadastre as **3 variáveis** do `.env.local`.
4. Clique em **Deploy** e aguarde.
5. Copie a URL gerada (ex.: `https://ipe-xxxx.vercel.app`).
6. Volte ao Supabase, **Authentication > URL Configuration**:
   - **Site URL** = a URL do site
   - **Redirect URLs** = `https://SUA-URL/**`
7. Teste na internet: primeiro acesso (se ainda não feito), login, uma chamada, exportação.
8. **Domínio próprio** (opcional): na Vercel, **Settings > Domains**, e repita o passo 6 com o novo endereço.
9. **Backups:** no Supabase, **Database > Backups** (planos pagos têm backup diário). No plano gratuito, exporte periodicamente (`npx supabase db dump -f backup.sql`).
10. Crie dois ambientes se possível: um projeto Supabase de **teste** e outro de **produção**, para não testar com dados reais.

- [ ] Site publicado e funcionando
- [ ] URLs do Supabase atualizadas
- [ ] Plano de backup definido

---

## 12. Problemas comuns

| Sintoma | Causa provável | Como resolver |
|---------|----------------|---------------|
| "SUPABASE_SERVICE_ROLE_KEY não configurada" | Falta a variável | Preencha no `.env.local` e **reinicie** o `npm run dev` |
| Tela branca ou erro ao abrir qualquer página | `NEXT_PUBLIC_SUPABASE_URL` ou `ANON_KEY` ausente ou errada | Confira as chaves, sem espaços ou aspas |
| O e-mail chega com link, sem código | Template sem `{{ .Token }}` | Etapa 5.2 |
| E-mail não chega | Spam, caixa inexistente, limite do e-mail padrão | Confira spam, use SMTP próprio, peça liberação à TI |
| "Aguarde um minuto antes de pedir outro código" | Limite do Supabase | Espere e peça de novo |
| "Muitas tentativas. Aguarde 15 minutos" | Limite do app | Espere, ou limpe `access_attempts` (veja abaixo) |
| "Código inválido ou expirado" | Digitou errado, código antigo | Peça um novo código e use o mais recente |
| "relation ... does not exist" | Migration não executada | Etapa 4, na ordem |
| Relatório ou histórico vazio com erro de relação (`attendance_sessions_created_by_fkey`) | Nome da chave estrangeira diferente | No Supabase, veja o nome real em **Database > Tables > attendance_sessions > Relationships** e ajuste em `src/services/reports.ts` |
| "Acesso não autorizado" depois do login | Usuário sem vínculo em `school_users` | Etapa 9 (insert em `school_users`) |
| Fica voltando para o login | Cookies bloqueados ou Site URL errada | Teste em janela anônima, confira etapa 5.3 |
| Importação falha com "Turma não encontrada" | Turma arquivada ou de outra escola | Escolha uma turma ativa |
| `npm run build` falha por tipos | Código escrito sem compilar | Envie a mensagem completa para corrigir |

**Liberar o bloqueio de tentativas (apenas para testes):**
```sql
delete from public.access_attempts;
```

---

## 13. O que ainda falta desenvolver

Itens em ordem sugerida. Para pedir cada um, copie o texto do item e envie.

### A. Gestão de usuários (prioridade alta)
- Tela do admin para criar, convidar, desativar e mudar perfil de usuários da escola.
- Convite por e-mail com definição de senha pelo próprio usuário.
- Recuperação de senha para qualquer usuário (não só a conta da escola).
- Campo de nome completo no cadastro, e troca de senha estando logado.

### B. Turmas e alunos (prioridade alta)
- Tela da turma com a lista de alunos, adicionar, transferir e remover aluno da turma.
- Turmas atribuídas a cada funcionário ("Minhas turmas" só com as dele).
- Inativar ou excluir aluno com regras para o histórico.
- Campos extras (responsável legal, telefone, observações), se a escola precisar.

### C. Frequência (prioridade média)
- Falta justificada, atraso e observação por aluno.
- Botão de excluir chamada (admin) e registro de quem alterou e quando.
- Regra de prazo para editar chamadas antigas.
- Funcionamento com internet instável (salvar depois).

### D. Relatórios (prioridade média)
- Percentual de frequência por aluno e alerta de muitas faltas.
- Gráficos simples e versão para imprimir ou PDF.
- Relatório mensal consolidado por turma.

### E. Administração multi-escola (prioridade média)
- Tela de super administrador para cadastrar escolas novas (hoje é por SQL) e editar dados da escola.
- Painel comparativo entre escolas, se a rede quiser.

### F. Qualidade técnica (prioridade alta antes do piloto)
- Gerar tipos do banco: `npx supabase gen types typescript --project-id SEU_ID > src/types/database.ts` e usar no cliente.
- Testes automáticos do RLS (um usuário nunca vê outra escola) e testes de ponta a ponta (Playwright).
- Paginação nas listas (hoje a de alunos mostra até 500).
- Páginas de erro e "não encontrado", e proteção contra robôs no login.
- Cabeçalhos de segurança no `next.config.ts` e limite de tentativas por IP também no login por e-mail.
- Ícones do favicon em vários tamanhos e instalação como app no celular (PWA).
- GitHub Actions rodando `lint`, `typecheck`, `test` e `build` a cada alteração.

---

## 14. Segurança, LGPD e operação (antes de usar com dados reais)

O sistema guarda **dados de crianças**. Antes do piloto:

- [ ] Alinhar com a Secretaria/direção quem é o responsável pelos dados (controlador) e quem opera o sistema.
- [ ] Redigir política de privacidade e termos de uso, e exibi-los no sistema.
- [ ] Definir por quanto tempo os dados ficam guardados e como corrigir ou excluir um aluno a pedido.
- [ ] Coletar o mínimo de dados necessário (hoje: nome, matrícula e nascimento).
- [ ] Verificar se o uso de nuvem no exterior (Supabase/Vercel) é permitido pela política da prefeitura. Se não for, consulte a TI sobre alternativas de hospedagem.
- [ ] Guardar as chaves em gerenciador de senhas e trocar a `service_role` se houver suspeita de vazamento.
- [ ] Ativar verificação em duas etapas nas contas do Supabase, Vercel e GitHub.
- [ ] Limpar tentativas antigas periodicamente:
  ```sql
  delete from public.access_attempts where created_at < now() - interval '7 days';
  ```
  (pode ser agendado com a extensão `pg_cron` do Supabase)
- [ ] Monitorar erros em produção (ex.: Sentry) e acompanhar os logs do Supabase.
- [ ] Escrever um manual de uma página para a equipe (como fazer chamada, importar planilha, pedir ajuda) e treinar os usuários.
- [ ] Fazer um **piloto** com uma ou duas turmas da EMPIS por 2 semanas, coletando problemas antes de abrir para todas.

---

## 15. Checklist final

- [ ] Etapas 1 a 7 concluídas: sistema rodando no seu computador
- [ ] Etapa 8: isolamento entre escolas comprovado
- [ ] Etapa 9: perfis testados
- [ ] Etapas 10 e 11: código no GitHub e site publicado
- [ ] Etapa 14: LGPD, backups e treinamento resolvidos
- [ ] Itens A, B e F da etapa 13 desenvolvidos
- [ ] Piloto na EMPIS concluído sem problemas graves

Quando todos estiverem marcados, o IPÊ está pronto para uso real e para receber as demais escolas.

---

Desenvolvido por joao.almeida@edu.pbh.gov.br — Todos os direitos reservados.
