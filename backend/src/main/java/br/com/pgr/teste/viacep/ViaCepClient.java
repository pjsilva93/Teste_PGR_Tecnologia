package br.com.pgr.teste.viacep;

import br.com.pgr.teste.comum.excecao.NegocioException;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

@Component
public class ViaCepClient {

    private final RestClient restClient;

    public ViaCepClient(RestClient viaCepRestClient) {
        this.restClient = viaCepRestClient;
    }

    @Cacheable(value = "viacep", key = "#cep", unless = "#result == null")
    public ViaCepResposta buscar(String cep) {
        String normalizado = cep.replaceAll("\\D", "");
        if (!normalizado.matches("^[0-9]{8}$")) {
            throw new NegocioException("CEP inválido", HttpStatus.BAD_REQUEST);
        }
        try {
            ViaCepResposta resp =
                    restClient
                            .get()
                            .uri("/{cep}/json/", normalizado)
                            .retrieve()
                            .onStatus(
                                    HttpStatusCode::is4xxClientError,
                                    (req, res) -> {
                                        throw new NegocioException(
                                                "CEP inválido", HttpStatus.BAD_REQUEST);
                                    })
                            .onStatus(
                                    HttpStatusCode::is5xxServerError,
                                    (req, res) -> {
                                        throw new NegocioException(
                                                "ViaCEP indisponível",
                                                HttpStatus.SERVICE_UNAVAILABLE);
                                    })
                            .body(ViaCepResposta.class);
            if (resp == null || resp.isErro()) {
                throw new NegocioException("CEP não encontrado", HttpStatus.NOT_FOUND);
            }
            return resp;
        } catch (NegocioException e) {
            throw e;
        } catch (ResourceAccessException e) {
            throw new NegocioException("ViaCEP timeout", HttpStatus.GATEWAY_TIMEOUT);
        }
    }
}
