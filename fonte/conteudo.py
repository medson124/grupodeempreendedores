"""Conteúdo das páginas do grupodeempreendedores.com.br.

Tirado do site do construtor da Hostinger em 06/12/2026. Só as páginas em uso:
a home, as homes por rede e as páginas da Plataforma Pró (preço cheio, que é a
ancoragem, e com 30% de desconto).

Para mudar um preço, um texto ou um link, mude aqui e rode `python3 fonte/gerar.py`.
"""

# --- Imagens --------------------------------------------------------------
# Enquanto as fotos não forem baixadas para assets/img/, o site usa as do
# construtor (assets.zyrosite.com). `deploy/baixar-imagens.sh` baixa todas.
ZYRO = "https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=1600,fit=crop/YD0BN3eZGVF47jer/"
IMAGENS = {
    "samuel": "samuel-helicoptero-2.webp",  # foto enviada pelo dono em 06/12/2026 (fica em assets/img)
    "galpao": "samuel-galpao.jpg",  # foto enviada pelo dono em 06/12/2026 (fica em assets/img)
    "livro": "livro-capa.webp",  # capa do livro "Do Zero ao Improvável" (12/12/2026)
    "capa-plataforma": "imagem-do-chatgpt-30-de-set.-de-2026-04_43_29-UwMaL3qD2NcnXIlP.png",
    "capa-atravessador": "logo-marca-top-bWfP9l1tjpyOW7gw.jpg",
    "dropshipping": "img_02_dropshipping-na-pratica-dWxBREZpXVHbOQeG.png",
    "para-voce-1": "neon-resultados-1-mp4prvv5q1twdgln-ybn9qg2ynohwx22v-AoPq5apNW9sOLkep.webp",
    "para-voce-2": "foto-site-2-agb489kjamfjrxrx-AR0MrOoRG7SkGp9W.png",
    "para-voce-3": "foto55-m5KL1aVMX5IVPeLb.webp",
    "suporte": "whatsap-AVL1rllRBrCBoOP0.png",
}

# --- Links fixos ------------------------------------------------------------
SUPORTE_CLIENTE = "https://wa.me/5511913464543?text=sou%20cliente%20e%20preciso%20de%20suporte!%0A"
SUPORTE_DUVIDAS = ("https://wa.me/5567991990850?text=Ol%C3%A1!%20Estou%20na%20p%C3%A1gina%20de%20pagamento"
                   "%20da%20Plataforma%20Pr%C3%B3%20e%20fiquei%20com%20uma%20d%C3%BAvida%20antes%20de%20finalizar."
                   "%20Podem%20me%20ajudar?")
REDES = [
    ("Facebook", "https://www.facebook.com/share/1E9rhEFawp/?mibextid=wwXIfr"),
    ("Instagram", "https://www.instagram.com/samuelempreendedor"),
    ("TikTok", "https://www.tiktok.com/@samuelempreendedor10"),
    ("YouTube", "https://www.youtube.com/@samuelempreendedoroficial"),
]
GRUPO = "https://dash.intermediacaologistica.com.br/grupo/entrar-no-grupo.html"
COMUNIDADE = "https://formulario.intermediacaologistica.com.br/"
CRM_FORM = "https://crm.intermediacaologistica.com.br/f/"
FORM_GRUPO = "grupo-de-empreendedores"  # formulário do Grupo de Empreendedores (19/12/2026)
CHECKOUT = "https://dash.intermediacaologistica.com.br/chekut/c/"

VIDEOS = {"giro": "NsE_nZK0dbM", "apresentacao": "lhZfj2pfwfc", "como-funciona": "na-0OIcCbGc", "live": "4kids4ZXkqw"}

# --- Marketplaces do sistema --------------------------------------------------
# Copiado de app/services/lojas.py (CANAIS) e app/services/planos.py do sistema de notas.
# Quando entrar um marketplace novo lá, acrescente aqui.
# Os 6 primeiros aparecem na faixa; os outros entram no "+ N marketplaces".
MARKETPLACES_NA_FAIXA = 6
MARKETPLACES = [
    "Shopee", "Mercado Livre", "TikTok Shop", "SHEIN", "Amazon", "Magalu", "Americanas",
    "Casas Bahia", "AliExpress", "Carrefour", "Leroy Merlin", "KaBuM!", "Dafiti",
    "MadeiraMadeira", "C&A", "Centauro",
]
MARKETPLACES_EM_BREVE = ["Kwai Shop"]
MARKETPLACES_SO_PREMIUM = ["Pedido manual"]
# Logos oficiais: coloque o arquivo em assets/img/logos/ e o nome aqui (ex.: "Shopee": "shopee.png").
# Sem logo, o quadrado mostra a inicial.
# Hoje vêm do Wikimedia Commons (06/12/2026). Pode ser endereço completo ou arquivo em assets/img/logos/.
W = "https://upload.wikimedia.org/wikipedia/commons/"
LOGOS: dict[str, str] = {
    "Shopee": W + "f/fe/Shopee.svg",
    "Mercado Livre": W + "1/16/Mercado_Livre_wordmark_%28Portuguese_version%29.svg",
    "TikTok Shop": W + "a/a9/TikTok_logo.svg",
    "SHEIN": W + "c/c5/Shein_Logo_2017.svg",
    "Amazon": W + "a/a9/Amazon_logo.svg",
    "Magalu": W + "b/be/Magalu_%282019%29.svg",
    "Americanas": W + "7/74/Lojas_Americanas_%282021%29.svg",
    "Casas Bahia": W + "9/97/Casas_Bahia_logo_2020.svg",
    "AliExpress": W + "4/41/AliExpress_2024.svg",
    "Leroy Merlin": W + "a/a4/Leroy_Merlin_-_logo_%28France%2C_1995-%29.svg",
    "KaBuM!": W + "a/ad/KaBuM%21_Logo.png",
    "Dafiti": W + "5/5d/Nova_logo_dafiti.jpg",
    "MadeiraMadeira": W + "1/1b/MadeiraMadeira_Logo.png",
    "Centauro": W + "e/e6/Centauro_logo_%282017%29.svg",
    "Carrefour": "https://upload.wikimedia.org/wikipedia/en/6/65/Carrefour_Groupe.svg",
    "C&A": W + "a/af/C%26A_logo.svg",
}  # dono, 06/12/2026: pedido manual é do plano Premium

