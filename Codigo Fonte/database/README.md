# Banco de dados

O banco MySQL `estudai` já existe e é utilizado pela API.

Esta etapa inicial não contém scripts de criação ou alteração de tabelas. Não execute comandos `CREATE`, `ALTER`, `DROP` ou `TRUNCATE` nesta pasta sem uma definição futura da equipe.

A API verifica a conexão por meio de uma consulta somente de leitura (`SELECT 1`) na rota `GET /api/health`.
