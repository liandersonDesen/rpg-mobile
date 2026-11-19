import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  inimigoService,
  batalhaService,
  personagemService,
} from '../services';

import {
  MAPS,
  SPRITES,
  FIGHTERS,
  NPCS,
} from '../assets';

import { niveis } from '../niveis';
import { styles } from '../theme';

import {
  Button,
  Field,
  Loading,
  Panel,
} from '../components/ui';

import BattleScreen from './BattleScreen';
import DirectionalControl from '../components/DirectionalControl';
import VirtualJoystick from '../components/VirtualJoystick';
import StatusHUD from '../components/StatusHUD';

import type {
  Classe,
  Fala,
  Personagem,
} from '../types';

type GameScreenProps = {
  characterId: string;
  initialClass: Classe;
  onLogout: () => void;
  onHeroDead: () => void;
  onChangeCharacter: () => void;
};

function segmentRectEntry(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): number | null {
  const dx = x2 - x1;
  const dy = y2 - y1;

  let tMin = 0;
  let tMax = 1;

  const clip = (p: number, q: number) => {
    if (p === 0) return q >= 0;

    const ratio = q / p;

    if (p < 0) {
      if (ratio > tMax) return false;
      if (ratio > tMin) tMin = ratio;
    } else {
      if (ratio < tMin) return false;
      if (ratio < tMax) tMax = ratio;
    }

    return true;
  };

  if (
    !clip(-dx, x1 - minX) ||
    !clip(dx, maxX - x1) ||
    !clip(-dy, y1 - minY) ||
    !clip(dy, maxY - y1)
  ) {
    return null;
  }

  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

function pointInsideTrigger(
  x: number,
  y: number,
  trigger: any
) {
  return (
    x >= trigger.xMin &&
    x <= trigger.xMax &&
    y >= trigger.yMin &&
    y <= trigger.yMax
  );
}

// Estes componentes ficam fora de GameScreen.
// Assim, digitar no campo de senha não os recria e não perde o foco.
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        color: '#d6ad70',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1.2,
        marginBottom: 9,
      }}
    >
      {children}
    </Text>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: '#211a14',
        borderWidth: 1,
        borderColor: '#665039',
        borderRadius: 9,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <SectionTitle>{title}</SectionTitle>
      {children}
    </View>
  );
}

