package br.com.pgr.teste.endereco;

import br.com.pgr.teste.comum.paginacao.OrdenacaoValidador;
import br.com.pgr.teste.comum.paginacao.PaginaResposta;
import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.CriarEnderecoRequest;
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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/enderecos")
@Tag(name = "Endereços", description = "Gerenciamento de endereços do usuário autenticado")
public class EnderecoController {

    private static final Set<String> ORDENACAO_PERMITIDA = Set.of("criadoEm", "cidade", "estado");

    private final EnderecoService enderecoService;

    public EnderecoController(EnderecoService enderecoService) {
        this.enderecoService = enderecoService;
    }

    @GetMapping
    @Operation(summary = "Lista endereços do usuário autenticado")
    public PaginaResposta<EnderecoResposta> listar(
            @PageableDefault(size = 20) Pageable pageable,
            @AuthenticationPrincipal Jwt jwt) {
        UUID usuarioId = UUID.fromString(jwt.getSubject());
        return PaginaResposta.de(
                enderecoService.listarDoUsuario(
                        usuarioId,
                        OrdenacaoValidador.sanitizar(pageable, ORDENACAO_PERMITIDA, "criadoEm")));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca endereço por ID")
    public EnderecoResposta buscar(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        return enderecoService.buscarPorId(id, UUID.fromString(jwt.getSubject()));
    }

    @PostMapping
    @Operation(summary = "Cria novo endereço com auto-fill via ViaCEP")
    public ResponseEntity<EnderecoResposta> criar(
            @Valid @RequestBody CriarEnderecoRequest req, @AuthenticationPrincipal Jwt jwt) {
        EnderecoResposta criado =
                enderecoService.criar(UUID.fromString(jwt.getSubject()), req);
        return ResponseEntity.created(URI.create("/enderecos/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualiza endereço")
    public EnderecoResposta atualizar(
            @PathVariable UUID id,
            @Valid @RequestBody AtualizarEnderecoRequest req,
            @AuthenticationPrincipal Jwt jwt) {
        return enderecoService.atualizar(id, UUID.fromString(jwt.getSubject()), req);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Remove endereço")
    public ResponseEntity<Void> deletar(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        enderecoService.deletar(id, UUID.fromString(jwt.getSubject()));
        return ResponseEntity.noContent().build();
    }
}
