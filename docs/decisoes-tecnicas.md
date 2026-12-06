# ColorSense: decisões técnicas

Este documento registra as decisões técnicas do ColorSense depois das reformulações do escopo. Cada seção apresenta o problema, a escolha feita, as alternativas consideradas e as consequências, em formato que pode ser adaptado para os capítulos de metodologia e desenvolvimento do TCC.

## 1. Reformulações do escopo

A primeira versão reunia perfil com laudo, correção de imagens da galeria e da câmera, identificação e nomeação de cores, compartilhamento de imagens corrigidas e avaliação SUS dentro do app, para Android e iOS. Na orientação, o escopo foi considerado amplo demais para o prazo e foi reduzido a duas funções: a triagem e os filtros sobre outros aplicativos. O código das funções retiradas foi removido, junto com as bibliotecas que só elas usavam: `expo-sqlite`, `@tanstack/react-query`, `@shopify/react-native-skia`, `expo-image-picker`, `expo-document-picker`, `expo-file-system`, `expo-sharing`, `expo-speech` e `expo-clipboard`.

A segunda versão tinha dois filtros: a correção de cores do Android, escolhida pelo app, e uma camada de tonalidade, uma janela translúcida sobre os outros apps. A camada misturava a mesma cor à tela inteira e não separava as cores que a pessoa confunde, ou seja, não corrigia o daltonismo. Na terceira reformulação ela foi retirada, junto com a permissão de sobrepor a outros apps. O app passou a ter um único princípio: **fazer a triagem, sugerir o tipo e configurar sozinho a correção de cores de acessibilidade do Android**, sem nada por cima da tela.

Foram mantidos o design system, os temas claro e escuro e a geração de placas pseudoisocromáticas.

## 2. Plataforma

**Decisão.** React Native 0.88 com Expo SDK 58 e TypeScript em modo `strict` (`noUncheckedIndexedAccess`, `noImplicitOverride` e `noFallthroughCasesInSwitch`), mais um módulo nativo em Kotlin escrito com a Expo Modules API. Somente Android.

**Motivo.** O React Native permitiu reaproveitar a interface da primeira versão. As configurações de acessibilidade, o serviço em primeiro plano e as notificações só existem nas interfaces nativas do Android. O iOS não deixa aplicativos de terceiros ligar ou configurar os filtros de cor do sistema.

**Consequência.** O app não funciona no Expo Go. Ele precisa ser compilado (`npm run android`) e instalado como pacote próprio.

## 3. Organização do projeto

- `src/features/<feature>/` agrupa tudo o que pertence a uma funcionalidade: `screening` (triagem), `correction` (correção de cores), `home` (início), `onboarding` (boas-vindas) e `preferences` (tema, última triagem e ajustes);
- `src/components/{layout,ui}` guarda os componentes compartilhados do design system;
- `src/shared` guarda constantes, funções puras e tipos usados por mais de uma feature;
- `modules/color-correction` é o módulo nativo, a única parte do projeto que usa as interfaces do Android diretamente.

As regras ficam em funções puras, que não dependem da interface nem do sistema e são testadas sem aparelho. Só um service fala com o código nativo: `colorCorrectionService`. Fora do Android (nos testes, por exemplo), o módulo é carregado com `requireOptionalNativeModule` e o service responde que a correção não está disponível.

## 4. Estado e persistência

**Decisão.** Três stores Zustand com `persist` no AsyncStorage: o tema, o resultado da última triagem e o primeiro acesso concluído. A sessão do teste em andamento fica em uma store sem persistência. Não há banco de dados. O tipo e a intensidade da correção não são guardados pelo app: eles ficam nas configurações do próprio Android, que são a única fonte da verdade.

**Motivo.** O resultado de um teste de visão é dado pessoal sensível pela LGPD (art. 5º, II). O princípio da necessidade pede o mínimo de dados: o app guarda só o último resultado (data, categoria, número de placas lidas como o esperado e tipo sugerido) e nada que identifique a pessoa. O resultado inconclusivo não é guardado. Como o conjunto de placas mudou, a store da última triagem passou para a versão 1 e descarta resultados gravados antes.

