package br.com.pgr.teste.autenticacao;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.seguranca.SegurancaPropriedades;
import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class TokenAtualizacaoServiceTest {

    @Mock TokenAtualizacaoRepository repo;

    private TokenAtualizacaoService service;
    private static final String SECRET = "test_secret_de_pelo_menos_32_bytes_para_testes_unitarios";

    @BeforeEach
    void setup() {
        SegurancaPropriedades props =
                new SegurancaPropriedades(
                        null,
                        null,
                        new SegurancaPropriedades.Jwt(
                                SECRET,
                                Duration.ofMinutes(15),
                                Duration.ofDays(7),
                                "teste-pgr",
                                "teste-pgr-web"));
        service = new TokenAtualizacaoService(repo, props);
    }

    @Test
    void emitir_salvaNoBanco_eRetornaTokenBruto() {
        Usuario usuario = criarUsuario();
        TokenAtualizacao tokenSalvo = new TokenAtualizacao();
        tokenSalvo.setUsuario(usuario);
        when(repo.save(any())).thenReturn(tokenSalvo);

        var resultado = service.emitir(usuario, "agent", "127.0.0.1");

        assertThat(resultado.valorBruto()).isNotBlank();
        verify(repo).save(any(TokenAtualizacao.class));
    }

    @Test
    void rotacionar_tokenValido_retornaNovoToken() {
        Usuario usuario = criarUsuario();
        TokenAtualizacao existente = criarTokenAtivo(usuario);
        String hashExistente = service.sha256("token-bruto-valido");
        existente.setHashToken(hashExistente);

        TokenAtualizacao novoToken = new TokenAtualizacao();
        novoToken.setUsuario(usuario);

        when(repo.findByHashToken(hashExistente)).thenReturn(Optional.of(existente));
        when(repo.save(any())).thenReturn(novoToken);

        var resultado = service.rotacionar("token-bruto-valido", "agent", "127.0.0.1");

        assertThat(resultado.valorBruto()).isNotBlank();
        assertThat(existente.getRevogadoEm()).isNotNull();
    }

    @Test
    void rotacionar_tokenJaRevogado_lancaExcecaoERevogaTodos() {
        Usuario usuario = criarUsuario();
        TokenAtualizacao revogado = criarTokenRevogado(usuario);
        String hash = service.sha256("token-revogado");
        revogado.setHashToken(hash);

        when(repo.findByHashToken(hash)).thenReturn(Optional.of(revogado));

        assertThatThrownBy(() -> service.rotacionar("token-revogado", "agent", "127.0.0.1"))
                .isInstanceOf(NegocioException.class)
                .hasMessageContaining("reutilizado");

        verify(repo).revogarTodosDoUsuario(usuario.getId());
    }

    @Test
    void rotacionar_tokenNaoEncontrado_lanca401() {
        when(repo.findByHashToken(any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.rotacionar("invalido", "agent", "127.0.0.1"))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.UNAUTHORIZED));
    }

    private Usuario criarUsuario() {
        Usuario u = new Usuario();
        u.setId(UUID.randomUUID());
        u.setNome("Teste");
        u.setEmail("teste@pgr.com.br");
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }

    private TokenAtualizacao criarTokenAtivo(Usuario usuario) {
        TokenAtualizacao t = new TokenAtualizacao();
        t.setUsuario(usuario);
        t.setExpiraEm(Instant.now().plus(Duration.ofDays(7)));
        return t;
    }

    private TokenAtualizacao criarTokenRevogado(Usuario usuario) {
        TokenAtualizacao t = criarTokenAtivo(usuario);
        t.revogar();
        return t;
    }
}
