package br.com.pgr.teste.seguranca;

import br.com.pgr.teste.usuario.Usuario;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final JwtEncoder encoder;
    private final SegurancaPropriedades props;

    public JwtService(JwtEncoder encoder, SegurancaPropriedades props) {
        this.encoder = encoder;
        this.props = props;
    }

    public String emitirAccessToken(Usuario usuario) {
        Instant agora = Instant.now();
        JwtClaimsSet claims =
                JwtClaimsSet.builder()
                        .issuer(props.jwt().issuer())
                        .audience(List.of(props.jwt().audience()))
                        .subject(usuario.getId().toString())
                        .issuedAt(agora)
                        .expiresAt(agora.plus(props.jwt().accessTokenTtl()))
                        .claim("email", usuario.getEmail())
                        .claim("nome", usuario.getNome())
                        .claim("papeis", List.of(usuario.getPapel().name()))
                        .build();
        return encoder.encode(
                        JwtEncoderParameters.from(
                                JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }

    public Duration getAccessTtl() {
        return props.jwt().accessTokenTtl();
    }
}
