# trackeroao

Tracker de progresso para jogos de PC. O Trackeroao lê o save e a memória do
jogo, somente para leitura, e mostra o que encontrou numa página de progresso.
Hoje a leitura completa cobre **Sekiro: Shadows Die Twice**, com chefes,
mini-chefes, itens, próteses, artes de combate, conquistas, mortes e tempo de
jogo, e **Elden Ring** com a expansão Shadow of the Erdtree, com equipamento,
magias, chefes, locais, finais, missões, rotas sugeridas e o total de mortes do
personagem. A página do Elden Ring também funciona inteiramente no navegador,
por uma extensão, sem instalar o Trackeroao.

Além das páginas dos jogos, o Trackeroao tem uma tela inicial com os jogos
instalados no computador, encontrados na Steam, na Epic, em outras lojas e no
disco. No Windows, ele roda como aplicativo próprio, com janela e ícone na
bandeja do sistema. No Android e no iOS, há aplicativos que leem o progresso a
partir do computador, pela rede local.

Princípios do projeto:

- **Somente leitura.** Nada é escrito no jogo. O save é aberto em modo de
  leitura, e o acesso à memória usa apenas `PROCESS_VM_READ` e
  `PROCESS_QUERY_INFORMATION`.
- **Sem estimativas.** Tudo o que a página mostra vem do save, do processo do
  jogo ou da Steam. Não há marcação manual; quando um dado não está disponível,
  a página indica que não sabe.
- **Sem publicação.** O progresso não sai da rede local. O serviço acessa a
  internet apenas para buscar atualizações do próprio programa, a arte dos jogos
  e catálogos de nomes, sem enviar dados do save.

## Imagens de preview

As imagens abaixo são geradas a partir das próprias telas sempre que uma
mudança visual chega à `main`, por `.github/workflows/amostras.yml`, com o
progresso de `docs/progress.json` e uma lista fixa de jogos populares.

![A tela inicial, com o jogo em foco no alto e os jogos instalados abaixo](docs/amostras/computador/inicio.png)

![A página de progresso do Sekiro](docs/amostras/computador/sekiro.png)

![A página do Elden Ring, com o total de mortes e os blocos de consulta](docs/amostras/computador/eldenring.png)

![A lista de chefes do Elden Ring, com o detalhe do chefe escolhido](docs/amostras/computador/eldenring-lista.png)

![A página do Khazan, com as missões concluídas, as coletas e os blocos de consulta](docs/amostras/computador/khazan.png)

![A lista de missões principais do Khazan, com o detalhe da missão escolhida](docs/amostras/computador/khazan-lista.png)

![A página do Lies of P, com o relógio das conquistas, o próximo passo e os blocos de consulta](docs/amostras/computador/liesofp.png)

![A lista de armas do Lies of P, com o detalhe da arma escolhida](docs/amostras/computador/liesofp-lista.png)

![A rota da platina do Lies of P, com os passos que faltam em ordem](docs/amostras/computador/proximo-passo.png)

![A página do Alice: Madness Returns, com o sorriso das conquistas, o próximo passo e uma carta por capítulo](docs/amostras/computador/alice.png)

![A lista de lembranças do Alice: Madness Returns, com o detalhe da lembrança escolhida](docs/amostras/computador/alice-lista.png)

![A lista completa de jogos, dividida entre os que estão no computador e os que não estão](docs/amostras/computador/todos.png)

![A janela do código QR para levar o Trackeroao ao celular](docs/amostras/computador/qr.png)

No celular, as mesmas telas em pé:

<img src="docs/amostras/celular/inicio.png" alt="A tela inicial no celular" width="240"> <img src="docs/amostras/celular/inicio-pequeno.png" alt="A tela inicial num celular de tela pequena" width="240"> <img src="docs/amostras/celular/todos.png" alt="A lista completa de jogos no celular" width="240">

<img src="docs/amostras/celular/sekiro.png" alt="A página de progresso do Sekiro no celular" width="240"> <img src="docs/amostras/celular/eldenring.png" alt="A página do Elden Ring no celular" width="240"> <img src="docs/amostras/celular/khazan.png" alt="A página do Khazan no celular" width="240"> <img src="docs/amostras/celular/liesofp.png" alt="A página do Lies of P no celular" width="240"> <img src="docs/amostras/celular/alice.png" alt="A página do Alice: Madness Returns no celular" width="240">

