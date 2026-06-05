package br.com.pgr.teste.endereco;

import br.com.pgr.teste.endereco.dto.AtualizarEnderecoRequest;
import br.com.pgr.teste.endereco.dto.EnderecoResposta;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring")
public interface EnderecoMapper {

    EnderecoResposta paraResposta(Endereco endereco);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "criadoEm", ignore = true)
    @Mapping(target = "atualizadoEm", ignore = true)
    void atualizarEntidade(@MappingTarget Endereco entidade, AtualizarEnderecoRequest req);
}
