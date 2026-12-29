# Planner de Rotina

Planner de rotina (por dia, semana e mês) para academia, água (2,8 L), fruta ou verdura e leitura, com uma coleção de criaturas que saem de cápsulas conforme você cumpre as metas.

## Estrutura do repositório

```
planner-rotina/
├── index.html                 ← o planner (não precisa mexer)
├── config-firebase.js         ← cole aqui a configuração do Firebase (login com Google)
├── sync.js                    ← sincronização pela conta (não precisa mexer)
├── elenco.csv                 ← a lista das criaturas: nomes, linhas evolutivas e imagens
├── capsulas.csv               ← as 12 cápsulas: imagens fechada/abrindo/fechando e tempos
├── idiomas/                   ← traduções do planner (en, es, zh, ja)
├── artes/
│   ├── criaturas/             ← COLOQUE AQUI as artes das criaturas
│   └── capsulas/              ← COLOQUE AQUI os GIFs das 12 cápsulas
├── ferramentas/
│   └── validar_elenco.py      ← confere o elenco e as artes
```

## Como adicionar suas artes

### Criaturas

1. Coloque as imagens em `artes/criaturas/`. Pode criar subpastas, por exemplo `artes/criaturas/fogo/`.
2. Abra o `elenco.csv` e adicione uma linha por criatura:

```
numero,nome,linha,etapa,imagem
19,Faisquinha,faisca,0,artes/criaturas/faisquinha.png
20,Faiscão,faisca,1,artes/criaturas/faiscao.png
21,Fogaréu,faisca,2,artes/criaturas/fogareu.png
```

As colunas são:

- **numero**: número da criatura no Bestiário. Não pode repetir.
- **nome**: nome que aparece no planner.
- **linha**: um apelido igual para todas as formas da mesma linha evolutiva (sem espaços).
- **etapa**: 0 para a forma inicial, 1 para a primeira evolução e 2 para a segunda.
- **imagem**: o caminho da arte, começando com `artes/`. Se deixar vazio, aparece um "?". As linhas com `padrao:` usam as criaturas desenhadas que já vêm no planner. Pode apagá-las ou trocá-las pelas suas.

Para as imagens:

- Use **PNG com fundo transparente**, de preferência quadrado.
- Aceita também WebP, JPG e GIF.
- O nome do arquivo **diferencia maiúsculas e minúsculas** no GitHub: `Faisca.png` e `faisca.png` são arquivos diferentes.
- Evite acentos e espaços no nome do arquivo.

### Cápsulas (com animação)

Cada uma das 12 cápsulas pode ter três GIFs: **fechada** (parada ou com animação em loop), **abrindo** e **fechando**. Coloque os arquivos em `artes/capsulas/` e preencha o `capsulas.csv`:

```
numero,nome,fechada,abrindo,fechando,ms_abrir,ms_fechar
1,Cápsula de fogo,artes/capsulas/fogo-fechada.gif,artes/capsulas/fogo-abrindo.gif,artes/capsulas/fogo-fechando.gif,1200,900
```

- **numero:** de 1 a 12 (o sorteio escolhe um desses números por meta, todo dia).
- **nome:** o que aparece embaixo da cápsula. Vazio = o nome da cor padrão (da 1 à 12: vermelha, azul, verde, roxa, amarela, laranja, rosa, preta, branca, turquesa, marrom e dourada)
- **fechada:** a imagem que fica enquanto a meta não foi cumprida.
- **abrindo:** toca uma vez quando a criatura sai. Depois a criatura aparece.
- **fechando:** toca uma vez quando você desmarca a meta e a criatura volta para a cápsula.
- **ms_abrir / ms_fechar:** quanto tempo, em milissegundos, cada animação dura (1000 = 1 segundo). Ponha a duração do seu GIF. Se ficar curto, a animação é cortada; se ficar longo, ela recomeça.

Para descobrir a duração de um GIF, abra-o em um site como ezgif.com ("GIF info"): é a soma dos tempos dos quadros.

