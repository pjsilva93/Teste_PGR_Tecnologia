package br.com.pgr.teste.usuarioendereco;

import br.com.pgr.teste.endereco.Endereco;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface UsuarioEnderecoRepository
        extends JpaRepository<UsuarioEndereco, UsuarioEnderecoId> {

    @Query(
            "SELECT ue FROM UsuarioEndereco ue "
                    + "WHERE (:usuarioId IS NULL OR ue.usuario.id = :usuarioId) "
                    + "  AND (:enderecoId IS NULL OR ue.endereco.id = :enderecoId)")
    Page<UsuarioEndereco> filtrar(
            @Param("usuarioId") UUID usuarioId,
            @Param("enderecoId") UUID enderecoId,
            Pageable pageable);

    @Query("SELECT ue.endereco FROM UsuarioEndereco ue WHERE ue.usuario.id = :usuarioId")
    Page<Endereco> enderecosVinculados(@Param("usuarioId") UUID usuarioId, Pageable pageable);

    boolean existsByUsuarioIdAndEnderecoId(UUID usuarioId, UUID enderecoId);

    @Transactional
    void deleteByUsuarioIdAndEnderecoId(UUID usuarioId, UUID enderecoId);
}