**Estado do sistema.** Se a correção está ligada, o tipo, a intensidade e se a liberação foi concedida são lidos do Android quando a tela ganha foco e quando a pessoa volta ao app (`use-refresh-on-resume`). Assim, a tela fica certa depois de a pessoa mudar algo nas configurações ou desligar a correção pela notificação.

**Exclusão.** Em Ajustes > "Apagar meus dados", o resultado da triagem é apagado depois de uma confirmação. A correção do Android continua como está.

## 5. Teste de triagem

**Protocolo.** O manual do teste de Ishihara (edição de 38 placas) descreve uma forma reduzida para exames em grande escala: a placa 1 e uma placa de cada grupo. Se alguma leitura for diferente da esperada, a série completa deve ser aplicada antes de qualquer conclusão. O app segue essa regra e acrescenta placas geradas para sugerir o tipo.

**Placas.**

| Ordem | Placa                            | Função           | Leitura com visão típica |
| ----- | -------------------------------- | ---------------- | ------------------------ |
| 1     | Ishihara nº 1                    | Controle         | 12                       |
| 2     | Ishihara nº 9                    | Transformação    | 74                       |
| 3     | Própria, eixo protan             | Desaparecimento  | 5                        |
| 4     | Ishihara nº 11                   | Desaparecimento  | 6                        |
| 5     | Própria, eixo tritan (A)         | Desaparecimento  | 3                        |
| 6     | Própria, eixo deutan             | Desaparecimento  | 7                        |
| 7     | Própria, protan (4) e deutan (2) | Classificação    | 42                       |
| 8     | Própria, eixo tritan (B)         | Desaparecimento  | 9                        |
| 9     | Ishihara nº 19                   | Algarismo oculto | Nenhum número            |

As quatro placas originais vêm da categoria _Ishihara plates_ do Wikimedia Commons, em arquivos marcados como domínio público ([assets/plates/FONTES.md](../assets/plates/FONTES.md)). Não foram encontradas placas originais de domínio público para a classificação protan/deutan nem para o eixo azul-amarelo, e essas funções são feitas por placas geradas.

**Placas geradas.**

1. Círculos de tamanhos variados são distribuídos dentro de um disco, sem sobreposição, por amostragem com rejeição acelerada por grade espacial. Uma semente fixa torna a placa sempre igual.
2. Cada algarismo é desenhado em sete segmentos. Um ponto pertence a uma figura quando seu centro fica a menos de meia largura de traço de algum segmento daquele algarismo.
3. O fundo é a cor base, no diagrama CIE xyY. Cada figura é a cor base deslocada 0,08 **ao longo da linha de confusão** que passa pelo ponto copuntal do seu tipo (protan, deutan ou tritan), com a mesma luminância Y. Quem tem aquele tipo vê figura e fundo quase iguais.
4. Na placa de classificação, o algarismo da esquerda segue a linha protan e o da direita, a linha deutan, como nas placas 22 a 25 do manual: quem é protan tende a ver só o 2, e quem é deutan, só o 4.
5. Cada ponto recebe um fator de luminância sorteado da mesma lista para figura e fundo, o que elimina pistas de brilho.

**Escolha das cores.** As cores base foram escolhidas por busca numa grade do espaço sRGB, com a simulação de dicromatas de Machado, Oliveira e Fernandes (2009). Para cada figura, a diferença de cor (ΔE no CIELAB) cai a menos de 30% na simulação do próprio tipo e continua acima de 40% nas simulações dos outros dois tipos. Por isso a placa protan usa um fundo azul-violeta, a deutan um fundo vermelho-alaranjado e as tritan fundos verde-amarelados, regiões onde as linhas de confusão dos tipos se afastam.

**Pontuação.** `scoreScreening` compara cada resposta com a leitura esperada e devolve uma de três categorias: `sem_sinais` (as oito placas de teste lidas como o esperado), `alterado` (pelo menos uma leitura diferente) e `inconclusivo` (a placa de controle não foi lida como 12).

**Sugestão de tipo.** No resultado `alterado`, cada placa lida de outra forma soma um ponto de evidência:

