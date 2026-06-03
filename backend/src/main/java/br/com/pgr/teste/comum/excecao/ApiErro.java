package br.com.pgr.teste.comum.excecao;

import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;

public record ApiErro(
        Instant timestamp,
        int status,
        String erro,
        String mensagem,
        String caminho,
        List<ErroDeCampo> campos) {

    public record ErroDeCampo(String campo, String mensagem) {}

    public static ApiErro de(HttpStatus s, String msg, String caminho) {
        return new ApiErro(
                Instant.now(), s.value(), s.getReasonPhrase(), msg, caminho, List.of());
    }

    public static ApiErro deComCampos(
            HttpStatus s, String msg, String caminho, List<ErroDeCampo> campos) {
        return new ApiErro(Instant.now(), s.value(), s.getReasonPhrase(), msg, caminho, campos);
    }
}
