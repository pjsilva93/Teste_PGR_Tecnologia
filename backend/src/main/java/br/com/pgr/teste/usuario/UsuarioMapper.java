package br.com.pgr.teste.usuario;

import br.com.pgr.teste.usuario.dto.AtualizarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.CriarUsuarioRequest;
import br.com.pgr.teste.usuario.dto.UsuarioResposta;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    UsuarioResposta paraResposta(Usuario usuario);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "senhaHash", ignore = true)
    @Mapping(target = "enderecos", ignore = true)
    @Mapping(target = "criadoEm", ignore = true)
    @Mapping(target = "atualizadoEm", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    Usuario paraEntidade(CriarUsuarioRequest req);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "senhaHash", ignore = true)
    @Mapping(target = "papel", ignore = true)
    @Mapping(target = "enderecos", ignore = true)
    @Mapping(target = "criadoEm", ignore = true)
    @Mapping(target = "atualizadoEm", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    void atualizarEntidade(@MappingTarget Usuario entidade, AtualizarUsuarioRequest req);
}
