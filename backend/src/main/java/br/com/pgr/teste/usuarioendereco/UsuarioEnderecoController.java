package br.com.pgr.teste.usuarioendereco;

import br.com.pgr.teste.comum.paginacao.PaginaResposta;
import br.com.pgr.teste.usuarioendereco.dto.CriarVinculoRequest;
import br.com.pgr.teste.usuarioendereco.dto.VinculoResposta;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/vinculos")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Vínculos", description = "Relação N:N entre usuários e endereços")
public class UsuarioEnderecoController {

    private final UsuarioEnderecoService service;

    public UsuarioEnderecoController(UsuarioEnderecoService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista vínculos com filtros opcionais")
    public PaginaResposta<VinculoResposta> listar(
            @RequestParam(required = false) UUID usuarioId,
            @RequestParam(required = false) UUID enderecoId,
            @PageableDefault(size = 20) Pageable pageable) {
        return PaginaResposta.de(service.listar(usuarioId, enderecoId, pageable));
    }

    @PostMapping
    @Operation(summary = "Cria novo vínculo usuário-endereço")
    public ResponseEntity<VinculoResposta> criar(@Valid @RequestBody CriarVinculoRequest req) {
        VinculoResposta criado = service.vincular(req.usuarioId(), req.enderecoId());
        return ResponseEntity.created(
                        URI.create(
                                "/vinculos/" + criado.usuarioId() + "/" + criado.enderecoId()))
                .body(criado);
    }

    @DeleteMapping("/{usuarioId}/{enderecoId}")
    @Operation(summary = "Remove vínculo entre usuário e endereço")
    public ResponseEntity<Void> remover(
            @PathVariable UUID usuarioId, @PathVariable UUID enderecoId) {
        service.desvincular(usuarioId, enderecoId);
        return ResponseEntity.noContent().build();
    }
}
