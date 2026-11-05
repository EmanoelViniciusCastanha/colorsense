# ColorSense: decisões técnicas

Este documento registra as decisões técnicas do ColorSense. Cada seção apresenta o problema, a escolha feita, as alternativas consideradas e as consequências, em formato que pode ser adaptado diretamente para os capítulos de metodologia e desenvolvimento do TCC.

## 1. Plataforma

**Decisão.** React Native 0.88 com Expo SDK 58 e TypeScript em modo `strict`, com as opções adicionais `noUncheckedIndexedAccess`, `noImplicitOverride` e `noFallthroughCasesInSwitch`.

**Motivo.** Uma única base de código atende Android e iOS. O Expo configura permissões, ícones e builds pelo `app.json`, sem editar as pastas nativas.

**Alternativas.** Flutter, que exigiria aprender Dart, e desenvolvimento nativo separado, que dobraria o esforço.

**Consequências.** O modo estrito obriga o código a tratar índices de vetor possivelmente indefinidos e valores possivelmente nulos, o que elimina uma classe inteira de falhas em tempo de execução. O oxlint proíbe `any` e o operador de asserção não nula (`!`).

## 2. Organização do projeto

O projeto segue a mesma organização do `archboard-frontend`, projeto anterior do autor:

- `src/features/<feature>/` agrupa tudo o que pertence a uma funcionalidade, dividido em `components`, `constants`, `functions`, `hooks`, `schemas`, `services`, `stores` e `types`;
- `src/components/{layout,ui}` guarda os componentes compartilhados do design system;
- `src/lib` guarda a infraestrutura (banco de dados e cliente do TanStack Query);
- `src/providers` guarda os provedores globais;
- `src/shared` guarda constantes, funções puras e tipos usados por mais de uma feature.

Arquivos, pastas e rotas usam `kebab-case`. Telas terminam em `-page.tsx`.

A camada `functions` concentra as regras que o TCC precisa demonstrar (correção, nomeação, triagem e SUS). Essas funções são puras: não usam React nem acessam disco. Por isso são testadas sem emulador. A interface depende delas; elas não dependem da interface.

## 3. Gerenciamento de estado

| Tipo de estado              | Ferramenta            | Justificativa                                                                                              |
| --------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Dados persistidos no SQLite | TanStack Query        | Cache, estados de carregamento e erro, invalidação após gravações e atualização otimista sem código manual |
| Estado de cliente           | Zustand + `persist`   | Stores pequenas, sem _provider_, persistidas no AsyncStorage                                               |
| Formulários                 | React Hook Form + Zod | Validação declarativa, sem re-renderizar a tela a cada tecla                                               |

- O TanStack Query trata o SQLite como fonte de dados: `useProfileQuery`, `useLatestTestResultQuery`, `useEvaluationsQuery` e mutações como `useSaveProfileMutation`. As chaves ficam em `shared/constants/query-keys.ts`. Como os dados são locais, o cache não expira (`staleTime: Infinity`) e as mutações invalidam o que alteram.
- A correção de cores usa **atualização otimista**. A tela responde na hora ao ligar a correção ou mover a intensidade, e as gravações entram em fila (`scope`), para que mudanças rápidas não cheguem ao banco fora de ordem.
- O Zustand guarda o tema, as preferências (primeiro acesso concluído, leitura em voz alta, última cor identificada) e a sessão da triagem em andamento. As stores persistidas são reidratadas antes de esconder a tela de abertura, o que evita que o tema "pisque".
- Os formulários (perfil, resposta da placa e SUS) usam React Hook Form com `zodResolver`. Os mesmos schemas Zod validam os dados lidos do banco.

## 4. Persistência local, sem backend

**Problema.** Dados de saúde, como o tipo de daltonismo e o laudo médico, são dados pessoais sensíveis pela LGPD (art. 5º, II).

