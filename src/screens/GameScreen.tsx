import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, SafeAreaView, Text, View, useWindowDimensions } from 'react-native';
import { inimigoService, batalhaService, personagemService } from '../services';
import { MAPS, SPRITES } from '../assets';
import { niveis } from '../niveis';
import { C, styles } from '../theme';
import { Button, Loading, Panel } from '../components/ui';
import BattleScreen from './BattleScreen';
import DirectionalControl from '../components/DirectionalControl';
import StatusHUD from '../components/StatusHUD';
import type { Classe, Fala, Personagem } from '../types';
export default function GameScreen({ characterId, initialClass, onLogout, onHeroDead, onChangeCharacter }: { characterId: string; initialClass: Classe; onLogout: () => void; onHeroDead: () => void; onChangeCharacter: () => void }) {
  const [level, setLevel] = useState(1); const [pos, setPos] = useState(niveis[1].posicaoInicial); const posRef = useRef(niveis[1].posicaoInicial); const [direction, setDirection] = useState(2); const [player, setPlayer] = useState<Personagem | null>(null); const [enemies, setEnemies] = useState<string[]>([]); const [battleEnemy, setBattleEnemy] = useState('lobo'); const [battleTrigger, setBattleTrigger] = useState<number | null>(null); const [battle, setBattle] = useState(false); const [dialogue, setDialogue] = useState<Fala[] | null>(null); const [dialogueIndex, setDialogueIndex] = useState(0); const [completed, setCompleted] = useState<Record<number, number[]>>({}); const [menu, setMenu] = useState(false); const [loading, setLoading] = useState(true); const [notice, setNotice] = useState('');
  const { width, height } = useWindowDimensions(); const zoom = Math.max(0.72, Math.min(1.05, width / 420)); const sceneW = 1024 * zoom; const sceneH = 1024 * zoom;
  const activeLevel = niveis[level]; const centerX = width / 2 - (pos.x + 16) * zoom; const centerY = height * 0.43 - (pos.y + 16) * zoom;
  const translateX = Math.min(0, Math.max(width - sceneW, centerX)); const translateY = Math.min(0, Math.max(height - sceneH, centerY));
  const moveRef = useRef<any>(null);
  const loadData = useCallback(async () => { try { const [p, e] = await Promise.all([personagemService.buscar(characterId), inimigoService.listar()]); setPlayer(p); setEnemies(e.map(x => x.codigo)); try { const pending = await batalhaService.emAndamento(characterId); if (pending.situacao === 'em_andamento') { setBattleEnemy(pending.inimigo.codigo); setBattle(true); } } catch(err) { if ((err as any).status !== 404) console.warn(err); } } catch(e) { setNotice((e as Error).message); } finally { setLoading(false); } }, [characterId]);
  useEffect(() => { void loadData(); }, [loadData]);
  useEffect(() => () => { if (moveRef.current) clearInterval(moveRef.current); }, []);
  const move = useCallback((dx: number, dy: number) => {
    if (battle || dialogue || menu) return;
    const old = posRef.current;
    const nx = old.x + dx; const ny = old.y + dy;
    const paths = activeLevel.caminhosPermitidos;
    const footOffset = level === 3 ? 16 : 22;
    const valid = (x: number, y: number) => paths.some(r => x + 16 >= r.xMin && x + 16 <= r.xMax && y + footOffset >= r.yMin && y + footOffset <= r.yMax);
    const xOk = valid(nx, old.y); const yOk = valid(old.x, ny);
    if (!xOk && !yOk) return;
    const next = { x: xOk ? nx : old.x, y: yOk ? ny : old.y };
    posRef.current = next;
    setPos(next);
    if (dx < 0) setDirection(1); else if (dx > 0) setDirection(2); else if (dy < 0) setDirection(3); else if (dy > 0) setDirection(0);
    const px = next.x + 16; const py = next.y + footOffset;
    const done = completed[level] || [];
    const triggerIndex = activeLevel.gatilhos.findIndex((g, i) => !done.includes(i) && px >= g.xMin && px <= g.xMax && py >= g.yMin && py <= g.yMax);
    if (triggerIndex >= 0) {
      const trigger = activeLevel.gatilhos[triggerIndex];
      if (trigger.tipo === 'luta') { setBattleEnemy(trigger.inimigo || enemies[Math.floor(Math.random() * Math.max(enemies.length, 1))] || 'lobo'); setBattleTrigger(triggerIndex); setBattle(true); }
      if (trigger.tipo === 'historia') {
        const lines: Fala[] = trigger.idDialogo === 'conversa_elfa' ? [
          { personagem: 'esquerda', nome: player?.nome || 'Aventureiro', texto: 'Saudações, senhora da floresta. Você viu por onde o monstro fugiu?' },
          { personagem: 'direita', nome: 'Elfa Sylph', texto: 'Cuidado, aventureiro. A criatura se escondeu nas cavernas ao norte.' },
        ] : trigger.idDialogo === 'conversa_anao' ? [
          { personagem: 'esquerda', nome: player?.nome || 'Aventureiro', texto: 'Com licença, mestre ferreiro! Preciso de ajuda para consertar minha espada.' },
          { personagem: 'direita', nome: 'Anão Brokk', texto: 'Bah! Essa lâmina está cega. Vai me custar 50 moedas de ouro para amolar!' },
        ] : [{ personagem: 'direita', nome: 'Inscrição antiga', texto: trigger.mensagem || 'Você encontrou algo antigo neste reino...' }];
        setDialogue(lines); setDialogueIndex(0);
      }
      if (trigger.tipo === 'proxima_fase' && level < 3) { const spawn = niveis[level + 1].posicaoInicial; posRef.current = spawn; setLevel(level + 1); setPos(spawn); }
      if (trigger.tipo === 'fase_anterior' && level > 1) { const spawn = niveis[level - 1].posicaoInicial; posRef.current = spawn; setLevel(level - 1); setPos(spawn); }
    }
  }, [activeLevel, battle, completed, dialogue, enemies, level, menu, player]);
  const startMove = (dx: number, dy: number) => { move(dx, dy); if (moveRef.current) clearInterval(moveRef.current); moveRef.current = setInterval(() => move(dx, dy), 115); };
  const stopMove = () => { if (moveRef.current) clearInterval(moveRef.current); moveRef.current = null; };
  const finishBattle = (result: 'vitoria' | 'derrota' | 'fuga') => { setBattle(false); if (result === 'vitoria' && battleTrigger !== null) setCompleted(old => ({ ...old, [level]: [...(old[level] || []), battleTrigger] })); if (result === 'derrota') onHeroDead(); setBattleTrigger(null); void loadData(); };
  if (loading) return <Loading message="Carregando dados do herói em Eldrhaven..." />;
  if (battle) return <BattleScreen characterId={characterId} enemy={battleEnemy} classCode={player?.avatar as Classe || initialClass} onFinish={finishBattle} />;
  const currentSprite = SPRITES[(player?.avatar as Classe) || initialClass] || SPRITES.guerreiro;
  return <View style={styles.gameRoot}><View style={{ position: 'absolute', width: sceneW, height: sceneH, left: translateX, top: translateY }}><Image source={MAPS[level]} resizeMode="stretch" style={{ width: sceneW, height: sceneH, position: 'absolute' }} /><View style={{ position: 'absolute', left: pos.x * zoom, top: pos.y * zoom, width: 32 * zoom, height: 32 * zoom, overflow: 'hidden' }}><Image source={currentSprite} resizeMode="stretch" style={{ position: 'absolute', width: 256 * zoom, height: 128 * zoom, left: 0, top: -direction * 32 * zoom }} /></View></View>
    <SafeAreaView style={styles.gameOverlay}><View style={styles.gameHeader}><View style={{ flex: 1 }}><Text style={styles.gameLevel}>{activeLevel.nome}</Text><Text style={styles.gamePlayer}>{player?.nome} · NV {player?.nivel}</Text></View><Pressable style={styles.menuButton} onPress={() => setMenu(true)}><Text style={styles.menuButtonText}>☰</Text></Pressable></View>
      <StatusHUD character={player} />
      <View style={styles.controls}><View style={styles.dpad}><View style={styles.dpadRow}><View style={styles.dpadEmpty} /><DirectionalControl label="▲" onStart={() => startMove(0, -8)} onStop={stopMove} /><View style={styles.dpadEmpty} /></View><View style={styles.dpadRow}><DirectionalControl label="◀" onStart={() => startMove(-8, 0)} onStop={stopMove} /><View style={styles.dpadCenter}><Text style={styles.dpadCenterText}>✦</Text></View><DirectionalControl label="▶" onStart={() => startMove(8, 0)} onStop={stopMove} /></View><View style={styles.dpadRow}><View style={styles.dpadEmpty} /><DirectionalControl label="▼" onStart={() => startMove(0, 8)} onStop={stopMove} /><View style={styles.dpadEmpty} /></View></View><Pressable style={styles.actionCircle} onPress={() => void loadData()}><Text style={styles.actionCircleText}>⟳</Text><Text style={styles.actionCaption}>STATUS</Text></Pressable></View>
      {notice ? <Text style={styles.toast}>{notice}</Text> : null}
    </SafeAreaView>
    {dialogue && <View style={styles.dialogueBackdrop}><Panel style={{ width: '100%' }}><Text style={styles.sectionTitle}>{dialogue[dialogueIndex].nome}</Text><Text style={styles.body}>{dialogue[dialogueIndex].texto}</Text><Button title={dialogueIndex + 1 < dialogue.length ? 'CONTINUAR ▶' : 'FECHAR'} onPress={() => { if (dialogueIndex + 1 < dialogue.length) setDialogueIndex(dialogueIndex + 1); else setDialogue(null); }} /></Panel></View>}
    {menu && <View style={styles.menuBackdrop}><Panel style={{ width: '88%', maxWidth: 360 }}><View style={styles.rowBetween}><Text style={styles.sectionTitle}>MENU</Text><Pressable onPress={() => setMenu(false)}><Text style={styles.link}>FECHAR ✕</Text></Pressable></View><Text style={styles.body}>Cinzas de Eldrhaven</Text><Button title="ATUALIZAR STATUS" onPress={() => { setMenu(false); void loadData(); }} color="#315b3b" /><Button title="TROCAR PERSONAGEM" onPress={() => { setMenu(false); onChangeCharacter(); }} color="#51402d" /><Button title="SAIR DA CONTA" onPress={onLogout} color="#9e3535" /></Panel></View>}
  </View>;
}

