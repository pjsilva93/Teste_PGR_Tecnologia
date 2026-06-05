-- Preserva o identificador histórico mesmo após a exclusão do usuário.
ALTER TABLE logs_auditoria
    DROP CONSTRAINT IF EXISTS fk_logs_auditoria_ator;
