package br.com.pgr.teste.endereco;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
import br.com.pgr.teste.viacep.ViaCepClient;
import br.com.pgr.teste.viacep.ViaCepResposta;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class EnderecoServiceTest {

    @Mock EnderecoRepository enderecoRepository;
    @Mock UsuarioRepository usuarioRepository;
    @Mock ViaCepClient viaCepClient;
    @Mock EnderecoMapper enderecoMapper;
    @Mock AuditoriaService auditoriaService;

    private EnderecoService service;

    @BeforeEach
    void setup() {
        service =
                new EnderecoService(
                        enderecoRepository,
                        usuarioRepository,
                        viaCepClient,
                        enderecoMapper,
                        auditoriaService);
    }

    @Test
    void listarDoUsuario_delegaParaRepositorioEMapeia() {
        UUID usuarioId = UUID.randomUUID();
        Endereco endereco = criarEndereco(criarUsuario(usuarioId));
        EnderecoResposta resposta = criarResposta(endereco);
        Page<Endereco> pagina = new PageImpl<>(List.of(endereco));
        PageRequest pageRequest = PageRequest.of(0, 10);

        when(enderecoRepository.findByUsuarioId(usuarioId, pageRequest)).thenReturn(pagina);
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        Page<EnderecoResposta> resultado = service.listarDoUsuario(usuarioId, pageRequest);

        assertThat(resultado.getContent()).hasSize(1);
        assertThat(resultado.getContent().get(0).cep()).isEqualTo("01001000");
    }

    @Test
    void buscarPorId_enderecoExiste_retornaResposta() {
        UUID id = UUID.randomUUID();
        UUID usuarioId = UUID.randomUUID();
        Endereco endereco = criarEndereco(criarUsuario(usuarioId));
        EnderecoResposta resposta = criarResposta(endereco);

        when(enderecoRepository.findByIdAndUsuarioId(id, usuarioId))
                .thenReturn(Optional.of(endereco));
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        EnderecoResposta resultado = service.buscarPorId(id, usuarioId);

        assertThat(resultado.cep()).isEqualTo("01001000");
    }

    @Test
    void buscarPorId_naoEncontrado_lanca404() {
        UUID id = UUID.randomUUID();
        UUID usuarioId = UUID.randomUUID();
        when(enderecoRepository.findByIdAndUsuarioId(id, usuarioId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.buscarPorId(id, usuarioId))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void criar_usuarioExisteECepValido_salvaNoBanco() {
        UUID usuarioId = UUID.randomUUID();
        Usuario usuario = criarUsuario(usuarioId);
        Endereco salvo = criarEndereco(usuario);
        EnderecoResposta resposta = criarResposta(salvo);
        ViaCepResposta viaCep =
                new ViaCepResposta("01001-000", "Praça da Sé", null, "Sé", "São Paulo", "SP", null);

        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.of(usuario));
        when(viaCepClient.buscar("01001000")).thenReturn(viaCep);
        when(enderecoRepository.save(any())).thenReturn(salvo);
        when(enderecoMapper.paraResposta(any())).thenReturn(resposta);

        var req = new CriarEnderecoRequest("01001000", null, "10", null, null, null, null);
        EnderecoResposta resultado = service.criar(usuarioId, req);

        assertThat(resultado.cep()).isEqualTo("01001000");
        verify(enderecoRepository).save(any(Endereco.class));
        verify(auditoriaService)
                .registrar(
                        eq(AcaoAuditoria.ENDERECO_CRIADO),
                        eq(usuarioId),
                        eq("ENDERECO"),
                        any(),
                        eq(true),
                        any(),
                        any());
    }

    @Test
    void criar_usuarioNaoEncontrado_lanca404() {
        UUID usuarioId = UUID.randomUUID();
        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.empty());

        var req = new CriarEnderecoRequest("01001000", null, "10", null, null, null, null);

        assertThatThrownBy(() -> service.criar(usuarioId, req))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void deletar_enderecoExiste_removEAudita() {
        UUID id = UUID.randomUUID();
        UUID usuarioId = UUID.randomUUID();
        Endereco endereco = criarEndereco(criarUsuario(usuarioId));

        when(enderecoRepository.findByIdAndUsuarioId(id, usuarioId))
                .thenReturn(Optional.of(endereco));

        service.deletar(id, usuarioId);

        verify(enderecoRepository).delete(endereco);
        verify(auditoriaService)
                .registrar(
                        eq(AcaoAuditoria.ENDERECO_DELETADO),
                        eq(usuarioId),
                        eq("ENDERECO"),
                        eq(id),
                        eq(true),
                        any(),
                        any());
    }

    @Test
    void atualizar_semMudarCep_apenasMapeia() {
        UUID id = UUID.randomUUID();
        UUID usuarioId = UUID.randomUUID();
        Endereco endereco = criarEndereco(criarUsuario(usuarioId));
        EnderecoResposta resposta = criarResposta(endereco);

        when(enderecoRepository.findByIdAndUsuarioId(id, usuarioId))
                .thenReturn(Optional.of(endereco));
        when(enderecoRepository.save(endereco)).thenReturn(endereco);
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        var req = new AtualizarEnderecoRequest(null, "100", null, null, null, null, null);
        service.atualizar(id, usuarioId, req);

        verify(enderecoMapper).atualizarEntidade(endereco, req);
        verify(auditoriaService)
                .registrar(
                        eq(AcaoAuditoria.ENDERECO_ATUALIZADO),
                        eq(usuarioId),
                        eq("ENDERECO"),
                        eq(id),
                        eq(true),
                        any(),
                        any());
    }

    private Usuario criarUsuario(UUID id) {
        Usuario u = new Usuario();
        u.setId(id);
        u.setNome("Teste");
        u.setEmail("teste@pgr.com.br");
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }

    private Endereco criarEndereco(Usuario usuario) {
        Endereco e = new Endereco();
        e.setId(UUID.randomUUID());
        e.setUsuario(usuario);
        e.setCep("01001000");
        e.setLogradouro("Praça da Sé");
        e.setCidade("São Paulo");
        e.setEstado("SP");
        return e;
    }

    private EnderecoResposta criarResposta(Endereco e) {
        return new EnderecoResposta(
                e.getId(),
                e.getUsuario().getId(),
                e.getCep(),
                e.getLogradouro(),
                null,
                null,
                "Sé",
                "São Paulo",
                "SP",
                Instant.now(),
                Instant.now());
    }
}
