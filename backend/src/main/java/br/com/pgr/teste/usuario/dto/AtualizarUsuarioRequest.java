package br.com.pgr.teste.usuario.dto;

import br.com.pgr.teste.comum.validacao.SenhaForte;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record AtualizarUsuarioRequest(
        @Size(min = 2, max = 120) String nome,
        @Email String email,
        @SenhaForte(opcional = true) String senha) {}
