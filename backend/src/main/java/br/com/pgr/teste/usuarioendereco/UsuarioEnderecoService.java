package br.com.pgr.teste.usuarioendereco;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.endereco.Endereco;
import br.com.pgr.teste.endereco.EnderecoRepository;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
import br.com.pgr.teste.usuarioendereco.dto.VinculoResposta;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioEnderecoService {

    private final UsuarioEnderecoRepository vinculoRepository;
    private final UsuarioRepository usuarioRepository;
    private final EnderecoRepository enderecoRepository;

    public UsuarioEnderecoService(
            UsuarioEnderecoRepository vinculoRepository,
            UsuarioRepository usuarioRepository,
            EnderecoRepository enderecoRepository) {
        this.vinculoRepository = vinculoRepository;
        this.usuarioRepository = usuarioRepository;
        this.enderecoRepository = enderecoRepository;
    }

    @Transactional(readOnly = true)
    public Page<VinculoResposta> listar(UUID usuarioId, UUID enderecoId, Pageable pageable) {
        return vinculoRepository.filtrar(usuarioId, enderecoId, pageable).map(this::paraResposta);
    }

    @Transactional
    public VinculoResposta vincular(UUID usuarioId, UUID enderecoId) {
        Usuario usuario =
                usuarioRepository
                        .findById(usuarioId)
                        .orElseThrow(
                                () ->
                                        new NegocioException(
                                                "Usuário não encontrado", HttpStatus.NOT_FOUND));
        Endereco endereco =
                enderecoRepository
                        .findById(enderecoId)
                        .orElseThrow(
                                () ->
                                        new NegocioException(
                                                "Endereço não encontrado", HttpStatus.NOT_FOUND));
        if (vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId)) {
            throw new NegocioException("Vínculo já existente", HttpStatus.CONFLICT);
        }
        UsuarioEndereco ue = vinculoRepository.save(new UsuarioEndereco(usuario, endereco));
        return paraResposta(ue);
    }

    @Transactional
    public void desvincular(UUID usuarioId, UUID enderecoId) {
        if (!vinculoRepository.existsByUsuarioIdAndEnderecoId(usuarioId, enderecoId)) {
            throw new NegocioException("Vínculo não encontrado", HttpStatus.NOT_FOUND);
        }
        vinculoRepository.deleteByUsuarioIdAndEnderecoId(usuarioId, enderecoId);
    }

    private VinculoResposta paraResposta(UsuarioEndereco ue) {
        Endereco e = ue.getEndereco();
        String resumo =
                String.format(
                        "%s — %s, %s/%s",
                        e.getCep(), e.getLogradouro(), e.getCidade(), e.getEstado());
        Usuario u = ue.getUsuario();
        return new VinculoResposta(
                u.getId(), u.getNome(), u.getEmail(), e.getId(), resumo, ue.getCriadoEm());
    }
}
