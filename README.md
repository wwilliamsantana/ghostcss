# GhostCSS

Aprenda CSS recriando formas e layouts em 20 desafios progressivos. Você começa com um quadrado de 120 × 120 px e termina combinando bordas, círculos e alinhamento em uma composição. Cada exercício fornece o HTML e abre um editor para você escrever o CSS.

**[Jogar os 20 desafios na Vercel](https://ghostcss.vercel.app/)**

![GhostCSS no desktop, com o editor à esquerda e o alvo tracejado à direita](e2e/visual.spec.ts-snapshots/workspace-1440-win32.png)

## Como jogar

1. Leia as dimensões, a cor e o objetivo do nível. O contorno tracejado marca onde a forma deve aparecer.
2. Edite a classe fornecida em `style.css`. O painel **Resultado** atualiza enquanto você digita. Se precisar de uma pista, abra o menu ☰ e escolha **Mostrar dica**.
3. Clique em **Verificar** ou pressione **Ctrl+Enter** (**⌘+Enter** no macOS). Se houver diferenças, ajuste o mesmo rascunho e tente novamente.
4. Ao acertar, o próximo nível é desbloqueado. Pelo menu, você pode rever exercícios anteriores, restaurar o CSS inicial do nível ou apagar todo o progresso mediante confirmação.

Os rascunhos, as conclusões e o nível atual ficam salvos neste navegador. Limpar os dados do site apaga esse histórico. Se o armazenamento estiver indisponível, o jogo avisa e mantém a sessão em memória.

<details>
<summary>Ver captura no celular</summary>

![GhostCSS no celular, com o editor acima do painel de resultado](e2e/visual.spec.ts-snapshots/workspace-375-win32.png)

</details>

## Trilha de desafios

| Nível | Desafio | O que você pratica |
|---|---|---|
| 01 | Quadrado básico | Definir largura, altura e cor de fundo. |
| 02 | Retângulo | Controlar largura e altura de forma independente. |
| 03 | Círculo | Arredondar uma caixa com `border-radius`. |
| 04 | Quadrado arredondado | Aplicar um raio em pixels nos quatro cantos. |
| 05 | Moldura | Incluir a borda nas dimensões com `box-sizing`. |
| 06 | Caixa com espaço interno | Criar espaço entre o conteúdo e a borda com `padding`. |
| 07 | Duas caixas | Ajustar o intervalo entre elementos vizinhos. |
| 08 | Botão | Combinar tipografia, cantos arredondados e texto centralizado. |
| 09 | Card com sombra | Controlar deslocamento, desfoque e cor de uma sombra. |
| 10 | Caixa centralizada | Centralizar um item nos dois eixos com Flexbox. |
| 11 | Linha de três itens | Organizar itens em linha e definir o `gap`. |
| 12 | Coluna de itens | Mudar a direção do eixo principal com `flex-direction`. |
| 13 | Barra de navegação | Distribuir o espaço disponível com `justify-content`. |
| 14 | Grade 2 × 2 | Definir colunas e intervalos com CSS Grid. |
| 15 | Badge sobre card | Posicionar um elemento em relação ao contêiner. |
| 16 | Formas sobrepostas | Controlar qual forma fica na frente com `z-index`. |
| 17 | Losango | Girar um quadrado em torno do centro. |
| 18 | Sol e horizonte | Recortar parte de um círculo com `overflow`. |
| 19 | Cartão com gradiente | Definir direção e cores de um `linear-gradient`. |
| 20 | Composição final | Combinar borda, dimensões, formas e alinhamento. |

## Executar localmente

Use **Node.js 24** e **npm**. A partir de uma cópia do repositório, instale as versões do lockfile e inicie o servidor de desenvolvimento.

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para conferir a versão de produção, encerre o servidor de desenvolvimento e execute:

```sh
npm run build
npm start
```

## Tecnologias e responsabilidades

| Área | Tecnologia e responsabilidade |
|---|---|
| [Interface](src/app) | Next.js com App Router, React, TypeScript e Tailwind CSS organizam os painéis, o menu, os atalhos e o fluxo de verificação. |
| [Editor](src/components/Editor.tsx) | CodeMirror 6 fornece edição de CSS, realce de sintaxe, números de linha e histórico de edição. |
| [Catálogo](src/features/challenges) | Define HTML, CSS inicial, objetivo, dica e solução de cada exercício. Zod valida a estrutura, os IDs e a ordem dos níveis. |
| [Preview](src/components/preview/Preview.tsx) | Renderiza o HTML fornecido e o CSS do jogador em um iframe isolado. O contorno fica em uma camada separada. |
| [Validação](src/features/validation/geometry.ts) | Mede a geometria e compara estilos computados. Nos níveis com vários elementos, consulta uma referência renderizada no mesmo viewport. |
| [Progresso](src/features/progress/store.ts) | Zustand mantém o estado da sessão. O progresso é salvo em localStorage e validado com Zod ao reabrir a página. |
| [Testes unitários](src/tests) e [testes de navegador](e2e) | Vitest verifica catálogo e dados salvos. Playwright percorre a trilha no Chromium e cobre editor, persistência, isolamento, teclado, toque emulado e regressão visual. |

### Limites da validação

O jogo aceita CSS para os seletores fornecidos em cada nível. A comparação geométrica admite tolerância de 1 CSS px nas medidas avaliadas. Algumas soluções visualmente equivalentes, especialmente gradientes e transformações escritos de outra forma, podem produzir estilos computados diferentes e ser reprovadas. O progresso é local ao navegador e ao endereço usado para jogar. [Decisões técnicas](docs/decisions.md)

## Verificar uma alteração

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

A instalação do Chromium é necessária na primeira execução e após atualizações que alterem a versão do navegador. Para testar apenas as soluções e o desbloqueio sequencial, use `npm run test:e2e -- e2e/trail.spec.ts`. As imagens-base de regressão visual versionadas foram capturadas no Chromium para Windows.
