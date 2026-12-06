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
    "galpao": "whatsapp-image-2025-04-15-at-17.12.52-Yyv9Zg0jB3iopLp9.jpeg",
    "capa-plataforma": "imagem-do-chatgpt-30-de-set.-de-2026-04_43_29-UwMaL3qD2NcnXIlP.png",
    "capa-atravessador": "logo-marca-top-bWfP9l1tjpyOW7gw.jpg",
    "samuel-aguia": "foto-samuel-e-aguia-aq2o3nvx1etqyowg-AR0MkpOLZ7SGgRXj.webp",
    "dropshipping": "img_02_dropshipping-na-pratica-dWxBREZpXVHbOQeG.png",
    "para-voce-1": "neon-resultados-1-mp4prvv5q1twdgln-ybn9qg2ynohwx22v-AoPq5apNW9sOLkep.webp",
    "para-voce-2": "foto-site-2-agb489kjamfjrxrx-AR0MrOoRG7SkGp9W.png",
    "para-voce-3": "foto55-m5KL1aVMX5IVPeLb.webp",
    "suporte": "whatsap-AVL1rllRBrCBoOP0.png",
}

# --- Links fixos ------------------------------------------------------------
SUPORTE_CLIENTE = "https://wa.me/5511913464543?text=sou%20cliente%20e%20preciso%20de%20suporte!%0A"
SUPORTE_DUVIDAS = ("https://wa.me/5567991990850?text=Ol%C3%A1!%20Estou%20na%20p%C3%A1gina%20de%20pagamento"
                   "%20da%20Atravessador%20Pro%20e%20fiquei%20com%20uma%20d%C3%BAvida%20antes%20de%20finalizar."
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

VIDEOS = {"apresentacao": "lhZfj2pfwfc", "como-funciona": "na-0OIcCbGc", "live": "4nkPXDtYm40"}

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
# acrescente um item. destino: "plataforma" (a página da rede) ou o nome de um link acima.
CAMINHOS = [
    {"titulo": "Quero ter uma loja online que vende",
     "texto": "Venda nos marketplaces com produtos direto da fábrica. Estoque, embalagem, nota fiscal e envio ficam com a nossa equipe.",
     "botao": "Conhecer a plataforma", "destino": "plataforma", "destaque": True},
    {"titulo": "Já tenho empresa e quero crescer",
     "texto": "Ambiente fechado de empresários que faturam de R$ 10 mil a R$ 200 mil por mês, com a atuação direta do Samuel.",
     "botao": "Conhecer a Comunidade Pro", "destino": "COMUNIDADE"},
    {"titulo": "Network e eventos",
     "texto": "Grupos de network e eventos entre empresários. Entre no grupo de informações e fique sabendo das próximas datas.",
     "botao": "Entrar no grupo", "destino": "GRUPO"},
]

# --- Homes --------------------------------------------------------------
# origem: o que vai em utm_source quando a pessoa chega sem etiqueta.
HOMES = [
    {"caminho": "", "origem": "", "plataforma": "atravessadorproadesao30percentdedesconto"},
    {"caminho": "instagram", "origem": "instagram", "plataforma": "plataforma-pro-instagram"},
    {"caminho": "tiktok", "origem": "tiktok", "plataforma": "plataforma-pro-tiktok"},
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
        "basico": "1.497,00", "mensal": "97,00",
        "intermediario": "3.997,00",
        "premium": "9.997,00",
        "marketplaces_intermediario": "Conta em 2 marketplaces, à sua escolha: Shopee, Mercado Livre, SHEIN ou TikTok Shop",
        "full_ml": True,
    },
    "30off": {
        "marca": "ATRAVESSADOR PRO",
        "capa": "capa-atravessador",
        "basico": "997,00", "mensal": "97,00",
        "intermediario": "2.997,00",
        "premium": "6.997,00",
        "marketplaces_intermediario": "Conta em 3 marketplaces: Shopee, Mercado Livre e SHEIN",
        "full_ml": False,
    },
}

PLATAFORMAS = [
    # caminho, oferta, rede (utm_source padrão), formulário do CRM, mudanças
    {"caminho": "plataforma-pro-instagram", "oferta": "cheia", "origem": "instagram",
     "form": "aplicacao-plataforma-pro-3-instagram"},
    {"caminho": "plataforma-pro-instagram-30off", "oferta": "30off", "origem": "instagram",
     "form": "aplicacao-plataforma-pro-3-instagram-30off"},
    {"caminho": "plataforma-pro-tiktok", "oferta": "cheia", "origem": "tiktok",
     "form": "aplicacao-plataforma-pro-3-tiktok"},
    {"caminho": "plataforma-pro-tiktok-30off", "oferta": "30off", "origem": "tiktok",
     "form": "aplicacao-plataforma-pro-3-tiktok-30off"},
    {"caminho": "plataforma-pro-youtube", "oferta": "cheia", "origem": "youtube",
     "form": "aplicacao-plataforma-pro-3-youtube"},
    {"caminho": "plataforma-pro-youtube-30off", "oferta": "30off", "origem": "youtube",
     "form": "aplicacao-plataforma-pro-3-youtube-30off"},
    # Sem rede: a da home principal (mensalidade de R$ 197 no site antigo).
    {"caminho": "atravessadorproadesao30percentdedesconto", "oferta": "cheia", "origem": "",
     "form": "aplicacao-plataforma-pro-3", "mensal": "197,00"},
    {"caminho": "plataformaprodesconto30percent", "oferta": "30off", "origem": "",
     "form": "aplicacao-plataforma-pro-3-30off", "marca": "PLATAFORMA PRÓ"},
]

# Endereços antigos que deixam de existir: vão para a página nova mais parecida.
REDIRECIONAR = {
    "inicio-copy": "", "inicio-copy1": "", "inicio-2026": "", "about": "", "page": "",
    "transforme-sua-vida-e-negcios-com-nosso-hub-oficial": "", "outros-produtos": "",
    "atravessador-pro": "atravessadorproadesao30percentdedesconto",
    "atravessadorpro1": "atravessadorproadesao30percentdedesconto",
    "atravessador-pro-30percent": "plataformaprodesconto30percent",
    "atravessadorproadesao30percentdedesconto-copy": "atravessadorproadesao30percentdedesconto",
    "atravessadorproadesao30percentdedescyt": "plataforma-pro-youtube-30off",
    "copy": "atravessadorproadesao30percentdedesconto",
}
