# Bomber Rush

<p align="center">
  <img src="public/icon.svg" alt="Bomber Rush" width="96" height="96" />
</p>

Jogo arcade em grade no estilo bomberman: bombas, inimigos e **20 fases**. Interface em português (com opção de idioma), ranking online via Firebase e PWA para instalar no celular ou desktop.

**Jogar no navegador:** [bomber-rush.web.app](https://bomber-rush.web.app/)

## Requisitos

- [Node.js](https://nodejs.org/) 18 ou superior (recomendado LTS)

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar no terminal (geralmente `http://localhost:5173`).

### Firebase (ranking)

O placar usa Firestore. Para o ranking funcionar localmente:

1. Copie `.env.example` para `.env`
2. Preencha as variáveis `VITE_FIREBASE_*` com os dados do projeto no [Console do Firebase](https://console.firebase.google.com/)

Sem o `.env`, o jogo roda; só o ranking pode ficar indisponível.

## Scripts

| Comando        | Descrição                    |
| -------------- | ---------------------------- |
| `npm run dev`  | Servidor de desenvolvimento  |
| `npm run build`| Build de produção em `dist/` |
| `npm run preview` | Testa o build localmente  |
