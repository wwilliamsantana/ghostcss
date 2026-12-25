# GhostCSS

Aplicação educacional de desafios visuais em CSS. A primeira entrega prepara o ambiente de desenvolvimento.

Com Node.js 24 e npm, execute `npm ci` e `npm run dev`. Abra http://localhost:3000.

Execute `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` para verificar a base. Para o teste de navegador, execute `npx playwright install chromium` uma vez e depois `npm run test:e2e`.

A imagem aprovada está em [docs/design/reference.webp](docs/design/reference.webp). Consulte [as decisões](docs/decisions.md) e [o backlog](docs/backlog.md).
A trilha inclui 20 exercícios, de Quadrado básico a Composição final. Edite a classe indicada, compare com o alvo e use Verificar. O menu permite revisar exercícios desbloqueados.
O catálogo está em src/features/challenges/catalog.ts. Seus testes verificam o contrato de publicação e executam as soluções de referência no navegador.
No editor, Ctrl+Enter (⌘+Enter no macOS) verifica o exercício. Ctrl/⌘+Z desfaz a edição e Ctrl/⌘+Shift+Z refaz.
A suíte e2e/preview.spec.ts cobre o isolamento e o alinhamento do preview dos dois exercícios em escalas de 100% e 75%.
Para verificar somente a prova de conceito do Quadrado básico, execute `npm run test:e2e -- e2e/geometry.spec.ts`.
Após uma aprovação, o próximo exercício abre automaticamente. Editar durante a confirmação mantém o exercício aberto. Em falha, o CSS continua disponível para correção.
Os rascunhos e níveis concluídos são salvos neste navegador. Use o menu para revisar um nível, restaurar seu CSS inicial ou apagar todo o progresso.
Os testes de QA cobrem teclado, toque emulado, isolamento e capturas de regressão visual em Chromium no Windows.
