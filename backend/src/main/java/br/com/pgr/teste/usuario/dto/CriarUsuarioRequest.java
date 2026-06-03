package br.com.pgr.teste.usuario.dto;

import br.com.pgr.teste.comum.validacao.SenhaForte;
import br.com.pgr.teste.usuario.Papel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CriarUsuarioRequest(
        @NotBlank @Size(min = 2, max = 120) String nome,
        @Email @NotBlank String email,
        @SenhaForte String senha,
        Papel papel) {}