- placa de Ishihara: vermelho-verde, sem tipo;
- placa própria de um eixo: um ponto para o tipo do eixo;
- placa de classificação: se faltou só um algarismo, dois pontos para o tipo daquele algarismo; se faltaram os dois, um ponto para cada.

Se houver evidência vermelho-verde, o tipo sugerido é protan ou deutan, o que tiver mais pontos; no empate, "vermelho e verde, sem tipo definido", e a correção começa pela deuteranomalia, o tipo mais frequente. Sem evidência vermelho-verde e com placas tritan lidas de outra forma, o tipo sugerido é tritan.

**Explicação.** A escolha nunca aparece sem o motivo. `scoreScreening` devolve, para cada placa lida de outra forma, um `PlateFinding` com o nome da placa, o que era esperado, o que a pessoa respondeu, os algarismos que sumiram e quantos pontos a placa deu a cada tipo. `explainFinding` transforma cada um em uma frase ("Placa 3 (Placa própria protan): o 5 não apareceu para você...") e `choiceReason` resume a soma ("o tipo protan ficou com 3 pontos e o deutan com 0 pontos. Por isso o app escolheu a protanomalia."). O cartão "Por que este tipo" aparece no resultado e na aba Correção, e a explicação fica guardada com a última triagem.

**Aviso médico.** A sugestão aparece sempre como "padrão compatível com", nunca como diagnóstico, junto do aviso de procurar um oftalmologista, que confirma se há daltonismo, o tipo e o grau com a série completa de Ishihara, o anomaloscópio ou o teste de Farnsworth-Munsell. No tipo tritan, o texto lembra que o padrão também pode vir de outras alterações nos olhos.

**Antes do teste.** Ao iniciar, o app desliga a correção de cores do sistema, quando tem a liberação, para que ela não altere as placas.

**Limitações.** O conjunto não é o do manual, as placas geradas e a regra de sugestão não passaram por validação clínica, a simulação de Machado representa dicromatas e não as formas leves, e a tela do celular não é calibrada. O resultado é apenas indicativo. O uso das placas originais no Brasil precisa ser confirmado antes de qualquer distribuição pública.

## 6. Correção de cores do Android

**Problema.** Corrigir o daltonismo exige calcular uma cor nova para cada ponto a partir da cor original. Um app comum não tem acesso aos pontos exibidos por outros apps, e uma janela por cima da tela só consegue misturar uma cor a tudo.

**Decisão.** Usar a correção de cores de acessibilidade do próprio Android, aplicada pelo sistema na composição da tela, e fazer o app configurá-la. O módulo nativo grava nas configurações seguras:

| Chave                                               | Valor                                                    |
| --------------------------------------------------- | -------------------------------------------------------- |
| `accessibility_display_daltonizer_enabled`          | 1 ligada, 0 desligada                                    |
| `accessibility_display_daltonizer`                  | 11 protanomalia, 12 deuteranomalia, 13 tritanomalia      |
| `accessibility_display_daltonizer_saturation_level` | intensidade de 1 a 10, padrão 7 (Android 15 ou superior) |

A tela Correção funciona em dois modos:

- **Modo guiado**, o padrão, que funciona em qualquer Android 5.0 ou superior sem nenhuma liberação. A tela mostra o estado da correção no sistema, compara o tipo ligado com o sugerido pela triagem, dá o passo a passo e abre direto a tela de correção de cor do sistema, onde a pessoa liga a correção e escolhe o tipo.
- **Controle automático**, depois da liberação. A tela tem o interruptor, a escolha do tipo e o controle de intensidade, e, ao abrir o resultado de uma triagem com sugestão, o app grava o tipo sugerido, põe a intensidade no padrão do Android (7 de 10) e liga a correção sozinho, uma única vez. A tela de resultado diz que a correção foi ligada, em qual tipo e por quê, e oferece "Ajustar tipo e intensidade" e "Desligar a correção".

**Liberação.** Gravar essas configurações exige `WRITE_SECURE_SETTINGS`, de nível de proteção `signature|privileged|development`: o Android não a oferece a apps comuns por pedido na tela, e não há API pública nem serviço de acessibilidade que ligue a correção. Por isso o modo guiado é o padrão. A permissão de desenvolvimento pode ser concedida pelo shell do sistema, uma única vez, e vale até o app ser desinstalado, inclusive depois de reiniciar. O app oferece dois caminhos:

