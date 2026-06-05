package br.com.pgr.teste.endereco;

import br.com.pgr.teste.comum.paginacao.OrdenacaoValidador;
import br.com.pgr.teste.comum.paginacao.PaginaResposta;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoBuscaResposta;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/enderecos")
@Tag(name = "Endereços", description = "Catálogo de endereços (admin) e endereços vinculados (user)")
public class EnderecoController {

    private static final Set<String> ORDENACAO_PERMITIDA = Set.of("criadoEm", "cidade", "estado");

    private final EnderecoService enderecoService;

    public EnderecoController(EnderecoService enderecoService) {
        this.enderecoService = enderecoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lista catálogo de endereços (ADMIN)")
    public PaginaResposta<EnderecoResposta> listar(@PageableDefault(size = 20) Pageable pageable) {
        return PaginaResposta.de(
                enderecoService.listar(
                        OrdenacaoValidador.sanitizar(pageable, ORDENACAO_PERMITIDA, "criadoEm")));
    }

    @GetMapping("/meus")
    @Operation(summary = "Lista endereços vinculados ao usuário autenticado")
    public PaginaResposta<EnderecoResposta> listarMeus(
            @PageableDefault(size = 20) Pageable pageable, @AuthenticationPrincipal Jwt jwt) {
        UUID usuarioId = UUID.fromString(jwt.getSubject());
        return PaginaResposta.de(
                enderecoService.listarVinculados(
                        usuarioId,
                        OrdenacaoValidador.sanitizar(pageable, ORDENACAO_PERMITIDA, "criadoEm")));
    }

    @GetMapping("/busca")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Busca endereços para autocomplete (ADMIN)")
    public PaginaResposta<EnderecoBuscaResposta> buscar(
            @RequestParam(defaultValue = "") String termo,
            @PageableDefault(size = 10) Pageable pageable) {
        return PaginaResposta.de(enderecoService.buscar(termo, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Busca endereço por ID (ADMIN)")
    public EnderecoResposta buscar(@PathVariable UUID id) {
        return enderecoService.buscarPorId(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cria novo endereço com auto-fill via ViaCEP (ADMIN)")
    public ResponseEntity<EnderecoResposta> criar(@Valid @RequestBody CriarEnderecoRequest req) {
        EnderecoResposta criado = enderecoService.criar(req);
        return ResponseEntity.created(URI.create("/enderecos/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Atualiza endereço (ADMIN)")
    public EnderecoResposta atualizar(
            @PathVariable UUID id, @Valid @RequestBody AtualizarEnderecoRequest req) {
        return enderecoService.atualizar(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Remove endereço (ADMIN)")
    public ResponseEntity<Void> deletar(@PathVariable UUID id) {
        enderecoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
