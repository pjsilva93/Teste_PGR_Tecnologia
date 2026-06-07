package br.com.pgr.teste.usuario;

import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.usuario.dto.AtualizarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.CriarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.UsuarioBuscaResposta;
import br.com.pgr.teste.usuario.dto.UsuarioResposta;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final UsuarioMapper mapper;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository repository, UsuarioMapper mapper, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
    }

    public Page<UsuarioResposta> listar(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::paraResposta);
    }

    public Page<UsuarioBuscaResposta> buscar(String termo, Pageable pageable) {
        String t = termo == null ? "" : termo.trim();
        return repository
                .buscarPorTermo(t, pageable)
                .map(u -> new UsuarioBuscaResposta(u.getId(), u.getNome(), u.getEmail()));
    }

    public UsuarioResposta buscarPorId(UUID id) {
        return mapper.paraResposta(encontrarOuFalhar(id));
    }

    @Transactional
    public UsuarioResposta criar(CriarUsuarioRequest req) {
        if (repository.existsByEmailIgnoreCase(req.email())) {
            throw new NegocioException("Email já cadastrado", HttpStatus.CONFLICT);
        }
        Usuario u = mapper.paraEntidade(req);
        u.setSenhaHash(passwordEncoder.encode(req.senha()));
        if (req.papel() != null) u.setPapel(req.papel());
        else u.setPapel(Papel.USER);
        Usuario salvo = repository.save(u);
        return mapper.paraResposta(salvo);
    }

    @Transactional
    public UsuarioResposta atualizarProprio(UUID usuarioId, AtualizarUsuarioRequest req) {
        Usuario u = encontrarOuFalhar(usuarioId);
        if (req.email() != null
                && !req.email().equalsIgnoreCase(u.getEmail())
                && repository.existsByEmailIgnoreCase(req.email())) {
            throw new NegocioException("Email já em uso", HttpStatus.CONFLICT);
        }
        mapper.atualizarEntidade(u, req);
        if (req.senha() != null && !req.senha().isBlank()) {
            u.setSenhaHash(passwordEncoder.encode(req.senha()));
        }
        Usuario salvo = repository.save(u);
        return mapper.paraResposta(salvo);
    }

    @Transactional
    public UsuarioResposta atualizarPorAdmin(UUID id, AtualizarUsuarioRequest req) {
        return atualizarProprio(id, req);
    }

    @Transactional
    public void deletar(UUID id) {
        Usuario u = encontrarOuFalhar(id);
        repository.delete(u);
    }

    private Usuario encontrarOuFalhar(UUID id) {
        return repository
                .findById(id)
                .orElseThrow(
                        () -> new NegocioException("Usuário não encontrado", HttpStatus.NOT_FOUND));
    }
}
