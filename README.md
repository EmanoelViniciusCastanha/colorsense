# ColorSense (colorsense)

Aplicativo Android para triagem de daltonismo e controle da correção de cores do próprio Android, desenvolvido como Trabalho de Conclusão de Curso em Sistemas de Informação (UNESPAR).

O ColorSense **não faz diagnóstico médico**. Ele oferece:

- **Teste de triagem** com nove placas: quatro placas originais do teste de Ishihara (nº 1, 9, 11 e 19), obtidas no Wikimedia Commons em arquivos marcados como domínio público, e cinco placas próprias, geradas pelo app: quatro feitas para o número sumir em um tipo de daltonismo (protan, deutan e duas tritan) e uma de classificação protan/deutan. O resultado é "sem sinais", "leitura diferente da esperada" ou "inconclusivo". Quando há leituras diferentes, o app **sugere** o tipo (protanomalia, deuteranomalia, tritanomalia ou vermelho-verde sem tipo definido), **explica placa por placa por que escolheu** e sempre orienta a procurar um oftalmologista para confirmar.
- **Correção de cores do Android**, a de acessibilidade do próprio sistema, aplicada na composição da tela de todos os apps, **sem sobreposição**. Funciona em qualquer Android no **modo guiado**: o app mostra o tipo a escolher, abre a tela do sistema e confere o resultado. Com uma liberação feita uma única vez, **pelo próprio celular (Shizuku)** ou pelo computador, o ColorSense passa a ligar e desligar a correção e a escolher o tipo e a intensidade sozinho (a intensidade existe a partir do Android 15), e, ao fim da triagem, **liga sozinho a correção no tipo sugerido, na intensidade padrão (7 de 10)**. A pessoa ajusta o tipo e a intensidade como quiser, e cada mudança aparece também na tela de acessibilidade do Android.
- **Notificação fixa** enquanto a correção está ligada, com o tipo, a intensidade e o botão para desligar (direto, com a liberação, ou pela tela do sistema, no modo guiado). Ela acompanha mudanças feitas nas configurações do sistema e volta depois de reiniciar o aparelho.
- **Site e download do APK** no repositório [colorsense-site](https://github.com/EmanoelViniciusCastanha/colorsense-site) (Vite, React, Tailwind CSS e shadcn/ui, publicado na Vercel): explica o app e entrega a versão mais recente do APK pelas releases do GitHub.

Todos os dados ficam **somente no aparelho**: não há servidor, conta nem acesso à internet. O app guarda apenas o tema e o resultado da última triagem, com o tipo sugerido.

## Stack

Expo SDK 58 · React Native 0.88 · TypeScript (strict) · Kotlin com Expo Modules API · Shizuku API 13 · React Navigation 7 ·
Zustand + AsyncStorage · React Hook Form · Zod · react-native-svg · lucide-react-native ·
Jest + React Native Testing Library · oxlint · Prettier

## Primeiros passos

Pré-requisitos: Node.js 20 ou superior, Android Studio com o Android SDK e um emulador ou aparelho Android 8.0 ou superior com a depuração USB ativa.

O app usa um módulo nativo próprio (`modules/color-correction`), então **não funciona no Expo Go**: ele precisa ser compilado.

```bash
npm install
npm run android
```

**No Windows**, alguns arquivos gerados na compilação passam do limite de 260 caracteres de caminho, e o build falha com `Filename longer than 260 characters`. O plugin `plugins/with-windows-long-path-cmake.js` faz o build usar o CMake 3.31.6, que aceita caminhos longos, mas antes é preciso preparar a máquina uma única vez:

1. Ative os caminhos longos num PowerShell aberto como administrador e reinicie o computador:

   ```powershell
   New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
   ```

2. Instale o CMake 3.31.6 no Android Studio, em **Tools → SDK Manager → SDK Tools**, com **Show Package Details** marcado.

Para gerar e instalar o pacote final, sem servidor de desenvolvimento:

```bash
npm run android:release
```

### Liberar o controle automático (opcional)

Sem nenhuma liberação, o app funciona no modo guiado. Para o app ligar a correção e gravar o tipo e a intensidade sozinho, o Android exige a permissão `WRITE_SECURE_SETTINGS`, que não é concedida a apps comuns por pedido na tela. Há dois caminhos, feitos uma única vez:

1. **Pelo celular (Android 11 ou superior):** na aba Correção, siga as etapas de "Controle automático": instale o [Shizuku](https://shizuku.rikka.app/), inicie o serviço pela depuração sem fio, toque em "Liberar o controle automático" e permita o acesso. Depois o Shizuku pode ser fechado.
2. **Pelo computador**, com o aparelho ligado por cabo e a depuração USB ativa:

```bash
adb shell pm grant br.edu.unespar.colorsense android.permission.WRITE_SECURE_SETTINGS
```

A liberação continua valendo depois de reiniciar o aparelho e se perde só ao desinstalar o app.

## Scripts

| Script                    | Descrição                                         |
| ------------------------- | ------------------------------------------------- |
| `npm start`               | Inicia o servidor de desenvolvimento (dev client) |
| `npm run android`         | Compila e abre no emulador ou aparelho Android    |
| `npm run android:release` | Compila e instala o pacote final                  |
| `npm test`                | Testes unitários e de componentes (Jest)          |
| `npm run typecheck`       | Verificação de tipos                              |
| `npm run lint`            | Lint com oxlint                                   |
| `npm run format`          | Formata com Prettier                              |
| `npm run format:check`    | Confere a formatação                              |
| `npm run check`           | Typecheck, lint, formatação e testes, em ordem    |

## Estrutura

```
src/
  main.tsx                    registra o app no Expo
  App.tsx                     fontes, reidratação das stores e splash
  router.tsx                  pilha nativa + abas inferiores (Início, Correção, Ajustes)
  router/route-types.ts       tipos das rotas
  components/
    layout/                   app-logo, screen, screen-header, tab-bar
    ui/                       componentes do design system (button, choice-card, feature-toggle, ...)
  features/
    onboarding/               boas-vindas
    home/                     tela inicial
    screening/                teste de triagem: placas, pontuação, tipo sugerido e sessão
    correction/               correção de cores do Android: modo guiado, controle automático e liberação
    preferences/              tema, última triagem e ajustes
  hooks/                      use-theme, use-finish-onboarding, use-refresh-on-resume
  providers/                  app-providers, theme-provider
  services/                   storage-service (AsyncStorage para as stores)
  shared/
    constants/                app-info, app-routes, storage-keys, theme-tokens, deficiency-types
    functions/                conversões de cor, matriz, datas
    types/                    cor e ponto
modules/
  color-correction/           módulo nativo em Kotlin: correção de cores do sistema e notificação fixa
plugins/
  with-release-without-internet.js   remove a permissão INTERNET do pacote final
  with-windows-long-path-cmake.js    no Windows, compila o código nativo com o CMake 3.31.6
assets/
  plates/                     placas de Ishihara do Wikimedia Commons (ver FONTES.md)
docs/
  decisoes-tecnicas.md        decisões técnicas, para o texto do TCC
```

Cada feature segue `src/features/<feature>/{components,constants,functions,hooks,schemas,services,stores,types}`:

- `functions`: regras puras (sem React e sem acesso ao sistema), testadas sem emulador;
- `services`: o objeto que fala com o módulo nativo (`colorCorrectionService`);
- `hooks`: estado das telas que depende do sistema (`use-color-correction`);
- `schemas`: Zod para o campo de resposta das placas;
- `stores`: estado com Zustand (tema, última triagem, primeiro acesso e sessão do teste);
- `components`: telas (`*-page.tsx`) e componentes da feature.

## O módulo nativo

`modules/color-correction` é a única parte do projeto que usa as interfaces do Android diretamente:

- `DaltonizerSettings` lê e grava nas configurações seguras `accessibility_display_daltonizer_enabled` (ligada), `accessibility_display_daltonizer` (11 = protanomalia, 12 = deuteranomalia, 13 = tritanomalia) e `accessibility_display_daltonizer_saturation_level` (intensidade de 1 a 10, Android 15 ou superior). Essas chaves são internas do Android e podem mudar em versões futuras.
- `ColorCorrectionModule` expõe essas funções ao TypeScript e abre a tela de correção de cor do sistema.
- `ShizukuGrant` confere se o Shizuku está instalado, ativo e autorizado e roda `pm grant` pelo processo do Shizuku para conceder `WRITE_SECURE_SETTINGS` ao próprio app.
- `CorrectionStatusService` é um serviço em primeiro plano (tipo `specialUse`) que só existe enquanto a correção está ligada. Ele observa as três chaves, atualiza a notificação fixa e se encerra quando a correção é desligada, pelo app, pela notificação ou pelas configurações.
- `TurnOffReceiver` recebe o toque em "Desligar correção" (no modo guiado, o botão abre a tela do sistema); `BootReceiver` traz a notificação de volta depois de reiniciar o aparelho ou atualizar o app.

## Permissões

| Permissão                                              | Motivo                                                                                                           |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `WRITE_SECURE_SETTINGS`                                | Ligar a correção de cores e escolher o tipo e a intensidade; só tem efeito se concedida pelo Shizuku ou pelo adb |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE` | Manter a notificação fixa enquanto a correção está ligada                                                        |
| `POST_NOTIFICATIONS`                                   | Mostrar a notificação fixa com o botão de desligar                                                               |
| `RECEIVE_BOOT_COMPLETED`                               | Mostrar a notificação de novo depois de reiniciar o aparelho                                                     |

Nenhuma delas dá acesso ao conteúdo de outros aplicativos. O app não pede mais a permissão de sobrepor a outros apps. O manifesto também declara o `ShizukuProvider`, protegido por `INTERACT_ACROSS_USERS_FULL`, por onde o Shizuku entrega o acesso, e a consulta ao pacote do Shizuku, para saber se ele está instalado.

## UI

- Os tokens de cor, espaçamento, raio e tipografia estão em `src/shared/constants/theme-tokens.ts`, nos temas claro e escuro. Os componentes não usam cores fixas no código.
- Ícones: `lucide-react-native` (contorno de 2 dp em grade de 24 dp).
- Fontes: Atkinson Hyperlegible (texto) e IBM Plex Mono (rótulos).
- **Cor nunca sozinha:** todo estado combina cor, palavra e forma. O contraste WCAG 2.1 AA dos tokens é conferido por teste automatizado.

## Convenções

- Textos da interface em português (pt-BR); código e identificadores em inglês.
- Arquivos, pastas e nomes de rota em `kebab-case` (`home-page.tsx`, `use-color-correction.ts`, rota `screening-intro`).
- Variáveis, funções e constantes em `camelCase`; componentes React e tipos em `PascalCase`.
- Telas terminam em `-page.tsx`; hooks começam com `use-`; services exportam um objeto `<nome>Service`.
- Sem comentários no código, sem `any` e sem asserção não nula (`!`), regras verificadas pelo oxlint.
- Prettier: sem ponto e vírgula, aspas simples, vírgula final, 100 colunas.

## Documentação para o TCC

O arquivo [docs/decisoes-tecnicas.md](docs/decisoes-tecnicas.md) explica a reformulação do escopo, a arquitetura, o teste de triagem, a sugestão de tipo, a correção de cores do Android, a notificação fixa, a privacidade, a acessibilidade e as limitações.

## Licença

MIT. Veja [LICENSE](LICENSE). As placas de Ishihara em `assets/plates` não estão sob essa licença: veja [assets/plates/FONTES.md](assets/plates/FONTES.md).