export default function GameScreen({
  characterId,
  initialClass,
  onLogout,
  onHeroDead,
  onChangeCharacter,
}: GameScreenProps) {
  const [level, setLevel] = useState(1);

  const [pos, setPos] = useState(
    niveis[1].posicaoInicial
  );

  const posRef = useRef(niveis[1].posicaoInicial);

  const [direction, setDirection] = useState(2);

  const [player, setPlayer] = useState<Personagem | null>(null);

  const [enemies, setEnemies] = useState<string[]>([]);

  const [battleEnemy, setBattleEnemy] = useState('lobo');

  const [battleTrigger, setBattleTrigger] = useState<number | null>(null);

  const [dialogueTrigger, setDialogueTrigger] = useState<number | null>(null);

  const [battle, setBattle] = useState(false);

  const [dialogue, setDialogue] = useState<Fala[] | null>(null);

  const [dialogueIndex, setDialogueIndex] = useState(0);

  const [completed, setCompleted] = useState<Record<number, number[]>>({});

  const awaitingTriggerExit = useRef<Set<string>>(new Set());

  const [menu, setMenu] = useState(false);

  const [moving, setMoving] = useState(false);

  const [frame, setFrame] = useState(1);

  const [devAuthorized, setDevAuthorized] = useState(false);

  const [devModal, setDevModal] = useState(false);

  const [devPassword, setDevPassword] = useState('');

  const [devError, setDevError] = useState('');

  const [showPaths, setShowPaths] = useState(false);

  const [showGrid, setShowGrid] = useState(false);

  const [showTriggers, setShowTriggers] = useState(false);

  const [showFullMap, setShowFullMap] = useState(false);

  const [movementMode, setMovementMode] = useState<'arrows' | 'joystick'>('arrows');

  const [loading, setLoading] = useState(true);

  const [notice, setNotice] = useState('');

  const { width, height } = useWindowDimensions();

  const zoom = showFullMap
    ? Math.min(width / 1024, height / 1024)
    : 3.5;

  const sceneW = 1024 * zoom;
  const sceneH = 1024 * zoom;

  const activeLevel = niveis[level];

  const centerX =
    width / 2 - (pos.x + 16) * zoom;

  const centerY =
    height * 0.43 - (pos.y + 16) * zoom;

  const translateX = showFullMap
    ? (width - sceneW) / 2
    : Math.min(0, Math.max(width - sceneW, centerX));

  const translateY = showFullMap
    ? (height - sceneH) / 2
    : Math.min(0, Math.max(height - sceneH, centerY));

  const moveRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const movementBlockedRef = useRef(false);

  const loadData = useCallback(async () => {
    try {
      const [p, e] = await Promise.all([
        personagemService.buscar(characterId),
        inimigoService.listar(),
      ]);

      setPlayer(p);
      setEnemies(e.map(x => x.codigo));

      try {
        const pending = await batalhaService.emAndamento(characterId);

        if (pending.situacao === 'em_andamento') {
          setBattleEnemy(pending.inimigo.codigo);
          movementBlockedRef.current = true;
          setBattle(true);
        }
      } catch (err) {
        if ((err as any).status !== 404) {
          console.warn(err);
        }
      }
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [characterId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    return () => {
      if (moveRef.current) {
        clearInterval(moveRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!moving) return;

    const timer = setInterval(() => {
      setFrame(value => (value >= 7 ? 1 : value + 1));
    }, 140);

    return () => clearInterval(timer);
  }, [moving]);

  function stopMove() {
    setMoving(false);

    if (moveRef.current) {
      clearInterval(moveRef.current);
    }

    moveRef.current = null;
  }

  const move = useCallback((dx: number, dy: number) => {
    if (
      movementBlockedRef.current ||
      battle ||
      dialogue ||
      menu ||
      devModal
    ) {
      return;
    }

    const old = posRef.current;

    const nx = old.x + dx;
    const ny = old.y + dy;

    const paths = activeLevel.caminhosPermitidos;

    const footOffset = level === 3 ? 16 : 22;

    const valid = (x: number, y: number) =>
      paths.some(path =>
        x + 16 >= path.xMin &&
        x + 16 <= path.xMax &&
        y + footOffset >= path.yMin &&
        y + footOffset <= path.yMax
      );

    const xOk = valid(nx, old.y);
    const yOk = valid(old.x, ny);

    if (!xOk && !yOk) {
      return;
    }

    let next = {
      x: xOk ? nx : old.x,
      y: yOk ? ny : old.y,
    };

    if (dx < 0) {
      setDirection(1);
    } else if (dx > 0) {
      setDirection(2);
    } else if (dy < 0) {
      setDirection(3);
    } else if (dy > 0) {
      setDirection(0);
    }

    const oldFoot = {
      x: old.x + 16,
      y: old.y + footOffset,
    };

    const nextFoot = {
      x: next.x + 16,
      y: next.y + footOffset,
    };

    const done = completed[level] || [];

    // Identifica os gatilhos dos quais o personagem saiu neste movimento.
    const exitedTriggersThisMove = new Set<string>();

    for (const key of Array.from(awaitingTriggerExit.current)) {
      const [triggerLevel, triggerIndex] = key.split(':').map(Number);

      if (triggerLevel !== level) continue;

      const trigger = activeLevel.gatilhos[triggerIndex];

      if (!trigger) {
        awaitingTriggerExit.current.delete(key);
        continue;
      }

      const stillInside = pointInsideTrigger(
        nextFoot.x,
        nextFoot.y,
        trigger
      );

      if (!stillInside) {
        awaitingTriggerExit.current.delete(key);

        // Impede uma nova ativação no mesmo movimento em que saiu.
        exitedTriggersThisMove.add(key);
      }
    }

    let triggerIndex = -1;

    let triggerEntry = Number.POSITIVE_INFINITY;

    activeLevel.gatilhos.forEach((trigger, index) => {
      const key = `${level}:${index}`;

      if (done.includes(index)) return;

      // Não ativa enquanto estiver aguardando a saída.
      // Também não ativa novamente no próprio movimento de saída.
      if (
        awaitingTriggerExit.current.has(key) ||
        exitedTriggersThisMove.has(key)
      ) {
        return;
      }

      const entry = segmentRectEntry(
        oldFoot.x,
        oldFoot.y,
        nextFoot.x,
        nextFoot.y,
        trigger.xMin,
        trigger.yMin,
        trigger.xMax,
        trigger.yMax
      );

      if (entry !== null && entry < triggerEntry) {
        triggerEntry = entry;
        triggerIndex = index;
      }
    });

    if (triggerIndex >= 0) {
      const trigger = activeLevel.gatilhos[triggerIndex];

      if (Number.isFinite(triggerEntry)) {
        next = {
          x: old.x + (next.x - old.x) * triggerEntry,
          y: old.y + (next.y - old.y) * triggerEntry,
        };
      }

      posRef.current = next;

      setPos(next);

      movementBlockedRef.current = true;

      stopMove();

      if (trigger.tipo === 'luta') {
        setBattleEnemy(
          trigger.inimigo ||
          enemies[
            Math.floor(Math.random() * Math.max(enemies.length, 1))
          ] ||
          'lobo'
        );

        setBattleTrigger(triggerIndex);

        setBattle(true);

        return;
      }

      if (trigger.tipo === 'historia') {
        setDialogueTrigger(triggerIndex);

        const lines: Fala[] =
          trigger.idDialogo === 'conversa_elfa'
            ? [
                {
                  personagem: 'esquerda',
                  nome: player?.nome || 'Aventureiro',
                  texto: 'Saudações, senhora da floresta. Você viu por onde o monstro fugiu?',
                },
                {
                  personagem: 'direita',
                  nome: 'Elfa Sylph',
                  texto: 'Cuidado, aventureiro. A criatura se escondeu nas cavernas ao norte.',
                },
              ]
            : trigger.idDialogo === 'conversa_anao'
            ? [
                {
                  personagem: 'esquerda',
                  nome: player?.nome || 'Aventureiro',
                  texto: 'Com licença, mestre ferreiro! Preciso de ajuda para consertar minha espada.',
                },
                {
                  personagem: 'direita',
                  nome: 'Anão Brokk',
                  texto: 'Bah! Essa lâmina está cega. Vai me custar 50 moedas de ouro para amolar!',
                },
              ]
            : [
                {
                  personagem: 'direita',
                  nome: 'Inscrição antiga',
                  texto:
                    trigger.mensagem ||
                    'Você encontrou algo antigo neste reino...',
                },
              ];

        setDialogue(lines);
        setDialogueIndex(0);

        return;
      }

      if (trigger.tipo === 'proxima_fase' && level < 3) {
        const spawn = niveis[level + 1].posicaoInicial;

        setCompleted(oldCompleted => ({
          ...oldCompleted,
          [level]: [
            ...(oldCompleted[level] || []),
            triggerIndex,
          ],
        }));

        posRef.current = spawn;

        setLevel(level + 1);
        setPos(spawn);

        movementBlockedRef.current = false;

        return;
      }

      if (trigger.tipo === 'fase_anterior' && level > 1) {
        const spawn = niveis[level - 1].posicaoInicial;

        setCompleted(oldCompleted => ({
          ...oldCompleted,
          [level]: [
            ...(oldCompleted[level] || []),
            triggerIndex,
          ],
        }));

        posRef.current = spawn;

        setLevel(level - 1);
        setPos(spawn);

        movementBlockedRef.current = false;

        return;
      }

      movementBlockedRef.current = false;

      return;
    }

    posRef.current = next;
    setPos(next);
  }, [
    activeLevel,
    battle,
    completed,
    dialogue,
    devModal,
    enemies,
    level,
    menu,
    player,
  ]);

  const startMove = (dx: number, dy: number) => {
    if (
      movementBlockedRef.current ||
      battle ||
      dialogue ||
      menu ||
      devModal
    ) {
      return;
    }

    if (moveRef.current) {
      clearInterval(moveRef.current);
    }

    setMoving(true);

    move(dx, dy);

    if (movementBlockedRef.current) {
      return;
    }

    moveRef.current = setInterval(() => {
      move(dx, dy);
    }, 140);
  };

  const finishBattle = (
    result: 'vitoria' | 'derrota' | 'fuga'
  ) => {
    stopMove();

    setBattle(false);

    movementBlockedRef.current = false;

    if (battleTrigger !== null) {
      if (result === 'vitoria') {
        // Somente a vitória remove definitivamente o gatilho.
        setCompleted(old => ({
          ...old,
          [level]: Array.from(new Set([
            ...(old[level] || []),
            battleTrigger,
          ])),
        }));
      } else if (result !== 'derrota') {
        // Na fuga, o gatilho continua disponível,
        // mas exige que o personagem saia antes de retornar.
        awaitingTriggerExit.current.add(
          `${level}:${battleTrigger}`
        );
      }
    }

    if (result === 'derrota') {
      onHeroDead();
    }

    setBattleTrigger(null);

    void loadData();
  };

  if (loading) {
    return (
      <Loading message="Carregando dados do herói em Eldrhaven..." />
    );
  }

  if (battle) {
    return (
      <BattleScreen
        characterId={characterId}
        enemy={battleEnemy}
        classCode={(player?.avatar as Classe) || initialClass}
        onFinish={finishBattle}
      />
    );
  }

  const currentClass = (player?.avatar as Classe) || initialClass;

  const currentSprite =
    SPRITES[currentClass] || SPRITES.guerreiro;

  const currentLine = dialogue?.[dialogueIndex];

  // As imagens específicas dos personagens de diálogo
  // serão ajustadas na próxima etapa.
  const dialoguePortrait = currentLine?.nome.includes('Elfa')
    ? NPCS.elfa
    : currentLine?.nome.includes('Anão')
    ? NPCS.anao
    : FIGHTERS[currentClass] || FIGHTERS.guerreiro;

  const closeDevModal = () => {
    setDevModal(false);
    setDevError('');
  };

  const closeMenu = () => {
    setMenu(false);
    stopMove();
  };

  return (
    <View style={styles.gameRoot}>
      {/* MAPA E PERSONAGEM */}
      <View
        style={{
          position: 'absolute',
          width: sceneW,
          height: sceneH,
          left: translateX,
          top: translateY,
        }}
      >
        <Image
          source={MAPS[level]}
          resizeMode="stretch"
          style={{
            width: sceneW,
            height: sceneH,
            position: 'absolute',
          }}
        />

        <View
          style={{
            position: 'absolute',
            left: pos.x * zoom,
            top: pos.y * zoom,
            width: 32 * zoom,
            height: 32 * zoom,
            overflow: 'hidden',
          }}
        >
          <Image
            source={currentSprite}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              width: 256 * zoom,
              height: 128 * zoom,
              left: -frame * 32 * zoom,
              top: -direction * 32 * zoom,
            }}
          />
        </View>
      </View>

      <SafeAreaView style={styles.gameOverlay}>
        {/* CABEÇALHO */}
        <View style={styles.gameHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.gameLevel}>
              {activeLevel.nome}
            </Text>

            <Text style={styles.gamePlayer}>
              {player?.nome} · NV {player?.nivel}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable
              style={styles.menuButton}
              onPress={() => {
                stopMove();
                setDevModal(true);
              }}
            >
              <Text style={styles.menuButtonText}>⚙</Text>
            </Pressable>

            <Pressable
              style={styles.menuButton}
              onPress={() => {
                stopMove();
                setMenu(true);
              }}
            >
              <Text style={styles.menuButtonText}>☰</Text>
            </Pressable>
          </View>
        </View>

        <StatusHUD character={player} />

        {/* CONTROLES */}
        {!dialogue && !movementBlockedRef.current && (
          <View style={styles.controls}>
            {movementMode === 'arrows' ? (
              <View style={styles.dpad}>
                <View style={styles.dpadRow}>
                  <View style={styles.dpadEmpty} />

                  <DirectionalControl
                    label="▲"
                    onStart={() => startMove(0, -3)}
                    onStop={stopMove}
                  />

                  <View style={styles.dpadEmpty} />
                </View>

                <View style={styles.dpadRow}>
                  <DirectionalControl
                    label="◀"
                    onStart={() => startMove(-3, 0)}
                    onStop={stopMove}
                  />

                  <View style={styles.dpadCenter}>
                    <Text style={styles.dpadCenterText}>✦</Text>
                  </View>

                  <DirectionalControl
                    label="▶"
                    onStart={() => startMove(3, 0)}
                    onStop={stopMove}
                  />
                </View>

                <View style={styles.dpadRow}>
                  <View style={styles.dpadEmpty} />

                  <DirectionalControl
                    label="▼"
                    onStart={() => startMove(0, 3)}
                    onStop={stopMove}
                  />

                  <View style={styles.dpadEmpty} />
                </View>
              </View>
            ) : (
              <VirtualJoystick
                onDirection={(dx, dy) => startMove(dx * 3, dy * 3)}
                onStop={stopMove}
              />
            )}

            <Pressable
              style={styles.actionCircle}
              onPress={() => void loadData()}
            >
              <Text style={styles.actionCircleText}>⟳</Text>
              <Text style={styles.actionCaption}>STATUS</Text>
            </Pressable>
          </View>
        )}

        {/* FERRAMENTAS DO MODO DESENVOLVEDOR */}
        {devAuthorized && (
          <View
            style={{
              position: 'absolute',
              top: 54,
              right: 12,
              flexDirection: 'row',
              gap: 6,
            }}
          >
            <Text
              style={{
                color: '#7dff9b',
                backgroundColor: '#102b18',
                padding: 6,
                fontWeight: 'bold',
              }}
            >
              DEV
            </Text>

            <Pressable
              onPress={() => setShowPaths(v => !v)}
              style={{ backgroundColor: '#263b2c', padding: 6 }}
            >
              <Text style={{ color: '#fff', fontSize: 10 }}>
                CAMINHOS
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowGrid(v => !v)}
              style={{ backgroundColor: '#263b2c', padding: 6 }}
            >
              <Text style={{ color: '#fff', fontSize: 10 }}>
                GRADE
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowTriggers(v => !v)}
              style={{ backgroundColor: '#263b2c', padding: 6 }}
            >
              <Text style={{ color: '#fff', fontSize: 10 }}>
                GATILHOS
              </Text>
            </Pressable>
          </View>
        )}

        {/* CAMINHOS */}
        {showPaths && devAuthorized && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: translateX,
              top: translateY,
              width: sceneW,
              height: sceneH,
            }}
          >
            {activeLevel.caminhosPermitidos.map((r, i) => (
              <View
                key={i}
                style={{
                  position: 'absolute',
                  left: r.xMin * zoom,
                  top: r.yMin * zoom,
                  width: (r.xMax - r.xMin) * zoom,
                  height: (r.yMax - r.yMin) * zoom,
                  borderWidth: 1,
                  borderColor: '#00ff77',
                  backgroundColor: 'rgba(0,255,100,0.12)',
                }}
              />
            ))}
          </View>
        )}

        {/* GRADE */}
        {showGrid && devAuthorized && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: translateX,
              top: translateY,
              width: sceneW,
              height: sceneH,
            }}
          >
            {Array.from({ length: 33 }, (_, i) => (
              <React.Fragment key={`grid-${i}`}>
                <View
                  style={{
                    position: 'absolute',
                    left: i * 32 * zoom,
                    top: 0,
                    width: 1,
                    height: sceneH,
                    backgroundColor: 'rgba(255,255,255,0.24)',
                  }}
                />

                <View
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: i * 32 * zoom,
                    width: sceneW,
                    height: 1,
                    backgroundColor: 'rgba(255,255,255,0.24)',
                  }}
                />
              </React.Fragment>
            ))}
          </View>
        )}

        {/* GATILHOS */}
        {showTriggers && devAuthorized && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: translateX,
              top: translateY,
              width: sceneW,
              height: sceneH,
            }}
          >
            {activeLevel.gatilhos.map((g: any, i: number) => {
              const isCompleted = (completed[level] || []).includes(i);

              if (isCompleted) return null;

              return (
                <View
                  key={`trigger-${i}`}
                  style={{
                    position: 'absolute',
                    left: g.xMin * zoom,
                    top: g.yMin * zoom,
                    width: (g.xMax - g.xMin) * zoom,
                    height: (g.yMax - g.yMin) * zoom,
                    borderWidth: 2,
                    borderColor:
                      g.tipo === 'luta'
                        ? '#ff4545'
                        : g.tipo === 'historia'
                        ? '#4db8ff'
                        : '#ffd34d',
                    backgroundColor:
                      g.tipo === 'luta'
                        ? 'rgba(255,50,50,0.22)'
                        : g.tipo === 'historia'
                        ? 'rgba(50,150,255,0.22)'
                        : 'rgba(255,210,50,0.22)',
                  }}
                />
              );
            })}
          </View>
        )}

        {notice ? (
          <Text style={styles.toast}>{notice}</Text>
        ) : null}
      </SafeAreaView>

      {/* DIÁLOGO */}
      {currentLine && (
        <View style={styles.dialogueBackdrop}>
          <View style={styles.dialogueBox}>
            <Image
              source={dialoguePortrait}
              resizeMode="contain"
              style={styles.dialoguePortrait}
            />

            <View style={styles.dialogueContent}>
              <Text style={styles.dialogueName}>
                {currentLine.nome}
              </Text>

              <Text style={styles.dialogueText}>
                {currentLine.texto}
              </Text>

              <Button
                title={
                  dialogueIndex + 1 < (dialogue?.length || 0)
                    ? 'CONTINUAR  ▶'
                    : 'FECHAR  ✕'
                }
                small
                onPress={() => {
                  if (
                    dialogue &&
                    dialogueIndex + 1 < dialogue.length
                  ) {
                    setDialogueIndex(dialogueIndex + 1);
                  } else {
                    setDialogue(null);
                    setDialogueIndex(0);

                    if (dialogueTrigger !== null) {
                      awaitingTriggerExit.current.add(
                        `${level}:${dialogueTrigger}`
                      );
                    }

                    setDialogueTrigger(null);

                    movementBlockedRef.current = false;
                  }
                }}
              />
            </View>
          </View>
        </View>
      )}

      {/* MODAL DO DESENVOLVEDOR */}
      {devModal && (
        <View style={styles.menuBackdrop}>
          {/* Área externa: tocar aqui fecha o modal. */}
          <Pressable
            onPress={closeDevModal}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />

          {/* O conteúdo não fica mais dentro de um Pressable. */}
          <View
            style={{
              width: '88%',
              maxWidth: 420,
              maxHeight: '88%',
            }}
          >
            <ScrollView
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <Panel style={{ width: '100%' }}>
                <Text style={styles.sectionTitle}>
                  🛠 MODO DESENVOLVEDOR
                </Text>

                {devAuthorized ? (
                  <>
                    <Text style={styles.body}>
                      Ferramentas de inspeção do mapa.
                    </Text>

                    <Section title="VISUALIZAÇÃO DO MAPA">
                      <Button
                        title={showPaths ? 'OCULTAR CAMINHOS' : 'MOSTRAR CAMINHOS'}
                        onPress={() => setShowPaths(v => !v)}
                      />

                      <Button
                        title={showGrid ? 'OCULTAR GRADE' : 'MOSTRAR GRADE'}
                        onPress={() => setShowGrid(v => !v)}
                      />

                      <Button
                        title={showTriggers ? 'OCULTAR GATILHOS' : 'MOSTRAR GATILHOS'}
                        onPress={() => setShowTriggers(v => !v)}
                      />

                      <Button
                        title={
                          showFullMap
                            ? 'VOLTAR AO ZOOM DO PERSONAGEM'
                            : 'VISUALIZAR MAPA INTEIRO'
                        }
                        onPress={() => setShowFullMap(v => !v)}
                      />
                    </Section>

                    <Section title="ACESSO DO DESENVOLVEDOR">
                      <Button
                        title="DESATIVAR MODO DEV"
                        color="#9e3535"
                        onPress={() => {
                          setDevAuthorized(false);
                          setShowPaths(false);
                          setShowGrid(false);
                          setShowTriggers(false);
                          setShowFullMap(false);
                          closeDevModal();
                        }}
                      />
                    </Section>
                  </>
                ) : (
                  <Section title="AUTENTICAÇÃO">
                    <Text style={styles.body}>
                      Digite a senha de desenvolvedor para liberar as ferramentas de inspeção.
                    </Text>

                    <Field
                      label="SENHA DO DESENVOLVEDOR"
                      value={devPassword}
                      onChangeText={setDevPassword}
                      secureTextEntry
                      showPasswordToggle
                      placeholder="Senha de desenvolvedor"
                    />

                    {devError ? (
                      <Text style={styles.error}>{devError}</Text>
                    ) : null}

                    <Button
                      title="ENTRAR"
                      onPress={() => {
                        const expected =
                          process.env.EXPO_PUBLIC_DEV_PASSWORD ||
                          'admin123';

                        if (devPassword === expected) {
                          setDevAuthorized(true);
                          setDevError('');
                          setDevPassword('');
                        } else {
                          setDevError(
                            'Senha de desenvolvedor incorreta!'
                          );
                        }
                      }}
                    />
                  </Section>
                )}

                <Button
                  title="FECHAR"
                  color="#51402d"
                  onPress={closeDevModal}
                />
              </Panel>
            </ScrollView>
          </View>
        </View>
      )}

      {/* MENU PRINCIPAL */}
      {menu && (
        <View style={styles.menuBackdrop}>
          <Pressable
            onPress={closeMenu}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />

          <View
            style={{
              width: '88%',
              maxWidth: 420,
              maxHeight: '88%',
            }}
          >
            <ScrollView
              showsVerticalScrollIndicator
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <Panel style={{ width: '100%' }}>
                <View style={styles.rowBetween}>
                  <Text style={styles.sectionTitle}>MENU</Text>

                  <Pressable onPress={closeMenu}>
                    <Text style={styles.link}>FECHAR ✕</Text>
                  </Pressable>
                </View>

                <Text style={styles.body}>
                  Cinzas de Eldrhaven
                </Text>

                <Section title="CONFIGURAÇÕES DE MOVIMENTAÇÃO">
                  <Text style={[styles.body, { marginBottom: 10 }]}>
                    Escolha como deseja controlar seu personagem.
                  </Text>

                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 8,
                    }}
                  >
                    <Pressable
                      onPress={() => {
                        stopMove();
                        setMovementMode('arrows');
                      }}
                      style={{
                        flex: 1,
                        minHeight: 68,
                        borderRadius: 8,
                        borderWidth: 2,
                        borderColor:
                          movementMode === 'arrows'
                            ? '#d6ad70'
                            : '#665039',
                        backgroundColor:
                          movementMode === 'arrows'
                            ? '#59432b'
                            : '#30251b',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 8,
                      }}
                    >
                      <Text style={{ fontSize: 22, color: '#f0d09a' }}>
                        ⊕
                      </Text>

                      <Text
                        style={{
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 'bold',
                          marginTop: 4,
                        }}
                      >
                        SETAS
                      </Text>

                      <Text
                        style={{
                          color: movementMode === 'arrows' ? '#b9f2b9' : '#b5a38c',
                          fontSize: 10,
                        }}
                      >
                        {movementMode === 'arrows' ? 'ATIVO' : 'SELECIONAR'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        stopMove();
                        setMovementMode('joystick');
                      }}
                      style={{
                        flex: 1,
                        minHeight: 68,
                        borderRadius: 8,
                        borderWidth: 2,
                        borderColor:
                          movementMode === 'joystick'
                            ? '#d6ad70'
                            : '#665039',
                        backgroundColor:
                          movementMode === 'joystick'
                            ? '#59432b'
                            : '#30251b',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 8,
                      }}
                    >
                      <Text style={{ fontSize: 22, color: '#f0d09a' }}>
                        ◉
                      </Text>

                      <Text
                        style={{
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 'bold',
                          marginTop: 4,
                        }}
                      >
                        JOYSTICK
                      </Text>

                      <Text
                        style={{
                          color: movementMode === 'joystick' ? '#b9f2b9' : '#b5a38c',
                          fontSize: 10,
                        }}
                      >
                        {movementMode === 'joystick' ? 'ATIVO' : 'SELECIONAR'}
                      </Text>
                    </Pressable>
                  </View>
                </Section>

                <Section title="PERSONAGEM">
                  <Button
                    title="ATUALIZAR STATUS"
                    onPress={() => {
                      closeMenu();
                      void loadData();
                    }}
                    color="#315b3b"
                  />

                  <Button
                    title="TROCAR PERSONAGEM"
                    onPress={() => {
                      closeMenu();
                      onChangeCharacter();
                    }}
                    color="#51402d"
                  />
                </Section>

                <Section title="CONTA">
                  <Button
                    title="SAIR DA CONTA"
                    onPress={onLogout}
                    color="#9e3535"
                  />
                </Section>
              </Panel>
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}