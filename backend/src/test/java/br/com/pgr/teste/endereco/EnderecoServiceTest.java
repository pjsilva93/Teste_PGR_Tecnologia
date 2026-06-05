package br.com.pgr.teste.endereco;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import br.com.pgr.teste.usuarioendereco.UsuarioEnderecoRepository;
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
    @Mock UsuarioEnderecoRepository vinculoRepository;
    @Mock ViaCepClient viaCepClient;
    @Mock EnderecoMapper enderecoMapper;

    private EnderecoService service;

    @BeforeEach
    void setup() {
        service =
                new EnderecoService(
                        enderecoRepository, vinculoRepository, viaCepClient, enderecoMapper);
    }

    @Test
    void listar_delegaParaRepositorioEMapeia() {
        Endereco endereco = criarEndereco();
        EnderecoResposta resposta = criarResposta(endereco);
        Page<Endereco> pagina = new PageImpl<>(List.of(endereco));
        PageRequest pageRequest = PageRequest.of(0, 10);

        when(enderecoRepository.findAll(pageRequest)).thenReturn(pagina);
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        Page<EnderecoResposta> resultado = service.listar(pageRequest);

        assertThat(resultado.getContent()).hasSize(1);
        assertThat(resultado.getContent().get(0).cep()).isEqualTo("01001000");
    }

    @Test
    void listarVinculados_usaUsuarioEnderecoRepository() {
        UUID usuarioId = UUID.randomUUID();
        Endereco endereco = criarEndereco();
        EnderecoResposta resposta = criarResposta(endereco);
        Page<Endereco> pagina = new PageImpl<>(List.of(endereco));
        PageRequest pageRequest = PageRequest.of(0, 10);

        when(vinculoRepository.enderecosVinculados(usuarioId, pageRequest)).thenReturn(pagina);
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        Page<EnderecoResposta> resultado = service.listarVinculados(usuarioId, pageRequest);

        assertThat(resultado.getContent()).hasSize(1);
    }

    @Test
    void buscarPorId_enderecoExiste_retornaResposta() {
        UUID id = UUID.randomUUID();
        Endereco endereco = criarEndereco();
        EnderecoResposta resposta = criarResposta(endereco);

        when(enderecoRepository.findById(id)).thenReturn(Optional.of(endereco));
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        EnderecoResposta resultado = service.buscarPorId(id);

        assertThat(resultado.cep()).isEqualTo("01001000");
    }

    @Test
    void buscarPorId_naoEncontrado_lanca404() {
        UUID id = UUID.randomUUID();
        when(enderecoRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.buscarPorId(id))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void criar_cepValido_salvaSemDono() {
        Endereco salvo = criarEndereco();
        EnderecoResposta resposta = criarResposta(salvo);
        ViaCepResposta viaCep =
                new ViaCepResposta("01001-000", "Praça da Sé", null, "Sé", "São Paulo", "SP", null);

        when(viaCepClient.buscar("01001000")).thenReturn(viaCep);
        when(enderecoRepository.save(any())).thenReturn(salvo);
        when(enderecoMapper.paraResposta(any())).thenReturn(resposta);

        var req = new CriarEnderecoRequest("01001000", null, "10", null, null, null, null);
        EnderecoResposta resultado = service.criar(req);

        assertThat(resultado.cep()).isEqualTo("01001000");
        verify(enderecoRepository).save(any(Endereco.class));
    }

    @Test
    void deletar_enderecoExiste_remove() {
        UUID id = UUID.randomUUID();
        Endereco endereco = criarEndereco();
        when(enderecoRepository.findById(id)).thenReturn(Optional.of(endereco));

        service.deletar(id);

        verify(enderecoRepository).delete(endereco);
    }

    @Test
    void deletar_enderecoInexistente_lanca404() {
        UUID id = UUID.randomUUID();
        when(enderecoRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.deletar(id))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void atualizar_semMudarCep_apenasMapeia() {
        UUID id = UUID.randomUUID();
        Endereco endereco = criarEndereco();
        EnderecoResposta resposta = criarResposta(endereco);

        when(enderecoRepository.findById(id)).thenReturn(Optional.of(endereco));
        when(enderecoRepository.save(endereco)).thenReturn(endereco);
        when(enderecoMapper.paraResposta(endereco)).thenReturn(resposta);

        var req = new AtualizarEnderecoRequest(null, "100", null, null, null, null, null);
        service.atualizar(id, req);

        verify(enderecoMapper).atualizarEntidade(endereco, req);
    }

    private Endereco criarEndereco() {
        Endereco e = new Endereco();
        e.setId(UUID.randomUUID());
        e.setCep("01001000");
        e.setLogradouro("Praça da Sé");
        e.setCidade("São Paulo");
        e.setEstado("SP");
        return e;
    }

    private EnderecoResposta criarResposta(Endereco e) {
        return new EnderecoResposta(
                e.getId(),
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
