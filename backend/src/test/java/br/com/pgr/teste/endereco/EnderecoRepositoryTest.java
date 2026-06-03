package br.com.pgr.teste.endereco;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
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

    @Container
    @ServiceConnection
    static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:17-alpine");

    @Autowired
    EnderecoRepository enderecoRepository;

    @Autowired
    UsuarioRepository usuarioRepository;

    private Usuario usuario1;
    private Usuario usuario2;

    @BeforeEach
    void setup() {
        enderecoRepository.deleteAll();
        usuarioRepository.deleteAll();
        usuario1 = usuarioRepository.save(criarUsuario("u1@pgr.com.br"));
        usuario2 = usuarioRepository.save(criarUsuario("u2@pgr.com.br"));
    }

    @Test
    void findByUsuarioId_retornaSoEnderecosDoProprioDono() {
        enderecoRepository.save(criarEndereco(usuario1, "01001000", "São Paulo"));
        enderecoRepository.save(criarEndereco(usuario1, "01310100", "São Paulo"));
        enderecoRepository.save(criarEndereco(usuario2, "20040020", "Rio de Janeiro"));

        var pagina = enderecoRepository.findByUsuarioId(usuario1.getId(), PageRequest.of(0, 10));

        assertThat(pagina.getContent()).hasSize(2);
        assertThat(pagina.getContent())
                .allSatisfy(e -> assertThat(e.getUsuario().getId()).isEqualTo(usuario1.getId()));
    }

    @Test
    void findByIdAndUsuarioId_retornaEmpty_seEnderecoDeOutroUsuario() {
        Endereco e = enderecoRepository.save(criarEndereco(usuario2, "01001000", "São Paulo"));

        var resultado = enderecoRepository.findByIdAndUsuarioId(e.getId(), usuario1.getId());

        assertThat(resultado).isEmpty();
    }

    @Test
    void deletarUsuario_removeCascataEnderecos() {
        enderecoRepository.save(criarEndereco(usuario1, "01001000", "São Paulo"));
        assertThat(enderecoRepository.findByUsuarioId(usuario1.getId(), PageRequest.of(0, 10)))
                .isNotEmpty();

        usuarioRepository.delete(usuario1);

        assertThat(enderecoRepository.findByUsuarioId(usuario1.getId(), PageRequest.of(0, 10)))
                .isEmpty();
    }

    private Usuario criarUsuario(String email) {
        Usuario u = new Usuario();
        u.setNome("Teste");
        u.setEmail(email);
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }

    private Endereco criarEndereco(Usuario usuario, String cep, String cidade) {
        Endereco e = new Endereco();
        e.setUsuario(usuario);
        e.setCep(cep);
        e.setLogradouro("Rua Teste");
        e.setCidade(cidade);
        e.setEstado("SP");
        return e;
    }
}
