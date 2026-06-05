import { describe, it, expect } from 'vitest';
import { gradientFromString, initialsFrom } from './avatar-gradient.util';

describe('gradientFromString', () => {
  it('retorna uma string CSS linear-gradient', () => {
    const result = gradientFromString('Ana Silva');
    expect(result).toMatch(/^linear-gradient\(135deg, #[0-9A-F]{6} 0%, #[0-9A-F]{6} 100%\)$/);
  });

  it('é determinístico para a mesma entrada', () => {
    expect(gradientFromString('Bruno Costa')).toBe(gradientFromString('Bruno Costa'));
  });

  it('escolhe paletas diferentes para entradas diferentes (provavelmente)', () => {
    const a = gradientFromString('Ana');
    const b = gradientFromString('Bruno');
    const c = gradientFromString('Carlos');
    const d = gradientFromString('Daniela');
    const e = gradientFromString('Eduardo');
    const distintos = new Set([a, b, c, d, e]).size;
    expect(distintos).toBeGreaterThanOrEqual(3);
  });

  it('lida com string vazia sem quebrar', () => {
    expect(() => gradientFromString('')).not.toThrow();
    expect(gradientFromString('')).toMatch(/^linear-gradient/);
  });
});

describe('initialsFrom', () => {
  it('retorna duas iniciais maiúsculas de nome composto', () => {
    expect(initialsFrom('Ana Silva')).toBe('AS');
  });

  it('retorna uma inicial quando só há um nome', () => {
    expect(initialsFrom('Ana')).toBe('A');
  });

  it('retorna as iniciais do primeiro e último em nomes longos', () => {
    expect(initialsFrom('Ana Maria de Souza Lima')).toBe('AL');
  });

  it('retorna ? para entrada vazia', () => {
    expect(initialsFrom('')).toBe('?');
    expect(initialsFrom('   ')).toBe('?');
  });
});
