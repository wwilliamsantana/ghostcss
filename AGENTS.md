# AGENTS.md — GhostCSS

## 1. Missão e autoridade
GhostCSS é uma aplicação educacional de desafios visuais em CSS. O jogador escreve CSS para preencher um alvo visual e desbloquear desafios progressivos. Priorize aprendizado, precisão visual, simplicidade e feedback útil. Este arquivo governa todo o repositório. A referência visual aprovada é `docs/design/reference.webp`. Não redesenhe a interface sem autorização. GhostCSS é nome provisório.

## 2. Escopo do MVP
- Editor CSS real, HTML inicial fornecido pelo desafio e não editável no MVP.
- Preview isolado e atualizado enquanto o usuário digita.
- Alvo tracejado sobreposto ao resultado, sem interferir na renderização ou validação.
- Botão Verificar, feedback de aprovação/reprovação e desbloqueio sequencial.
- 20 desafios estáticos, organizados para expansão a 100.
- Menu hambúrguer com informações, dicas sob demanda, seleção de níveis desbloqueados e reinício.
- Persistência local de código e progresso, sem cadastro.
- Fora do MVP: backend de contas, ranking, IA, monetização, multiplayer, editor HTML livre e execução de JavaScript do usuário.

## 3. Design obrigatório
Reproduza a imagem aprovada, não um dashboard genérico. Tela desktop ocupa 100dvh e 100% da largura, sem rolagem global. Cabeçalho compacto (~72px), hambúrguer no extremo esquerdo, título `01 · Quadrado básico`, progresso à direita e botão roxo `Verificar`. Abaixo, dois painéis de largura igual separados por linha de 1px. Cada painel tem barra superior discreta (~58px): esquerda `style.css`, dimensões e amostra da cor; direita `Resultado` e `Contorno tracejado = alvo`. Editor com números de linha, fonte monoespaçada e syntax highlighting. Canvas com grade pontilhada discreta, alvo centralizado e contorno tracejado roxo. Sem cards, sombras fortes, gradientes, glow, barras laterais permanentes, rodapé ou elementos decorativos.

Tokens iniciais aproximados (ajustar por comparação com a imagem): fundo #11101C, divisórias #272533, texto #EDEBF5, secundário #A6A3B4, accent #8B5CF6, botão #7C3AED. Fonte de interface Geist ou Inter; código Geist Mono ou fonte monoespaçada local. Use tokens CSS centralizados. Espaçamentos consistentes, contraste WCAG AA, foco visível. A grade é apenas decorativa e não entra na comparação.

Menu: fechado por padrão; abre ao passar o mouse sobre o ícone e permanece aberto enquanto o ponteiro estiver sobre o menu ou área de acionamento. Fecha ao sair de ambos (pequeno atraso para evitar fechamento acidental), Escape ou clique externo. Suporte a clique/toque e teclado, aria-expanded e aria-controls. Overlay compacto, sem deslocar painéis. Exibe nível atual, trilha, dicas, reinício, atalhos e sobre. Não revele solução completa automaticamente.

Em telas estreitas, empilhe editor e preview, mantendo ambos utilizáveis; permita rolagem interna e evite overflow horizontal. Desktop é a prioridade. Respeite prefers-reduced-motion. Animações discretas de 120–200ms, sem bloquear edição.

## 4. Stack e decisões técnicas
Next.js (App Router), React, TypeScript strict, Tailwind CSS, CodeMirror 6 (carregamento client-side), Zustand para estado de sessão/progresso, Zod para validar dados persistidos e desafios, Lucide para ícones, Vitest para unidades, Playwright para E2E e prova de conceito de validação visual, Pixelmatch para comparação de imagens quando aplicável. Use npm e lockfile. Escolha versões estáveis compatíveis na inicialização e registre-as. Não instale bibliotecas adicionais sem justificativa. Evite backend persistente no MVP; um serviço de captura isolado poderá ser necessário se a prova de conceito exigir. Não use html2canvas como substituto de screenshot fiel sem testar limitações.

## 5. Arquitetura sugerida
```text
src/
  app/                  # página, layout, estilos globais
  components/
    workspace/          # header, split, menu, feedback
    editor/             # integração CodeMirror
    preview/            # iframe, overlay, canvas
  features/
    challenges/         # catálogo, schemas, seleção
    validation/         # contratos, estratégias e métricas
    progress/           # store, persistência e migrações
  lib/                  # utilitários puros
  styles/               # tokens e tema do editor
  tests/                # fixtures e testes unitários
 e2e/                   # testes ponta a ponta (na raiz)
 docs/design/reference.webp
```
Separe UI, domínio e infraestrutura. Não misture regras de aprovação com componentes React. Use interfaces explícitas e evite `any`. Componentes cliente somente quando necessários.

