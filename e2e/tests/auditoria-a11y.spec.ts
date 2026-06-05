import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../fixtures/e2e';

test('auditoria admin exibe logs paginados', async ({ paginaAdmin }) => {
  // CT-028
  await paginaAdmin.goto('/app/auditoria');
  await expect(paginaAdmin.getByTestId('titulo-auditoria')).toBeVisible();
  await expect(paginaAdmin.getByTestId('tabela-auditoria')).toBeVisible();
  await expect(paginaAdmin.getByText('Ação')).toBeVisible();
  await expect(paginaAdmin.getByText('Data/Hora')).toBeVisible();
  await expect(paginaAdmin.getByTestId('paginador-auditoria')).toBeVisible();
});

test('rotas principais nao possuem violacoes graves de acessibilidade', async ({ page, paginaAdmin }) => {
  // CT-032
  for (const rota of ['/login', '/cadastro']) {
    await page.goto(rota);
    const resultado = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const graves = resultado.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
    expect(graves).toEqual([]);
  }

  await paginaAdmin.goto('/app/dashboard');
  const resultadoDashboard = await new AxeBuilder({ page: paginaAdmin })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  const gravesDashboard = resultadoDashboard.violations
    .filter(v => v.impact === 'serious' || v.impact === 'critical');
  expect(gravesDashboard).toEqual([]);
});
