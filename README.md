# Neste Dia

Almanaque histórico “Neste Dia” construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **Wikimedia REST API – On This Day** da Wikipédia em português (pública e sem chave de API).

![Captura de tela do almanaque Neste Dia](docs/screenshot.png)

## Funcionalidades

- **Data escolhida** por seletores de dia e mês, botões de dia anterior/próximo (circulando o ano, com 29 de fevereiro) e atalho “Hoje”.
- **Abas por categoria**: destaques, eventos, nascimentos, falecimentos e feriados/datas, com contadores.
- **Linha do tempo** vertical reunindo eventos, nascimentos e falecimentos.
- **Busca** nos registros por texto, ano ou página relacionada (ignora acentos).
- **Ordenação cronológica** (mais antigos ou mais recentes primeiro).
- **Cartões** com ano, século, texto, miniatura e links para os artigos da Wikipédia.
- **Eventos salvos** no `localStorage`, com aba própria e opção de limpar.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.

## API utilizada

- `https://pt.wikipedia.org/api/rest_v1/feed/onthisday/all/{MM}/{DD}`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (DatePicker, EntryCard, StatePanel)
├── composables/ (useLocalStorage, useSavedEntries)
├── services/ (onThisDayApi)
├── types/ (history)
├── utils/ (history: calendário, busca, ordenação, rótulos)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
