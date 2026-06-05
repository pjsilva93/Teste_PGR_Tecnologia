package br.com.pgr.teste.usuario;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.usuario.dto.AtualizarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.CriarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.UsuarioResposta;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock UsuarioRepository repository;
    @Mock UsuarioMapper mapper;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuditoriaService auditoriaService;

    private UsuarioService service;

    @BeforeEach
    void setup() {
        service = new UsuarioService(repository, mapper, passwordEncoder, auditoriaService);
    }

    @Test
    void buscarPorId_encontrado_retornaResposta() {
        UUID id = UUID.randomUUID();
        Usuario usuario = criarUsuario(id, "Ana", "ana@pgr.com.br");
        UsuarioResposta resposta = criarResposta(id, "Ana");
        when(repository.findById(id)).thenReturn(Optional.of(usuario));
        when(mapper.paraResposta(usuario)).thenReturn(resposta);

        UsuarioResposta resultado = service.buscarPorId(id);

        assertThat(resultado.nome()).isEqualTo("Ana");
    }

    @Test
    void buscarPorId_naoEncontrado_lanca404() {
        UUID id = UUID.randomUUID();
        when(repository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.buscarPorId(id))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void criar_emailDuplicado_lanca409() {
        when(repository.existsByEmailIgnoreCase("dup@pgr.com.br")).thenReturn(true);

        assertThatThrownBy(
                        () ->
                                service.criar(
                                        new CriarUsuarioRequest(
                                                "Dup", "dup@pgr.com.br", "Senha@123", null),
                                        UUID.randomUUID()))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void criar_emailNovo_salvaERetorna() {
        UUID id = UUID.randomUUID();
        UUID atorId = UUID.randomUUID();
        Usuario entidade = criarUsuario(null, "Novo", "novo@pgr.com.br");
        Usuario salvo = criarUsuario(id, "Novo", "novo@pgr.com.br");
        UsuarioResposta resposta = criarResposta(id, "Novo");

        when(repository.existsByEmailIgnoreCase("novo@pgr.com.br")).thenReturn(false);
        when(mapper.paraEntidade(any())).thenReturn(entidade);
        when(passwordEncoder.encode("Senha@123")).thenReturn("hash");
        when(repository.save(any())).thenReturn(salvo);
        when(mapper.paraResposta(salvo)).thenReturn(resposta);

        UsuarioResposta resultado =
                service.criar(
                        new CriarUsuarioRequest("Novo", "novo@pgr.com.br", "Senha@123", null),
                        atorId);

        assertThat(resultado.nome()).isEqualTo("Novo");
        verify(auditoriaService)
                .registrar(AcaoAuditoria.USUARIO_CRIADO, atorId, "USUARIO", id, true, null, null);
    }

    @Test
    void atualizarProprio_emailJaEmUso_lanca409() {
        UUID id = UUID.randomUUID();
        Usuario existente = criarUsuario(id, "Ana", "ana@pgr.com.br");
        when(repository.findById(id)).thenReturn(Optional.of(existente));
        when(repository.existsByEmailIgnoreCase("outro@pgr.com.br")).thenReturn(true);

        assertThatThrownBy(
                        () ->
                                service.atualizarProprio(
                                        id, new AtualizarUsuarioRequest(null, "outro@pgr.com.br")))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void deletar_usuarioExiste_remove() {
        UUID id = UUID.randomUUID();
        UUID atorId = UUID.randomUUID();
        Usuario usuario = criarUsuario(id, "Ana", "ana@pgr.com.br");
        when(repository.findById(id)).thenReturn(Optional.of(usuario));

        service.deletar(id, atorId);

        verify(repository).delete(usuario);
        verify(auditoriaService)
                .registrar(AcaoAuditoria.USUARIO_DELETADO, atorId, "USUARIO", id, true, null, null);
    }

    private Usuario criarUsuario(UUID id, String nome, String email) {
        Usuario u = new Usuario();
        u.setId(id);
        u.setNome(nome);
        u.setEmail(email);
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }

    private UsuarioResposta criarResposta(UUID id, String nome) {
        return new UsuarioResposta(
                id, nome, "teste@pgr.com.br", Papel.USER, true, Instant.now(), Instant.now());
    }
}
