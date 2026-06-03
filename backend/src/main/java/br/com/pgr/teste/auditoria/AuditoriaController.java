package br.com.pgr.teste.auditoria;

import br.com.pgr.teste.auditoria.dto.LogAuditoriaResposta;
import br.com.pgr.teste.comum.paginacao.OrdenacaoValidador;
import br.com.pgr.teste.comum.paginacao.PaginaResposta;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auditoria")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Auditoria", description = "Logs de auditoria do sistema (ADMIN)")
public class AuditoriaController {

    private static final Set<String> ORDENACAO_PERMITIDA = Set.of("criadoEm", "acao");

    private final AuditoriaListagemService auditoriaListagemService;

    public AuditoriaController(AuditoriaListagemService auditoriaListagemService) {
        this.auditoriaListagemService = auditoriaListagemService;
    }

    @GetMapping
    @Operation(summary = "Lista logs de auditoria (ADMIN)")
    public PaginaResposta<LogAuditoriaResposta> listar(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) AcaoAuditoria acao,
            @RequestParam(required = false) UUID usuarioAtorId) {
        return PaginaResposta.de(
                auditoriaListagemService.listar(
                        OrdenacaoValidador.sanitizar(pageable, ORDENACAO_PERMITIDA, "criadoEm"),
                        acao,
                        usuarioAtorId));
    }
}