# --- Caminhos da home -------------------------------------------------------
# A ordem aqui é a ordem na página. Para um serviço novo (evento, grupo, mentoria),
# acrescente um item ("ativo": False esconde até o serviço existir). destino: "plataforma" (a página da rede) ou o nome de um link acima.
CAMINHOS = [
    {"titulo": "Quero vender online com preço de fábrica",
     "texto": "Produtos direto da fábrica, mesmo vendendo 1 unidade. Nosso time sobe os anúncios, embala e envia por você.",
     "botao": "Conhecer a Plataforma Pró", "destino": "plataforma", "destaque": True},
    {"titulo": "Já tenho empresa e quero crescer",
     "texto": "Ambiente fechado de empresários que faturam de R$ 10 mil a R$ 200 mil por mês, com a atuação direta do Samuel.",
     "botao": "Conhecer a Comunidade Pro", "destino": "COMUNIDADE", "ativo": False},
    {"titulo": "Network e eventos",
     "texto": "Grupos de network e eventos entre empresários. Entre no grupo de informações e fique sabendo das próximas datas.",
     "botao": "Entrar no grupo", "destino": "GRUPO", "ativo": False},
]

# --- Homes --------------------------------------------------------------
# origem: o que vai em utm_source quando a pessoa chega sem etiqueta.
HOMES = [
    {"caminho": "", "origem": "", "plataforma": "atravessadorproadesao30percentdedesconto"},
    # 10/12/2026 (dono): fim do desconto. Todas as redes vão para o preço cheio, sempre passando
    # antes pela página de quem é o Samuel.
    {"caminho": "instagram", "origem": "instagram", "plataforma": "plataforma-pro-instagram"},
    # 15/12/2026 (dono): /tiktok deixa de ser a página da história; abre direto nos planos com 30%
    # (ver PLATAFORMAS).
    {"caminho": "youtube", "origem": "youtube", "plataforma": "plataforma-pro-youtube"},
]

# --- Ofertas da Plataforma Pró ------------------------------------------------
# "cheia" = preço de ancoragem (o checkout mostra o campo de cupom).
# "30off" = já com 30% de desconto (o checkout não mostra cupom).
# O que manda no checkout é o formulário do CRM de cada página.
OFERTAS = {
    "cheia": {
        "marca": "PLATAFORMA PRÓ",
        "capa": "capa-plataforma",
        "basico": "1.497,00", "mensal": "197,00", "mensal_cupom": "97,00",
        "intermediario": "3.997,00",
        "premium": "9.997,00",
        "marketplaces_intermediario": "Conta em 2 marketplaces, à sua escolha: Shopee, Mercado Livre, SHEIN ou TikTok Shop",
        "full_ml": True,
    },
    "30off": {
        "marca": "PLATAFORMA PRÓ",
        "capa": "capa-plataforma",
        "basico": "997,00", "mensal": "97,00",
        "intermediario": "2.997,00",
        "premium": "6.997,00",
        "marketplaces_intermediario": "Conta em 3 marketplaces: Shopee, Mercado Livre e SHEIN",
        "full_ml": True,
    },
}

# Checkouts de 30% da empresa (sem formulário).
DIRETO_30 = {
    "basico": CHECKOUT + "plano-pro-basico-30-de-desconto-586f",
    "intermediario": CHECKOUT + "plano-intermediario-pro-com-desconto-de-30-3baa",
    "premium": CHECKOUT + "plano-pro-elite-bef3-78c2",
}