Dica: exporte os GIFs **abrindo** e **fechando** com o loop configurado para tocar uma vez só ("loop: 1" ou "no loop"), assim eles não recomeçam se o tempo passar um pouco.

Se não quiser animação, basta salvar `1.png` (ou `1.gif`) a `12.png` em `artes/capsulas/` e deixar o `capsulas.csv` como está.

## Regras do sorteio

Todo dia, à meia-noite, o planner sorteia uma cápsula (de 1 a 12) e uma criatura para cada meta. As 4 criaturas do dia são sempre diferentes entre si. O sorteio é fixo para cada data: abrir de novo ou em outro aparelho mostra o mesmo resultado.

- **Água:** só sorteia a forma inicial de linhas com 3 etapas (0, 1 e 2). Com ¼ da meta, a criatura sai da cápsula. Com ½, aparece a etapa 1. Com a meta completa, aparece a etapa 2. Cada forma que aparece fica desbloqueada.
- **Academia, fruta ou verdura e leitura:** podem sortear qualquer criatura ainda não desbloqueada, inclusive uma forma evoluída antes da inicial. A criatura aparece e é desbloqueada quando a meta do dia é cumprida. Na metade, a cápsula só racha.
- **Sem repetição:** uma criatura desbloqueada não volta para o sorteio. Se a meta não for cumprida, ela pode aparecer de novo em outro dia.
- **Linhas de 3 etapas nas outras metas:** só entram no sorteio da academia, da fruta ou verdura e da leitura depois de terem sido sorteadas para a Água sem terem sido desbloqueadas.

Para ver o resultado de outro dia, toque no dia na linha "Água" da grade.

**Atenção:** mudar o `elenco.csv` depois de começar pode mudar os sorteios dos dias anteriores. As marcações das metas não se perdem.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta, incluindo a pasta `.github`.
2. No repositório, vá em **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, a branch **main** e a pasta **/ (root)**. Depois toque em **Save**.
4. Em um ou dois minutos o planner fica disponível em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Sobre a visibilidade:

- No plano gratuito do GitHub, o Pages só funciona com **repositório público**. Isso significa que qualquer pessoa pode ver os arquivos, inclusive as artes.
- Use apenas artes que são suas ou que você tem direito de publicar.
- Para um repositório privado com Pages, é preciso um plano pago.


## Perfil, metas e revelação diária

- **Primeira vez:** o planner pergunta seu nome e avatar (para usar como visitante) ou oferece entrar com a conta Google. Como visitante, tudo fica salvo no próprio aparelho, mesmo quando você atualiza o `index.html`.
- **Sair da conta:** como visitante, o planner oferece baixar um backup `seu-nome.txt` antes de sair. Para voltar, use **Perfil → Personalizar → Seus dados → Restaurar backup**.
- **Avatares:** os dois avatares ficam em `artes/avatares/avatar1.png` e `avatar2.png`. Pode trocar pelas suas imagens, mantendo os nomes.
- **Foto de criatura:** depois de encontrar uma criatura, você pode usá-la como foto. O planner procura um ícone em `artes/criaturas_perfil/` com o número da criatura com 3 dígitos (`004.png` ou `004.gif`). Sem o ícone, usa a própria arte da criatura.
- **Metas:** no botão **Editar metas** (no Perfil, em “Suas metas”, e no quadro “Suas metas” da aba Metas) você ativa, desativa, renomeia, muda a cor e cria metas. Unitárias são "feito ou não"; fracionadas têm total, unidade e dois botões (ex.: 60 min com +15 e +30). Cada meta ativa sorteia uma cápsula por dia. Metas fracionadas sorteiam famílias de 3 etapas, como a água.
- **Revelação:** quando você cumpre uma meta, a criatura aparece como silhueta. Ela é conquistada quando o dia termina, e na primeira vez que você abre o planner no dia seguinte aparece a animação com as conquistas.
- **Novidades:** o botão de pergaminho no menu lê o arquivo `novidades.json`. Para avisar sobre uma mudança, acrescente um item no começo da lista com um `id` novo (por exemplo a data `2027-01-10`); o selo vermelho mostra quantas novidades ainda não foram lidas.







