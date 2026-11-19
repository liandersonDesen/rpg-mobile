
import React, { useState } from 'react';

import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { authService } from '../serivces/services';
import { BG } from '../constants/assets';
import { styles } from '../theme';

import {
  Button,
  Field,
  Panel,
} from '../components/ui';

export default function AuthScreen({
  mode,
  onSwitch,
  onSuccess,
}: {
  mode: 'login' | 'register';
  onSwitch: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const passwordsDoNotMatch =
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const submit = async () => {
    setError('');

    if (!email.trim()) {
      setError('Informe seu endereço de e-mail.');
      return;
    }

    if (!password) {
      setError('Informe sua senha.');
      return;
    }

    if (isRegister) {
      if (password.length < 10) {
        setError('A senha precisa ter pelo menos 10 caracteres.');
        return;
      }

      if (password.length > 128) {
        setError('A senha pode ter no máximo 128 caracteres.');
        return;
      }

      if (!confirmPassword) {
        setError('Confirme sua senha.');
        return;
      }

      if (password !== confirmPassword) {
        setError('As senhas não correspondem. Confira os campos.');
        return;
      }
    }

    setBusy(true);

    try {
      if (mode === 'login') {
        await authService.login(email.trim(), password);
      } else {
        await authService.cadastrar(email.trim(), password);
      }

      onSuccess();
    } catch (e) {
      setError(
        (e as Error).message || 'Não foi possível concluir.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ImageBackground
      source={BG}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.scrim}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            width: '100%',
            alignItems: 'center',
          }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              width: '100%',
              alignItems: 'center',
              padding: 22,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>
              CINZAS DE ELDRHAVEN
            </Text>

            <Panel
              style={{
                width: '100%',
                maxWidth: 430,
              }}
            >
              <Text style={styles.sectionTitle}>
                {isRegister ? 'CRIAR CONTA' : 'ENTRAR'}
              </Text>

              {error ? (
                <Text style={styles.error}>
                  {error}
                </Text>
              ) : null}

              <Field
                label="E-MAIL DO AVENTUREIRO"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                placeholder="aventureiro@eldrhaven.com"
              />

              <Field
                label={
                  isRegister
                    ? 'SENHA (10 A 128 CARACTERES)'
                    : 'SENHA'
                }
                value={password}
                onChangeText={value => {
                  setPassword(value);
                  setError('');
                }}
                secureTextEntry
                showPasswordToggle
                maxLength={128}
                placeholder="Sua senha"
              />

              {isRegister && (
                <>
                  <Field
                    label="CONFIRMAR SENHA"
                    value={confirmPassword}
                    onChangeText={value => {
                      setConfirmPassword(value);
                      setError('');
                    }}
                    secureTextEntry
                    showPasswordToggle
                    maxLength={128}
                    placeholder="Digite sua senha novamente"
                  />

                  {passwordsMatch && (
                    <Text
                      style={{
                        color: '#68d889',
                        fontSize: 11,
                        fontWeight: 'bold',
                        marginTop: -8,
                        marginBottom: 12,
                      }}
                    >
                      ✓ As senhas correspondem.
                    </Text>
                  )}

                  {passwordsDoNotMatch && (
                    <Text
                      style={{
                        color: '#ff7777',
                        fontSize: 11,
                        fontWeight: 'bold',
                        marginTop: -8,
                        marginBottom: 12,
                      }}
                    >
                      ✕ As senhas não correspondem.
                    </Text>
                  )}
                </>
              )}

              <Button
                title={
                  busy
                    ? 'ABRINDO OS PORTAIS...'
                    : isRegister
                    ? 'REGISTRAR CONTA'
                    : 'LOGIN'
                }
                onPress={() => void submit()}
                disabled={busy}
              />

              <View style={{ marginTop: 20 }}>
                <Text style={styles.mutedCenter}>
                  {isRegister
                    ? 'JÁ POSSUI UMA CONTA?'
                    : 'AINDA NÃO TEM CONTA?'}
                </Text>

                <Button
                  title={
                    isRegister
                      ? 'VOLTAR AO LOGIN'
                      : 'CRIAR NOVA CONTA'
                  }
                  color="#382c20"
                  onPress={onSwitch}
                  small
                />
              </View>
            </Panel>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}
