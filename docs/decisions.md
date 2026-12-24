# Decisões

GHOST-001 usa App Router, TypeScript estrito, Tailwind e testes locais. O lockfile fixa a árvore instalada. Bibliotecas de editor, estado e comparação entram nas respectivas etapas.

A página de bootstrap é estática. Seguindo a orientação da skill animate, o movimento será avaliado em função da interação, começando pelo menu em GHOST-002.
O piloto usa dois exercícios, um viewport lógico de 240 × 160 e comparação geométrica local com tolerância de 1 px. O iframe recebe somente regras do seletor do exercício. Rascunhos e desbloqueio duram a sessão da página.
GHOST-003 centraliza os dois desafios em src/features/challenges. O schema Zod valida cada publicação. O piloto gera HTML, solução e especificações a partir dos parâmetros das duas formas. A geometria usa a tolerância do desafio em CSS px.
GHOST-004 usa o histórico nativo do CodeMirror por exercício. O atalho de verificação usa o mesmo fluxo do botão e a primeira edição limpa o feedback anterior. Tab continua disponível para navegar pela interface.
GHOST-005 coloca iframe e contorno no mesmo viewport lógico. O documento usa modo padrão, CSP e fonte fixa. O CSS editável entra por textContent. A suíte de navegador mede as quatro bordas após aplicar escala ao viewport e observa requisições externas.
