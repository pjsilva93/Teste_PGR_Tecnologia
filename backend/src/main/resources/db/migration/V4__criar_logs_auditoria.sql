CREATE TABLE logs_auditoria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_ator_id UUID,
    acao VARCHAR(60) NOT NULL,
    tipo_alvo VARCHAR(50),
    alvo_id UUID,
    sucesso BOOLEAN NOT NULL DEFAULT TRUE,
    hash_ip VARCHAR(64),
    hash_user_agent VARCHAR(64),
    detalhes TEXT,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_logs_auditoria_ator FOREIGN KEY (usuario_ator_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE INDEX idx_logs_auditoria_ator ON logs_auditoria(usuario_ator_id);
CREATE INDEX idx_logs_auditoria_criado ON logs_auditoria(criado_em);
CREATE INDEX idx_logs_auditoria_acao ON logs_auditoria(acao);
