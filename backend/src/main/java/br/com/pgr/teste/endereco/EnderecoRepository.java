package br.com.pgr.teste.endereco;

import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EnderecoRepository extends JpaRepository<Endereco, UUID> {

    @Query(
            "SELECT e FROM Endereco e "
                    + "WHERE LOWER(e.cep) LIKE LOWER(CONCAT('%', :termo, '%')) "
                    + "   OR LOWER(e.logradouro) LIKE LOWER(CONCAT('%', :termo, '%')) "
                    + "   OR LOWER(e.cidade) LIKE LOWER(CONCAT('%', :termo, '%'))")
    Page<Endereco> buscarPorTermo(@Param("termo") String termo, Pageable pageable);
}
