package br.com.pgr.teste.auditoria.dto;

import java.time.Instant;
import java.util.UUID;

public record LogAuditoriaResposta(
        UUID id,
        UUID usuarioAtorId,
        String acao,
        String tipoAlvo,
        UUID alvoId,
        boolean sucesso,
        Instant criadoEm) {}
