package br.com.pgr.teste.endereco.dto;

import br.com.pgr.teste.comum.validacao.CepValido;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CriarEnderecoRequest(
        @CepValido @NotBlank String cep,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        @Size(min = 2, max = 2) String estado) {}
