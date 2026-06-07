package br.com.pgr.teste.comum.validacao;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SenhaForteValidador implements ConstraintValidator<SenhaForte, String> {

    private boolean opcional;

    @Override
    public void initialize(SenhaForte constraint) {
        this.opcional = constraint.opcional();
    }

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext ctx) {
        if (valor == null || valor.isBlank()) return opcional;
        if (valor.length() < 8) return false;
        if (!valor.matches(".*[A-Z].*")) return false;
        if (!valor.matches(".*[a-z].*")) return false;
        if (!valor.matches(".*[^A-Za-z0-9].*")) return false;
        return true;
    }
}
