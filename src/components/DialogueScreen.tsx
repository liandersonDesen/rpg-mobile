import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DIALOGUE_AVATARS } from '../constants/assets';
import type { Fala } from '../types';

type DialogueScreenProps = {
  fala: Fala;
  hasNext: boolean;
  onNext: () => void;
};

export default function DialogueScreen({
  fala,
  hasNext,
  onNext,
}: DialogueScreenProps) {
  const avatar = fala.avatar
    ? DIALOGUE_AVATARS[fala.avatar]
    : null;

  return (
    <View style={styles.overlay}>
      <View style={styles.dialogueBox}>
        {avatar ? (
          <Image
            source={avatar}
            resizeMode="contain"
            style={styles.portrait}
          />
        ) : (
          <View style={styles.portraitPlaceholder}>
            <Text style={styles.placeholderText}>?</Text>
          </View>
        )}

        <View style={styles.dialogueContent}>
          <Text style={styles.dialogueName}>
            {fala.nome}
          </Text>

          <Text style={styles.dialogueText}>
            {fala.texto}
          </Text>

          <Pressable
            onPress={onNext}
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.continueButtonPressed,
            ]}
          >
            <Text style={styles.continueText}>
              {hasNext ? 'CONTINUAR  ▶' : 'FECHAR  ✕'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    paddingHorizontal: 12,
    paddingBottom: 14,
  },

  dialogueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#211b18',
    borderColor: '#b18a50',
    borderWidth: 2,
    borderRadius: 12,
    padding: 10,
    minHeight: 145,
    elevation: 12,
  },

  portrait: {
    width: 105,
    height: 125,
  },

  portraitPlaceholder: {
    width: 105,
    height: 125,
    borderRadius: 8,
    backgroundColor: '#39302a',
    justifyContent: 'center',
    alignItems: 'center',
  },

  placeholderText: {
    color: '#d6bd91',
    fontSize: 34,
    fontWeight: 'bold',
  },

  dialogueContent: {
    flex: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },

  dialogueName: {
    color: '#e8c27e',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  dialogueText: {
    color: '#f5eee2',
    fontSize: 14,
    lineHeight: 21,
  },

  continueButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#78552e',
    borderColor: '#c49a5a',
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 12,
  },

  continueButtonPressed: {
    opacity: 0.7,
  },

  continueText: {
    color: '#fff3dc',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
