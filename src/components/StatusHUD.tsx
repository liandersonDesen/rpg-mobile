import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../theme';
import type { Personagem } from '../types';
export default function StatusHUD({ character }: { character: Personagem | null }) { const hp = character?.vida_atual || 0; const maxHp = character?.vida_maxima || 1; const mp = character?.mana_atual || 0; const maxMp = character?.mana_maxima || 1; return <View style={styles.hud}><Text style={styles.hudName}>{character?.nome} · {character?.avatar?.toUpperCase()}</Text><Text style={styles.hudStat}>❤️ {hp}/{maxHp}</Text><View style={styles.bar}><View style={[styles.barFill, { width: `${Math.max(0, hp / maxHp * 100)}%`, backgroundColor: '#c94e4e' }]} /></View><Text style={styles.hudStat}>💙 {mp}/{maxMp}　🧪 {character?.pocoes}</Text><View style={styles.bar}><View style={[styles.barFill, { width: `${Math.max(0, mp / maxMp * 100)}%`, backgroundColor: '#397bc5' }]} /></View></View>; }
