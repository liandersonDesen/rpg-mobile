
import React, { useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { C, styles } from '../theme';

export function Button({
  title,
  onPress,
  disabled,
  color = C.gold,
  small = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  color?: string;
  small?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: disabled ? '#51483e' : color,
          opacity: pressed ? 0.78 : 1,
          paddingVertical: small ? 9 : 13,
        },
        disabled && { borderColor: '#65594c' },
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function Panel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: any;
}) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  keyboardType?: any;
  placeholder?: string;
  maxLength?: number;
};

export function Field({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  showPasswordToggle = false,
  keyboardType = 'default',
  placeholder,
  maxLength,
}: FieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);

  const isPassword = secureTextEntry;

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={{
          position: 'relative',
          justifyContent: 'center',
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isPassword && !passwordVisible}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={maxLength}
          placeholder={placeholder}
          placeholderTextColor="#75695c"
          style={[
            styles.input,
            showPasswordToggle && { paddingRight: 55 },
          ]}
        />

        {showPasswordToggle && isPassword && (
          <Pressable
            onPress={() => setPasswordVisible(value => !value)}
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible ? 'Ocultar senha' : 'Mostrar senha'
            }
            style={{
              position: 'absolute',
              right: 10,
              height: 42,
              minWidth: 38,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 21 }}>
              {passwordVisible ? '🙈' : '👁️'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Loading({ message }: { message: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={C.gold} />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
}

export function HealthBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color: string;
}) {
  return (
    <View style={styles.bar}>
      <View
        style={[
          styles.barFill,
          {
            width: `${Math.max(
              0,
              Math.min(100, (value / Math.max(1, max)) * 100)
            )}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}
