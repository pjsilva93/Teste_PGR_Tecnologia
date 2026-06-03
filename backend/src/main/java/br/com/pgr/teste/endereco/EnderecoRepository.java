package br.com.pgr.teste.endereco;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnderecoRepository extends JpaRepository<Endereco, UUID> {

    Page<Endereco> findByUsuarioId(UUID usuarioId, Pageable pageable);

    Optional<Endereco> findByIdAndUsuarioId(UUID id, UUID usuarioId);
}
