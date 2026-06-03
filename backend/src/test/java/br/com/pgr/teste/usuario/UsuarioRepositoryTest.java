package br.com.pgr.teste.usuario;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@DataJpaTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class UsuarioRepositoryTest {

    @Container @ServiceConnection
    static final PostgreSQLContainer<?> POSTGRES = new PostgreSQLContainer<>("postgres:17-alpine");

    @Autowired UsuarioRepository repository;

    @BeforeEach
    void limpar() {
        repository.deleteAll();
    }

    @Test
    void existsByEmailIgnoreCase_retornaTrue_seEmailExiste() {
        Usuario u = criarUsuario("Teste", "TESTE@pgr.com.br");
        repository.save(u);

        assertThat(repository.existsByEmailIgnoreCase("teste@pgr.com.br")).isTrue();
        assertThat(repository.existsByEmailIgnoreCase("TESTE@PGR.COM.BR")).isTrue();
    }

    @Test
    void existsByEmailIgnoreCase_retornaFalse_seEmailNaoExiste() {
        assertThat(repository.existsByEmailIgnoreCase("naoexiste@pgr.com.br")).isFalse();
    }

    @Test
    void findByEmailIgnoreCase_retornaUsuario_seEmailExiste() {
        repository.save(criarUsuario("Maria", "maria@pgr.com.br"));

        assertThat(repository.findByEmailIgnoreCase("MARIA@PGR.COM.BR")).isPresent();
    }

    @Test
    void salvarEmailDuplicado_lancaExcecao() {
        repository.save(criarUsuario("A", "dup@pgr.com.br"));

        assertThatThrownBy(
                        () -> {
                            repository.saveAndFlush(criarUsuario("B", "dup@pgr.com.br"));
                        })
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void findAll_paginado_retornaOrdenadoPorNome() {
        repository.save(criarUsuario("Carlos", "carlos@pgr.com.br"));
        repository.save(criarUsuario("Ana", "ana@pgr.com.br"));
        repository.save(criarUsuario("Bruno", "bruno@pgr.com.br"));

        Page<Usuario> pagina =
                repository.findAll(PageRequest.of(0, 10, Sort.by(Sort.Direction.ASC, "nome")));

        assertThat(pagina.getContent())
                .extracting(Usuario::getNome)
                .containsExactly("Ana", "Bruno", "Carlos");
    }

    private Usuario criarUsuario(String nome, String email) {
        Usuario u = new Usuario();
        u.setNome(nome);
        u.setEmail(email);
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }
}
