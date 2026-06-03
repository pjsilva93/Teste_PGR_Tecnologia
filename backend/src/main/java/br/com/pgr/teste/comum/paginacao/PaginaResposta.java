package br.com.pgr.teste.comum.paginacao;

import java.util.List;
import org.springframework.data.domain.Page;

public record PaginaResposta<T>(
        List<T> conteudo, int pagina, int tamanho, long totalElementos, int totalPaginas) {

    public static <T> PaginaResposta<T> de(Page<T> p) {
        return new PaginaResposta<>(
                p.getContent(),
                p.getNumber(),
                p.getSize(),
                p.getTotalElements(),
                p.getTotalPages());
    }
}
