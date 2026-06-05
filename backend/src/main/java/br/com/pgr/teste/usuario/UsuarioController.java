package br.com.pgr.teste.usuario;

import br.com.pgr.teste.comum.paginacao.OrdenacaoValidador;
import br.com.pgr.teste.comum.paginacao.PaginaResposta;
import br.com.pgr.teste.usuario.dto.AtualizarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.CriarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.UsuarioBuscaResposta;
import br.com.pgr.teste.usuario.dto.UsuarioResposta;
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
@RequestMapping("/usuarios")
@Tag(name = "Usuários", description = "Gerenciamento de usuários")
public class UsuarioController {

    private static final Set<String> ORDENACAO_PERMITIDA = Set.of("nome", "email", "criadoEm");

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Lista usuários (ADMIN)")
    public PaginaResposta<UsuarioResposta> listar(@PageableDefault(size = 20) Pageable pageable) {
        return PaginaResposta.de(
                usuarioService.listar(
                        OrdenacaoValidador.sanitizar(pageable, ORDENACAO_PERMITIDA, "criadoEm")));
    }

    @GetMapping("/busca")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Busca usuários para autocomplete (ADMIN)")
    public PaginaResposta<UsuarioBuscaResposta> buscarParaAutocomplete(
            @RequestParam(defaultValue = "") String termo,
            @PageableDefault(size = 10) Pageable pageable) {
        return PaginaResposta.de(usuarioService.buscar(termo, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or #id.toString() == authentication.token.subject")
    @Operation(summary = "Busca usuário por ID")
    public UsuarioResposta buscar(@PathVariable UUID id) {
        return usuarioService.buscarPorId(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Cria novo usuário (ADMIN)")
    public ResponseEntity<UsuarioResposta> criar(@Valid @RequestBody CriarUsuarioRequest req) {
        UsuarioResposta criado = usuarioService.criar(req);
        return ResponseEntity.created(URI.create("/usuarios/" + criado.id())).body(criado);
    }

    @PutMapping("/eu")
    @Operation(summary = "Atualiza perfil próprio")
    public UsuarioResposta atualizarPerfilProprio(
            @Valid @RequestBody AtualizarUsuarioRequest req, @AuthenticationPrincipal Jwt jwt) {
        return usuarioService.atualizarProprio(UUID.fromString(jwt.getSubject()), req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Atualiza usuário por ID (ADMIN)")
    public UsuarioResposta atualizarPorAdmin(
            @PathVariable UUID id, @Valid @RequestBody AtualizarUsuarioRequest req) {
        return usuarioService.atualizarPorAdmin(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Remove usuário (ADMIN)")
    public ResponseEntity<Void> deletar(@PathVariable UUID id) {
        usuarioService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