PLATAFORMAS = [
    # caminho, oferta, rede (utm_source padrão), formulário do CRM, mudanças
    {"caminho": "plataforma-pro-instagram", "oferta": "cheia", "origem": "instagram",
     "form": "aplicacao-plataforma-pro-3-instagram"},
    # 15/12/2026 (dono): TikTok com 30% e direto no checkout, sem formulário; /tiktok abre já nos planos.
    {"caminho": "plataforma-pro-tiktok", "oferta": "30off", "origem": "tiktok",
     "form": "aplicacao-plataforma-pro-3-tiktok", "mensal_de": "197,00", "direto": DIRETO_30},
    {"caminho": "tiktok", "oferta": "30off", "origem": "tiktok", "ir_planos": True,
     "form": "aplicacao-plataforma-pro-3-tiktok", "mensal_de": "197,00", "direto": DIRETO_30},
    {"caminho": "plataforma-pro-youtube", "oferta": "cheia", "origem": "youtube",
     "form": "aplicacao-plataforma-pro-3-youtube"},
    # Sem rede: a da home principal (mensalidade de R$ 197 no site antigo).
    # 15/12/2026 (dono, lançamento da live): página principal (link dos grupos) volta com 30% de
    # desconto e SEM formulário: os botões vão direto para o checkout de 30% (PIX/cartão).
    {"caminho": "atravessadorproadesao30percentdedesconto", "oferta": "30off", "origem": "",
     "form": "aplicacao-plataforma-pro-3", "mensal_de": "197,00",
     "direto": {
         "basico": CHECKOUT + "plano-pro-basico-30-de-desconto-586f",
         "intermediario": CHECKOUT + "plano-intermediario-pro-com-desconto-de-30-3baa",
         "premium": CHECKOUT + "plano-pro-elite-bef3-78c2",
     }},
    # 15/12/2026 (dono): página do lançamento volta (link mandado na live/grupos): 30% e SEM
    # formulário, botões direto no checkout de 30%.
    {"caminho": "lancamento", "oferta": "30off", "origem": "live", "form": "aplicacao-plataforma-pro-3",
     "mensal_de": "197,00",
     "direto": {
         "basico": CHECKOUT + "plano-pro-basico-30-de-desconto-586f",
         "intermediario": CHECKOUT + "plano-intermediario-pro-com-desconto-de-30-3baa",
         "premium": CHECKOUT + "plano-pro-elite-bef3-78c2",
     }},
    # 10/12/2026 (dono): acabou o desconto. As páginas com 30% (e a do lançamento) saíram;
    # os endereços continuam valendo e levam para a página de quem é o Samuel (ver REDIRECIONAR).
]

# Endereços antigos que deixam de existir: vão para a página nova mais parecida.
REDIRECIONAR = {
    # 10/12/2026 (dono): fim do desconto. Endereços com 30% e o do lançamento vão para a página
    # inicial da rede, que leva ao preço cheio.
    "plataforma-pro-instagram-30off": "instagram",
    "plataforma-pro-tiktok-30off": "tiktok",
    "plataforma-pro-youtube-30off": "youtube",
    "plataformaprodesconto30percent": "",
    "live": "lancamento",
    "inicio-copy": "", "inicio-copy1": "", "inicio-2026": "", "about": "", "page": "",
    "transforme-sua-vida-e-negcios-com-nosso-hub-oficial": "", "outros-produtos": "",
    "atravessador-pro": "",  # 12/12/2026: endereço antigo passa antes pela página do Samuel
    "atravessadorpro1": "",  # 12/12/2026: endereço antigo passa antes pela página do Samuel
    "atravessador-pro-30percent": "",
    "atravessadorproadesao30percentdedesconto-copy": "",  # 12/12/2026: endereço antigo passa antes pela página do Samuel
    "atravessadorproadesao30percentdedescyt": "youtube",
    "copy": "",  # 12/12/2026: endereço antigo passa antes pela página do Samuel
}


# Formulário de aptidão do CRM só para a chamada de vídeo: a pessoa escolhe o plano, responde as
# perguntas e, se estiver apta, vê que um atendente vai chamar para marcar o horário.
AGENDAR_CHAMADA = CRM_FORM + "agendar-chamada-video"

# --- Qual plano é ideal -------------------------------------------------------
# Capital de giro recomendado por plano (dono, nov/2026) e lojas por plano.
GIRO = {"basico": 2000, "intermediario": 5000, "premium": 12000}
LOJAS = {"basico": 1, "intermediario": 2, "premium": 4}  # dono, 07/12/2026: Premium até 4 lojas