## 6. Contrato dos desafios
Cada desafio tem ID estável, ordem, título, rank, objetivos pedagógicos, HTML confiável predefinido, CSS inicial, viewport lógico fixo, especificações visíveis (dimensões, cores e outros dados relevantes), dica opcional, CSS de solução, estratégia de validação e tolerâncias. O alvo é gerado a partir de `html` + `solutionCss`; referências em imagem só são usadas quando o desafio precisar. `solutionCss` não é exibido no editor.
```ts
type Challenge = {
  id: string;
  order: number;
  title: string;
  rank: 'beginner' | 'apprentice' | 'intermediate' | 'advanced' | 'master';
  concepts: string[];
  html: string;
  starterCss: string;
  viewport: { width: number; height: number };
  specs: { label: string; value: string }[];
  hints: string[];
  solutionCss: string;
  target?: { outlineAsset?: string; referenceAsset?: string };
  validation:
    | { strategy: 'geometry' }
    | { strategy: 'visual' | 'hybrid'; minScore: number };
};
```
Valide o catálogo em build/teste: IDs únicos, ordem contínua, `solutionCss` preenchido, assets declarados existentes, dimensões positivas e estratégia implementada. Não marque desafios como disponíveis antes de terem solução de referência e testes.

## 7. Primeiro desafio — referência obrigatória
Título: `01 · Quadrado básico`. HTML fornecido: `<div class="square"></div>`. CSS inicial:
```css
.square {
  
}
```
Alvo: quadrado centralizado de 120 × 120 CSS px, cor #8B5CF6, sem borda ou arredondamento. O canvas fornece um container centralizado, sem aplicar estilos de solução ao elemento. Exiba dimensões e cor na barra do editor. Dica sob demanda: width, height e background. Aceite soluções equivalentes (por exemplo background-color ou background). Reprove dimensões, cor, forma ou posição incorretas. O contorno tracejado deve permanecer alinhado com o resultado independentemente da escala visual do workspace.

## 8. Trilha inicial — 20 desafios
Os desafios são propostas de conteúdo do MVP; finalize dimensões, cores, HTML, `solutionCss` e fixtures antes de publicar cada um.

| Nível | Desafio | Conceito principal |
|---|---|---|
| 01 | Quadrado básico | width, height, background |
| 02 | Retângulo | proporções |
| 03 | Círculo | border-radius |
| 04 | Quadrado arredondado | raio em px |
| 05 | Moldura | border, box-sizing |
| 06 | Caixa com espaço interno | padding |
| 07 | Duas caixas | margin, espaçamento |
| 08 | Botão | tipografia, padding, bordas |
| 09 | Card com sombra | box-shadow |
| 10 | Caixa centralizada | flex, alinhamento |
| 11 | Linha de três itens | flex-direction, gap |
| 12 | Coluna de itens | flex-direction |
| 13 | Barra de navegação | justify-content |
| 14 | Grade 2 × 2 | grid, gap |
| 15 | Badge sobre card | position, inset |
| 16 | Formas sobrepostas | z-index |
| 17 | Losango | transform |
| 18 | Sol e horizonte | overflow, formas |
| 19 | Cartão com gradiente | linear-gradient |
| 20 | Composição final | revisão integrada |

Expansão planejada: 1–20 Iniciante; 21–40 Aprendiz (position, pseudo-elementos); 41–60 Intermediário (layouts, responsividade); 61–80 Avançado (máscaras, filtros, animações); 81–100 Mestre (composições complexas, estados e performance). Não exiba 100 desafios como disponíveis no MVP. Use `1 / 20` enquanto houver 20 publicados; `1 / 100` da imagem é a meta visual de longo prazo. Não invente desafios indisponíveis.

## 9. Preview e segurança
Renderize HTML confiável e CSS do usuário em `<iframe sandbox="allow-same-origin">`, **sem** `allow-scripts`, `allow-forms`, `allow-popups` ou navegação. A aplicação lê o DOM do iframe para medir; nada dentro dele executa código. Insira o CSS com `styleElement.textContent`, nunca concatenando HTML. Não injete CSS do usuário na página principal. Bloqueie recursos externos, @import e URLs não autorizadas via CSP e política de parsing; use assets locais aprovados. Não use eval. Limite tamanho do CSS, tempo de validação e frequência de atualizações. Debounce de ~150ms no preview; erros de CSS não devem travar a aplicação. O alvo é camada separada com pointer-events:none. Validação deve excluir alvo, grade e UI. Fixe viewport lógico, escala, fontes e DPR para evitar resultados inconsistentes. Nunca combine `allow-same-origin` com `allow-scripts`. Se um desafio futuro exigir scripts no iframe, pare e peça decisão antes de mudar o isolamento.

## 10. Motor de validação
A verificação é explícita pelo botão `Verificar`, conforme imagem aprovada; renderização continua automática. Não compare strings CSS. Aceite soluções visualmente equivalentes e, quando necessário, critérios pedagógicos declarados no desafio.

Primeiro faça uma prova de conceito com o desafio 01. Estratégia geometry: medir dimensões, posição e estilos computados lendo o DOM do iframe a partir da aplicação; tolerância inicial de 1 CSS px e cor RGBA normalizada. Verifique visibilidade e ausência de elementos extras que invalidem o resultado. Estratégia visual: capturar resultado e referência sob mesmas condições; comparar pixels com Pixelmatch, usando região de interesse e penalizando pixels extras fora do alvo. Não use porcentagem sobre fundo vazio como único critério. Estratégia hybrid: combinar geometria e visual. Na estratégia geometry não há nota mínima: todas as checagens precisam passar. Limiar inicial visual 98%, calibrado por fixtures positivas/negativas. Não alegue precisão de 98% se a estratégia não medir pixels.

