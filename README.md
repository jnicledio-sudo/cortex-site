# Site da Córtex

Site estático (HTML, CSS e JavaScript), sem frameworks e sem dependências. Fontes alojadas no próprio site, sem cookies, sem análise de visitas e sem pedidos a terceiros.

## 1. Preencher os dados (obrigatório)

Abre `site.config.json` e troca os valores de exemplo:

| Campo | O que pôr |
|---|---|
| `siteUrl` | Deixa vazio enquanto usares o endereço gratuito da Vercel: o build usa o endereço do projeto sozinho. Quando tiveres domínio próprio, escreve-o aqui com https. Ex.: `https://cortex.pt` |
| `email` e `whatsapp` | Já preenchidos. O WhatsApp é só dígitos, com indicativo |
| `legalName` e `taxId` | Vazios por agora. Preenche com o nome legal e o NUIT quando os tiveres. Enquanto estiverem vazios, as páginas legais mostram só "Niclédio" e a marca Córtex |
| `address` | Cidade e país, por agora |
| `law` | A lei aplicável. Confirma com um advogado |
| `admitaUrl` e `fashionUrl` | Os links dos projetos mostrados em "Trabalho". Para acrescentar um projeto novo, copia um bloco `<article class="pj">` em `src/index.html` |

Corre `npm run build`. O script avisa se ainda houver valores de exemplo.

## 2. Testar no computador

```
npm run dev
```
Abre o endereço que aparecer. Este servidor local não aplica os cabeçalhos de segurança do `vercel.json`. Para os testar como na produção, usa `npx vercel dev`.

## 3. Pôr no GitHub e na Vercel

1. Cria um repositório no GitHub e envia o projeto (`git init`, `git add .`, `git commit`, `git push`). A pasta `dist/` não vai, porque está no `.gitignore`.
2. Na Vercel: Add New, Project, escolhe o repositório. O `vercel.json` já define o comando de build e a pasta de saída. Não precisas de mudar nada e podes deixar o Framework em "Other".
3. Sem domínio próprio, a Vercel dá-te um endereço `nome-do-projeto.vercel.app`. O nome é o que escolheres ao criar o projeto, por isso escolhe um curto e parecido com a marca. O site usa esse endereço sozinho nos dados de SEO (canónico, sitemap, imagem de partilha). Não precisas de mexer em nada.
4. Quando comprares um domínio: em Settings, Domains, adiciona-o e segue as instruções de DNS. Depois escreve-o em `siteUrl` no `site.config.json` e faz push. O HTTPS é automático.

## 4. Pôr no Google

1. Abre o Google Search Console e adiciona o site. Com o endereço `.vercel.app`, usa "Prefixo do URL" e valida com o ficheiro HTML ou a etiqueta meta que o Google indicar.
2. Em Sitemaps, submete `https://O-TEU-DOMINIO/sitemap.xml`.
3. Em Inspeção de URL, pede a indexação da página inicial.
4. Repete no Bing Webmaster Tools (importa direto do Google Search Console).
5. O Google indexa endereços `.vercel.app`, mas um domínio próprio inspira mais confiança e é mais fácil de guardar na memória. Quando o comprares, os endereços antigos devem redirecionar para o novo. Dá-lhe tempo. Um site novo demora dias a semanas a aparecer, e "Córtex" é um nome muito comum, por isso procurar só o nome pode não te mostrar logo. Testa com "Córtex websites Maputo".

Ajudam muito: ter o site ligado a perfis reais (LinkedIn, Instagram) que apontem para ele, e pedir a clientes que o mencionem. Se tiveres escritório, cria um perfil no Google Business Profile.

## 5. Verificar depois de publicar

- Cabeçalhos de segurança: securityheaders.com (objetivo A ou A+).
- Velocidade e acessibilidade: PageSpeed Insights (pagespeed.web.dev).
- Dados estruturados: search.google.com/test/rich-results.
- Partilha em redes: cola o link no WhatsApp e no LinkedIn para veres a imagem de pré-visualização. Se mudares a imagem `og-image.png`, as redes guardam a antiga em cache durante algum tempo.

## O que está incluído

- SEO: título e descrição por página, URL canónico, `hreflang`, Open Graph e Twitter Cards, dados estruturados JSON-LD (ProfessionalService e WebSite), `sitemap.xml` e `robots.txt` gerados no build.
- Segurança: Content-Security-Policy restritiva (só recursos do próprio site, sem scripts nem estilos inline), HSTS, `X-Content-Type-Options`, `X-Frame-Options` e `frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, COOP e CORP, ligações externas com `noopener noreferrer`, `/.well-known/security.txt`.
- Privacidade: sem cookies, sem Google Fonts (as fontes estão no projeto), sem análise de visitas. Por isso não precisa de banner de cookies.
- Páginas legais: `/privacidade` e `/aviso-legal`, preenchidas com os dados do `site.config.json`.
- Ícones: favicon SVG que muda no modo escuro, `favicon.ico`, ícone Apple, ícones 192 e 512 e versão maskable, `manifest.webmanifest`.
- Acessibilidade: ligação para saltar para o conteúdo, estrutura de títulos, foco visível, contraste verificado, menu móvel por teclado, carrossel com botão de pausa, slides inativos fora da navegação, respeito por `prefers-reduced-motion` e modo escuro automático.
- Desempenho: sem frameworks, fontes pré-carregadas, imagens em WebP com dimensões declaradas, CSS e JS com versão no URL e cache longa.

## Antes de publicar, três avisos

1. **As páginas legais são um modelo, não aconselhamento jurídico.** Confirma o texto com um advogado, sobretudo se tens clientes na União Europeia (RGPD) e em Moçambique. Se a Córtex ainda não for uma empresa registada, escreve o teu nome como titular.
2. **Se acrescentares análise de visitas, formulários, mapas ou vídeos de terceiros**, o site passa a tratar mais dados. Atualiza a política de privacidade e, se houver cookies não essenciais, pede consentimento antes de os carregar. Terás também de ajustar a Content-Security-Policy no `vercel.json`.
3. **Os projetos em "Trabalho"** (Admita e Fashion) aparecem publicamente. Confirma que os podes mostrar e que os textos dizem a verdade sobre o que fizeste em cada um.

## Mudar o conteúdo

Os textos estão em `src/index.html`. Os estilos em `src/assets/css/styles.css`. Depois de mudar, corre `npm run build` ou faz push: a Vercel faz o build sozinha.

As fontes (Sora, Inter e Instrument Serif) usam a SIL Open Font License. As licenças estão em `FONT-LICENSES/`.
