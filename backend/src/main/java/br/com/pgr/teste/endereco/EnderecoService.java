package br.com.pgr.teste.endereco;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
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
    private final UsuarioRepository usuarioRepository;
    private final ViaCepClient viaCepClient;
    private final EnderecoMapper enderecoMapper;
    private final AuditoriaService auditoriaService;

    public EnderecoService(
            EnderecoRepository enderecoRepository,
            UsuarioRepository usuarioRepository,
            ViaCepClient viaCepClient,
            EnderecoMapper enderecoMapper,
            AuditoriaService auditoriaService) {
        this.enderecoRepository = enderecoRepository;
        this.usuarioRepository = usuarioRepository;
        this.viaCepClient = viaCepClient;
        this.enderecoMapper = enderecoMapper;
        this.auditoriaService = auditoriaService;
    }

    public Page<EnderecoResposta> listarDoUsuario(UUID usuarioId, Pageable pageable) {
        return enderecoRepository
                .findByUsuarioId(usuarioId, pageable)
                .map(enderecoMapper::paraResposta);
    }

    public EnderecoResposta buscarPorId(UUID id, UUID usuarioId) {
        return enderecoMapper.paraResposta(encontrarOuFalhar(id, usuarioId));
    }

    @Transactional
    public EnderecoResposta criar(UUID usuarioId, CriarEnderecoRequest req) {
        Usuario usuario =
                usuarioRepository
                        .findById(usuarioId)
                        .orElseThrow(
                                () ->
                                        new NegocioException(
                                                "Usuário não encontrado", HttpStatus.NOT_FOUND));
        String cep = req.cep().replaceAll("\\D", "");
        ViaCepResposta via = viaCepClient.buscar(cep);

        Endereco e = new Endereco();
        e.setUsuario(usuario);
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
        auditoriaService.registrar(
                AcaoAuditoria.ENDERECO_CRIADO, usuarioId, "ENDERECO", e.getId(), true, null, null);
        return enderecoMapper.paraResposta(e);
    }

    @Transactional
    public EnderecoResposta atualizar(UUID id, UUID usuarioId, AtualizarEnderecoRequest req) {
        Endereco e = encontrarOuFalhar(id, usuarioId);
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
        auditoriaService.registrar(
                AcaoAuditoria.ENDERECO_ATUALIZADO, usuarioId, "ENDERECO", id, true, null, null);
        return enderecoMapper.paraResposta(salvo);
    }

    @Transactional
    public void deletar(UUID id, UUID usuarioId) {
        Endereco e = encontrarOuFalhar(id, usuarioId);
        enderecoRepository.delete(e);
        auditoriaService.registrar(
                AcaoAuditoria.ENDERECO_DELETADO, usuarioId, "ENDERECO", id, true, null, null);
    }

    private Endereco encontrarOuFalhar(UUID id, UUID usuarioId) {
        return enderecoRepository
                .findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(
                        () ->
                                new NegocioException(
                                        "Endereço não encontrado", HttpStatus.NOT_FOUND));
    }

    private static String coalesce(String a, String b) {
        return (a != null && !a.isBlank()) ? a : b;
    }
}
