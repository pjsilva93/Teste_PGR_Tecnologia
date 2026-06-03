package br.com.pgr.teste.seguranca;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record SegurancaPropriedades(Cors cors, Cookie cookie, Jwt jwt) {

    public record Cors(List<String> allowedOrigins) {}

    public record Cookie(boolean secure) {}

    public record Jwt(
            String secret,
            Duration accessTokenTtl,
            Duration refreshTokenTtl,
            String issuer,
            String audience) {}
}