# --- Dúvidas frequentes ---------------------------------------------------------
# Tiradas da pesquisa com ~130 leads (set/2026), do roteiro de dúvidas da IA do CRM
# (out/2026) e das regras que o dono passou. Respostas sem promessa de ganho.
# Para pôr um vídeo do YouTube numa dúvida, acrescente o código do vídeo como 3º item:
#   ("Pergunta?", "Resposta.", "lhZfj2pfwfc")
# E um botão como 4º item (o 3º pode ficar vazio): ("Pergunta?", "Resposta.", "", ("Texto", "https://..."))
DUVIDAS = [
    ("Qual é o plano ideal para mim?",
     "Depende de três coisas: quanto você pode investir (plano + capital de giro), quanto tempo tem "
     "por dia para a loja e em quantos marketplaces quer vender. Responda as 3 perguntas abaixo e "
     "veja a indicação na hora.",
     "", ("__quiz__", "")),
    # 07/12/2026 (dono): uma dúvida por plano, com o vídeo de benefícios de cada um.
    ("O que vem no plano Básico?",
     "É o plano para dar o primeiro passo. Você tem conta em 1 marketplace (Shopee ou Mercado Livre), "
     "cria a sua loja com o passo a passo do sistema e nós subimos 200 anúncios para você, com título, "
     "fotos e descrição otimizados. O estoque, a embalagem, a nota fiscal e o envio ficam com os nossos "
     "galpões, e o suporte é por dentro do sistema, com atendimento no WhatsApp. Além do pagamento único, "
     "tem a mensalidade, que só começa depois que a sua operação bater R$ 1.000 de lucro. Capital de giro "
     "recomendado: cerca de R$ 2 mil.",
     "jFdwBbqHdNo"),
    ("O que vem no plano Intermediário?",
     "É o plano para crescer mais rápido, vendendo em mais de um marketplace ao mesmo tempo, à sua escolha "
     "entre Shopee, Mercado Livre, SHEIN e TikTok Shop. Você cria as lojas com o passo a passo e nós "
     "subimos 400 anúncios, subindo todos os dias em cada loja. Você tem preferência na fila de suporte, "
     "e o plano vale por 1 ano, com a mensalidade já embutida no valor (sem cobrança mensal separada). "
     "Capital de giro recomendado: cerca de R$ 5 mil.",
     "rgET1oZFf7I"),
    ("O que vem no plano Premium?",
     "É o plano para entrar na escala, com até 4 lojas. A nossa equipe cria e configura as suas lojas, e você tem um "
     "funcionário dedicado dentro da empresa cuidando das suas contas. São 600 anúncios, subindo todos os "
     "dias em cada loja, com produtos exclusivos, IA avançada nos anúncios, análise dos mais vendidos, "
     "Full do Mercado Livre, Turbo da Shopee, pedido manual e espaço reservado no galpão (1 palete). Você é "
     "atendido antes na fila de suporte. Vale por 1 ano, com a mensalidade já embutida. Capital de giro "
     "recomendado: cerca de R$ 12 mil.",
     "KDvg0m-Sa7g"),
    ("Posso fazer upgrade de plano depois?",
     "Pode. Primeiro a gente confere se ainda tem vaga no plano que você quer, porque as vagas de cada "
     "plano são limitadas. Se tiver vaga, você faz o upgrade pagando só a diferença entre o seu plano e o "
     "novo. É só pedir pelo suporte, por dentro do sistema. Qualquer plano pode ser parcelado em até 12x "
     "no cartão."),
    ("Qualquer pessoa pode entrar?",
     "Não. A entrada é por qualificação. Você escolhe o plano e preenche um formulário rápido sobre o seu "
     "momento, o seu tempo e o capital que tem para começar. Se o seu perfil se qualificar, você já segue "
     "para o ingresso; se ainda não for o momento, a gente avisa com sinceridade. Isso protege quem já "
     "está dentro e garante que você comece com chance real de dar certo."),
    ("Nunca vendi pela internet. Consigo?",
     "Consegue. A maioria de quem entra está começando do zero e o modelo foi feito para isso: "
     "você não procura fornecedor, não compra estoque e não embala. Os produtos já estão no nosso "
     "galpão e os anúncios sobem automaticamente na sua loja."),
    # 08/12/2026 (dono): a dúvida de quem nunca teve loja, com o simulador dentro.
    ("É muito difícil para quem nunca trabalhou com loja online? Gasta muito tempo?",
     "Não. Sozinho, montar um anúncio leva horas: escrever título, tirar e tratar fotos, fazer a "
     "descrição, calcular as taxas de cada marketplace, decidir o preço, criar oferta relâmpago e cupom. "
     "No Sistema Pró, tudo isso é feito pelo sistema e o anúncio fica pronto em até 3 minutos. É uma "
     "ferramenta completa, feita para marketplace por um grupo de mais de 6.600 lojas. Você só escolhe o "
     "produto. Esse sistema foi criado para quem nunca vendeu online conseguir realizar todas as etapas "
     "de forma simples e funcional: um sistema que simplifica a sua vida. Simule abaixo e veja o sistema "
     "trabalhando.",
     "", ("__simulador__", "")),
    ("Preciso ter estoque ou comprar produto antes?",
     "Não. O estoque fica nos nossos galpões. Você só paga o custo de fábrica do produto quando sai "
     "uma venda, e nós embalamos e enviamos direto para o seu cliente."),
    ("Quanto preciso ter além do plano?",
     "Além do plano, você precisa de um capital de giro para pagar o custo de fábrica dos produtos "
     "que vender. Com o plano Básico e R$ 2 mil de giro, já dá para começar. No Intermediário "
     "recomendamos cerca de R$ 5 mil, e no Premium, cerca de R$ 12 mil.",
     "", ("Simular o meu giro e o meu lucro", "#simulador")),
    ("O que eu vou vender?",
     "Você não precisa adivinhar. No sistema, os produtos já vêm separados por nicho, testados e "
     "validados; é só clicar. Os produtos são divididos entre grupos de lojistas, para que as lojas "
     "não vendam todas a mesma coisa. O catálogo completo é liberado para quem entra na plataforma."),
    ("Isso é dropshipping?",
     "Não. É parecido, porque você também vende sem ter estoque, mas no dropshipping quem fornece coloca a "
     "margem dele em cima do produto. Aqui não: os produtos vêm direto da fábrica, sem margem nossa no "
     "preço. Por isso sobra mais lucro na sua venda e você consegue crescer de verdade.",
     "PHnBdxYMpVQ"),
    ("Como tenho acesso ao catálogo de produtos?",
     "Por regra interna, o catálogo completo é liberado só para quem entra na plataforma. Assim os "
     "produtos ficam protegidos e as lojas dos participantes não disputam entre si. Os nichos que "
     "trabalhamos hoje são: maquiagem; skincare e cuidados com a pele; cuidados com o cabelo (shampoo, "
     "máscara, tônico); acessórios de cabelo (toucas, escovas, faixas); perucas, lace e mega hair; "
     "perfumaria e body splash; unhas; bijuterias e acessórios; infantil e brinquedos; casa e "
     "utilidades; embalagens e etiquetas; e moda e vestuário."),
    ("Vou concorrer com os outros participantes vendendo o mesmo produto?",
     "Não. Cada grupo de usuários recebe acesso a um conjunto de mil produtos, e a cada grupo novo "
     "os produtos são diferentes. Assim você não disputa a venda com quem entrou junto com você "
     "oferecendo o mesmo produto. Além disso, cada plano libera produtos diferentes."),
    ("Preciso de CNPJ?",
     "Para começar, não. Mercado Livre e Shopee aceitam CPF. O TikTok Shop exige CNPJ e a SHEIN "
     "pede histórico de vendas, então esses entram depois."),
    ("Quem cria a minha loja e sobe os anúncios?",
     "Os anúncios sobem automaticamente, todos os dias, com título, fotos, descrição e as estratégias "
     "de venda. No Básico e no Intermediário você cria a loja com o passo a passo do sistema; no "
     "Premium, a nossa equipe cria e configura para você."),
    ("Posso subir produtos eu mesmo?",
     "Pode. Além dos anúncios que sobem automaticamente pelo seu plano, você pode subir mais produtos "
     "de dois jeitos: direto pela sua loja no marketplace ou pelo nosso sistema, com a ajuda da IA de "
     "anúncios, que cria as fotos, o título e a descrição para você. Cada plano já vem com uma cota de IA "
     "para usar (não é mensal: é uma cota só), e quando ela acabar você pode comprar mais créditos dentro "
     "do sistema."),
    ("Em quanto tempo a minha loja fica pronta?",
     "Os primeiros 8 dias são de aquecimento da conta, com os primeiros anúncios subindo aos poucos. "
     "A partir do 9º dia o painel abre completo e os anúncios continuam subindo de madrugada até "
     "completar o seu plano."),
    ("Moro no interior. Funciona para mim?",
     "Funciona. O estoque fica nos nossos galpões em São Paulo e nós enviamos para o Brasil todo, com "
     "nota fiscal. Você precisa só de celular ou computador com internet."),
    ("Como eu recebo o dinheiro das vendas?",
     "O cliente paga no marketplace e o marketplace libera o valor na sua conta depois que o produto "
     "é entregue. Você paga só o custo de fábrica do produto, e a diferença é a sua margem de lucro."),
    ("Isso é curso ou mentoria?",
     "Não. É uma ferramenta: um sistema ligado às fábricas e aos nossos galpões, com estoque, envio, "
     "nota fiscal e anúncios automáticos. Você não paga para aprender a fazer tudo sozinho; paga para "
     "usar uma estrutura que faz o trabalho por você. As videoaulas são curtas e só ensinam a usar o sistema."),
    ("Quanto eu vou ganhar?",
     "Não existe ganho garantido, e quem promete isso não está sendo sincero. As vendas dependem 100% "
     "dos marketplaces: são eles que trazem os clientes e fazem a venda acontecer. A nossa empresa realiza "
     "apenas os envios e os serviços (produto, estoque, embalagem, nota fiscal e envio), e não é "
     "responsável pela quantidade de vendas. O resultado também depende do plano, dos produtos e do preço que você escolher. O que "
     "oferecemos é uma estrutura pronta, que encurta muito o caminho."),
    ("É seguro? Como sei que não é golpe?",
     "É justo perguntar. Somos uma empresa com galpão próprio em São Paulo e você assina um contrato "
     "de prestação de serviço. Não é pirâmide: você ganha vendendo produtos reais, não indicando pessoas. "
     "Se quiser ver com os próprios olhos, agende uma chamada de vídeo com um vendedor do nosso time e "
     "conheça a plataforma ao vivo antes de decidir.",
     "i4mvzN_s46I", ("Agendar chamada de vídeo", AGENDAR_CHAMADA)),
    ("E se eu desistir?",
     "Em compra pela internet você tem 7 dias para se arrepender e pedir o dinheiro de volta, como "
     "manda o Código de Defesa do Consumidor. Sobre a mensalidade: no Básico ela é cobrada à "
     "parte, e só começa depois que a sua operação bater R$ 1.000 de lucro; a primeira vence 30 dias "
     "depois disso. No Intermediário e no Premium a mensalidade já está "
     "embutida no valor do plano, então não há cobrança mensal separada."),
]


