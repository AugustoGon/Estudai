# Banco de dados

O banco MySQL `estudai` já existe e é utilizado pela API.

O script `estudai.sql` cria a estrutura inicial, incluindo os campos `perfil` e `solicitacao_monitor` da tabela `estudantes`, usados pela autenticação e pela solicitação de perfil de monitor.

Para atualizar um banco existente, execute uma única vez as migrações `backend/add_perfil_column.sql` e `backend/add_monitor_request.sql`, nessa ordem. A API verifica a conexão por meio de uma consulta somente de leitura (`SELECT 1`) na rota `GET /api/health`.

## Contas locais de teste

O `estudai.sql` inclui duas contas para desenvolvimento:

| Perfil | E-mail | Senha |
|---|---|---|
| ESTUDANTE | `estudante.teste@estudai.test` | `EstudaiAluno123!` |
| MONITOR (permissões administrativas) | `monitor.teste@estudai.test` | `EstudaiMonitor123!` |

As senhas são armazenadas como hashes bcrypt. Essas credenciais são públicas e servem somente para desenvolvimento local; não as utilize em produção.
