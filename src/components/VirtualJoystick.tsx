import React, { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';

type Props = {
  onDirection: (dx: number, dy: number) => void;
  onStop: () => void;
};

type Direction = {
  x: number;
  y: number;
};

export default function VirtualJoystick({
  onDirection,
  onStop,
}: Props) {
  const [knob, setKnob] = useState<Direction>({
    x: 0,
    y: 0,
  });

  const callbacks = useRef({
    onDirection,
    onStop,
  });

  const lastDirection = useRef<Direction>({
    x: 0,
    y: 0,
  });

  callbacks.current = {
    onDirection,
    onStop,
  };

  const stop = () => {
    lastDirection.current = {
      x: 0,
      y: 0,
    };

    setKnob({
      x: 0,
      y: 0,
    });

    callbacks.current.onStop();
  };

  const update = (x: number, y: number) => {
    const radius = 42;

    const distance = Math.sqrt(x * x + y * y);

    const scale =
      distance > radius
        ? radius / distance
        : 1;

    const nx = x * scale;
    const ny = y * scale;

    setKnob({
      x: nx,
      y: ny,
    });

    if (distance < 10) {
      if (
        lastDirection.current.x !== 0 ||
        lastDirection.current.y !== 0
      ) {
        stop();
      }

      return;
    }

    const dx = Math.abs(nx) < 12
      ? 0
      : Math.sign(nx);

    const dy = Math.abs(ny) < 12
      ? 0
      : Math.sign(ny);

    // Só reinicia a direção quando o jogador realmente muda de eixo.
    // Evita recriar o intervalo de movimento a cada evento de toque.
    if (
      dx !== lastDirection.current.x ||
      dy !== lastDirection.current.y
    ) {
      lastDirection.current = {
        x: dx,
        y: dy,
      };

      callbacks.current.onDirection(dx, dy);
    }
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,

      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (_, gesture) => {
        update(gesture.dx, gesture.dy);
      },

      onPanResponderMove: (_, gesture) => {
        update(gesture.dx, gesture.dy);
      },

      onPanResponderRelease: stop,

      onPanResponderTerminate: stop,

      onShouldBlockNativeResponder: () => true,
    })
  ).current;

  return (
    <View
      {...responder.panHandlers}
      style={{
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: 'rgba(28,24,20,0.78)',
        borderWidth: 2,
        borderColor: '#a88455',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: '#b58a50',
          borderWidth: 2,
          borderColor: '#f0d09a',
          transform: [
            { translateX: knob.x },
            { translateY: knob.y },
          ],
        }}
      />
    </View>
  );
}