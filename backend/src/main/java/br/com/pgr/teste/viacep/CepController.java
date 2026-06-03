package br.com.pgr.teste.viacep;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/cep")
@Tag(name = "CEP", description = "Consulta de endereço via ViaCEP")
public class CepController {

    private final ViaCepClient viaCepClient;

    public CepController(ViaCepClient viaCepClient) {
        this.viaCepClient = viaCepClient;
    }

    @GetMapping("/{cep}")
    @Operation(summary = "Consulta dados de endereço pelo CEP")
    public ViaCepResposta buscar(@PathVariable String cep) {
        return viaCepClient.buscar(cep);
    }
}
