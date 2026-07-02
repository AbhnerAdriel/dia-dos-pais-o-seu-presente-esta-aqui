# Dia dos Pais - O seu presente está aqui

Aplicação front-end de página única, pronta para deploy na Vercel, exibindo um vídeo MP4 como background principal da tela.

## Comportamento

- Vídeo em tela cheia, sem controles visíveis.
- Reprodução automática com som ativado.
- Reprodução uma única vez.
- Ao terminar, o vídeo permanece visualmente no último frame.
- Mobile first: no celular, o vídeo ocupa a tela como background.
- Em notebooks e computadores, o vídeo mantém a proporção vertical original e é exibido inteiro, com preenchimento lateral compatível com a estética do vídeo.
- Placeholder visual compatível com o vídeo enquanto o arquivo carrega.

> Observação técnica: o código tenta iniciar o vídeo automaticamente com som, sem botão e sem controles. Alguns navegadores podem bloquear autoplay com áudio por política de segurança, principalmente no primeiro acesso ao domínio. O projeto não exibe fallback visual, conforme solicitado.

## Como rodar localmente

```bash
npm install
npm run dev
```

## Como gerar build

```bash
npm run build
```

## Configuração na Vercel

```txt
Build Command: npm run build
Output Directory: dist
```

## Estrutura

```txt
dia-dos-pais-o-seu-presente-esta-aqui/
├── public/
│   ├── images/
│   │   └── video-poster.jpg
│   └── videos/
│       └── dia-dos-pais.mp4
├── src/
│   ├── main.js
│   └── styles.css
├── index.html
├── package.json
├── vercel.json
└── README.md
```
