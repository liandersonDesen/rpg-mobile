import React, { useState } from 'react';
import { ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { authService } from '../services';
import { BG } from '../assets';
import { C, styles } from '../theme';
import { Button, Field, Panel } from '../components/ui';
export default function AuthScreen({ mode, onSwitch, onSuccess }: { mode: 'login' | 'register'; onSwitch: () => void; onSuccess: () => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const submit = async () => {
    setError('');
    if (!email.trim() || password.length < (mode === 'register' ? 10 : 1)) { setError(mode === 'register' ? 'A senha precisa ter pelo menos 10 caracteres.' : 'Informe seu e-mail e sua senha.'); return; }
    setBusy(true);
    try { if (mode === 'login') await authService.login(email.trim(), password); else await authService.cadastrar(email.trim(), password); onSuccess(); }
    catch (e) { setError((e as Error).message || 'Não foi possível concluir.'); }
    finally { setBusy(false); }
  };
  return <ImageBackground source={BG} style={styles.background} resizeMode="cover"><View style={styles.scrim}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%', alignItems: 'center' }}><ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', width: '100%', alignItems: 'center', padding: 22 }} keyboardShouldPersistTaps="handled"><Text style={styles.title}>CINZAS DE ELDRHAVEN</Text><Panel style={{ width: '100%', maxWidth: 430 }}><Text style={styles.sectionTitle}>{mode === 'login' ? 'ENTRAR' : 'CRIAR CONTA'}</Text>{error ? <Text style={styles.error}>{error}</Text> : null}<Field label="E-MAIL DO AVENTUREIRO" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="aventureiro@eldrhaven.com" /><Field label={mode === 'register' ? 'SENHA (10 A 128 CARACTERES)' : 'SENHA'} value={password} onChangeText={setPassword} secureTextEntry placeholder="Sua senha" /><Button title={busy ? 'ABRINDO OS PORTAIS...' : mode === 'login' ? 'LOGIN' : 'REGISTRAR CONTA'} onPress={() => void submit()} disabled={busy} /><View style={{ marginTop: 20 }}><Text style={styles.mutedCenter}>{mode === 'login' ? 'AINDA NÃO TEM CONTA?' : 'JÁ POSSUI UMA CONTA?'}</Text><Button title={mode === 'login' ? 'CRIAR NOVA CONTA' : 'VOLTAR AO LOGIN'} color="#382c20" onPress={onSwitch} small /></View></Panel></ScrollView></KeyboardAvoidingView></View></ImageBackground>;
}
