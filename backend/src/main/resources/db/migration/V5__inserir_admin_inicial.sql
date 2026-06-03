INSERT INTO usuarios (id, nome, email, senha_hash, papel, ativo, criado_em, atualizado_em)
VALUES (
    gen_random_uuid(),
    'Administrador',
    'admin@pgr.com.br',
    '$2a$12$RRnG15EYHYLZAQis2HbaMOyedkFoNrC8nmCvZKTA2lMMJS2m/l.1K',
    'ADMIN',
    true,
    NOW(),
    NOW()
);