1. **Pelo próprio celular, com o Shizuku** (Android 11 ou superior). O Shizuku é um app gratuito que inicia, pela depuração sem fio do Android, um processo com os privilégios do shell. O ColorSense pede acesso ao Shizuku e roda `pm grant` por ele. Depois disso o Shizuku pode ser fechado ou desinstalado. A tela acompanha cada etapa: instalar, iniciar o serviço, autorizar e liberar.
2. **Pelo computador**, com `adb shell pm grant br.edu.unespar.colorsense android.permission.WRITE_SECURE_SETTINGS`, que serve para qualquer versão.

**Alternativas descartadas.** Implementar o pareamento da depuração sem fio dentro do próprio app daria o mesmo resultado sem um segundo app, mas exigiria reimplementar o protocolo do adb com TLS. Automatizar os toques na tela de configurações com um serviço de acessibilidade dependeria do texto e da posição dos botões de cada fabricante e de cada versão.

**Intensidade.** O ajuste de intensidade foi incluído no Android 15 e depende de uma flag do sistema (`enable_color_correction_saturation`). O app mostra o controle a partir do Android 15; em aparelhos sem a flag, o valor é gravado mas não muda a tela. Em versões anteriores, a tela explica que a intensidade é fixa.

**Leitura do estado.** No emulador com Android 17 (API 37), o app lê se a correção está ligada e o tipo mesmo sem a liberação, o que permite ao modo guiado conferir o resultado. A intensidade, porém, não pode ser lida por apps, nem com a liberação: o Android só deixa apps lerem as chaves ocultas marcadas como legíveis, e a de intensidade, criada depois dessa regra, não está entre elas. Por isso o módulo guarda a última intensidade gravada pelo próprio app e a tela avisa que o valor mostrado é esse; a notificação só mostra a intensidade quando consegue lê-la do sistema. Toda leitura protegida captura a `SecurityException` e devolve "desconhecido", para que o app não feche em versões que bloqueiem outras chaves.

**Limitações.** O controle automático depende das opções do desenvolvedor, pelo Shizuku ou pelo computador; sem elas, a pessoa liga a correção na tela do sistema, guiada pelo app. As chaves são internas do Android e podem mudar, e alguns fabricantes trocam a correção do Android por uma própria, que essas chaves não controlam. O ColorSense escolhe o tipo e a intensidade, mas não altera o cálculo da correção.

## 7. Notificação fixa

**Funcionamento.** Quando a correção está ligada, seja pelo app, seja pela tela do sistema no modo guiado, o `CorrectionStatusService` entra em primeiro plano (tipo `specialUse`) e mostra uma notificação fixa de baixa prioridade com o tipo, a intensidade e o botão "Desligar correção". O serviço registra um `ContentObserver` nas três chaves: se o tipo ou a intensidade mudam, a notificação é atualizada; se a correção é desligada, pelo app, pela notificação ou pelas configurações, o serviço se encerra e a notificação some.

**Desligar pela notificação.** Com a liberação, o botão "Desligar correção" envia um broadcast explícito ao `TurnOffReceiver`, que grava `enabled = 0`. Um broadcast funciona mesmo que o processo do app tenha sido encerrado, ao contrário de iniciar um serviço a partir de segundo plano, que o Android 12 restringe. No modo guiado, o app não pode gravar a configuração, e o botão vira "Desligar nas configurações", que abre a tela de correção de cor do sistema.

**Reinício.** A correção do Android continua ligada depois de reiniciar o aparelho, mas o serviço não. O `BootReceiver` recebe `BOOT_COMPLETED` e `MY_PACKAGE_REPLACED` e, se a correção estiver ligada, mostra a notificação de novo. O app também sincroniza a notificação sempre que é aberto.

**Alternativa descartada.** Uma notificação comum, sem serviço, ficaria desatualizada quando a pessoa mudasse a correção pelas configurações ou pelo atalho rápido do sistema. O serviço só existe enquanto a correção está ligada e não faz nada além de observar três chaves.

