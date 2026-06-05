package br.com.pgr.teste.usuarioendereco.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CriarVinculoRequest(@NotNull UUID usuarioId, @NotNull UUID enderecoId) {}
