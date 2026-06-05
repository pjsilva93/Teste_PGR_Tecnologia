package br.com.pgr.teste.endereco;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoBuscaResposta;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import br.com.pgr.teste.usuarioendereco.UsuarioEnderecoRepository;
import br.com.pgr.teste.viacep.ViaCepClient;
import br.com.pgr.teste.viacep.ViaCepResposta;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EnderecoService {

    private final EnderecoRepository enderecoRepository;
    private final UsuarioEnderecoRepository vinculoRepository;
    private final ViaCepClient viaCepClient;
    private final EnderecoMapper enderecoMapper;

    public EnderecoService(
            EnderecoRepository enderecoRepository,
            UsuarioEnderecoRepository vinculoRepository,
            ViaCepClient viaCepClient,
            EnderecoMapper enderecoMapper) {
        this.enderecoRepository = enderecoRepository;
        this.vinculoRepository = vinculoRepository;
        this.viaCepClient = viaCepClient;
        this.enderecoMapper = enderecoMapper;
    }

    public Page<EnderecoResposta> listar(Pageable pageable) {
        return enderecoRepository.findAll(pageable).map(enderecoMapper::paraResposta);
    }

    public Page<EnderecoResposta> listarVinculados(UUID usuarioId, Pageable pageable) {
        return vinculoRepository
                .enderecosVinculados(usuarioId, pageable)
                .map(enderecoMapper::paraResposta);
    }

    public Page<EnderecoBuscaResposta> buscar(String termo, Pageable pageable) {
        String t = termo == null ? "" : termo.trim();
        return enderecoRepository.buscarPorTermo(t, pageable).map(this::paraBusca);
    }

    public EnderecoResposta buscarPorId(UUID id) {
        return enderecoMapper.paraResposta(encontrarOuFalhar(id));
    }

    @Transactional
    public EnderecoResposta criar(CriarEnderecoRequest req) {
        String cep = req.cep().replaceAll("\\D", "");
        ViaCepResposta via = viaCepClient.buscar(cep);

        Endereco e = new Endereco();
        e.setCep(cep);
        e.setLogradouro(coalesce(req.logradouro(), via.logradouro()));
        e.setNumero(req.numero());
        e.setComplemento(coalesce(req.complemento(), via.complemento()));
        e.setBairro(coalesce(req.bairro(), via.bairro()));
        e.setCidade(coalesce(req.cidade(), via.localidade()));
        e.setEstado(
                coalesce(req.estado(), via.uf()) != null
                        ? coalesce(req.estado(), via.uf()).toUpperCase()
                        : null);

        enderecoRepository.save(e);
        return enderecoMapper.paraResposta(e);
    }

    @Transactional
    public EnderecoResposta atualizar(UUID id, AtualizarEnderecoRequest req) {
        Endereco e = encontrarOuFalhar(id);
        if (req.cep() != null) {
            String cepNorm = req.cep().replaceAll("\\D", "");
            ViaCepResposta via = viaCepClient.buscar(cepNorm);
            e.setCep(cepNorm);
            if (req.logradouro() == null) e.setLogradouro(via.logradouro());
            if (req.bairro() == null) e.setBairro(via.bairro());
            if (req.cidade() == null) e.setCidade(via.localidade());
            if (req.estado() == null && via.uf() != null) e.setEstado(via.uf().toUpperCase());
        }
        enderecoMapper.atualizarEntidade(e, req);
        Endereco salvo = enderecoRepository.save(e);
        return enderecoMapper.paraResposta(salvo);
    }

    @Transactional
    public void deletar(UUID id) {
        Endereco e = encontrarOuFalhar(id);
        enderecoRepository.delete(e);
    }

    private Endereco encontrarOuFalhar(UUID id) {
        return enderecoRepository
                .findById(id)
                .orElseThrow(
                        () ->
                                new NegocioException(
                                        "Endereço não encontrado", HttpStatus.NOT_FOUND));
    }

    private EnderecoBuscaResposta paraBusca(Endereco e) {
        String resumo =
                String.format(
                        "%s — %s, %s/%s",
                        e.getCep(), e.getLogradouro(), e.getCidade(), e.getEstado());
        return new EnderecoBuscaResposta(e.getId(), resumo);
    }

    private static String coalesce(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
