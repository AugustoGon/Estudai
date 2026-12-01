-- Adicionar campo para solicitação de monitor
ALTER TABLE estudantes 
ADD COLUMN solicitacao_monitor ENUM('NAO_SOLICITADO', 'PENDENTE', 'APROVADO', 'RECUSADO') 
NOT NULL DEFAULT 'NAO_SOLICITADO' 
AFTER perfil;