# --- A dor central e as objeções (06/12/2026, dono): "a pessoa ter os produtos
# mais baratos do Brasil com preço de fábrica e não precisar se preocupar ou
# perder tempo com nada; nosso time faz tudo enquanto ela pode viver a vida". ---

DORES = [
    ("Não sabe por onde começar",
     "O que vender, como anunciar, como enviar? Aqui o caminho já está pronto: produtos separados por nicho e um passo a passo dentro do sistema."),
    ("Não tem tempo",
     "Anunciar, embalar, emitir nota e ir ao correio toma o dia inteiro. Aqui o nosso time faz tudo isso por você."),
    ("Não tem experiência",
     "Começar do zero é tentativa e erro. Aqui você começa com produtos que já vendem e anúncios feitos com as estratégias de quem vende todos os dias."),
    ("Paga caro porque não tem volume",
     "A fábrica só dá preço baixo para quem compra muito. Aqui você entra num grupo que já tem esse volume e paga preço de fábrica, mesmo vendendo 1 unidade."),
    ("Medo de empatar dinheiro em estoque",
     "Comprar lote e ficar com mercadoria parada assusta. Aqui você não compra estoque: só paga o custo do produto depois que vendeu."),
]

COMPARAR = [
    ("Preço do produto", "Preço de revenda", "Preço de fábrica"),
    ("Compra mínima", "Lotes grandes da fábrica", "1 unidade, só quando vende"),
    ("Dinheiro parado em estoque", "Sim", "Não"),
    ("O que vender", "Tentativa e erro", "Produtos validados por nicho"),
    ("Anúncios", "Horas por dia", "Sobem sozinhos, todos os dias"),
    ("Embalagem, nota e envio", "Por sua conta", "Com os nossos galpões"),
    ("Seu tempo", "O dia inteiro", "Acompanhar as vendas pelo celular"),
]

