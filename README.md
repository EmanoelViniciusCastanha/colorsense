# ColorSense (colorsense)

Aplicativo móvel para pessoas com daltonismo, desenvolvido como Trabalho de Conclusão de Curso em Sistemas de Informação (UNESPAR).

O ColorSense **não faz diagnóstico médico**. Ele oferece:

- **Teste de triagem** de deficiência de visão de cores vermelho-verde, com placas pseudoisocromáticas geradas pelo próprio app (não usa as placas de Ishihara).
- **Perfil de visão** informado pela pessoa (tipo e grau indicados pelo médico), com anexo opcional do laudo (JPG, PNG ou PDF).
- **Correção de cores** (daltonização) baseada em Machado, Oliveira e Fernandes (2009), com intensidade ajustável em tempo real, comparação com a foto original e compartilhamento da imagem corrigida. Vale para as imagens abertas no app; não altera a tela de outros apps.
- **Identificação de cores** em fotos: toque em um ponto, ou use o modo "explorar por pontos", e ouça ou copie o nome da cor em português.
- **Avaliação do app** com o questionário SUS, aberta a qualquer participante, com exportação em CSV e JSON.

Todos os dados ficam **somente no aparelho**: não há servidor, conta nem acesso à internet.

## Stack

Expo SDK 58 · React Native 0.88 · TypeScript (strict) · React Navigation 7 · TanStack Query ·
Zustand · React Hook Form · Zod · expo-sqlite · React Native Skia · lucide-react-native ·
Jest + React Native Testing Library · oxlint · Prettier

## Primeiros passos

Pré-requisitos: Node.js 20 ou superior e o app **Expo Go** no celular, ou um emulador Android/iOS.

```bash
npm install
npm start
```

Leia o QR code com o Expo Go (Android) ou com a câmera (iOS). Para gerar um build de desenvolvimento:

```bash
npx expo run:android
```

## Scripts

| Script                 | Descrição                                      |
| ---------------------- | ---------------------------------------------- |
| `npm start`            | Inicia o servidor de desenvolvimento do Expo   |
| `npm run android`      | Abre no emulador ou aparelho Android           |
| `npm run ios`          | Abre no simulador iOS                          |
| `npm test`             | Testes unitários e de componentes (Jest)       |
| `npm run bench`        | Mede o tempo das funções de cálculo            |
| `npm run typecheck`    | Verificação de tipos                           |
| `npm run lint`         | Lint com oxlint                                |
| `npm run format`       | Formata com Prettier                           |
| `npm run format:check` | Confere a formatação                           |
| `npm run check`        | Typecheck, lint, formatação e testes, em ordem |

## Estrutura

```
src/
  main.tsx                    registra o app no Expo
  App.tsx                     fontes, banco, reidratação das stores e splash
  router.tsx                  pilha nativa + abas inferiores
  router/route-types.ts       tipos das rotas
  components/
    layout/                   app-logo, screen, screen-header, tab-bar
    ui/                       componentes do design system (button, choice-card, ...)
  contexts/                   vazio: o estado global fica em stores Zustand
  features/
    onboarding/               boas-vindas
    home/                     tela inicial
    preferences/              stores de tema e preferências (Zustand + AsyncStorage)
    profile/                  perfil, laudo e exclusão de dados
    screening/                teste de triagem
    correction/               simulação e correção de cores
    identification/           amostragem e nomeação de cores
    evaluation/               questionário SUS e exportação
  hooks/                      use-theme, use-finish-onboarding
  lib/
    database/                 interface SqlDatabase, migrações, cliente e adaptador do expo-sqlite
    providers/                query-client (TanStack Query)
  providers/                  app-providers, theme-provider
  services/                   storage-service (AsyncStorage para as stores)
  shared/
    constants/                app-info, app-routes, query-keys, storage-keys, theme-tokens, ...
    functions/                conversões de cor, matrizes, nomes dos tipos, datas
    types/                    cor e geometria
  test/                       conexão com SQLite em memória (sql.js) para os testes
docs/
  decisoes-tecnicas.md        decisões técnicas, para o texto do TCC
```

Cada feature segue `src/features/<feature>/{components,constants,functions,hooks,schemas,services,stores,types}`:

- `functions`: regras puras (sem React e sem acesso a disco), testadas sem emulador;
- `services`: objetos que acessam SQLite ou arquivos (`profileService`, `testResultService`, ...);
- `hooks`: consultas e mutações do TanStack Query (`use-profile-query`, `use-save-profile-mutation`, ...);
- `schemas`: Zod, tanto para validar linhas do banco quanto para os formulários do React Hook Form;
- `stores`: estado de cliente com Zustand (tema, preferências, sessão da triagem);
- `components`: telas (`*-page.tsx`) e componentes da feature.

## Gerenciamento de estado

| Tipo de estado                                             | Ferramenta                            |
| ---------------------------------------------------------- | ------------------------------------- |
| Dados persistidos no SQLite (perfil, triagens, avaliações) | TanStack Query (consultas e mutações) |
| Estado de cliente (tema, preferências, sessão do teste)    | Zustand (`persist` no AsyncStorage)   |
| Formulários (perfil, resposta da placa, SUS)               | React Hook Form + Zod                 |

A correção de cores usa mutação **otimista**: a interface responde na hora ao ligar a correção ou mover a intensidade, e o SQLite é atualizado em seguida, em fila (`scope`), para que gravações rápidas não cheguem fora de ordem.

## UI

- Os tokens de cor, espaçamento, raio e tipografia estão em `src/shared/constants/theme-tokens.ts`, nos temas claro e escuro. Os componentes não usam cores fixas no código.
- Ícones: `lucide-react-native` (contorno de 2 dp em grade de 24 dp).
- Fontes: Atkinson Hyperlegible (texto) e IBM Plex Mono (rótulos e códigos de cor).
- **Cor nunca sozinha:** todo estado combina cor, palavra e forma. O contraste WCAG 2.1 AA dos tokens é conferido por teste automatizado.

## Convenções

- Textos da interface em português (pt-BR); código e identificadores em inglês.
- Arquivos, pastas e nomes de rota em `kebab-case` (`home-page.tsx`, `use-profile-query.ts`, rota `profile-form`).
- Variáveis, funções e constantes em `camelCase`; componentes React e tipos em `PascalCase`, porque o JSX exige inicial maiúscula para diferenciar um componente de um elemento nativo.
- Telas terminam em `-page.tsx`; hooks começam com `use-`; services exportam um objeto `<nome>Service`.
- Sem comentários no código, sem `any` e sem asserção não nula (`!`), regras verificadas pelo oxlint.
- Prettier: sem ponto e vírgula, aspas simples, vírgula final, 100 colunas.

## Documentação para o TCC

O arquivo [docs/decisoes-tecnicas.md](docs/decisoes-tecnicas.md) explica a arquitetura, o modelo de daltonização, a geração das placas, a nomeação das cores, a avaliação SUS, a acessibilidade e as limitações, com as referências bibliográficas.

## Licença

MIT. Veja [LICENSE](LICENSE).