## Apoie esse projeto (doações)

O botão de coração na barra de cima abre a janela **Apoie esse projeto**. Ela lê o arquivo `apoio.json`, que você edita direto no GitHub (abra o arquivo e clique no lápis):

```json
{
  "pix":   { "chave": "SUA-CHAVE-ALEATORIA", "nome": "Seu nome", "cidade": "Sua cidade" },
  "reais": { "link": "https://mpago.la/...", "texto": "Doar com cartão ou Pix pelo Mercado Pago (R$)" },
  "dolar": { "link": "https://ko-fi.com/...", "texto": "Donate by card via Ko-fi (US$)" }
}
```

- **Pix:** use uma **chave aleatória** (criada no app do seu banco), porque a chave fica visível para todos. O planner monta o QR Code e o “Pix copia e cola” sozinho, sem valor fixo: quem doa digita o valor. Nome e cidade aparecem no app do banco de quem paga (o planner tira os acentos e corta no limite do Pix: 25 letras no nome e 15 na cidade).
- **Cartão em reais:** crie um link de pagamento no Mercado Pago (aceita cartão e Pix) e cole em `reais.link`.
- **Cartão em dólar:** crie uma página no Ko-fi, conecte o PayPal ou o Stripe e cole o endereço em `dolar.link`.
- Deixe um campo vazio para esconder aquela opção. Só aparecem links que começam com `https://`.

## Domínio próprio (taskdex.com.br)