TIME_FAZ = [
    "Sobe os anúncios todos os dias, com título, fotos e descrição",
    "Guarda o estoque nos nossos galpões",
    "Embala cada pedido",
    "Emite a nota fiscal",
    "Envia direto para o seu cliente",
    "Atende você por dentro do sistema, com WhatsApp",
]

VOCE_FAZ = [
    "Escolher os produtos e a sua margem de lucro",
    "Pagar o custo de fábrica quando sair uma venda",
    "Receber o lucro na sua loja",
]

OBJECOES = [
    ("Quanto preciso ter?", "O valor do plano e cerca de R$ 2 mil de capital de giro. O marketplace libera o dinheiro em cerca de 10 dias depois da venda, então o giro roda várias vezes no mês."),
    ("Não tenho tempo.", "É justamente para isso: o trabalho do dia a dia é do nosso time. Você acompanha pelo celular."),
]


# --- Página inicial institucional (06/12/2026, dono: "por enquanto só a plataforma") ---
# Números ditos pelo dono (06/12/2026): total de todos os sistemas do grupo, não só a plataforma.
CIDADE = "Galpões em São Paulo"
NUMEROS = [
    ("+6.600", "lojas online"),
    ("+1.300", "produtos no catálogo"),
    ("+18 mil", "pacotes enviados por dia"),
    ("+300 mil", "anúncios ativos nos marketplaces"),
]
FALAR_EQUIPE = ("https://wa.me/5567991990850?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20quero%20saber%20mais"
                "%20sobre%20a%20Plataforma%20Pr%C3%B3.")

# Calculadora de giro (06/12/2026, dono): "com R$ 2 mil a pessoa consegue girar de R$ 7 a 8 mil
# por mês". Conferido com os pedidos de nov/2026 (106 sellers): giro mediano 4,3x, liberação ~10 dias.
GIRO_VEZES = (3.5, 4.0)
GIRO_OPCOES = (1000, 2000, 5000, 10000, 20000)
GIRO_MARGENS = (5, 10, 15, 20)  # dono, 06/12/2026: botões de margem; começa em 15%
GIRO_MARGEM_PADRAO = 10

# Vídeo com a história do Samuel ao lado do "Quem é o Samuel". Vazio = sem vídeo.
# 06/12/2026: o dono vai gravar um vídeo narrando a história (pandemia, fábrica, volume).
REELS_HISTORIA = ""

