import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  batalhaService,
  magiaService,
} from '../services';

import { FIGHTERS } from '../assets';
import { styles } from '../theme';

import {
  Button,
  HealthBar,
  Loading,
  Panel,
} from '../components/ui';

import type {
  Batalha,
  Classe,
  Magia,
  TurnoResposta,
} from '../types';

type BattleScreenProps = {
  characterId: string;
  enemy: string;
  classCode: Classe;
  onFinish: (
    result: 'vitoria' | 'derrota' | 'fuga'
  ) => void;
};

export default function BattleScreen({
  characterId,
  enemy,
  classCode,
  onFinish,
}: BattleScreenProps) {
  const [battle, setBattle] = useState<Batalha | null>(null);

  const [spells, setSpells] = useState<Magia[]>([]);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState(
    'Preparando a arena...'
  );

  const [remaining, setRemaining] = useState(15);

  const [showSpells, setShowSpells] = useState(false);

  const finalized = useRef(false);

  const { height } = useWindowDimensions();

  const fighterHeight = Math.min(
    112,
    Math.max(76, height * 0.31)
  );

  const finishIfNeeded = (b: Batalha) => {
    if (
      b.situacao !== 'em_andamento' &&
      !finalized.current
    ) {
      finalized.current = true;

      setTimeout(
        () =>
          onFinish(
            b.situacao === 'vitoria'
              ? 'vitoria'
              : b.situacao === 'derrota'
              ? 'derrota'
              : 'fuga'
          ),
        b.situacao === 'fuga' ? 700 : 1300
      );
    }
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [allSpells] = await Promise.all([
          magiaService.listar().catch(() => []),
        ]);

        if (active) {
          setSpells(
            allSpells.filter(s => s.avatar === classCode)
          );
        }

        let b: Batalha;

        try {
          b = await batalhaService.emAndamento(characterId);

          setMessage(
            'Você retomou uma batalha em andamento.'
          );
        } catch (err) {
          if ((err as any).status !== 404) {
            throw err;
          }

          try {
            b = await batalhaService.iniciar(
              characterId,
              enemy
            );

            setMessage(`Um ${enemy} apareceu!`);
          } catch (startError) {
            if ((startError as any).status !== 409) {
              throw startError;
            }

            b = await batalhaService.emAndamento(
              characterId
            );
          }
        }

        if (active) {
          setBattle(b);
          setRemaining(b.segundos_restantes);
          finishIfNeeded(b);
        }
      } catch (err) {
        setMessage((err as Error).message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [characterId, enemy, classCode]);

  useEffect(() => {
    if (
      !battle ||
      battle.situacao !== 'em_andamento' ||
      busy
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRemaining(n => {
        if (n <= 1) {
          void sync();
          return 0;
        }

        return n - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [battle?.id, battle?.situacao, busy]);

  const sync = async () => {
    if (!battle) return;

    try {
      const updated = await batalhaService.buscar(
        battle.id
      );

      setBattle(updated);
      setRemaining(updated.segundos_restantes);

      finishIfNeeded(updated);
    } catch (err) {
      setMessage((err as Error).message);
    }
  };

  const apply = (result: TurnoResposta) => {
    setBattle(result.batalha);

    setRemaining(
      result.batalha.segundos_restantes
    );

    setMessage(
      result.eventos.map(eventDescription).join(' ') ||
      'Turno concluído.'
    );

    setShowSpells(false);

    finishIfNeeded(result.batalha);
  };

  const act = async (
    action: 'atacar' | 'beber_pocao' | 'fugir',
    spell?: Magia
  ) => {
    if (!battle || busy) return;

    setBusy(true);
    setMessage('Executando sua ação...');

    try {
      apply(
        spell
          ? await batalhaService.magia(
              battle.id,
              spell.codigo
            )
          : await batalhaService.acao(
              battle.id,
              action
            )
      );
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading || !battle) {
    return (
      <View style={styles.battleRoot}>
        <Loading message={message} />
      </View>
    );
  }

  const p = battle.personagem;
  const foe = battle.inimigo;

  const enemyImage =
    FIGHTERS[foe.codigo] || FIGHTERS.esqueleto;

  const playerImage =
    FIGHTERS[classCode] || FIGHTERS.guerreiro;

  return (
    <View style={styles.battleRoot}>
      <View style={styles.battleScreen}>
        {/* ÁREA DOS COMBATENTES */}
        <View style={styles.battleArena}>
          {/* INIMIGO */}
          <View style={styles.battleSide}>
            <Image
              source={enemyImage}
              resizeMode="contain"
              style={[
                styles.battleEnemyImage,
                { height: fighterHeight },
              ]}
            />

            <Panel style={styles.battleInfoPanel}>
              <Text
                numberOfLines={1}
                style={styles.battleName}
              >
                {foe.nome.toUpperCase()}{' '}
                {foe.chefe ? '👑' : ''}
              </Text>

              <Text style={styles.battleMeta}>
                NV {foe.nivel} · {remaining}s
              </Text>

              <HealthBar
                value={foe.vida_atual}
                max={foe.vida_maxima}
                color="#d2b52c"
              />

              <Text style={styles.battleMeta}>
                {foe.vida_atual}/{foe.vida_maxima} HP
              </Text>
            </Panel>
          </View>

          <Text style={styles.battleVersus}>
            VS
          </Text>

          {/* JOGADOR */}
          <View style={styles.battleSide}>
            <Image
              source={playerImage}
              resizeMode="contain"
              style={[
                styles.battlePlayerImage,
                { height: fighterHeight },
              ]}
            />

            <Panel style={styles.battleInfoPanel}>
              <Text
                numberOfLines={1}
                style={styles.battleName}
              >
                {p.nome} · NV {p.nivel}
              </Text>

              <Text style={styles.battleMeta}>
                ❤️ {p.vida_atual}/{p.vida_maxima}
              </Text>

              <HealthBar
                value={p.vida_atual}
                max={p.vida_maxima}
                color="#58b879"
              />

              <Text style={styles.battleMeta}>
                💙 {p.mana_atual}/{p.mana_maxima} · 🧪 {p.pocoes}
              </Text>

              <HealthBar
                value={p.mana_atual}
                max={p.mana_maxima}
                color="#397bc5"
              />
            </Panel>
          </View>
        </View>

        {/* AÇÕES DA BATALHA */}
        <View style={styles.battleActionPanel}>
          <Text
            numberOfLines={2}
            style={styles.battleMessage}
          >
            {busy ? 'Aguarde...' : message}
          </Text>

          {battle.situacao === 'em_andamento' ? (
            showSpells ? (
              <View style={styles.spellArea}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.spellList}
                >
                  {spells.map(spell => (
                    <View
                      key={spell.codigo}
                      style={styles.spellButton}
                    >
                      <Button
                        small
                        title={`${spell.nome} · ${spell.custo} MP`}
                        disabled={
                          p.mana_atual < spell.custo ||
                          busy
                        }
                        color="#65509a"
                        onPress={() =>
                          void act('atacar', spell)
                        }
                      />
                    </View>
                  ))}
                </ScrollView>

                <Button
                  title="VOLTAR"
                  color="#51483e"
                  onPress={() => setShowSpells(false)}
                  small
                />
              </View>
            ) : (
              <View style={styles.battleActionGrid}>
                <View style={styles.battleActionButton}>
                  <Button
                    title="⚔ ATACAR"
                    onPress={() => void act('atacar')}
                    small
                    disabled={busy}
                  />
                </View>

                <View style={styles.battleActionButton}>
                  <Button
                    title={`🧪 POÇÃO (${p.pocoes})`}
                    color="#315b3b"
                    onPress={() =>
                      void act('beber_pocao')
                    }
                    small
                    disabled={
                      busy ||
                      p.pocoes <= 0 ||
                      p.vida_atual >= p.vida_maxima
                    }
                  />
                </View>

                <View style={styles.battleActionButton}>
                  <Button
                    title="✨ MAGIA"
                    color="#65509a"
                    onPress={() => setShowSpells(true)}
                    small
                    disabled={!spells.length || busy}
                  />
                </View>

                <View style={styles.battleActionButton}>
                  <Button
                    title="🏃 FUGIR"
                    color="#9e3535"
                    onPress={() => void act('fugir')}
                    small
                    disabled={busy}
                  />
                </View>
              </View>
            )
          ) : (
            <Text style={styles.battleResult}>
              {battle.situacao === 'vitoria'
                ? '🏆 VITÓRIA!'
                : battle.situacao === 'derrota'
                ? '💀 DERROTA'
                : '🏃 VOCÊ FUGIU'}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

function eventDescription(event: any) {
  switch (event.tipo) {
    case 'ataque':
      return `${event.ator} atacou ${event.alvo} e causou ${event.valor} de dano.`;

    case 'magia':
      return `${event.ator} lançou ${String(event.magia).replaceAll('_', ' ')} e causou ${event.valor} de dano.`;

    case 'cura':
      return `${event.ator} recuperou ${event.valor} de vida.`;

    case 'habilidade':
      return `${event.ator} usou ${String(event.habilidade).replaceAll('_', ' ')}.`;

    case 'experiencia':
      return `${event.ator} recebeu ${event.valor} XP.`;

    case 'subiu_de_nivel':
      return `${event.ator} alcançou o nível ${event.valor}!`;

    case 'fuga':
      return `${event.ator} conseguiu fugir.`;

    case 'fuga_falhou':
      return `${event.ator} tentou fugir, mas falhou.`;

    default:
      return 'O turno foi concluído.';
  }
}