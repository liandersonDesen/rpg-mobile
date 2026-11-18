# Cinzas de Eldrhaven — Mobile

Aplicativo mobile em **React Native + Expo**, preparado para abrir no Expo Go. Esta pasta contém somente a versão mobile; a versão Web não está incluída.

## Requisitos

- Node.js 20 ou superior
- Expo Go compatível com Expo SDK 54

## Executar

```bash
npm install
npx expo start
```

Leia o QR Code com o Expo Go. Se o celular e o computador não conseguirem se encontrar na rede local:

```bash
npx expo start --tunnel
```

## Configuração da API

Por padrão, o app utiliza `https://rpg-medieval-0u11.onrender.com`. Para apontar para outro servidor, crie um arquivo `.env` baseado em `.env.example` e configure `EXPO_PUBLIC_API_URL`.

## Estrutura

```text
mobile/
├── App.tsx                     # Inicialização, sessão e fluxo entre telas
├── app.json                    # Configuração Expo
├── assets/
│   ├── background/             # Fundos de autenticação
│   ├── characters/             # Sprites das classes
│   ├── enemies/                # Sprites dos inimigos
│   ├── maps/                   # Mapas das três fases
│   └── npcs/                   # Retratos dos NPCs
└── src/
    ├── api.ts                  # Cliente HTTP, token e tratamento de erros
    ├── services.ts             # Serviços de autenticação, personagens e batalha
    ├── niveis.ts               # Caminhos, gatilhos e dados das fases
    ├── types.ts                # Tipos da API e do jogo
    ├── assets.ts               # Catálogo de imagens locais
    ├── theme.ts                # Tema e estilos compartilhados
    ├── components/
    │   ├── ui.tsx              # Botões, painéis, campos e indicador de carga
    │   ├── DirectionalControl.tsx # Controle direcional com toque contínuo
    │   └── StatusHUD.tsx       # HUD de vida, mana e poções
    └── screens/
        ├── AuthScreen.tsx      # Login e cadastro
        ├── CharacterScreen.tsx # Seleção, criação e descanso
        ├── GameScreen.tsx      # Exploração, mapas, diálogos e gatilhos
        └── BattleScreen.tsx    # Combate, ações e magias
```

## Funcionalidades incluídas

- Login e cadastro com persistência segura da sessão no armazenamento local do app.
- Listagem, criação, seleção, descanso e recuperação de personagens.
- Mapas originais das fases 1, 2 e 3 e sprites do projeto.
- Movimentação por controles direcionais na tela e validação de caminhos permitidos.
- Gatilhos de combate, diálogos e transição entre fases.
- Batalhas sincronizadas com a API: ataque, poção, magia, fuga e retomada de batalha em andamento.

## Observações

A API é compartilhada com a versão Web. A posição do personagem e os gatilhos concluídos são mantidos em memória durante a sessão do app; a API atual não oferece persistência desses dados de exploração entre plataformas.

O código-fonte foi separado em telas, componentes, serviços, tipos, tema e catálogo de assets. A sintaxe TS/TSX foi verificada. A instalação das dependências e a execução em dispositivo Expo Go ainda precisam ser validadas no ambiente do usuário.
