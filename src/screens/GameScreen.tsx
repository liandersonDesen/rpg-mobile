import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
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
  Loading,
  Panel,
} from '../components/ui';

import BattleScreen from './BattleScreen';
import DirectionalControl from '../components/DirectionalControl';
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

  const [battle, setBattle] = useState(false);

  const [dialogue, setDialogue] = useState<Fala[] | null>(null);

  const [dialogueIndex, setDialogueIndex] = useState(0);

  const [completed, setCompleted] = useState<Record<number, number[]>>({});

  const [menu, setMenu] = useState(false);

  const [moving, setMoving] = useState(false);

  const [frame, setFrame] = useState(0);

  const [devAuthorized, setDevAuthorized] = useState(false);

  const [devModal, setDevModal] = useState(false);

  const [devPassword, setDevPassword] = useState('');

  const [devError, setDevError] = useState('');

  const [showPaths, setShowPaths] = useState(false);

  const [showGrid, setShowGrid] = useState(false);

  const [loading, setLoading] = useState(true);

  const [notice, setNotice] = useState('');

  const { width, height } = useWindowDimensions();

  const zoom = 3.5;

  const sceneW = 1024 * zoom;
  const sceneH = 1024 * zoom;

  const activeLevel = niveis[level];

  const centerX =
    width / 2 - (pos.x + 16) * zoom;

  const centerY =
    height * 0.43 - (pos.y + 16) * zoom;

  const translateX = Math.min(
    0,
    Math.max(width - sceneW, centerX)
  );

  const translateY = Math.min(
    0,
    Math.max(height - sceneH, centerY)
  );

  const moveRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  // Animação dos quadros de caminhada.
  useEffect(() => {
    if (!moving) {
      setFrame(0);
      return;
    }

    const timer = setInterval(() => {
      setFrame(value => (value + 1) % 8);
    }, 140);

    return () => clearInterval(timer);
  }, [moving]);

  const move = useCallback((dx: number, dy: number) => {
    if (battle || dialogue || menu || devModal) {
      return;
    }

    const old = posRef.current;

    const nx = old.x + dx;
    const ny = old.y + dy;

    const paths = activeLevel.caminhosPermitidos;

    const footOffset = level === 3 ? 16 : 22;

    const valid = (x: number, y: number) =>
      paths.some(r =>
        x + 16 >= r.xMin &&
        x + 16 <= r.xMax &&
        y + footOffset >= r.yMin &&
        y + footOffset <= r.yMax
      );

    const xOk = valid(nx, old.y);
    const yOk = valid(old.x, ny);

    if (!xOk && !yOk) {
      return;
    }

    const next = {
      x: xOk ? nx : old.x,
      y: yOk ? ny : old.y,
    };

    posRef.current = next;

    setPos(next);

    if (dx < 0) {
      setDirection(1);
    } else if (dx > 0) {
      setDirection(2);
    } else if (dy < 0) {
      setDirection(3);
    } else if (dy > 0) {
      setDirection(0);
    }

    const px = next.x + 16;
    const py = next.y + footOffset;

    const done = completed[level] || [];

    const triggerIndex = activeLevel.gatilhos.findIndex(
      (g, i) =>
        !done.includes(i) &&
        px >= g.xMin &&
        px <= g.xMax &&
        py >= g.yMin &&
        py <= g.yMax
    );

    if (triggerIndex >= 0) {
      const trigger = activeLevel.gatilhos[triggerIndex];

      if (trigger.tipo === 'luta') {
        setBattleEnemy(
          trigger.inimigo ||
          enemies[
            Math.floor(
              Math.random() * Math.max(enemies.length, 1)
            )
          ] ||
          'lobo'
        );

        setBattleTrigger(triggerIndex);
        setBattle(true);
      }

      if (trigger.tipo === 'historia') {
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
      }

      if (trigger.tipo === 'proxima_fase' && level < 3) {
        const spawn = niveis[level + 1].posicaoInicial;

        posRef.current = spawn;

        setLevel(level + 1);
        setPos(spawn);
      }

      if (trigger.tipo === 'fase_anterior' && level > 1) {
        const spawn = niveis[level - 1].posicaoInicial;

        posRef.current = spawn;

        setLevel(level - 1);
        setPos(spawn);
      }
    }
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

  // Velocidade reduzida:
  // Antes: 8 pixels a cada 115ms.
  // Agora: 3 pixels a cada 140ms.
  const startMove = (dx: number, dy: number) => {
    setMoving(true);

    move(dx, dy);

    if (moveRef.current) {
      clearInterval(moveRef.current);
    }

    moveRef.current = setInterval(() => {
      move(dx, dy);
    }, 140);
  };

  const stopMove = () => {
    setMoving(false);

    if (moveRef.current) {
      clearInterval(moveRef.current);
    }

    moveRef.current = null;
  };

  const finishBattle = (
    result: 'vitoria' | 'derrota' | 'fuga'
  ) => {
    setBattle(false);

    if (result === 'vitoria' && battleTrigger !== null) {
      setCompleted(old => ({
        ...old,
        [level]: [
          ...(old[level] || []),
          battleTrigger,
        ],
      }));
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

  const dialoguePortrait = currentLine?.nome.includes('Elfa')
    ? NPCS.elfa
    : currentLine?.nome.includes('Anão')
    ? NPCS.anao
    : FIGHTERS[currentClass] || FIGHTERS.guerreiro;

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
              onPress={() => setDevModal(true)}
            >
              <Text style={styles.menuButtonText}>⚙</Text>
            </Pressable>

            <Pressable
              style={styles.menuButton}
              onPress={() => setMenu(true)}
            >
              <Text style={styles.menuButtonText}>☰</Text>
            </Pressable>
          </View>
        </View>

        <StatusHUD character={player} />

        {/* CONTROLES */}
        <View style={styles.controls}>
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

          <Pressable
            style={styles.actionCircle}
            onPress={() => void loadData()}
          >
            <Text style={styles.actionCircleText}>⟳</Text>
            <Text style={styles.actionCaption}>STATUS</Text>
          </Pressable>
        </View>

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
              style={{
                backgroundColor: '#263b2c',
                padding: 6,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 10 }}>
                CAMINHOS
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowGrid(v => !v)}
              style={{
                backgroundColor: '#263b2c',
                padding: 6,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 10 }}>
                GRADE
              </Text>
            </Pressable>
          </View>
        )}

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
          <Panel style={{ width: '88%', maxWidth: 380 }}>
            <Text style={styles.sectionTitle}>
              🛠 MODO DESENVOLVEDOR
            </Text>

            {devAuthorized ? (
              <>
                <Text style={styles.body}>
                  Ferramentas de inspeção do mapa liberadas.
                </Text>

                <Button
                  title={
                    showPaths
                      ? 'OCULTAR CAMINHOS'
                      : 'MOSTRAR CAMINHOS'
                  }
                  onPress={() => setShowPaths(v => !v)}
                />

                <Button
                  title={
                    showGrid
                      ? 'OCULTAR GRADE'
                      : 'MOSTRAR GRADE'
                  }
                  onPress={() => setShowGrid(v => !v)}
                />

                <Button
                  title="DESATIVAR MODO DEV"
                  color="#9e3535"
                  onPress={() => {
                    setDevAuthorized(false);
                    setShowPaths(false);
                    setShowGrid(false);
                    setDevModal(false);
                  }}
                />
              </>
            ) : (
              <>
                <Text style={styles.body}>
                  Digite a senha de desenvolvedor para liberar as ferramentas de edição.
                </Text>

                <TextInput
                  value={devPassword}
                  onChangeText={setDevPassword}
                  secureTextEntry
                  placeholder="Senha de desenvolvedor"
                  placeholderTextColor="#8c8174"
                  style={styles.input}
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
              </>
            )}

            <Button
              title="FECHAR"
              color="#51402d"
              onPress={() => {
                setDevModal(false);
                setDevError('');
              }}
            />
          </Panel>
        </View>
      )}

      {/* MENU PRINCIPAL */}
      {menu && (
        <View style={styles.menuBackdrop}>
          <Panel style={{ width: '88%', maxWidth: 360 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>MENU</Text>

              <Pressable onPress={() => setMenu(false)}>
                <Text style={styles.link}>FECHAR ✕</Text>
              </Pressable>
            </View>

            <Text style={styles.body}>
              Cinzas de Eldrhaven
            </Text>

            <Button
              title="ATUALIZAR STATUS"
              onPress={() => {
                setMenu(false);
                void loadData();
              }}
              color="#315b3b"
            />

            <Button
              title="TROCAR PERSONAGEM"
              onPress={() => {
                setMenu(false);
                onChangeCharacter();
              }}
              color="#51402d"
            />

            <Button
              title="SAIR DA CONTA"
              onPress={onLogout}
              color="#9e3535"
            />
          </Panel>
        </View>
      )}
    </View>
  );
}