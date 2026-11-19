import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  StatusBar,
  Text,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationBar } from 'expo-navigation-bar';

import { setUnauthorizedHandler, api } from './src/serivces/api';
import { authService } from './src/serivces/services';
import type { Classe, Personagem } from './src/types';

import { BG } from './src/constants/assets';
import { styles } from './src/theme';
import { Button, Loading, Panel } from './src/components/ui';

import AuthScreen from './src/screens/AuthScreen';
import CharacterScreen from './src/screens/CharacterScreen';
import GameScreen from './src/screens/GameScreen';

const FRASES_CARREGAMENTO = [
  'Limpando a ferrugem das armaduras...',
  'Afiando espadas e polindo escudos...',
  'Acendendo as tochas nas masmorras escuras...',
  'Subornando o estalajadeiro por um quarto limpo...',
  'Consultando pergaminhos antigos na biblioteca de Eldrhaven...',
  'Evitando dragões adormecidos nas montanhas...',
  'Verificando se há monstros debaixo da cama do mago...',
  'Misturando poções de mana com um toque de cautela...',
  'Contando as moedas de ouro na bolsa...',
  'Ajustando o brilho das pedras mágicas...',
];

const MAX_TENTATIVAS = 15;

export default function App() {
  const [server, setServer] = useState<'checking' | 'online' | 'offline'>('checking');
  const [characterId, setCharacterId] = useState<string | null>(null);
  const [characterClass, setCharacterClass] = useState<Classe>('guerreiro');
  const [screen, setScreen] = useState<'login' | 'register' | 'characters' | 'game'>('login');
  const [sessionReady, setSessionReady] = useState(false);
  const [fraseIndex, setFraseIndex] = useState(0);

  const checkServer = useCallback(async () => {
    setServer('checking');
    setFraseIndex(0);

    for (let attempt = 1; attempt <= MAX_TENTATIVAS; attempt += 1) {
      const isOnline = await api.checkStatus();

      if (isOnline) {
        setServer('online');
        return;
      }

      if (attempt < MAX_TENTATIVAS) {
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }

    setServer('offline');
  }, []);

  // Alterna as frases enquanto verifica a conexão com o servidor.
  useEffect(() => {
    if (server !== 'checking') {
      return;
    }

    const interval = setInterval(() => {
      setFraseIndex(previous => (
        previous + 1
      ) % FRASES_CARREGAMENTO.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [server]);

  // Carrega a sessão salva.
  useEffect(() => {
    let active = true;

    (async () => {
      const [savedToken, savedCharacter, savedClass] = await Promise.all([
        AsyncStorage.getItem('access_token'),
        AsyncStorage.getItem('personagem_id'),
        AsyncStorage.getItem('codigo_avatar'),
      ]);

      if (!active) return;

      setCharacterId(savedCharacter);

      if (
        savedClass === 'mago' ||
        savedClass === 'ladino' ||
        savedClass === 'guerreiro'
      ) {
        setCharacterClass(savedClass);
      }

      setScreen(
        savedToken
          ? savedCharacter
            ? 'game'
            : 'characters'
          : 'login'
      );

      setSessionReady(true);
    })();

    return () => {
      active = false;
    };
  }, []);

  // Oculta as barras do sistema Android.
  useEffect(() => {
    StatusBar.setHidden(true, 'fade');

    const hideSystemBars = async () => {
      try {
        NavigationBar.setHidden(true);
      } catch (error) {
        console.warn('Não foi possível ocultar a barra de navegação:', error);
      }
    };

    void hideSystemBars();

    return () => {
      StatusBar.setHidden(false, 'fade');
    };
  }, []);

  useEffect(() => {
    void checkServer();
  }, [checkServer]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setCharacterId(null);
      setScreen('login');
    });

    return () => setUnauthorizedHandler(undefined);
  }, []);

  const logout = async () => {
    await authService.logout();
    setCharacterId(null);
    setScreen('login');
  };

  const loginSuccess = async () => {
    setScreen('characters');
  };

  const chooseCharacter = async (p: Personagem) => {
    await AsyncStorage.multiSet([
      ['personagem_id', p.id],
      ['codigo_avatar', p.avatar],
    ]);

    setCharacterId(p.id);
    setCharacterClass(p.avatar as Classe);
    setScreen('game');
  };

  if (!sessionReady || server === 'checking') {
    return (
      <ImageBackground source={BG} style={styles.background}>
        <View style={styles.scrim}>
          <Loading message={FRASES_CARREGAMENTO[fraseIndex]} />
        </View>
      </ImageBackground>
    );
  }

  if (server === 'offline') {
    return (
      <ImageBackground source={BG} style={styles.background}>
        <View style={styles.scrim}>
          <Panel>
            <Text style={styles.title}>SERVIDOR NÃO RESPONDE</Text>

            <Text style={styles.body}>
              As portas de Eldrhaven permanecem fechadas por enquanto.
            </Text>

            <Button
              title="TENTAR NOVAMENTE"
              onPress={() => void checkServer()}
            />
          </Panel>
        </View>
      </ImageBackground>
    );
  }

  if (screen === 'login') {
    return (
      <AuthScreen
        mode="login"
        onSwitch={() => setScreen('register')}
        onSuccess={loginSuccess}
      />
    );
  }

  if (screen === 'register') {
    return (
      <AuthScreen
        mode="register"
        onSwitch={() => setScreen('login')}
        onSuccess={() => {
          setScreen('login');
          Alert.alert(
            'Conta criada',
            'Sua conta foi criada. Faça login para continuar.'
          );
        }}
      />
    );
  }

  if (screen === 'characters') {
    return (
      <CharacterScreen
        onChoose={chooseCharacter}
        onLogout={logout}
      />
    );
  }

  if (screen === 'game' && characterId) {
    return (
      <GameScreen
        characterId={characterId}
        initialClass={characterClass}
        onLogout={logout}
        onHeroDead={() => {
          setCharacterId(null);
          void AsyncStorage.removeItem('personagem_id');
          setScreen('characters');
        }}
        onChangeCharacter={() => setScreen('characters')}
      />
    );
  }

  return <Loading message="Preparando sua aventura..." />;
}