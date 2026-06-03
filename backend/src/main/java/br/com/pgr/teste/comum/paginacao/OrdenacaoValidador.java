package br.com.pgr.teste.comum.paginacao;

import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

public class OrdenacaoValidador {

    public static Pageable sanitizar(Pageable input, Set<String> permitidos, String padrao) {
        Sort sort = Sort.unsorted();
        for (Sort.Order o : input.getSort()) {
            if (permitidos.contains(o.getProperty())) {
                sort = sort.and(Sort.by(o.getDirection(), o.getProperty()));
            }
        }
        if (sort.isUnsorted()) sort = Sort.by(Sort.Direction.ASC, padrao);
        return PageRequest.of(
                input.getPageNumber(), Math.min(input.getPageSize(), 100), sort);
    }

    private OrdenacaoValidador() {}
}
