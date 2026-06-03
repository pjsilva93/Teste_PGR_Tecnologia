package br.com.pgr.teste.seguranca;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.pgr.teste.usuario.Papel;
import br.com.pgr.teste.usuario.Usuario;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

class JwtServiceTest {

    private static final String SECRET = "test_secret_de_pelo_menos_32_bytes_para_testes_unitarios";
    private JwtService jwtService;
    private JwtDecoder jwtDecoder;

    @BeforeEach
    void setup() {
        SecretKey chave = new SecretKeySpec(SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        var encoder = new NimbusJwtEncoder(new ImmutableSecret<>(chave));
        jwtDecoder = NimbusJwtDecoder.withSecretKey(chave).macAlgorithm(MacAlgorithm.HS256).build();

        SegurancaPropriedades props =
                new SegurancaPropriedades(
                        null,
                        null,
                        new SegurancaPropriedades.Jwt(
                                SECRET,
                                Duration.ofMinutes(15),
                                Duration.ofDays(7),
                                "teste-pgr",
                                "teste-pgr-web"));
        jwtService = new JwtService(encoder, props);
    }

    @Test
    void emitirAccessToken_geraTokenValido() {
        Usuario usuario = criarUsuario(Papel.USER);

        String token = jwtService.emitirAccessToken(usuario);

        assertThat(token).isNotBlank();
        var jwt = jwtDecoder.decode(token);
        assertThat(jwt.getSubject()).isEqualTo(usuario.getId().toString());
        assertThat(jwt.getClaimAsString("email")).isEqualTo(usuario.getEmail());
        assertThat(jwt.getClaimAsString("nome")).isEqualTo(usuario.getNome());
        assertThat(jwt.<List<String>>getClaim("papeis")).containsExactly("USER");
        assertThat(jwt.getClaimAsString("iss")).isEqualTo("teste-pgr");
    }

    @Test
    void emitirAccessToken_expiracaoCorreta() {
        Usuario usuario = criarUsuario(Papel.ADMIN);

        String token = jwtService.emitirAccessToken(usuario);
        var jwt = jwtDecoder.decode(token);

        Instant agora = Instant.now();
        assertThat(jwt.getExpiresAt()).isAfter(agora);
        assertThat(jwt.getExpiresAt()).isBefore(agora.plus(Duration.ofMinutes(16)));
    }

    @Test
    void emitirAccessToken_papelAdmin_incluiNoClaim() {
        Usuario usuario = criarUsuario(Papel.ADMIN);

        String token = jwtService.emitirAccessToken(usuario);
        var jwt = jwtDecoder.decode(token);

        assertThat(jwt.<List<String>>getClaim("papeis")).containsExactly("ADMIN");
    }

    @Test
    void getAccessTtl_retorna15Minutos() {
        assertThat(jwtService.getAccessTtl()).isEqualTo(Duration.ofMinutes(15));
    }

    private Usuario criarUsuario(Papel papel) {
        Usuario u = new Usuario();
        u.setId(UUID.randomUUID());
        u.setNome("Teste Usuario");
        u.setEmail("teste@pgr.com.br");
        u.setSenhaHash("hash");
        u.setPapel(papel);
        return u;
    }
}