# --- Simulador de subida de anúncios (08/12/2026, dono) ------------------------
# Produtos reais do catálogo do Sistema Pró (nome, foto e peso). O custo real NÃO fica aqui (o repositório é
# público): o simulador usa SIMULADOR_CUSTO_EXEMPLO, lá embaixo.
MIDIA_SISTEMA = "https://nfe.intermediacaologistica.com.br/midia/site/"  # foto do produto ativo, sem login
DESCONTO_NOVO = 20  # %
SIMULADOR_MARGEM_PADRAO = 30
SIMULADOR = [
    {"id": "bateria", "nome": "Capa Isolante para Bateria Automotiva", "peso": 0.99,
     "fotos": ["a132414b-6bc4-4a8d-8350-56d97e1b7680", "19b4e6b4-d9ae-41fb-a05a-5b9e63b80de1",
               "157e1abe-c51e-4a9c-b6d2-c24b72624e4c"],
     "variacoes": "45 AH e 60 AH",
     # Grade (Catálogo com variação): nome da variação e a foto dela no sistema.
     "grade": [["45 AH", "157e1abe-c51e-4a9c-b6d2-c24b72624e4c"], ["60 AH", "19b4e6b4-d9ae-41fb-a05a-5b9e63b80de1"]],
     "titulos": [
         "Capa Isolante para Bateria Automotiva Proteção Térmica Universal 45Ah 60Ah",
         "Capa Térmica para Bateria de Carro Isolante Protege do Calor do Motor",
         "Protetor Térmico de Bateria Automotiva Capa Isolante Universal",
         "Capa de Bateria Carro Isolamento Térmico Aumenta a Vida Útil 45Ah 60Ah",
         "Kit Capa Isolante Bateria Automotiva Proteção Térmica Resistente",
     ],
     "pontos": ["Protege a bateria do calor do motor", "Ajuda a aumentar a vida útil da bateria",
                "Modelos para baterias de 45 AH e 60 AH", "Material isolante resistente",
                "Encaixe universal, instala em minutos"]},
    # 08/12/2026 (dono): no lugar da sapateira, o kit de 3 pós compactos.
    {"id": "po3", "nome": "Kit 3 Pó Compacto Pêssego Isis Makeup", "peso": 0.2,
     "fotos": ["5677bcb9-330b-4c69-9466-677a4fdce5d5"],
     "variacoes": "",
     "titulos": [
         "Kit 3 Pó Compacto Pêssego Isis Makeup Acabamento Natural",
         "Kit com 3 Pós Compactos Pêssego Maquiagem Matte Isis Makeup",
         "Pó Compacto Pêssego Kit 3 Unidades Isis Makeup Pele Uniforme",
         "Kit 3 Pó Facial Compacto Pêssego Acabamento Aveludado",
         "Pó Compacto Isis Makeup Pêssego Kit Revenda 3 Unidades",
     ],
     "pontos": ["3 pós compactos na cor pêssego", "Acabamento natural e aveludado",
                "Ajuda a controlar o brilho da pele", "Estojo com espelho, cabe na bolsa",
                "Ótimo para uso diário ou para revender"]},
    {"id": "garrafa800", "nome": "Garrafa Térmica Inox 800 ml Quente e Frio", "peso": 0.6,
     "fotos": ["d4a46778-a742-4d46-9f63-00c3d6811dae", "aeb7ff1a-2361-412e-ac01-c7defbfcd3a2"],
     "variacoes": "Bege, Vermelha, Preta e Rosa",
     "grade": [["Bege", "d4a46778-a742-4d46-9f63-00c3d6811dae"], ["Vermelha", "aeb7ff1a-2361-412e-ac01-c7defbfcd3a2"],
               ["Preta", "d4a46778-a742-4d46-9f63-00c3d6811dae"], ["Rosa", "d4a46778-a742-4d46-9f63-00c3d6811dae"]],
     "titulos": [
         "Garrafa Térmica Inox 800ml Quente e Frio Isolamento Térmico",
         "Garrafa Térmica 800ml Aço Inox Conserva Bebidas Quentes e Geladas",
         "Garrafinha Térmica de Inox 800ml para Café Água e Chá",
         "Garrafa Térmica Inox 800 ml Parede Dupla Várias Cores",
         "Garrafa de Água Térmica 800ml Inox Academia Trabalho Escola",
     ],
     "pontos": ["Mantém quente e gelado por horas", "Aço inox com parede dupla",
                "800 ml: cabe o dia todo", "Cores bege, vermelha, preta e rosa",
                "Tampa que não vaza"]},
    {"id": "garrafaled", "nome": "Garrafa Térmica Inox 500 ml com Termômetro LED", "peso": 0.463,
     "fotos": ["5ac43772-a5b9-47dd-bd19-b1b7726b5e4c"],
     "variacoes": "",
     "titulos": [
         "Garrafa Térmica Inox 500ml com Termômetro LED na Tampa",
         "Garrafinha Térmica Inteligente 500ml Mostra a Temperatura LED",
         "Garrafa Térmica com Display de Temperatura 500ml Aço Inox",
         "Garrafa Inox 500ml Termômetro Digital LED Quente e Frio",
         "Squeeze Térmico Inox 500ml com Sensor de Temperatura LED",
     ],
     "pontos": ["Toque na tampa e veja a temperatura", "Aço inox com isolamento a vácuo",
                "500 ml, cabe na bolsa e na mochila", "Mantém quente e gelado",
                "Ótima ideia de presente"]},
    {"id": "kit", "nome": "Kit Chaleira Elétrica Inox + Garrafa Térmica 500 ml com 2 Xícaras", "peso": 0.845,
     "fotos": ["46e5e925-2073-4d11-b7ad-fc6aa5cd00f1"],
     "variacoes": "",
     "titulos": [
         "Kit Chaleira Elétrica Inox + Garrafa Térmica 500ml com 2 Xícaras",
         "Chaleira Elétrica Inox com Garrafa Térmica e 2 Xícaras Kit Café e Chá",
         "Kit Café da Manhã Chaleira Elétrica + Garrafa Térmica + 2 Xícaras Inox",
         "Kit Presente Chaleira Elétrica Inox e Garrafa Térmica com Xícaras",
         "Chaleira Elétrica Aço Inox + Garrafinha Térmica 500ml 2 Copos",
     ],
     "pontos": ["Chaleira elétrica de aço inox", "Garrafa térmica de 500 ml",
                "2 xícaras térmicas inclusas", "Ferve a água em poucos minutos",
                "Kit pronto para presente"]},
]

