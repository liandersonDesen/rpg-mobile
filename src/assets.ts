import type { Classe } from './types';

export const BG = require('../assets/background/fundo_cinzas.jpg');

export const MAPS: Record<number, any> = {
  1: require('../assets/maps/fase1_floresta.png'),
  2: require('../assets/maps/fase2_inverno.png'),
  3: require('../assets/maps/fase3_magmaticas.png'),
};

export const SPRITES: Record<Classe, any> = {
  guerreiro: require('../assets/characters/Knight.png'),
  mago: require('../assets/characters/Mage.png'),
  ladino: require('../assets/characters/Thief.png'),
};

export const FIGHTERS: Record<string, any> = {
  guerreiro: require('../assets/characters/guerreiro.png'),
  mago: require('../assets/characters/mago.png'),
  ladino: require('../assets/characters/ladino.png'),

  lobo: require('../assets/enemies/lobo.png'),
  goblin: require('../assets/enemies/goblin.png'),
  esqueleto: require('../assets/enemies/esqueleto.png'),
};

export const NPCS = {
  elfa: require('../assets/npcs/elfa.png'),
  anao: require('../assets/npcs/anao.png'),
};