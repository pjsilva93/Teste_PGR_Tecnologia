package br.com.pgr.teste.viacep;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ViaCepResposta(
        String cep,
        String logradouro,
        String complemento,
        String bairro,
        String localidade,
        String uf,
        @JsonProperty("erro") Boolean erro) {

    public boolean isErro() {
        return Boolean.TRUE.equals(erro);
    }
}
