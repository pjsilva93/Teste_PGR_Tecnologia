package br.com.pgr.teste.usuarioendereco.dto;

import java.time.Instant;
import java.util.UUID;

public record VinculoResposta(
        UUID usuarioId,
        String usuarioNome,
        String usuarioEmail,
        UUID enderecoId,
        String enderecoResumo,
        Instant criadoEm) {}
