CREATE TABLE tokens_atualizacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL,
    hash_token VARCHAR(64) NOT NULL,
    expira_em TIMESTAMP NOT NULL,
    revogado_em TIMESTAMP,
    substituido_por_id UUID,
    hash_user_agent VARCHAR(64),
    hash_ip VARCHAR(64),
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_tokens_atualizacao_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_tokens_atualizacao_substituido FOREIGN KEY (substituido_por_id) REFERENCES tokens_atualizacao(id) ON DELETE SET NULL,
    CONSTRAINT uk_tokens_atualizacao_hash UNIQUE (hash_token)
);

CREATE INDEX idx_tokens_atualizacao_usuario ON tokens_atualizacao(usuario_id);