1. Registre `taskdex.com.br` no [Registro.br](https://registro.br) com o seu CPF.
2. No GitHub, abra a foto do perfil → **Settings → Pages → Add a domain** e verifique `taskdex.com.br` (o GitHub mostra um registro TXT para criar no Registro.br). Isso impede que outra pessoa use o seu domínio no GitHub.
3. No Registro.br, em **DNS → Editar zona**, crie:
   - 4 registros **A** para `taskdex.com.br`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 4 registros **AAAA** (opcional): `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - 1 registro **CNAME** para `www`: `bernardosb2003-lgtm.github.io`
4. No repositório `planner-rotina` → **Settings → Pages → Custom domain**, escreva `taskdex.com.br` e salve. Depois que o certificado ficar pronto, marque **Enforce HTTPS**. O endereço antigo (`github.io`) passa a redirecionar sozinho.
5. No Firebase → **Authentication → Settings → Domínios autorizados**, adicione `taskdex.com.br` e `www.taskdex.com.br`. Sem isso o login com Google não funciona no domínio novo.
6. Os avatares já funcionam no domínio novo (o planner usa o repositório `bernardosb2003-lgtm/planner-rotina` quando não está no `github.io`).

## Patch 1.8 - Novos habitats

- **Habitats em faixas:** na aba Habitats, cada habitat desbloqueado aparece como uma faixa com um recorte da arte, o nome e quantas criaturas moram nele. Tocar na faixa abre o habitat; tocar de novo fecha. O planner lembra quais ficaram abertos neste aparelho (`planner-hab-abertos`). As artes vêm de `artes/habitats/` como antes; a Arena entra sozinha quando `arena-arte.png` (e, se quiser, `arena-chao.png`) for enviada. Neve, Caverna e Deserto passaram a usar esses nomes curtos.
- **Criaturas menores no habitat:** as criaturas que andam pelo habitat têm metade do tamanho de antes.
- **Sem aviso de criaturas sem habitat:** saiu a frase da aba Habitats e o “!” no botão Habitats.
- **Sorteio (a partir de 30/12/2026):** a meta fracionada (água) sorteia primeiro as linhas evolutivas que você ainda não começou, para a mesma criatura não voltar logo depois de aparecer; quando não sobra linha nova, volta a sortear as linhas incompletas. E uma evolução só entra no sorteio depois que a etapa anterior foi encontrada. Os dias até 29/12/2026 continuam com a regra antiga, para nada do que já foi conquistado mudar (constante `REGRA18` no `index.html`).
- **Pix:** a janela Apoie esse projeto não mostra mais o QR Code direto; ele aparece no botão **Mostrar QR Code**. A chave e o copia e cola continuam iguais.
- **Foto de perfil:** na troca de foto, a opção de usar uma criatura vem logo depois da foto do Google (ou primeiro, sem ela), e em seguida os avatares.
- **Idiomas:** botão com um globo na barra de cima. O menu mostra as bandeiras e os nomes: Português (Brasil), English, Español, 中文 e 日本語. A escolha fica salva no aparelho (`planner-idioma`). As traduções ficam em `idiomas/<código>.json` (texto em português → tradução; `{}` marca um número ou nome que muda, `{1}`, `{2}` mudam a ordem). Texto sem tradução continua em português; nomes das criaturas e o que você escreve não são traduzidos.

## Patch 1.7

- Tocar num dia (na grade da semana ou no calendário do mês) não leva mais a página para cima: o que foi tocado fica na mesma altura da tela.
- Nada mais fica em negrito no planner: todo o texto usa o peso normal da fonte Planner Pixel.
- Os GIFs das criaturas tocam na metade da velocidade. Os arquivos da pasta `artes/criaturas/` e `artes/criaturas_perfil/` continuam iguais: o planner lê o GIF no navegador, dobra o tempo de cada quadro e mostra essa cópia. Quadros sem tempo definido contam como 0,1 s (o padrão dos navegadores) e passam a 0,2 s.
- Os botões Novidades e Perfil da barra de cima têm um nome para leitores de tela que inclui o número de novidades e o nome mostrado.

## Patch 1.6

- Saiu o botão **Dia** do seletor do planner: ficam só **Semana** e **Mês**. Quem tinha a vista Dia salva abre em Semana (o código antigo da vista Dia ainda está no arquivo e pode ser limpo depois).
- As janelas (Novidades, Apoie esse projeto e as demais) respeitam a barra de status do celular, e o título com o botão **×** fica sempre visível, mesmo rolando a janela.
- Tocar nos quadradinhos da grade da semana não marca mais a meta: só seleciona o dia e leva até a **Equipe de hoje**, que é onde se marca hoje e ontem.
- **Pendente:** a tela de login do Google mostra "planner-rotina-86186.firebaseapp.com". Para aparecer só o nome do projeto, é preciso ajustar no Firebase/Google Cloud (nome do app na tela de consentimento OAuth e, se quiser, um domínio próprio para o login); isso não muda nada no site.

## Artes dos habitats

Os habitats são desenhados pelo próprio planner. Para usar uma arte sua, envie para a pasta `artes/habitats/` (Add file → Upload files, escrevendo `artes/habitats/` no começo do nome do arquivo ou arrastando a pasta):

- `<id>.png`: a arte principal. Tamanho 480×270 pixels, ou um múltiplo exato (960×540, 1440×810). Os ids são `clareira`, `outono`, `neve`, `praia`, `deserto` e `caverna`.
- Opcional, uma por hora do dia: `<id>-nascer.png`, `<id>-meio.png`, `<id>-tarde.png`, `<id>-por.png`, `<id>-noite.png`. Sem elas, a arte principal vale o dia todo.
- Opcional, o chão: `<id>-chao.png`, do mesmo tamanho, branco onde as criaturas podem andar e preto onde não podem. Sem ela, vale a área padrão (um retângulo de x 28 a 452 e y 96 a 254, sem o lago à direita e sem a casa à esquerda).

Habitat sem arquivo continua desenhado pelo planner. A lista de arquivos é lida da pasta no GitHub e guardada por 30 minutos em cada navegador.

## Patch Beta 1.5

- **Dia, Semana e Mês:** o plano não tem mais 12 semanas nem fases. No topo da aba Metas você escolhe ver por **Dia** (a equipe e o resumo do dia), **Semana** (a grade de 7 dias) ou **Mês** (calendário colorido pelo quanto você cumpriu; toque em um dia para ver a equipe dele). As setas andam um dia, uma semana ou um mês. Dá para olhar até 1 ano à frente. Metas novas podem começar até 1 ano a partir de hoje.
- **Habitats:** toda semana com 80% ou mais continua liberando o resgate de um habitat, sem limite de semanas.
- **Personalizar:** fica escondido e só abre pelo botão azul **Personalizar** do perfil (ou pela engrenagem). Tem nome, foto de perfil, metas visíveis para os amigos e apagar dados.
- **Foto de perfil:** o botão **Trocar foto** abre uma janela com as opções (pasta `artes/avatares/`, foto do Google e criaturas).
- **Editar metas:** janela própria, aberta pelo botão **Editar metas**.
- **Como seus amigos veem:** mostra as criaturas desbloqueadas e os habitats com as criaturas que moram em cada um.
- **Tela de fundo:** uma imagem única do tamanho da tela, desenhada pelo próprio planner a partir da clareira do topo (casa, lago, trilha e riacho), com a luz da hora do dia: noite, nascer do sol, meio-dia, tarde e pôr do sol.

## Patch Beta 1.4

- **Fonte Planner Pixel:** fonte em pixel art feita para o planner, já embutida no `index.html` (não precisa de arquivo extra). Os desenhos das letras ficam em `ferramentas/fonte/glifos.py`; para mudar ou criar uma letra, edite a grade dela e rode `python ferramentas/fonte/montar.py` (regular) e `python ferramentas/fonte/montar.py planner-pixel-negrito --negrito` (negrito). Depois é preciso colocar a fonte nova no `index.html` (peça ajuda se quiser).
- **Dias futuros:** mostram uma cápsula cinza neutra.
- **Fundo:** preenche a tela inteira, mesmo com o zoom bem afastado.

## Ajustes da auditoria (18/12/2026)

- **Fotos de perfil:** no GitHub Pages, o planner pede ao GitHub a lista da pasta `artes/avatares` uma vez (guardada por 6 horas). Fora do GitHub Pages ele procura `artes/avatares/lista.json` (uma lista com os nomes dos arquivos, por exemplo `["01.png","02.png"]`) e, se não houver, testa `01.png`, `02.png`… até o primeiro que faltar.
- **Cápsulas:** com o `capsulas.csv` preenchido, o planner não procura mais `artes/capsulas/1.png … 12.png` (isso gerava erros 404 a cada abertura).
- **Prévia ao compartilhar o link:** a imagem é o `og-image.png` na raiz.

## Patch Beta 1.3

- **Fotos de perfil:** as opções de foto vêm da pasta `artes/avatares`. Nomeie as imagens em sequência: `01.png`, `02.png`, `03.png`… (também vale `.gif`, `.jpg` ou `.webp`). O planner lê a partir do `01` e para no primeiro número que faltar. Imagens quadradas ficam melhores.
- **Meta de ontem:** marcar hoje uma meta de ontem não revela a criatura na hora; ela é conquistada junto com as de hoje e aparece amanhã.
- **Perfil:** panorama do mês (privado), coleção de criaturas e habitats, e escolha de quais metas os amigos podem ver.

## Versão 1.2

- **Habitats colecionáveis:** os habitats ganhos na roleta aparecem empilhados na aba Habitats, cada um com o nome em cima. Cada habitat comporta até 30 criaturas, escolhidas em **+ Adicionar criaturas**. Uma criatura só pode morar em um habitat; para mudar, tire-a de um (no seletor ou tocando nela e em "Tirar de…") e coloque no outro. Quem já usava o planner tem as criaturas que estavam na clareira mantidas lá (até 30).
- **Data de início das metas:** ao criar uma meta (na escolha inicial ou em Perfil → Personalizar) dá para escolher quando ela começa. Ela aparece na equipe 3 dias antes, presa por um laço com contagem regressiva. No dia, o laço pulsa; toque nele para cortar e liberar a meta.
- **Primeiro dia do plano:** é definido quando você escolhe as metas e não muda mais. O backup saiu do menu: ele é oferecido ao sair da conta (visitante) e pode ser restaurado na tela de entrada.
- **Relatórios de bugs:** o botão de inseto no topo envia nome, texto (até 1000 letras), uma foto opcional e dados do aparelho para a coleção `relatorios` do Firestore. Para ler, abra `relatorios.html` no site (por exemplo `https://SEU-USUARIO.github.io/planner-rotina/relatorios.html`) e entre com a conta do criador. As regras do Firestore (no console do Firebase) precisam permitir o envio e a leitura pelo criador.
- **Classificar relatórios (`relatorios.html`):** cada relatório pendente tem três botões. **Registrar** (verde) escreve "- Bug: …" ou "- Melhoria: …" no fim do documento **Mudanças** (embaixo do último título de patch), com a foto como imagem. **Arquivar** (laranja) escreve no documento **Em análise**, com a foto. **Excluir** (vermelho) apaga do Firebase. As fotos ficam em `Planner - Relatórios/Fotos de bugs` ou `Fotos de melhorias` no Google Drive; para entrar no documento, a foto fica pública por alguns segundos e volta a ser particular (se o Google não aceitar a imagem, entra um link "Ver foto"). Na primeira vez, o Google pede permissão para os arquivos do Drive criados pela página e para os documentos. As APIs do Google Drive e Docs precisam estar ativadas no projeto do Google Cloud. A planilha de bugs e melhorias não é mais usada.
- **Consumo do Firebase:** a página de relatórios e a Central têm o botão "Ver consumo", que abre a tela de uso do Firebase (https://console.firebase.google.com/project/planner-rotina-86186/usage) com as leituras, gravações e exclusões por dia. (A API do Cloud Monitoring exige cobrança ativada, então o planner não busca esses números sozinho no plano grátis.)
- **Central do Taskdex (página particular no Claude):** botão **Lançar atualização** (lê o último V x.x do documento Mudanças, atualiza o site, envia para o GitHub e abre o próximo V; se tiver dúvida, pergunta no histórico) e **Revisão semanal** (toda segunda às 7h35 o documento Em análise é lido e cada item ganha uma sugestão; os marcados e aprovados entram no último patch). Funciona com três tarefas agendadas do Claude: "Taskdex: lançar atualização", "Taskdex: aplicar aprovações da revisão" e "Taskdex: revisão semanal". Para o envio automático ao GitHub, o app do Claude precisa estar instalado no repositório.

## Versão 1.1

- **Glossários:** acrescente a coluna `glossario` no `elenco.csv` (número a partir de 1). Sem a coluna, todas as criaturas ficam no Glossário 1. O Glossário 2 abre quando você encontra 80% do Glossário 1, e assim por diante; só depois disso as criaturas dele entram nos sorteios.

```
numero,nome,linha,etapa,imagem,glossario
1,Faisquinha,faisca,0,artes/criaturas/faisquinha.gif,1
40,Brasinha,brasa,0,artes/criaturas/brasinha.gif,2
```

- **Edição:** só as metas de hoje e de ontem podem ser alteradas. Os outros dias ficam só para consulta.
- **Habitats:** ao bater 80% de uma semana, aparece o botão **Resgatar habitat** (no resumo da semana e na aba Habitat). A roleta sorteia um dos habitats que você ainda não tem: Bosque de outono, Vale nevado, Praia, Oásis do deserto e Caverna de cristais. Na aba Habitat você escolhe qual usar.
- **Sorteios por perfil:** cada perfil novo ganha uma semente própria, então contas diferentes recebem criaturas diferentes. Perfis que já existiam mantêm os sorteios de antes.
- **Metas no começo:** perfis novos começam sem metas e precisam escolher pelo menos uma.

## Salvar pela conta Google (sincroniza celular e computador)

Por padrão, os dados ficam só no navegador. Para entrar com a sua conta Google e ter o mesmo progresso em qualquer aparelho, crie um projeto gratuito no Firebase. Isso é feito uma vez só e leva uns 10 minutos.

1. **Criar o projeto:** acesse [console.firebase.google.com](https://console.firebase.google.com), toque em **Criar projeto**, dê um nome (por exemplo `meu-planner`) e conclua. O Google Analytics pode ficar desligado.
2. **Ligar o login com Google:** no menu, vá em **Authentication → Começar → Sign-in method → Google**. Ative, escolha seu e-mail de suporte e salve.
3. **Autorizar o seu site:** ainda em Authentication, abra **Settings → Domínios autorizados → Adicionar domínio** e coloque `SEU-USUARIO.github.io`, sem `https://` e sem o nome do repositório.
4. **Criar o banco de dados:** vá em **Firestore Database → Criar banco de dados**. Escolha o local `southamerica-east1 (São Paulo)` e o **modo de produção**.
5. **Proteger os dados:** na aba **Regras** do Firestore, apague tudo, cole o texto abaixo e toque em **Publicar**. Assim cada pessoa só lê e grava os próprios dados.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /usuarios/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

6. **Pegar a configuração:** toque na engrenagem → **Configurações do projeto** → em "Seus apps", toque no ícone **</>** (Web). Dê um apelido e registre. Não precisa marcar o Firebase Hosting. Copie o bloco `firebaseConfig`.
7. **Colar a configuração:** abra o arquivo `config-firebase.js` do repositório e troque `null` pelo bloco copiado. Há um exemplo de como fica dentro do próprio arquivo. Envie para o GitHub.

Depois disso aparece o botão **Entrar com Google** no topo do planner.

- **Primeiro login:** se o aparelho já tinha progresso e a nuvem está vazia, o progresso sobe para a sua conta.
- **Aparelhos seguintes:** o progresso da conta é baixado. Quando os dois têm dados, vale o mais recente.
- **Sem internet:** as marcações ficam guardadas no aparelho e sincronizam quando a conexão voltar.

Os valores do `config-firebase.js` não são senha e podem ficar públicos no GitHub. Quem protege os seus dados são as regras do passo 5. Para esse uso, o plano gratuito (Spark) do Firebase basta.

### Quanto o plano grátis do Firebase aguenta

Cada marcação fica salva na hora no aparelho. Para a nuvem, o planner junta as mudanças e grava **no máximo a cada 30 segundos**, além de gravar quando a pessoa sai do planner, troca de aba ou sai da conta. Se nada mudou, não grava. O outro aparelho busca a versão mais nova quando o planner é aberto ou quando a pessoa volta para ele depois de mais de 30 segundos (não fica escutando a nuvem o tempo todo). Na prática são umas 3 a 5 gravações por pessoa por dia, então a cota grátis do Firestore (20 mil gravações e 50 mil leituras por dia) aguenta alguns milhares de pessoas usando no mesmo dia. Para mudar o intervalo, altere `ESPERA` no `sync.js` (em milissegundos).

## Onde ficam os seus dados

Sem login, as marcações, a água, os livros e a data de início ficam salvos **no navegador** em que você usa o planner. Com a conta Google, ficam também no Firebase. Em nenhum dos casos ficam no GitHub.

- Use o botão **Backup** de vez em quando para baixar um arquivo com tudo.
- Para levar os dados para outro aparelho, use **Restaurar** nele.
- Limpar os dados do navegador apaga o progresso. Por isso o backup é importante.

O Bestiário é calculado a partir das suas marcações. Por isso, restaurar o backup traz a coleção de volta.

## Validador

O validador roda no computador (`python ferramentas/validar_elenco.py`). Ele não roda sozinho no GitHub: para isso seria preciso criar o arquivo `.github/workflows/validar.yml` pelo botão **Add file → Create new file** do GitHub (a pasta `.github` não vai junto quando se arrasta arquivos pelo site).

Para rodar no seu computador:

```
python ferramentas/validar_elenco.py
```

Ele confere:

- números repetidos;
- etapas fora de ordem;
- imagens que não existem;
- se há linhas com 3 etapas para a Água.
