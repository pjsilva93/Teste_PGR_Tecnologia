package br.com.pgr.teste.auditoria;

import br.com.pgr.teste.auditoria.dto.LogAuditoriaResposta;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditoriaListagemService {

    private final LogAuditoriaRepository repo;
    private final AuditoriaMapper mapper;

    public AuditoriaListagemService(LogAuditoriaRepository repo, AuditoriaMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Page<LogAuditoriaResposta> listar(
            Pageable pageable, AcaoAuditoria acao, UUID usuarioAtorId) {
        Specification<LogAuditoria> spec = (root, q, cb) -> cb.conjunction();
        if (acao != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("acao"), acao.name()));
        }
        if (usuarioAtorId != null) {
            spec =
                    spec.and(
                            (root, q, cb) ->
                                    cb.equal(root.get("usuarioAtorId"), usuarioAtorId));
        }
        return repo.findAll(spec, pageable).map(mapper::paraResposta);
    }
}
