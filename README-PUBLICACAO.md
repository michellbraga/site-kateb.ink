# Kate Ink Tattoo — site oficial

Site estático (HTML + CSS + JS puro, sem build e sem bibliotecas). Basta enviar a pasta `site/` para qualquer hospedagem.

## Estrutura
- `site/index.html` — página única com todas as seções (Início, Estilos, Portfólio, Sobre, Como agendar, Avaliações, Contato, CTA final).
- `site/assets/css/styles.css`, `assets/js/main.js` (abertura, scroll, galeria, lightbox), `assets/js/sprites.js` (sprites pixel art originais).
- `site/assets/images/…` fotos em WebP (480/900/1500 px) · `assets/videos/` vídeo de abertura (1,4 MB) · `assets/fonts/` Anton e DM Sans.
- `originais/` — arquivos originais, sem alteração (não precisam ir para o servidor).
- `MAPA-DE-MIDIAS.md` — qual arquivo foi para qual seção.

## Como trocar/adicionar fotos
Coloque a foto em `assets/images/portfolio/<estilo>/` (WebP) e copie um bloco `<li class="work">` em `index.html`, ajustando `data-cats` (geek, blackwork, pixel, delicadas, color), `data-w`/`data-h` (largura/altura) e o texto. A galeria se reorganiza sozinha.

## Publicação e Google Search Console (depende do proprietário)
1. Escolha o domínio e hospede a pasta `site/` (Vercel, Netlify, Cloudflare Pages ou hospedagem cPanel).
2. Rode `python3 definir-dominio.py https://www.SEUDOMINIO.com.br` (dentro de `site/`). Isso ajusta canonical, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml`. Enquanto isso não for feito, o site usa o domínio provisório `SEU-DOMINIO.com.br`.
3. Ative HTTPS e o redirecionamento www ↔ sem www (automático em Vercel/Netlify/Cloudflare; em Apache use o `.htaccess`).
4. No Google Search Console, adicione a propriedade, verifique a titularidade (DNS ou arquivo HTML), envie `https://SEUDOMINIO/sitemap.xml` e peça a indexação da página inicial.
5. Teste em https://search.google.com/test/rich-results (JSON-LD `TattooParlor`) e no PageSpeed Insights.
O site **ainda não está cadastrado nem indexado** no Google; não há garantia de posição.

## Pendências / decisões para confirmar
- **Horário de funcionamento**: a informação "aberto 24 horas" não foi confirmada, então **não aparece** no site nem nos dados estruturados.
- **Logotipo**: nenhum arquivo de logo foi enviado; o cabeçalho usa um logotipo tipográfico "KATE INK TATTOO" com coração pixel. Para usar o logo oficial, troque o bloco `.logo` em `index.html`.
- **Avaliações**: exibe os 3 comentários fornecidos e "15 avaliações no Google" (sem nota/estrelas). O botão "Ver avaliações" abre uma busca no Google por "Kate Ink Tattoo Manaus", pois o link do perfil não foi enviado — troque pelo link real quando tiver.
- **Legendas das tattoos**: personagens citados (Kakashi, Inosuke, Samus, Mega Man, Link, Anubis) foram identificados pelas imagens; confira e ajuste se necessário.
- Não foram enviados vídeos de bastidores/trabalhos nem o PDF de referência do Instagram mencionado no prompt.
- Fonte pixel (Silkscreen) é carregada do Google Fonts apenas em rótulos pequenos; se offline, cai para fonte monoespaçada.

## Desempenho e acessibilidade
Animações só com `transform`/`opacity`; imagens WebP responsivas com lazy loading; efeitos reduzidos em celular; `prefers-reduced-motion` desliga abertura e animações; abertura tem botão "Pular", fallback se o vídeo falhar e nunca bloqueia o conteúdo; foco visível, navegação por teclado e lightbox acessível (setas, Esc).
