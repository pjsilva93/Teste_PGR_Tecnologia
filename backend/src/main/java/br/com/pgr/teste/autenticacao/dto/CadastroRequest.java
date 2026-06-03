package br.com.pgr.teste.autenticacao.dto;

import br.com.pgr.teste.comum.validacao.SenhaForte;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CadastroRequest(
        @NotBlank @Size(min = 2, max = 120) String nome,
        @Email @NotBlank String email,
        @SenhaForte String senha) {}
