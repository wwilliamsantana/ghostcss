# Decisões

GHOST-001 usa App Router, TypeScript estrito, Tailwind e testes locais. O lockfile fixa a árvore instalada. Bibliotecas de editor, estado e comparação entram nas respectivas etapas.

A página de bootstrap é estática. Seguindo a orientação da skill animate, o movimento será avaliado em função da interação, começando pelo menu em GHOST-002.
O piloto usa dois exercícios, um viewport lógico de 240 × 160 e comparação geométrica local com tolerância de 1 px. O iframe recebe somente regras do seletor do exercício. Rascunhos e desbloqueio duram a sessão da página.
GHOST-003 centraliza os dois desafios em src/features/challenges. O schema Zod valida cada publicação. O piloto gera HTML, solução e especificações a partir dos parâmetros das duas formas. A geometria usa a tolerância do desafio em CSS px.
GHOST-004 usa o histórico nativo do CodeMirror por exercício. O atalho de verificação usa o mesmo fluxo do botão e a primeira edição limpa o feedback anterior. Tab continua disponível para navegar pela interface.
GHOST-005 coloca iframe e contorno no mesmo viewport lógico. O documento usa modo padrão, CSP e fonte fixa. O CSS editável entra por textContent. A suíte de navegador mede as quatro bordas após aplicar escala ao viewport e observa requisições externas.

## GHOST-006 — Quadrado básico

Adotamos medição local do elemento renderizado no iframe para as duas caixas do piloto. O catálogo fornece dimensões, cor e tolerância. A aprovação exige largura, altura e centro dentro de 1 CSS px do alvo em cada eixo, limites inclusivos. O navegador converte as cores para RGBA sRGB de 8 bits em uma amostra de cor de 1 px. Os quatro canais devem coincidir.

A forma precisa estar visível, com preenchimento integral, quatro cantos retos e quatro bordas de largura zero. Uma translação é julgada pela posição final. A estratégia cobre caixas simples com a classe do exercício e propriedades admitidas pelo piloto. Outras transformações e composições exigem critérios próprios. O resultado é binário, sem pontuação por pixels ou serviço de captura.

As fixtures em e2e/geometry.spec.ts exercitam o botão Verificar com notações equivalentes e variações independentes. Os testes de integração existentes cobrem também invisibilidade, cor alternativa, CSS inicial e continuidade do Retângulo.
GHOST-007 associa cada verificação à versão do rascunho. Editar, trocar ou restaurar o exercício cancela a medição ou o avanço pendente. A aprovação registra o ID uma vez por sessão e mostra confirmação por 450 ms antes do avanço.
GHOST-008 mantém a sessão em Zustand e salva IDs estáveis, rascunhos e versão do catálogo em ghostcss:v1. Zod valida a leitura após a hidratação. A edição salva após 250 ms, ao sair da página e nas trocas de nível. Dados inválidos retomam o primeiro exercício. Falhas de armazenamento mantêm a sessão em memória e exibem aviso.
GHOST-009 mantém os IDs e a estratégia dos dois primeiros níveis. Nos níveis 03–10, uma referência isolada renderiza o HTML e a solução no mesmo viewport. Os retângulos medidos geram contornos e a validação compara geometria e estilos computados de cada elemento, incluindo raios, bordas, sombra e texto. A comparação é local e geométrica.
GHOST-010 amplia a comparação de referências para grades, caixas posicionadas, transformações e gradientes. A sobreposição é conferida pela ordem de empilhamento das duas formas posicionadas. O horizonte exige recorte no contêiner. Gradientes e transformações usam valores computados, o que pode rejeitar algumas notações visualmente equivalentes. O progresso mantém a mesma chave e os IDs dos dez primeiros níveis.
GHOST-011 retira a região de feedback do fluxo da grade até quando vazia, centralizando o alvo conforme a referência. O iframe visual sai da sequência de Tab. As capturas iniciais de desktop e celular são comparadas no Chromium com imagens-base específicas do Windows. O toque é emulado.
GHOST-012 usa as capturas versionadas da regressão visual no README para documentar o workspace em desktop e celular.
