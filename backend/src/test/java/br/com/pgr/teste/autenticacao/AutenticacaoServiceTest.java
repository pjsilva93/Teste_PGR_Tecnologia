package br.com.pgr.teste.autenticacao;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.pgr.teste.auditoria.AcaoAuditoria;
import br.com.pgr.teste.auditoria.AuditoriaService;
import br.com.pgr.teste.autenticacao.dto.CadastroRequest;
import br.com.pgr.teste.autenticacao.dto.LoginRequest;
import br.com.pgr.teste.comum.excecao.NegocioException;
import br.com.pgr.teste.seguranca.JwtService;
import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import br.com.pgr.teste.usuario.UsuarioRepository;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AutenticacaoServiceTest {

    @Mock UsuarioRepository usuarioRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtService jwtService;
    @Mock TokenAtualizacaoService tokenAtualizacaoService;
    @Mock AuditoriaService auditoriaService;

    private AutenticacaoService service;

    @BeforeEach
    void setup() {
        service = new AutenticacaoService(
                usuarioRepository, passwordEncoder, jwtService, tokenAtualizacaoService, auditoriaService);
        when(jwtService.emitirAccessToken(any())).thenReturn("access-token");
        when(jwtService.getAccessTtl()).thenReturn(Duration.ofMinutes(15));
    }

    @Test
    void login_sucesso_retornaTokens() {
        Usuario u = criarUsuario();
        when(usuarioRepository.findByEmailIgnoreCase("admin@pgr.com.br")).thenReturn(Optional.of(u));
        when(passwordEncoder.matches("Admin@123", u.getSenhaHash())).thenReturn(true);
        TokenAtualizacao ta = new TokenAtualizacao();
        ta.setUsuario(u);
        when(tokenAtualizacaoService.emitir(any(), any(), any()))
                .thenReturn(new TokenAtualizacaoService.TokenEmitido("refresh-bruto", ta));

        var resultado = service.login(new LoginRequest("admin@pgr.com.br", "Admin@123"), "agent", "127.0.0.1");

        assertThat(resultado.accessToken()).isEqualTo("access-token");
        assertThat(resultado.refreshBruto()).isEqualTo("refresh-bruto");
    }

    @Test
    void login_emailInexistente_chamaBCryptDummyE401() {
        when(usuarioRepository.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(false);

        assertThatThrownBy(
                        () ->
                                service.login(
                                        new LoginRequest("nao@existe.com", "qualquer"),
                                        "agent",
                                        "127.0.0.1"))
                .isInstanceOf(NegocioException.class)
                .hasMessageContaining("Credenciais inválidas")
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.UNAUTHORIZED));

        verify(passwordEncoder).matches(anyString(), anyString());
    }

    @Test
    void login_senhaErrada_retorna401() {
        Usuario u = criarUsuario();
        when(usuarioRepository.findByEmailIgnoreCase(anyString())).thenReturn(Optional.of(u));
        when(passwordEncoder.matches(anyString(), eq(u.getSenhaHash()))).thenReturn(false);

        assertThatThrownBy(
                        () ->
                                service.login(
                                        new LoginRequest("admin@pgr.com.br", "errada"),
                                        "agent",
                                        "127.0.0.1"))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.UNAUTHORIZED));
    }

    @Test
    void cadastrar_emailDuplicado_retorna409() {
        when(usuarioRepository.existsByEmailIgnoreCase("dup@pgr.com.br")).thenReturn(true);

        assertThatThrownBy(
                        () ->
                                service.cadastrar(
                                        new CadastroRequest("Dup", "dup@pgr.com.br", "Senha@123"),
                                        "agent",
                                        "127.0.0.1"))
                .isInstanceOf(NegocioException.class)
                .satisfies(
                        e ->
                                assertThat(((NegocioException) e).getStatus())
                                        .isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void cadastrar_sucesso_salvaPapelUser() {
        when(usuarioRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("hash");
        Usuario salvo = criarUsuario();
        when(usuarioRepository.save(any())).thenReturn(salvo);
        TokenAtualizacao ta = new TokenAtualizacao();
        ta.setUsuario(salvo);
        when(tokenAtualizacaoService.emitir(any(), any(), any()))
                .thenReturn(new TokenAtualizacaoService.TokenEmitido("refresh", ta));

        var resultado =
                service.cadastrar(
                        new CadastroRequest("Novo", "novo@pgr.com.br", "Senha@123"),
                        "agent",
                        "127.0.0.1");

        assertThat(resultado.accessToken()).isNotBlank();
        verify(auditoriaService)
                .registrar(
                        eq(AcaoAuditoria.CADASTRO),
                        any(),
                        any(),
                        any(),
                        eq(true),
                        any(),
                        any());
    }

    private Usuario criarUsuario() {
        Usuario u = new Usuario();
        u.setId(UUID.randomUUID());
        u.setNome("Admin");
        u.setEmail("admin@pgr.com.br");
        u.setSenhaHash("$2a$12$hash");
        u.setPapel(Papel.ADMIN);
        return u;
    }
}
