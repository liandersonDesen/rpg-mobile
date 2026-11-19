
import type { Classe } from '../types';

// Fundos
export const BG = require('../../assets/background/fundo_cinzas.jpg');
export const BG_ELDRHAVEN = require('../../assets/background/fundo_eldorhaven.jpg');

// Mapas
export const MAPS: Record<number, any> = {
  1: require('../../assets/mapas/fase1_floresta.png'),
  2: require('../../assets/mapas/fase2_inverno.png'),
  3: require('../../assets/mapas/fase3_magmaticas.png'),
};

// Sprites utilizados no mapa
export const SPRITES: Record<Classe, any> = {
  guerreiro: require('../../assets/avatar/mapa/Knight.png'),
  mago: require('../../assets/avatar/mapa/Mage.png'),
  ladino: require('../../assets/avatar/mapa/Thief.png'),
};

// Imagens utilizadas nas batalhas
export const FIGHTERS: Record<string, any> = {
  guerreiro: require('../../assets/avatar/batalha/personagens/guerreiro.png'),
  mago: require('../../assets/avatar/batalha/personagens/mago.png'),
  ladino: require('../../assets/avatar/batalha/personagens/ladino.png'),

  lobo: require('../../assets/avatar/batalha/inimigo/lobo.png'),
  goblin: require('../../assets/avatar/batalha/inimigo/goblin.png'),
  esqueleto: require('../../assets/avatar/batalha/inimigo/esqueleto.png'),
};

// Retratos dos NPCs nos diálogos
export const NPCS: Record<string, any> = {
  elfa: require('../../assets/avatar/dialogo/npc/elfa.png'),
  anao: require('../../assets/avatar/dialogo/npc/anao.png'),
};

// Retratos dos personagens nos diálogos
export const DIALOGUE_CHARACTERS: Record<string, any> = {
  guerreiro: require('../../assets/avatar/dialogo/personagens/cavaleiro.png'),
  cavaleiro: require('../../assets/avatar/dialogo/personagens/cavaleiro.png'),
  mago: require('../../assets/avatar/dialogo/personagens/mago.png'),
  ladino: require('../../assets/avatar/dialogo/personagens/ladino.png'),
};

// Todos os retratos de diálogo em um único mapa de consulta
export const DIALOGUE_AVATARS: Record<string, any> = {
  ...NPCS,
  ...DIALOGUE_CHARACTERS,
};