Browsers não oferecem screenshot arbitrário de iframe por API web comum. Avalie medição local para desafios simples e captura via Playwright em processo isolado para desafios complexos; se exigir serviço de validação, documente custo, segurança, timeout e implantação antes de adicioná-lo. Playwright em testes não implica disponibilidade em produção. Não simule validação com resultados falsos. Animações futuras exigirão checkpoints temporais e responsividade múltiplos viewports.

Estados: idle, editing, validating, passed, failed, error. Vincule a resposta de validação à versão do código; descarte resultados obsoletos. Bloqueie verificações concorrentes. Em falha, mostre feedback compacto e preserve código. Em sucesso, marque progresso uma única vez, apresente confirmação breve e avance após pequena transição; permita revisar desafios anteriores. Em erro técnico, não penalize usuário.

## 11. Persistência e progressão
Use localStorage versionado (ex.: ghostcss:v1) com schema validado. Armazene IDs concluídos, nível atual, rascunhos por desafio e versão do catálogo. Trate dados inválidos, quota, storage indisponível e hidratação SSR. Salve com debounce e ao trocar de desafio. Primeiro nível sempre desbloqueado; demais exigem conclusão anterior. Revisão não apaga progresso. Reiniciar desafio restaura CSS inicial mediante confirmação se houver alterações; apagar todo progresso exige confirmação separada. Progresso local não é mecanismo antifraude. Não coletar dados pessoais no MVP.

## 12. Backlog de implementação — ordem obrigatória
Execute uma tarefa por vez. Antes de alterar código, leia AGENTS.md, inspecione o repositório, declare plano curto e critérios de aceite. Ao terminar, rode testes, registre decisões e pare para revisão antes de iniciar a próxima tarefa.

| ID | Tarefa | Critério de aceite |
|---|---|---|
| GHOST-001 | Bootstrap e ferramentas | app inicia; lint, typecheck, testes e build funcionam |
| GHOST-002 | Shell visual | referência reproduzida; divisão 50/50; menu acessível; sem scroll global desktop |
| GHOST-003 | Catálogo e desafio 01 | schema validado, CSS inicial e CSS de solução corretos |
| GHOST-004 | Editor CodeMirror | edição, syntax highlighting, atalhos e estados básicos |
| GHOST-005 | Preview isolado | CSS atualizado em tempo real, alvo alinhado, sem vazamento de estilos |
| GHOST-006 | Prova de conceito de validação | soluções equivalentes passam; erros reais falham; decisão técnica documentada |
| GHOST-007 | Fluxo Verificar | feedback, erros, descarte de resultados obsoletos e avanço |
| GHOST-008 | Progresso e menu | persistência, revisão, dicas, reinício e desbloqueio |
| GHOST-009 | Desafios 02–10 | fixtures, soluções de referência e testes para cada nível |
| GHOST-010 | Desafios 11–20 | estratégias adequadas e testes para cada nível |
| GHOST-011 | QA e acessibilidade | E2E, teclado, toque, responsividade, segurança e regressão visual |
| GHOST-012 | Documentação e release | README, instruções locais, limitações e build de produção |

Não avance para o catálogo completo antes de validar o motor com o primeiro desafio. Se houver bloqueio, documente alternativas e peça decisão quando alterar escopo ou arquitetura.

## 13. Testes e definição de pronto
Scripts esperados: `npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`. Configure-os no bootstrap. Teste catálogo, progressão, migração, métricas, resultados obsoletos e falhas de storage. E2E: abrir app, escrever CSS correto/incorreto, verificar, avançar, recarregar, revisar, abrir/fechar menu por teclado e hover. Teste CSS malicioso tentando afetar app ou carregar recursos externos. Regressão visual desktop com referência aprovada, e viewport estreito. Use fixtures determinísticas. Não declare tarefa pronta se testes falharem; reporte testes não executados e motivo.

## 14. Git e colaboração
Use Conventional Commits: `feat(workspace): add split editor layout`, `fix(validation): reject incorrect dimensions`, `test(progress): cover level unlocking`. Uma mudança lógica por commit. Não misture refatorações não relacionadas. Não faça push, force-push, reset destrutivo ou publique sem autorização. Preserve mudanças do usuário. Antes de commit, revise diff e rode verificações relevantes; faça commit somente se autorizado. Não versione secrets, node_modules ou artefatos de build. Mantenha README, docs/decisions.md e backlog atualizados.

## 15. Relatório de entrega de cada tarefa
Informe ID, objetivo, arquivos alterados, decisões, testes executados e resultados, limitações e próximo passo. Não invente resultados de testes. Não amplie escopo por conta própria. A primeira execução deve iniciar apenas GHOST-001; se o repositório já existir, inspecione e adapte sem sobrescrever trabalho existente.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
