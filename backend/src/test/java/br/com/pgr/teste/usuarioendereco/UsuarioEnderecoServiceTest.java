package br.com.pgr.teste.usuarioendereco;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.Endereco;
import br.com.pgr.teste.endereco.EnderecoRepository;
import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
import br.com.pgr.teste.usuarioendereco.dto.VinculoResposta;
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
class UsuarioEnderecoServiceTest {

    @Mock UsuarioEnderecoRepository vinculoRepository;
    @Mock UsuarioRepository usuarioRepository;
    @Mock EnderecoRepository enderecoRepository;

    private UsuarioEnderecoService service;

    @BeforeEach
    void setup() {
        service =
                new UsuarioEnderecoService(
                        vinculoRepository, usuarioRepository, enderecoRepository);
    }

    @Test
    void vincular_usuarioInexistente_lanca404() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.vincular(usuarioId, enderecoId))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void vincular_enderecoInexistente_lanca404() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.of(criarUsuario(usuarioId)));
        when(enderecoRepository.findById(enderecoId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.vincular(usuarioId, enderecoId))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void vincular_jaExiste_lanca409() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.of(criarUsuario(usuarioId)));
        when(enderecoRepository.findById(enderecoId))
                .thenReturn(Optional.of(criarEndereco(enderecoId)));
        when(vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId))
                .thenReturn(true);

        assertThatThrownBy(() -> service.vincular(usuarioId, enderecoId))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void vincular_sucesso_salvaERetorna() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        Usuario usuario = criarUsuario(usuarioId);
        Endereco endereco = criarEndereco(enderecoId);
        when(usuarioRepository.findById(usuarioId)).thenReturn(Optional.of(usuario));
        when(enderecoRepository.findById(enderecoId)).thenReturn(Optional.of(endereco));
        when(vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId))
                .thenReturn(false);
        when(vinculoRepository.save(any(UsuarioEndereco.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        VinculoResposta resp = service.vincular(usuarioId, enderecoId);

        assertThat(resp.usuarioId()).isEqualTo(usuarioId);
        assertThat(resp.enderecoId()).isEqualTo(enderecoId);
        assertThat(resp.enderecoResumo()).contains("01001000").contains("São Paulo");
        verify(vinculoRepository).save(any(UsuarioEndereco.class));
    }

    @Test
    void desvincular_inexistente_lanca404() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        when(vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId))
                .thenReturn(false);

        assertThatThrownBy(() -> service.desvincular(usuarioId, enderecoId))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void desvincular_existente_remove() {
        UUID usuarioId = UUID.randomUUID();
        UUID enderecoId = UUID.randomUUID();
        when(vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId))
                .thenReturn(true);

        service.desvincular(usuarioId, enderecoId);

        verify(vinculoRepository).deleteByUsuarioIdAndEnderecoId(usuarioId, enderecoId);
    }

    @Test
    void listar_delegaFiltroEMapeia() {
        UUID usuarioId = UUID.randomUUID();
        UsuarioEndereco ue = new UsuarioEndereco(criarUsuario(usuarioId), criarEndereco(UUID.randomUUID()));
        Page<UsuarioEndereco> pagina = new PageImpl<>(List.of(ue));
        PageRequest pageRequest = PageRequest.of(0, 10);

        when(vinculoRepository.filtrar(usuarioId, null, pageRequest)).thenReturn(pagina);

        Page<VinculoResposta> resultado = service.listar(usuarioId, null, pageRequest);

        assertThat(resultado.getContent()).hasSize(1);
        assertThat(resultado.getContent().get(0).usuarioId()).isEqualTo(usuarioId);
    }

    private Usuario criarUsuario(UUID id) {
        Usuario u = new Usuario();
        u.setId(id);
        u.setNome("Ana Silva");
        u.setEmail("ana@pgr.com.br");
        u.setSenhaHash("hash");
        u.setPapel(Papel.USER);
        return u;
    }

    private Endereco criarEndereco(UUID id) {
        Endereco e = new Endereco();
        e.setId(id);
        e.setCep("01001000");
        e.setLogradouro("Praça da Sé");
        e.setCidade("São Paulo");
        e.setEstado("SP");
        return e;
    }
}
