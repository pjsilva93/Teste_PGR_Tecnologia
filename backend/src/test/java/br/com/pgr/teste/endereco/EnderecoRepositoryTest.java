package br.com.pgr.teste.endereco;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@DataJpaTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class EnderecoRepositoryTest {

    @Container @ServiceConnection
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:17-alpine");

    @Autowired EnderecoRepository enderecoRepository;

    @BeforeEach
    void setup() {
        enderecoRepository.deleteAll();
    }

    @Test
    void buscarPorTermo_filtraPorCep() {
        enderecoRepository.save(criarEndereco("01001000", "Praça da Sé", "São Paulo"));
        enderecoRepository.save(criarEndereco("20040020", "Av. Rio Branco", "Rio de Janeiro"));

        var pagina = enderecoRepository.buscarPorTermo("01001", PageRequest.of(0, 10));

        assertThat(pagina.getContent()).hasSize(1);
        assertThat(pagina.getContent().get(0).getCep()).isEqualTo("01001000");
    }

    @Test
    void buscarPorTermo_filtraPorLogradouroOuCidade() {
        enderecoRepository.save(criarEndereco("01001000", "Rua das Flores", "São Paulo"));
        enderecoRepository.save(criarEndereco("20040020", "Av. Rio Branco", "Rio de Janeiro"));

        var porCidade = enderecoRepository.buscarPorTermo("Rio", PageRequest.of(0, 10));
        assertThat(porCidade.getContent()).hasSize(1);
        assertThat(porCidade.getContent().get(0).getCidade()).isEqualTo("Rio de Janeiro");

        var porLogradouro = enderecoRepository.buscarPorTermo("flores", PageRequest.of(0, 10));
        assertThat(porLogradouro.getContent()).hasSize(1);
        assertThat(porLogradouro.getContent().get(0).getLogradouro()).isEqualTo("Rua das Flores");
    }

    @Test
    void buscarPorTermo_vazio_retornaTodos() {
        enderecoRepository.save(criarEndereco("01001000", "Sé", "São Paulo"));
        enderecoRepository.save(criarEndereco("20040020", "Centro", "Rio de Janeiro"));

        var pagina = enderecoRepository.buscarPorTermo("", PageRequest.of(0, 10));

        assertThat(pagina.getContent()).hasSize(2);
    }

    private Endereco criarEndereco(String cep, String logradouro, String cidade) {
        Endereco e = new Endereco();
        e.setCep(cep);
        e.setLogradouro(logradouro);
        e.setCidade(cidade);
        e.setEstado("SP");
        return e;
    }
}
