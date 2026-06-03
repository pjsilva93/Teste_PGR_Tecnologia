package br.com.pgr.teste.usuario.dto;

import br.com.pgr.teste.usuario.Papel;
import java.time.Instant;
import java.util.UUID;

public record UsuarioResposta(
        UUID id,
        String nome,
        String email,
        Papel papel,
        boolean ativo,
        Instant criadoEm,
        Instant atualizadoEm) {}
