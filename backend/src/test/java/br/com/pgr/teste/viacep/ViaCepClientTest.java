package br.com.pgr.teste.viacep;

import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.ok;
import static com.github.tomakehurst.wiremock.client.WireMock.serverError;
import static com.github.tomakehurst.wiremock.client.WireMock.stubFor;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import br.com.pgr.teste.comum.excecao.NegocioException;
import com.github.tomakehurst.wiremock.junit5.WireMockRuntimeInfo;
import com.github.tomakehurst.wiremock.junit5.WireMockTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestClient;

@WireMockTest
class ViaCepClientTest {

    private ViaCepClient client;

    @BeforeEach
    void setup(WireMockRuntimeInfo wm) {
        RestClient restClient =
                RestClient.builder()
                        .baseUrl(wm.getHttpBaseUrl())
                        .defaultHeader("Accept", "application/json")
                        .build();
        client = new ViaCepClient(restClient);
    }

    @Test
    void buscar_cepValido_retornaResposta() {
        stubFor(
                get("/01001000/json/")
                        .willReturn(
                                ok().withHeader("Content-Type", "application/json")
                                        .withBody(
                                                """
                                                {"cep":"01001-000","logradouro":"Praça da Sé",
                                                 "complemento":"lado ímpar","bairro":"Sé",
                                                 "localidade":"São Paulo","uf":"SP"}
                                                """)));

        ViaCepResposta resp = client.buscar("01001000");

        assertThat(resp.logradouro()).isEqualTo("Praça da Sé");
        assertThat(resp.localidade()).isEqualTo("São Paulo");
        assertThat(resp.uf()).isEqualTo("SP");
        assertThat(resp.isErro()).isFalse();
    }

    @Test
    void buscar_cepComHifen_normalizaEConsulta() {
        stubFor(
                get("/01001000/json/")
                        .willReturn(
                                ok().withHeader("Content-Type", "application/json")
                                        .withBody(
                                                """
                                                {"cep":"01001-000","logradouro":"Praça da Sé",
                                                 "bairro":"Sé","localidade":"São Paulo","uf":"SP"}
                                                """)));

        ViaCepResposta resp = client.buscar("01001-000");

        assertThat(resp.uf()).isEqualTo("SP");
    }

    @Test
    void buscar_respostaComErroTrue_lanca404() {
        stubFor(
                get("/99999999/json/")
                        .willReturn(
                                ok().withHeader("Content-Type", "application/json")
                                        .withBody("{\"erro\":true}")));

        assertThatThrownBy(() -> client.buscar("99999999"))
                .isInstanceOf(NegocioException.class)
                .hasMessageContaining("CEP não encontrado")
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void buscar_cepFormatoInvalido_lanca400SemChamarApi() {
        assertThatThrownBy(() -> client.buscar("123"))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void buscar_servidorRetorna5xx_lanca503() {
        stubFor(get("/01001000/json/").willReturn(serverError()));

        assertThatThrownBy(() -> client.buscar("01001000"))
                .isInstanceOf(NegocioException.class)
                .hasMessageContaining("ViaCEP indisponível")
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
    }
}
