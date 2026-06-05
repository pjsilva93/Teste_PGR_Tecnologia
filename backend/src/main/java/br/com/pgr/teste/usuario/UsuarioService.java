package br.com.pgr.teste.usuario;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.usuario.dto.AtualizarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.CriarUsuarioRequest;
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
    private final AuditoriaService auditoriaService;

    public UsuarioService(
            UsuarioRepository repository,
            UsuarioMapper mapper,
            PasswordEncoder passwordEncoder,
            AuditoriaService auditoriaService) {
        this.repository = repository;
        this.mapper = mapper;
        this.passwordEncoder = passwordEncoder;
        this.auditoriaService = auditoriaService;
    }

    public Page<UsuarioResposta> listar(Pageable pageable) {
        return repository.findAll(pageable).map(mapper::paraResposta);
    }

    public UsuarioResposta buscarPorId(UUID id) {
        return mapper.paraResposta(encontrarOuFalhar(id));
    }

    @Transactional
    public UsuarioResposta criar(CriarUsuarioRequest req, UUID usuarioAtorId) {
        if (repository.existsByEmailIgnoreCase(req.email())) {
            throw new NegocioException("Email já cadastrado", HttpStatus.CONFLICT);
        }
        Usuario u = mapper.paraEntidade(req);
        u.setSenhaHash(passwordEncoder.encode(req.senha()));
        if (req.papel() != null) u.setPapel(req.papel());
        else u.setPapel(Papel.USER);
        Usuario salvo = repository.save(u);
        auditoriaService.registrar(
                AcaoAuditoria.USUARIO_CRIADO,
                usuarioAtorId,
                "USUARIO",
                salvo.getId(),
                true,
                null,
                null);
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
        Usuario salvo = repository.save(u);
        auditoriaService.registrar(
                AcaoAuditoria.USUARIO_ATUALIZADO,
                usuarioId,
                "USUARIO",
                usuarioId,
                true,
                null,
                null);
        return mapper.paraResposta(salvo);
    }

    @Transactional
    public UsuarioResposta atualizarPorAdmin(UUID id, AtualizarUsuarioRequest req) {
        return atualizarProprio(id, req);
    }

    @Transactional
    public void deletar(UUID id, UUID usuarioAtorId) {
        Usuario u = encontrarOuFalhar(id);
        repository.delete(u);
        auditoriaService.registrar(
                AcaoAuditoria.USUARIO_DELETADO, usuarioAtorId, "USUARIO", id, true, null, null);
    }

    private Usuario encontrarOuFalhar(UUID id) {
        return repository
                .findById(id)
                .orElseThrow(
                        () -> new NegocioException("Usuário não encontrado", HttpStatus.NOT_FOUND));
    }
}