**Decisão.** Tudo fica no aparelho: SQLite (`expo-sqlite`) para dados estruturados, AsyncStorage para preferências e a pasta privada do app para o laudo. Não há conta, servidor nem tráfego de rede. Em Perfil > "Apagar meus dados", a pessoa apaga perfil, laudo, triagens e preferências. As avaliações SUS são mantidas porque são dados da pesquisa.

**Detalhes.**

- O perfil é uma linha única (`CHECK (id = 1)`), gravada com _upsert_ (`INSERT … ON CONFLICT DO UPDATE`).
- Restrições `CHECK` garantem domínios válidos: tipo em {protan, deutan, tritan}, grau e intensidade entre 0 e 1.
- As migrações são versionadas com `PRAGMA user_version`.
- O estado da correção (ligada e intensidade) fica no perfil, porque não existe correção sem tipo e grau.
- O laudo é copiado para `documentos/laudos/`. O banco guarda o caminho e o nome original. Ao substituir ou remover o laudo, o arquivo antigo é apagado.

## 5. Banco testável

**Problema.** O `expo-sqlite` é nativo e não roda no Jest.

**Decisão.** Os services acessam o banco por uma interface mínima, `SqlDatabase` (`execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`), obtida do `databaseClient`. No app, o cliente recebe um adaptador do `expo-sqlite`. Nos testes, recebe um adaptador do `sql.js`, que é o próprio SQLite compilado para WebAssembly.

**Consequência.** Os testes executam o SQL real, inclusive migrações e restrições, sem simulações (_mocks_). Cada linha lida do banco passa por um schema Zod, que valida e converte para o tipo do domínio sem conversões de tipo forçadas.

## 6. Correção de cores

**Modelo de simulação.** Machado, Oliveira e Fernandes (2009) propõem um modelo fisiológico da deficiência de visão de cores e publicam matrizes 3×3, em RGB linear, para protanomalia, deuteranomalia e tritanomalia, com severidade de 0,0 a 1,0 em passos de 0,1. Para graus intermediários, o app interpola linearmente as duas matrizes vizinhas.

**Correção.** Sendo `S` a matriz de simulação, `(I − S)·c` é a informação de cor que a pessoa não percebe. Essa diferença é redistribuída para canais perceptíveis por uma matriz `E` (Fidaner; Lin; Ozguven, 2005). Para protan e deutan, o erro vai para verde e azul; para tritan, vai para vermelho e verde:

```
C = I + k · E · (I − S)
```

Nessa fórmula, `k` é a intensidade escolhida pela pessoa.

**Propriedades verificadas em testes.** Com `k = 0`, nada muda. Cinzas neutros nunca mudam, porque cada linha de `S` soma 1. A intensidade escala a correção linearmente. Para pares de cores confundíveis, a distância percebida após a correção é maior ou igual à de antes.

**Execução na GPU.** Por ser linear, `C` vira um `ColorMatrix` 4×5 do Skia, aplicado entre `SRGBToLinearGamma` e `LinearToSRGBGamma`. Assim a operação acontece em espaço linear, como o modelo exige, e a resposta ao controle de intensidade é imediata.

**Escopo.** A correção vale dentro do app (fotos e prévia). Corrigir a tela de outros apps não está ao alcance de um app comum: no Android, a permissão `SYSTEM_ALERT_WINDOW` só desenha uma janela por cima das demais e não dá acesso aos pixels que ficam abaixo, e os filtros de cor nativos dependem de uma permissão reservada a apps do sistema; no iOS, não há API para isso. A correção da tela inteira continua a cargo dos filtros nativos.

**Uso.** A correção é ligada quando o perfil é criado, com intensidade de 0,7, e a pessoa pode desligá-la ou ajustá-la na tela inicial. Na foto aberta em "Identificar", o botão "Ver original" alterna entre a imagem original e a corrigida, e "Compartilhar corrigida" gera uma cópia em JPEG com a correção aplicada. A cópia é renderizada fora da tela pelo Skia, com o mesmo filtro, e limitada a 2048 pixels no lado maior, para caber na textura da GPU de aparelhos modestos.

