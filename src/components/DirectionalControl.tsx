import React from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from '../theme';
export default function DirectionalControl({ label, onStart, onStop }: { label: string; onStart: () => void; onStop: () => void }) { return <Pressable onPressIn={onStart} onPressOut={onStop} onTouchCancel={onStop} style={({ pressed }) => [styles.dpadButton, pressed && { backgroundColor: '#8b5b20' }]}><Text style={styles.dpadText}>{label}</Text></Pressable>; }