## 8. Privacidade

O pacote final não pede permissão de acesso à internet: o plugin `plugins/with-release-without-internet.js` remove `INTERNET` da variante de release, e ela continua só na de depuração, que precisa do servidor de desenvolvimento. Não há conta de usuário nem envio de dados. Nenhuma das permissões declaradas dá acesso ao conteúdo de outros aplicativos, e o app não pede mais a permissão de sobrepor a outros apps.

## 9. Design system e acessibilidade

- Tokens de cor, espaçamento, raio e tipografia em `shared/constants/theme-tokens.ts`, nos temas claro e escuro.
- **Contraste WCAG 2.1 AA verificado por teste automatizado:** texto ≥ 4,5:1 e contornos ou controles ≥ 3:1, nos dois temas.
- **Cor nunca sozinha:** os estados ligado e desligado, a opção selecionada e os avisos combinam cor, palavra e forma.
- Controle deslizante com papel `adjustable` e ações de incrementar e decrementar, utilizável com o TalkBack.
- Alvos de toque de no mínimo 48 dp e resultados anunciados em região _live_.

## 10. Qualidade

| Conjunto de testes    | O que verifica                                                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `score-screening`     | as três categorias de resultado, a sugestão de tipo (protan, deutan, tritan e vermelho-verde), a placa de classificação, a placa de controle, a de algarismo oculto e as respostas digitadas |
| `generate-plate`      | as cinco placas geradas: mesma placa a cada geração, pontos suficientes em cada figura, cores no gamut sRGB, mesma luminância e cada figura sumindo só na simulação do próprio tipo          |
| `use-screening-store` | registro da resposta de cada placa, avanço e limite na última placa                                                                                                                          |
| `color-correction`    | tipos e valores do Android, intensidade de 1 a 10, tipo ligado a partir da sugestão e comando de liberação                                                                                   |
| `correction-setup`    | estado do sistema comparado ao tipo sugerido, passo a passo do modo guiado, etapas da liberação pelo Shizuku por versão do Android e mensagem de cada resultado                              |
| `color-conversion`    | conversões entre formatos e espaços de cor e razão de contraste                                                                                                                              |
| `theme-tokens`        | contraste WCAG AA dos pares de cores dos temas claro e escuro                                                                                                                                |
| `components`          | rótulos, estados e respostas ao toque dos componentes de interface                                                                                                                           |

São 105 testes em 8 arquivos. O módulo em Kotlin depende do sistema e é verificado pelos testes funcionais no emulador.

Comandos: `npm test`, `npm run typecheck`, `npm run lint` (oxlint) e `npm run format:check` (Prettier), ou `npm run check` para todos.

## 11. Trabalhos futuros

- Avaliação com participantes, depois da consulta ao Comitê de Ética em Pesquisa.
- Comparação do tipo sugerido com o diagnóstico de um oftalmologista, para calibrar a regra de sugestão.
- Testes em aparelhos físicos de diferentes fabricantes e versões do Android, em especial os que trocam a correção do sistema por uma própria.
- Confirmação dos direitos das placas no Brasil ou troca das placas originais por placas geradas validadas.
- Pareamento da depuração sem fio dentro do próprio app, para dispensar o Shizuku.

## Referências

- BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD).
- GOOGLE. _Settings.Secure_; _Foreground service types_; _Restrictions on starting a foreground service from the background_. Android Developers, 2026.
- ISHIHARA, S. _The series of plates designed as a test for colour deficiency: 38 plates edition_. Tokyo: Kanehara Trading, [s.d.].
- RIKKA APPS. _Shizuku_ e _Shizuku-API_. GitHub, 2026.
- MACHADO, G. M.; OLIVEIRA, M. M.; FERNANDES, L. A. F. A Physiologically-based Model for Simulation of Color Vision Deficiency. _IEEE Transactions on Visualization and Computer Graphics_, v. 15, n. 6, p. 1291–1298, 2009.
- W3C. _Web Content Accessibility Guidelines (WCAG) 2.1_, 2018.
- WIKIMEDIA COMMONS. _Category: Ishihara plates_, 2026.