## 7. Identificação de cor

1. **Média de um bloco de pixels** ao redor do toque, ponderada pela transparência, para reduzir o ruído do sensor, da compressão JPEG e da textura do objeto. O lado do bloco corresponde a 8 dp da foto exibida, com mínimo de 5 pixels: em uma foto de 4000×3000 mostrada com 360 dp de largura, são 89×89 pixels. Um bloco fixo de 5×5 cobriria menos de meio dp nessa foto.
2. **Espaço HSV em forma de cone** (`x = s·v·cos h`, `y = s·v·sen h`, `z = 0,5·v`). A mesma superfície sob luz diferente muda principalmente o brilho (`V`); com peso menor no brilho, o nome fica mais estável.
3. **Acromáticos tratados antes da busca:** saturação abaixo de 0,12 vira branco ou cinza, e brilho abaixo de 0,12 vira preto.
4. **Tabela de 32 nomes em PT-BR**, testada para que cada cor de referência seja reconhecida como ela mesma.
5. **Descrição** ("Vermelho escuro, tom quente") baseada na luminosidade CIE L* e na faixa de matiz.
6. **Leitura da cor original**, mesmo com a correção ligada, porque o objetivo é informar a cor real do objeto.

## 8. Teste de triagem com placas geradas

**Problema.** As placas de Ishihara são protegidas por direitos autorais.

**Decisão.** Gerar as placas por algoritmo:

1. Círculos de tamanhos variados são distribuídos sem sobreposição, por amostragem com rejeição acelerada por grade espacial. Uma semente fixa torna as placas iguais em qualquer aparelho.
2. O número é desenhado em sete segmentos. Um ponto pertence à figura quando seu centro fica a menos de meia largura de traço de algum segmento.
3. As cores de figura e fundo partem de uma cor base no diagrama CIE xyY e são deslocadas em sentidos opostos **ao longo da linha de confusão** que passa pelo ponto copuntal do tipo (protan ou deutan), com a mesma luminância Y. Para um dicromata desse tipo, as duas cores são metâmeras, isto é, parecem idênticas.
4. Cada ponto recebe um fator de luminância sorteado da mesma lista para figura e fundo, o que elimina pistas de brilho.
5. A primeira placa é de demonstração: figura e fundo diferem em luminância, então todos devem vê-la. Ela funciona como controle do teste.

**Validação automatizada.** Os testes verificam que todas as cores estão no gamut sRGB, que figura e fundo têm a mesma luminância e que, na simulação dicromática (Machado, severidade 1,0), a diferença entre elas cai para menos de 35% da diferença vista por um observador típico.

**Pontuação.** Com 3 ou mais erros nas 8 placas vermelho-verde (37,5%), o resultado é `provavel_deficiencia`; caso contrário, `provavel_normal`. O tipo sugerido é o que tem mais erros; em caso de empate, sugere-se deutan, o tipo mais prevalente. Se a placa de demonstração for errada, o resultado é inconclusivo e não é salvo. A sessão em andamento fica em uma store Zustand; a resposta de cada placa é validada por React Hook Form e Zod.

**Limitações.** As telas não são calibradas e as placas não passaram por validação clínica. O resultado é apenas uma triagem e sempre aparece com o aviso de que não substitui avaliação médica. A triagem só sugere um tipo para o perfil; a confirmação é sempre da pessoa.

## 9. Avaliação de usabilidade (SUS)

- As 10 afirmações do _System Usability Scale_ (Brooke, 1996) em português, com escala Likert de 1 a 5, uma por tela e com barra de progresso.
- Pontuação: itens ímpares valem `resposta − 1`, itens pares valem `5 − resposta`, e a soma é multiplicada por 2,5, o que resulta em 0 a 100.
- Antes do questionário, o participante informa se tem daltonismo (sim, não ou não sei), o que permite comparar os grupos. O apelido é opcional.
- O formulário inteiro é um único React Hook Form validado por Zod. O envio só é aceito com as 10 respostas.
- Exportação em CSV (uma coluna por item, pronta para planilha ou R) e em JSON (com as triagens), pelo menu de compartilhamento do sistema.
- Interpretação: média de referência 68; adjetivos aproximados de Bangor, Kortum e Miller (2009).