<img src="docs/amostras/celular/ios.png" alt="O passo a passo para instalar o aplicativo de iOS" width="240">

## Requisitos

- Windows 10 ou 11, em qualquer idioma. O instalador cuida do Node.js.
- Para rodar a partir do código: Node.js 16 ou posterior. O projeto não tem
  dependências externas.
- Android 7 ou posterior, para o aplicativo de Android.
- iOS 15 ou posterior, com o SideStore, para o aplicativo de iOS.
- Celular e computador na mesma rede Wi-Fi.

## Instalação no Windows

Baixe `trackeroao-instalador.exe` da
[última release](https://github.com/oaovito/trackeroao/releases/latest) e
execute-o. O instalador:

- instala o Node.js via winget, se necessário;
- baixa o código da versão mais recente;
- registra uma tarefa agendada para o serviço, cria o atalho na área de
  trabalho e libera a porta 8777 na rede local;
- registra o Trackeroao em "Aplicativos instalados" do Windows.

Executar o instalador sobre uma instalação existente atualiza os arquivos e
preserva o progresso e as configurações. A janela do instalador e a do programa
acompanham o idioma escolhido na página ou, na falta dele, o do Windows.

O Windows SmartScreen pode exibir um aviso ao abrir o instalador, pois o
executável não tem assinatura digital de código.

### Uso

O Trackeroao abre pelo atalho da área de trabalho ou pelo ícone da bandeja. A
janela mostra a página servida localmente pelo serviço. Minimizar ou fechar a
janela pelo X apenas a esconde na bandeja; para encerrar o programa, use
"Fechar" no menu do ícone.

O menu da bandeja mostra os jogos recentes, cada um com o ícone do próprio jogo,
o consumo atual do Trackeroao (CPU, GPU e RAM) e as opções. O ícone é lido do
executável do jogo instalado; na falta dele, do ícone que a Steam guarda no
computador; só quando nenhum dos dois existe aparece um selo com a inicial.

Na tela inicial da janela do computador, o jogo em destaque tem o botão
**Jogar**, que inicia o jogo pela Steam, quando o jogo é dela e ela está
instalada, ou diretamente pelo executável. O botão só aparece no computador
onde o jogo está instalado; não aparece pelo Web view em outro aparelho nem nos
aplicativos de celular.

As opções do menu são:

- **Abrir o Trackeroao**;
- **Forçar atualização**, que verifica e aplica imediatamente uma versão nova;
- **Iniciar com o Windows**, desmarcada por padrão;
- **Fechar**, que encerra a janela, o ícone e o serviço.

### Atualização automática

O serviço verifica periodicamente se há uma release nova e, quando há, aplica a
atualização em segundo plano e se reinicia. A verificação não ocorre com um jogo
aberto. Páginas abertas no computador ou no celular recarregam sozinhas após a
atualização. Para desativar esse comportamento, defina a variável de ambiente
`TRACKEROAO_SEM_ATUALIZAR`.

Instalações anteriores à v1.5.0 precisam ser reinstaladas uma vez com um
instalador recente.

### Desinstalação

Remova o Trackeroao em "Aplicativos instalados" do Windows, ou execute
`trackeroao-desinstalador.exe` na pasta da instalação. A desinstalação remove a
tarefa agendada, o atalho, a regra de firewall e os arquivos do programa, e
guarda antes uma cópia do progresso na pasta Documentos. O Node.js e o save do
jogo não são alterados.

## No celular

O progresso chega ao celular pela rede local, a partir do computador. Na janela
do Trackeroao, o ícone de celular ao lado do seletor de idioma abre o passo a
passo, com um código QR para cada plataforma.

### Android

O aplicativo `trackeroao.apk` está disponível na página da release e também
pode ser baixado diretamente do computador, pelo código QR do botão "Android".
O aplicativo encontra o computador pelo nome `trackeroao.local` (mDNS), guarda
uma cópia da última leitura para uso fora de casa e solicita apenas permissões
de rede e Wi-Fi.

O `.apk` é assinado com uma chave gerada a cada build. Quando uma versão nova do
aplicativo precisar ser instalada, o Android pode exigir que a anterior seja
removida antes.

### iOS

O aplicativo de iOS é instalado pelo [SideStore](https://sidestore.io), que é
gratuito e assina os aplicativos com o Apple ID de quem instala, sem conta paga
de desenvolvedor.

1. Instale o SideStore seguindo o guia oficial (é necessário um computador
   apenas nessa etapa).
2. No iPhone, leia o código QR do botão "iOS" na janela do Trackeroao.
3. Na página aberta, toque no botão que adiciona a fonte do Trackeroao ao
   SideStore e instale o aplicativo.

A fonte é `docs/celular/altstore/fonte.json`, no formato do AltStore, e é
atualizada a cada release. Com um Apple ID gratuito, a assinatura vale por sete
dias; o SideStore renova o aplicativo automaticamente e também instala as
versões novas.

## Quanto a aplicação consome

O Trackeroao foi projetado para permanecer ligado sem impacto perceptível, com
um consumo comparável ao de um aplicativo leve de uso contínuo.

- **Com o jogo fechado:** um único processo `node`, com cerca de 50 a 60 MB de
  memória e uso de CPU praticamente nulo. O serviço verifica a cada cinco
  segundos se o jogo está aberto e responde às páginas abertas na rede local.
- **Com a janela aberta:** somam-se a janela e os processos do WebView2, com
  consumo semelhante ao de uma página aberta num navegador. Quando a janela é
  escondida, as animações param e a memória é devolvida ao sistema.
- **Com o jogo aberto:** o save é lido a cada gravação feita pelo jogo, e a
  memória do jogo é consultada junto com cada leitura. O resultado é gravado em
  `progress.json`, sem nenhum envio para fora do computador.

Cada release passa por um orçamento de recursos na integração contínua: num
Windows limpo, com a janela aberta e parada, o Trackeroao inteiro (serviço,
janela, ícone e processos do WebView2) é medido por vinte segundos, e a release
não é publicada se ultrapassar **2% de CPU** ou **400 MB de memória privada**.

## Dados lidos do save

| Item | Origem | Confiança |
|---|---|---|
| Prayer Beads (coletadas) | save | alta |
| Prayer Necklaces (1–10) | save | alta |
| Gourd Seeds na bolsa | save | alta |
| Os 9 materiais de prótese | save | média |
| Chefes principais | save (Memories) | alta |
| Ferramentas protéticas | save | alta (base) / média (melhorias) |
| Artes de combate | save | alta (básicas) / média (avançadas) |
| Mini-chefes | save (event flags) | alta |
| Headless | save (Spiritfall) | alta |
| Sino Demoníaco e Dragonrot | save (itens) | alta |
| Conquistas | save, conferido com a Steam | alta |
| Mortes | memória do jogo | alta |

O formato `.sl2` não é documentado pela FromSoftware; a leitura é resultado de
engenharia reversa. Os IDs e offsets ficam em `sync/offsets.json`, cada um com
um campo `confidence`. Uma atualização do jogo pode alterar o formato; nesse
caso, o primeiro passo é executar `npm run selftest`.

Quando o save não está disponível, a página mostra `—` em vez de zero e indica
o motivo no topo.

## Elden Ring

A página do Elden Ring reúne, num único painel, o total de mortes do personagem
e dezesseis blocos de consulta, organizados em quatro grupos: **Equipamento**
(armas, armaduras, talismãs, cinzas de guerra e escudos), **Magia**
(encantamentos, feitiçarias, todas as magias e cinzas espirituais), **Mundo e
mapas** (mapa, chefes, locais e NPCs) e **Guias e builds** (finais, missões
secundárias e rotas sugeridas). Todo o conteúdo considera o jogo base e a
expansão Shadow of the Erdtree, identificada em cada registro.

O visual da página acompanha os menus do próprio jogo: painéis escuros e
translúcidos de cantos retos, filetes dourados que se dissolvem nas pontas,
ornamentos em losango, o item em foco destacado por uma faixa de luz dourada e
tipografia serifada (Cormorant Garamond e EB Garamond). O total de mortes usa o
vermelho do aviso de morte do jogo.

Cada bloco abre uma janela com a lista à esquerda e o detalhe do registro
escolhido à direita. A lista é paginada pelo espaço disponível, sem rolagem, e
pode ser filtrada por nome, por tipo ou região, pelo que já foi obtido e pelo
conteúdo da expansão. O detalhe apresenta a descrição, a localização e a forma
de obtenção de cada item; os requisitos de atributos de armas, escudos e
magias; a descrição e a localização dos chefes, com a graça mais próxima e as
recompensas; e, para os NPCs, a relação com missões e itens. Registros
relacionados aparecem como atalhos, de modo que um chefe leva aos itens que
deixa e uma missão leva ao final a que conduz.

O **contador de mortes** mostra o total gravado no próprio save, o que inclui
as mortes anteriores à instalação do Trackeroao. Os **finais** são avaliados a
partir das flags de evento do save: um final que não é possível no estado
atual do jogo aparece esmaecido, com o motivo. Aceitar a Chama Frenética fecha
os outros finais enquanto ela não for curada com a Miquella's Needle, e a cura
reabre esses finais; curar a chama, ou queimar a Erdtree sem ela, fecha de vez
o final do Lorde da Chama Frenética. As
**rotas sugeridas** cobrem cada final, o 100% do jogo com a expansão e builds
de armas específicas, com os chefes e itens de cada passo.

| Item | Origem | Confiança |
|---|---|---|
| Mortes | save (contador do personagem) | alta |
| Armas, escudos, armaduras, talismãs e cinzas de guerra | save (inventário e baú) | alta |
| Feitiçarias, encantamentos e cinzas espirituais | save (inventário e baú) | alta |
| Chefes derrotados, graças descobertas e fragmentos de mapa | save (flags de evento) | alta |
| Finais alcançados e finais ainda possíveis | save (flags de evento) | média |

O Elden Ring roda protegido pelo Easy Anti-Cheat; por isso, o Trackeroao não
abre o processo do jogo e lê apenas o arquivo de save, em modo de leitura. O
slot exibido é o do personagem que o jogo gravou por último; quando mais de um
slot foi gravado entre duas leituras, é o que mais ganhou tempo de jogo, e na
primeira leitura é o de maior tempo de jogo. A extensão guarda essa escolha no
navegador, junto com o acesso ao arquivo. Os textos de referência (nomes,
descrições do jogo, localizações e requisitos) ficam em `docs/app/eldenring`,
em oito arquivos carregados somente quando a página é aberta. Nomes de itens,
chefes e lugares aparecem como o jogo os escreve; as descrições do jogo ficam
em inglês, e os textos próprios do Trackeroao têm versão em inglês e em
português.

## The First Berserker: Khazan

A página do Khazan segue a estrutura do próprio jogo, organizado em missões
escolhidas a partir de The Crevice, e não em um mundo aberto. O painel lateral
mostra as missões concluídas (as dezesseis principais e as vinte e quatro
bônus) e as três coletas que o jogo contabiliza: as 100 Soulstones, os 44
Jarlings e os 15 itens da Golden Collection. Os treze blocos de consulta ficam
em quatro grupos: **Campanha** (missões principais, missões bônus, finais e
modos), **Combate** (chefes, armas, habilidades e Phantoms), **Equipamento**
(sets de armadura, materiais de chefe e Golden Collection) e **Coletáveis**
(Soulstones, Jarlings, itens-chave e as 57 conquistas).

Cada registro remete aos que se relacionam com ele: uma missão leva aos seus
chefes, às coletas que contém e às missões bônus que libera; um chefe leva à
missão em que aparece, ao set de armadura e ao material que deixa e à
conquista correspondente. O final verdadeiro indica quantos dos 15 itens da
Golden Collection já foram marcados, pois todos são necessários para alcançá-lo.

O visual é próprio do jogo: ferro escuro, osso e vermelho-sangue, cantos
cortados na diagonal, barras de progresso em forma de lâmina e o nome KHAZAN em
capitulares cinzeladas (Cinzel), com rótulos em Barlow Condensed.

O formato do save do Khazan ainda não tem uma leitura conferida pelo
Trackeroao. Por isso, o progresso é **marcado pelo jogador** na própria
página, em cada registro. As marcas ficam no computador que executa o serviço,
em `marcas.json`, fora do git, e qualquer aparelho da rede local as lê; marcar
e desmarcar, como a escolha de jogos, só é possível no próprio computador.
Aberta sem o serviço, a página guarda as marcas no navegador. Os textos de
referência ficam em `docs/app/khazan/dados.json`, carregado somente quando a
página é aberta; nomes de missões, chefes e itens aparecem como o jogo os
escreve.

| Item | Origem | Confiança |
|---|---|---|
| Missões, chefes, coletas, equipamentos e conquistas | marcas do jogador | a do registro feito |
| Totais, ligações entre registros e requisitos | guias públicos do jogo | média |

## Lies of P

A página do Lies of P reúne, numa só tela, o que o save informa, as conquistas
da Steam e a indicação do que fazer a seguir. Os blocos são estes:

- **Próximo passo:** o que fazer agora rumo à platina, com o lugar, o modo e a
  conquista a que serve.
- **Conquistas da Steam:** um relógio de bolso com uma marca para cada uma das 53
  conquistas; as onze da expansão Overture fecham a volta, em azul.
- **Estado da jornada:** capítulo, Humanity, tempo de jogo e a indicação de
  New Game+.
- **Capítulos:** os onze do jogo, com os lugares e o que há em cada um.
- **Jornada:** chefes, finais e as últimas histórias dos personagens.
- **Arsenal:** armas, armas especiais e Legion Arms.
- **Hotel Krat:** discos, gestos, Cryptic Vessels e Trinity Sanctums.
- **Overture:** armas, gestos, discos e chefes da expansão.

O serviço lê somente o arquivo do save, na pasta do jogo ou em
`%LOCALAPPDATA%\LiesofP`, e grava o resultado em `liesofp.json`: armas, armas
especiais, Legion Arms, discos, gestos, Cryptic Vessels, os chefes derrotados
(pelas missões e pelos acontecimentos do jogo, ou pelo ergo deixado), a contagem
de jornadas, a Humanity e a escolha feita com Sophia. Cada autosave provoca nova
leitura, no máximo uma a cada dez segundos. As conquistas e o tempo de jogo vêm
do cache local da Steam, relido também alguns segundos depois de o jogo fechar.

O capítulo é deduzido dos chefes derrotados na jornada atual, inclusive no New
Game+. O New Game+ é reconhecido pela contagem de jornadas, por um item que só
existe nele ou pelo ergo de um chefe ainda não derrotado na jornada; sem nada
disso, um final já obtido na Steam o indica. A rota passa então a contar com o
que só existe no New Game+, como os discos dourados. O botão New Game+ corrige a
indicação quando necessário.

O que o save não comprova, como os Trinity Sanctums, pode ser marcado pelo
jogador; sem a Steam, também as conquistas. O visual parte da Belle Époque de
Krat: azul-noite, latão e o azul do Ergo, com títulos em Bodoni. O nariz que sai
do P do título cresce com as conquistas. Os dados de referência ficam em
`docs/app/liesofp/dados.json`.

## Alice: Madness Returns

A página do Alice reúne o que o save informa e a rota até a platina. Os blocos
são estes:

- **Próximo passo:** o que fazer agora, com o lugar, o modo e a conquista a que
  serve.
- **Conquistas:** o sorriso do Cheshire Cat, com um dente aceso para cada uma das
  44 já obtidas.
- **Estado da jornada:** capítulo, dentes, tempo de jogo e a porcentagem que o
  próprio jogo calcula.
- **Capítulos:** seis cartas de baralho. A do capítulo atual fica destacada, e as
  dos seguintes aparecem viradas; cada uma abre as áreas e o que falta nelas.
- **Coletáveis:** as 94 lembranças, as 83 garrafas, os 59 focinhos e as 16 Radula
  Rooms, na ordem em que surgem no caminho.
- **Arsenal:** as quatro armas, com o nível e o custo em dentes de cada melhoria.

O serviço lê somente o arquivo do save, em `Documentos\My Games\Alice Madness
Returns\AliceGame\CheckPoint`, e grava o resultado em `alice.json`. Havendo mais
de um perfil, vale o gravado por último. O arquivo não traz nomes de campo; por
isso, a leitura só é aceita quando percorre o arquivo inteiro sem sobra.

A versão de PC não tem conquistas na Steam. A página adota a lista dos consoles
(44, além da platina) e confere no save as que ele comprova; as demais são
marcadas pelo jogador. Quem usa o MadnessPatch tem também as conquistas que ele
registra. O save identifica os coletáveis por códigos internos, e alguns pares
vizinhos não puderam ser distinguidos com certeza; o detalhe de cada um deles traz
esse aviso.

O visual parte do próprio jogo: o papel envelhecido e o vermelho das cartas, o
azul do vestido de Alice e títulos em IM Fell Double Pica, de feição vitoriana. Os
dados de referência ficam em `docs/app/alice/dados.json`.

## Próximo passo

Todas as páginas de jogo trazem uma faixa com o passo seguinte rumo à platina e
os dois que vêm depois; ao abri-la, aparece a rota com o que falta, em ordem. As
conquistas já obtidas ficam de fora, e o que pode ser perdido vem antes.

Cada passo é uma ação (derrotar um chefe, pegar uma arma, aprender um gesto) e
vem com o lugar, o que fazer, o motivo da posição na rota e a conquista a que
serve; nas coleções, também quanto já foi reunido.

| Jogo | De onde vem o que já foi feito |
| --- | --- |
| Sekiro: Shadows Die Twice | conquistas, Prayer Beads, Gourd Seeds e chefes lidos do save |
| ELDEN RING | chefes, graças e itens lendários lidos do save; finais e melhorias, marcados na página |
| The First Berserker: Khazan | missões, chefes e conquistas marcados na página |
| Lies of P | itens lidos do save e conquistas da Steam; o restante, marcado na página |
| Alice: Madness Returns | coletáveis, armas, capítulos e contadores lidos do save; golpes e feitos avulsos, marcados na página |

A tabela de passos do Sekiro e do Elden Ring fica em `docs/app/passos.json`.

## Extensão do navegador

Para consultar o progresso do Elden Ring sem instalar o Trackeroao, cada
release traz `trackeroao-extensao.zip`, uma extensão para Chrome e Edge
(Manifest V3). A extensão contém a mesma página e o mesmo leitor de save do
serviço; o arquivo é lido no próprio navegador, e nada é enviado para fora do
computador.

1. Extraia o `.zip` numa pasta.
2. Abra `chrome://extensions` (ou `edge://extensions`), ative o **modo do
   desenvolvedor** e escolha **Carregar sem compactação**, apontando para a
   pasta extraída.
3. Clique no ícone do Trackeroao e escolha o arquivo `ER0000.sl2`, que fica na
   pasta `EldenRing` dentro de `Roaming`, nos dados do usuário do Windows.

Com o acesso ao arquivo concedido, a página relê o save sempre que o jogo grava,
enquanto estiver aberta. Depois de reiniciar o navegador, o acesso precisa ser
confirmado de novo pelo botão da página. A extensão cobre apenas o Elden Ring:
a leitura do Sekiro depende da memória do jogo e, portanto, do serviço.

## A Steam é opcional

O Trackeroao funciona sem a Steam. Quando ela está instalada, é usada como
fonte complementar:

- **Nome do jogador:** pode ser definido na própria página; sem isso, é usado o
  nome público da conta Steam associada ao save.
- **Tempo de jogo:** a Steam fornece o tempo de relógio; sem ela, é usado o
  tempo interno registrado no save.
- **Conquistas:** são deduzidas do save e, quando a Steam existe, conferidas com
  o cache local dela. A página indica quando as duas fontes divergem.

## Idiomas

A página está disponível em doze idiomas: inglês, português do Brasil,
espanhol, francês, alemão, italiano, russo, polonês, turco, japonês, coreano e
chinês simplificado. Por padrão, segue o idioma do sistema; a escolha feita no
seletor da tela inicial vale para a página, o menu da bandeja e o instalador.
Nomes de jogos, chefes, itens e conquistas aparecem como o jogo os escreve.

## Executando a partir do código

```powershell
git clone https://github.com/oaovito/trackeroao.git
cd trackeroao
.\windows\install-sync-service.ps1
```

O script registra a tarefa agendada sem exigir administrador. Para executar
manualmente, pare o serviço e use:

```bash
npm start            # serviço completo, em modo manual
npm run selftest     # suíte de testes
npm run sync         # lê o save uma vez e grava progress.json
npm run serve        # apenas o servidor
npm run deaths       # contagem de mortes lida da memória
npm run discover     # descoberta de offsets por comparação
npm run jogos        # varre os jogos instalados
```

O servidor escuta na porta 8777 e anuncia o nome `trackeroao.local` na rede
local. Se o celular não conseguir acessar a página, execute
`.\windows\liberar-porta.ps1` como administrador para liberar a porta no
firewall. O log do serviço fica em `sync/trackeroao.log`.

## Onde ele procura o save

- **Windows:** `%APPDATA%\Sekiro\<steamid>\S0000.sl2` e, para o Elden Ring,
  `%APPDATA%\EldenRing\<steamid>\ER0000.sl2` (ou `ER0000.co2`, do Seamless
  Co-op).
- **Linux e Steam Deck:** no prefixo do Proton,
  `~/.local/share/Steam/steamapps/compatdata/814380/pfx/drive_c/users/steamuser/AppData/Roaming/Sekiro/<steamid>/S0000.sl2`,
  além de `~/.steam/steam`, da instalação via Flatpak e de prefixos Wine comuns.

Com mais de uma conta Steam, é usada a pasta modificada mais recentemente. O
slot ativo é identificado observando qual bloco muda quando o jogo salva; para
fixá-lo, defina `"slot": N` em `sync/offsets.json`.

## Problemas comuns: não achou o save

Quando a mensagem é **"não achou o save"**, execute `npm run selftest`. Se o
jogo nunca foi aberto neste computador, a pasta do save ainda não existe.

Quando a página mostra **"sem sincronizar"**, ela não está se comunicando com o
serviço. Verifique se o celular está na mesma rede Wi-Fi, se o computador está
ligado, se o Trackeroao não foi encerrado pelo menu da bandeja e se o serviço
está ativo (`Get-ScheduledTask TrackeroaoSync` e `sync/trackeroao.log`). A
página não funciona aberta diretamente por `file://`.

Quando o **iPhone não encontra `trackeroao.local`**, os aparelhos geralmente
estão em redes diferentes (por exemplo, a rede de convidados do roteador) ou a
porta 8777 está bloqueada no firewall.

Quando os **números parecem errados**, verifique o slot escolhido e, se
necessário, fixe-o em `sync/offsets.json`.

## Privacidade

O progresso fica no computador e na rede local. Arquivos com dados da máquina,
como o `progress.json` completo, logs, estados e cópias do save, são gerados em
tempo de execução e ficam fora do git. O aplicativo de Android solicita apenas
permissões de rede, e os aplicativos de celular apenas leem dados do computador.

## Arquivos

```
trackeroao/
  .github/
    amostras.js         gera as imagens de preview
    extensao.js         monta a extensão do navegador
    releases/           notas de cada versão (vX.Y.Z.md)
    workflows/          release, catálogo de jogos, iOS e imagens de preview
  .gitignore
  README.md
  docs/
    amostras/           imagens de preview deste README (computador e celular)
    app/                ícones, passos da platina e dados de cada jogo
    celular/
      android/          aplicativo de Android
      ios/              aplicativo de iOS (Swift)
      altstore/         fonte.json, lida pelo SideStore
    icones/             arte dos chefes, Headless e conquistas
  package.json          scripts npm (sem dependências)
  sync/
    main.js             serviço: detecção do jogo, leitura do save e servidor
    parse.js            monta o progress.json
    sl2.js              leitura do container do save
    elden.js            leitura do save do Elden Ring (elden.json)
    ersave.js           formato do save do Elden Ring
    liesofp.js          leitura do save do Lies of P (liesofp.json)
    gvas.js             formato de save da Unreal Engine 4
    alice.js            leitura do save do Alice: Madness Returns (alice.json)
    psd.js              formato do save do Alice: Madness Returns
    offsets.json        IDs e offsets
    mem.ps1             leitor de memória (somente leitura)
    serve.js            servidor local
    marcas.js           progresso marcado na página
    icone.js            ícone de cada jogo para o menu da bandeja
    atualizar.js        atualização automática
    selftest.js         suíte de testes
  trackeroao.html       a página
  windows/
    instalador/         scripts que geram o instalador e a janela do Windows
    install-sync-service.ps1
    uninstall-sync-service.ps1
    liberar-porta.ps1
    run.bat
```

## Releases

Para publicar uma versão, adicione o arquivo de notas `.github/releases/vX.Y.Z.md`
à `main`. O workflow `.github/workflows/release.yml` gera o instalador e o
aplicativo de Android, testa a instalação num Windows limpo, verifica o
orçamento de recursos e publica a release `vX.Y.Z` com `trackeroao-instalador.exe`,
`trackeroao.apk`, `trackeroao.ipa` e `trackeroao-extensao.zip`. O título da release é o nome do aplicativo seguido da
versão, como "Trackeroao 1.9.0". O aplicativo de iOS só é recompilado, num runner
macOS, quando `docs/celular/ios` muda; nas demais versões, o workflow reaproveita
o arquivo da release anterior e atualiza nele o número da versão.

O catálogo de jogos é atualizado diariamente por `.github/workflows/catalogo.yml`,
que também gera uma nova release quando a última tem quinze dias ou mais e
dispara outra vez a publicação de uma versão que não chegou a sair.