# Vitrine do simulador (08/12/2026, dono: "uns 40 produtos ... só é possível testar esses 5").
# Produtos reais do catálogo (foto do sistema), SEM preço: o valor é só para usuários.
SIMULADOR_VITRINE = [
    ('ad8d063a-db8d-4643-8003-dfbeec6c71b4', 'Caixa Organizadora de Roupas Dobrável em Nylon com Alça'),
    ('57ac213f-5a4c-480b-9736-605494239342', 'Necessaire Transparente com Alça'),
    ('334bcbf2-5927-4509-85c7-00f34888d68f', 'Fone de Ouvido Estéreo com Microfone P2'),
    ('0af3fee8-53bd-4a37-8458-f04ac78219dd', 'Carregador Turbo 4.1A com Duas Entradas USB'),
    ('bd155b72-b1d1-4f32-9eb1-26f64e456e3a', 'Escova Massageadora de Silicone'),
    ('b2e8f9e2-795e-4cc7-90c6-942bb83abc53', 'Kit 2 Peças Massageador Facial Roller + Gua Sha'),
    ('4780b474-be2a-4f61-9d0e-61efddaaef58', 'Kit 3 Potes Herméticos para Micro-ondas 1,5 L'),
    ('8426311a-13c6-4c22-b5e5-d1093214808c', 'Panela de Micro-ondas 1,5 L com Tampa Hermética'),
    ('cdefb01c-a0eb-4c80-8f7f-5c602807cfa9', 'Amolador de Facas Sharpener'),
    ('c73425b8-92ff-4384-9059-898f9bdc1988', 'Roupinha para Pet Estampas Sortidas'),
    ('bfabb4bd-0106-4d50-8454-511abe541bcc', "Body Splash Who's My Crush 200 ml"),
    ('2f5e4a49-7754-4017-9e47-61c8666c395f', 'Body Splash Super Poderes Feminino 200 ml'),
    ('a7e287d2-7240-4bd0-a62b-c2b06bc89067', 'Kit Perfume na Bolsa: Body Splash + Frasco Spray'),
    ('181b838b-c33f-4fdb-8c0e-465a09451c19', 'Porta-Moedas de Pelúcia Cartoon'),
    ('24d2c4a4-d9b1-4194-8c25-fb4bd74883ae', 'Kit Infantil: Óculos, Colar e 2 Laços'),
    ('fbf111ca-aeaf-4b46-9f8b-2dedf5e2c379', 'Kit 4 Potes Rosa Multiuso para Cozinha'),
    ('a2b1f27d-8688-4ff0-85ef-ea1957aa1ad0', 'Kit de Utensílios de Cozinha 19 Peças com Suporte'),
    ('1c3890bd-ad62-4de6-82c3-d6303f876a8f', 'Esmalte em Gel Soak Off UV/LED'),
    ('d38c81e5-399a-48bf-b5be-aeca4bb14a91', 'Kit Academia com Garrafa Térmica e Nécessaire'),
    ('c93eb0e2-7de8-4bbe-8678-f196826b8bcf', 'Óleo Lubrificante Multiuso'),
    ('56159ca6-97bd-4357-969b-393972b0218d', 'Escova de Fitagem para Cabelos'),
    ('790b73a2-b99b-468f-9af5-e4ef778f509d', 'Faixa de Bebê Cores Sortidas'),
    ('2dd73801-a20b-4481-b5df-be5b060611fe', 'Touca de Cetim para Cabelo'),
    ('b90c0d9f-647a-4579-982a-2a5b4b9d77d1', 'Touca de Cetim Dupla Face Sortida'),
    ('43bd2cc8-9a1c-4462-a3ba-b2e286b7f033', 'Kit Capilar Máscara + Shampoo + Condicionador'),
    ('6b2f6699-98cc-47b2-8dfd-2a783e437d56', 'Shampoo Anticaspa Mentolado 250 ml'),
    ('adb2ff03-6c77-4c7a-a2e6-8146666d8d0d', 'Deo Colônia Masculina 100 ml'),
    ('2bcbbeba-bd87-40b7-baf6-a6a2167b950c', 'Perfume Capilar Hair Splash 120 ml'),
    ('e935af0d-6024-401f-b4cb-b0d0ef596cfc', 'Esponja de Maquiagem Cores Sortidas'),
    ('d9cd12dc-5710-4c72-9822-be2bb2601ebb', 'Kit Escovas Mágicas para Cabelos'),
    ('84068e80-c657-43da-bcf0-bdba498dcefe', 'Scrunchie Laçarote de Cetim'),
    ('0f46e6f4-6c05-454e-a59a-a8df1d6d41ab', 'Lip Oil Candy Pitaya'),
    ('5d98d72a-8e6a-4efb-8a08-830b20a8afcf', 'Caneta Marcadora Ponta Dupla 24 Cores'),
    ('ce292da1-543f-4a0d-bf85-d132223ff607', 'Lápis Delineador Metálico'),
    ('96a9f85b-fac3-4ead-9b3d-210a92788c48', 'Kit 12 Toucas de Cetim Pretas'),
]

# 08/12/2026 (dono): o site NÃO mostra o custo real (concorrente copiaria). O simulador usa estes
# custos ilustrativos, arredondados. O custo real fica só no sistema.
SIMULADOR_CUSTO_EXEMPLO = {"bateria": 25.00, "po3": 9.00, "garrafa800": 17.00, "garrafaled": 12.00, "kit": 50.00}


# --- Livro "Do Zero ao Improvável" (12/12/2026) --------------------------------
# Checkout próprio, só Pix; o livro chega por e-mail (PDF + EPUB).
LIVRO_CHECKOUT = "https://dash.intermediacaologistica.com.br/chekut/c/livro-do-zero-ao-improvavel"
LIVRO_PRECO = "49,99"
