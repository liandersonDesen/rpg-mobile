import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ImageBackground, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUnauthorizedHandler, api } from './src/api';
import { authService } from './src/services';
import type { Classe, Personagem } from './src/types';
import { BG } from './src/assets';
import { C, styles } from './src/theme';
import { Button, Loading, Panel } from './src/components/ui';
import AuthScreen from './src/screens/AuthScreen';
import CharacterScreen from './src/screens/CharacterScreen';
import GameScreen from './src/screens/GameScreen';
export default function App() {
  const [server, setServer] = useState<'checking' | 'online' | 'offline'>('checking');
  const [token, setToken] = useState<string | null>(null);
  const [screen, setScreen] = useState<'login' | 'register' | 'characters' | 'game'>('login');
  const [characterId, setCharacterId] = useState<string | null>(null);
  const [characterClass, setCharacterClass] = useState<Classe>('guerreiro');
  const [sessionReady, setSessionReady] = useState(false);

  const checkServer = useCallback(async () => {
    setServer('checking');
    for (let attempt = 0; attempt < 45; attempt += 1) {
      if (await api.checkStatus()) { setServer('online'); return; }
      if (attempt < 44) await new Promise(resolve => setTimeout(resolve, 1500));
    }
    setServer('offline');
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [savedToken, savedCharacter, savedClass] = await Promise.all([
        AsyncStorage.getItem('access_token'), AsyncStorage.getItem('personagem_id'), AsyncStorage.getItem('codigo_avatar'),
      ]);
      if (!active) return;
      setToken(savedToken);
      setCharacterId(savedCharacter);
      if (savedClass === 'mago' || savedClass === 'ladino' || savedClass === 'guerreiro') setCharacterClass(savedClass);
      setScreen(savedToken ? (savedCharacter ? 'game' : 'characters') : 'login');
      setSessionReady(true);
    })();
    return () => { active = false; };
  }, []);
  useEffect(() => { void checkServer(); }, [checkServer]);
  useEffect(() => { setUnauthorizedHandler(() => { setToken(null); setCharacterId(null); setScreen('login'); }); return () => setUnauthorizedHandler(undefined); }, []);

  const logout = async () => { await authService.logout(); setToken(null); setCharacterId(null); setScreen('login'); };
  const loginSuccess = async () => { const t = await AsyncStorage.getItem('access_token'); setToken(t); setScreen('characters'); };
  const chooseCharacter = async (p: Personagem) => { await AsyncStorage.multiSet([['personagem_id', p.id], ['codigo_avatar', p.avatar]]); setCharacterId(p.id); setCharacterClass(p.avatar as Classe); setScreen('game'); };
  if (!sessionReady || server === 'checking') return <ImageBackground source={BG} style={styles.background}><View style={styles.scrim}><Loading message="Acendendo as tochas e abrindo os portões de Eldrhaven..." /></View></ImageBackground>;
  if (server === 'offline') return <ImageBackground source={BG} style={styles.background}><View style={styles.scrim}><Panel><Text style={styles.title}>SERVIDOR NÃO RESPONDE</Text><Text style={styles.body}>As portas de Eldrhaven permanecem fechadas por enquanto.</Text><Button title="TENTAR NOVAMENTE" onPress={() => void checkServer()} /></Panel></View></ImageBackground>;
  if (screen === 'login') return <AuthScreen mode="login" onSwitch={() => setScreen('register')} onSuccess={loginSuccess} />;
  if (screen === 'register') return <AuthScreen mode="register" onSwitch={() => setScreen('login')} onSuccess={() => { setScreen('login'); Alert.alert('Conta criada', 'Sua conta foi criada. Faça login para continuar.'); }} />;
  if (screen === 'characters') return <CharacterScreen onChoose={chooseCharacter} onLogout={logout} />;
  if (screen === 'game' && characterId) return <GameScreen characterId={characterId} initialClass={characterClass} onLogout={logout} onHeroDead={() => { setCharacterId(null); void AsyncStorage.removeItem('personagem_id'); setScreen('characters'); }} onChangeCharacter={() => setScreen('characters')} />;
  return <Loading message="Preparando sua aventura..." />;
}
