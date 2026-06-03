package br.com.pgr.teste.endereco.dto;

import java.time.Instant;
import java.util.UUID;

public record EnderecoResposta(
        UUID id,
        UUID usuarioId,
        String cep,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        Instant criadoEm,
        Instant atualizadoEm) {}
