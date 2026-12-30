# Juliana Lima — Nail Designer (PWA Agenda & Caixa Real)

Aplicativo **PWA instalável no Android, iOS e Desktop** construído em **React + Vite + Tailwind CSS + Firebase + vite-plugin-pwa**, com design system **Liquid Glass** exportado do Google Stitch e tabela oficial de serviços editável.

## Funcionalidades

- **PWA instalável (Android & iOS):** Service Worker automático (`vite-plugin-pwa`), ícones PNG nativos (`apple-touch-icon.png` 180×180 + `pwa-192x192` + `pwa-512x512` + `maskable`), tela cheia (`standalone`) e guia de instalação em **Ajustes**.
- **Agenda e Faturamento:** controle de horários por dia/semana/futuros, confirmação rápida, WhatsApp, alerta de conflito e conversão em 1 clique (**Concluir e faturar**).
- **Caixa Real vs. Competência:** alternância entre *Data que entrou* e *Data do atendimento*, **Fita de Pulso do Caixa** (Pix, Crédito, Débito, Dinheiro) e exportação CSV.
- **Serviços e Preços editáveis:** tabela oficial pré-carregada com suporte a preço **fixo**, **por unha** (seletor `- 1 +` no agendamento) e **sob consulta**, além de edição inline em **Ajustes**.
- **Segurança Financeira:** Firebase Auth + Firestore (`firestore.rules`), Modo Privacidade (`R$ ••••`), PIN criptografado (SHA-256) e auto-bloqueio por inatividade.

## Como rodar no GitHub Codespaces ou localmente

```bash
npm install
cp .env.example .env
npm run dev
```

Sem preencher o `.env`, o app inicia normalmente em **Modo Local** (`localStorage`).

## Publicação (obrigatório HTTPS para instalar PWA no Android e iOS)

1. Importe este repositório na **Vercel** (ou **Netlify**).
2. Configure as variáveis `VITE_FIREBASE_*` nas configurações do projeto (se for usar nuvem) e publique `firestore.rules` no Firebase Console.
3. Abra o link HTTPS gerado no **Chrome (Android)** ou **Safari (iOS)** e instale na tela inicial.