## 10. Design system e acessibilidade

- Tokens de cor, espaçamento, raio e tipografia em `shared/constants/theme-tokens.ts`, nos temas claro e escuro.
- **Contraste WCAG 2.1 AA verificado por teste automatizado:** texto ≥ 4,5:1 e contornos ou controles ≥ 3:1, nos dois temas.
- **Cor nunca sozinha:** Switch, CorrectionToggle, ChoiceCard, TabBar, Notice e campo com erro combinam cor, palavra e forma.
- Controles deslizantes próprios com papel `adjustable` e ações de incrementar e decrementar, utilizáveis com TalkBack e VoiceOver.
- Alvos de toque de no mínimo 48 dp; resultados anunciados em região _live_; texto escalável até 200%.
- Pendências da especificação tratadas: orientação paisagem liberada; modo "explorar por pontos" na foto (grade 9×9 navegada por setas); layout que se ajusta a partir de 320 dp de largura, com largura máxima de 600 dp.

## 11. Qualidade

| Conjunto de testes                                         | O que verifica                                                          |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| `color-conversion`, `deficiency-names`                     | conversões de cor, contraste, nomes de tipo e grau                      |
| `theme-tokens`                                             | contraste WCAG AA de todos os pares de tokens                           |
| `daltonize`, `export-size`                                 | tabela de Machado, interpolação, propriedades da correção, tamanho da cópia exportada |
| `name-color`, `sampling`                                   | nomeação em PT-BR, enquadramento, bloco de amostra, grade de exploração |
| `generate-plate`, `score-screening`, `use-screening-store` | gamut, isoluminância, invisibilidade para dicromatas, pontuação, sessão |
| `score-sus`, `evaluation-service`, `export-file-service`   | pontuação SUS, schemas Zod, persistência, CSV e JSON, gravação antes do compartilhamento |
| `profile-service`                                          | gravação e leitura do perfil no SQLite, restrições, migrações           |
| `components`                                               | papéis e estados de acessibilidade dos componentes                      |

Comandos: `npm test`, `npm run typecheck`, `npm run lint` (oxlint), `npm run format:check` (Prettier).

`npm run bench` mede o tempo das funções de cálculo (matrizes, correção de pixel na CPU, nomeação e geração das placas) e imprime a mediana de cinco repetições. Serve para comparar o custo relativo das operações; o tempo no aparelho precisa ser medido no aparelho.

## 12. Trabalhos futuros

- Integração com os filtros de cor nativos do sistema, que são a única forma de corrigir a tela inteira.
- Correção ao vivo sobre a câmera (Skia com `react-native-vision-camera` e _frame processors_).
- Validação das placas com participantes e comparação com o teste de Ishihara aplicado por profissional.
- Calibração de cor por cartão de referência na foto.

## Referências

- BANGOR, A.; KORTUM, P.; MILLER, J. Determining what individual SUS scores mean: adding an adjective rating scale. _Journal of Usability Studies_, v. 4, n. 3, p. 114–123, 2009.
- BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD).
- BROOKE, J. SUS: a "quick and dirty" usability scale. In: JORDAN, P. W. et al. (ed.). _Usability Evaluation in Industry_. London: Taylor & Francis, 1996.
- FIDANER, O.; LIN, P.; OZGUVEN, N. _Analysis of Color Blindness_. Stanford University, 2005.
- MACHADO, G. M.; OLIVEIRA, M. M.; FERNANDES, L. A. F. A Physiologically-based Model for Simulation of Color Vision Deficiency. _IEEE Transactions on Visualization and Computer Graphics_, v. 15, n. 6, p. 1291–1298, 2009.
- W3C. _Web Content Accessibility Guidelines (WCAG) 2.1_, 2018.
