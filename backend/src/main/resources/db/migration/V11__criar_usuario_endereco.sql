-- Cria a tabela de vínculo N:N entre usuario e endereco, preservando os
-- vínculos atuais antes de tornar o endereço independente.

CREATE TABLE usuario_endereco (
    usuario_id  UUID NOT NULL REFERENCES usuarios(id)  ON DELETE CASCADE,
    endereco_id UUID NOT NULL REFERENCES enderecos(id) ON DELETE CASCADE,
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (usuario_id, endereco_id)
);

CREATE INDEX idx_usuario_endereco_endereco ON usuario_endereco (endereco_id);

INSERT INTO usuario_endereco (usuario_id, endereco_id, criado_em)
SELECT usuario_id, id, COALESCE(criado_em, NOW())
FROM enderecos
WHERE usuario_id IS NOT NULL;

ALTER TABLE enderecos DROP COLUMN usuario_id;
