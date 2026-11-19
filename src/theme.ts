import { StyleSheet } from 'react-native';

export const C = {
  bg: '#100d0a',
  panel: 'rgba(28,24,20,0.96)',
  panel2: '#1b1712',
  gold: '#e6951b',
  gold2: '#f8b259',
  border: '#8b6b43',
  text: '#e6dfd5',
  muted: '#b8a995',
  green: '#58d888',
  red: '#e35b5b',
  blue: '#4c91df',
};

export const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  loadingText: {
    color: C.gold2,
    marginTop: 18,
    textAlign: 'center',
    fontFamily: 'monospace',
    fontSize: 13,
  },

  title: {
    color: C.gold2,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 22,
    textShadowColor: '#000',
    textShadowRadius: 8,
    textShadowOffset: { width: 2, height: 3 },
  },

  titleSmall: {
    color: C.gold2,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 1,
  },

  panel: {
    backgroundColor: C.panel,
    borderWidth: 3,
    borderColor: C.border,
    borderTopColor: '#a88455',
    borderRadius: 7,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },

  sectionTitle: {
    color: C.gold,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
    marginBottom: 14,
  },

  label: {
    color: '#c2b29c',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: 1,
  },

  input: {
    backgroundColor: '#110e0b',
    borderWidth: 2,
    borderColor: '#54402a',
    borderRadius: 4,
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: 'monospace',
    fontSize: 13,
  },

  button: {
    backgroundColor: C.gold,
    borderWidth: 2,
    borderColor: '#f8d838',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },

  body: {
    color: C.text,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },

  muted: {
    color: C.muted,
    fontSize: 11,
    marginTop: 3,
  },

  mutedCenter: {
    color: '#999',
    textAlign: 'center',
    fontSize: 10,
    marginBottom: 6,
  },

  link: {
    color: C.gold2,
    fontSize: 12,
    fontWeight: 'bold',
  },

  error: {
    color: '#ff8888',
    backgroundColor: 'rgba(197,48,48,0.2)',
    borderColor: '#c53030',
    borderWidth: 1,
    padding: 9,
    marginBottom: 12,
    fontSize: 12,
  },

  notice: {
    color: '#9de0ad',
    marginBottom: 12,
    fontSize: 12,
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  topBar: {
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  classChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    backgroundColor: '#110e0b',
    borderWidth: 2,
    borderColor: '#54402a',
    borderRadius: 5,
    marginBottom: 8,
  },

  classSelected: {
    borderColor: C.gold,
  },

  classImage: {
    width: 58,
    height: 58,
    resizeMode: 'contain',
    backgroundColor: '#1c1814',
    borderRadius: 5,
  },

  cardTitle: {
    color: C.gold2,
    fontWeight: 'bold',
    fontSize: 13,
  },

  characterCard: {
    backgroundColor: '#110e0b',
    borderWidth: 2,
    borderColor: '#54402a',
    borderRadius: 5,
    padding: 12,
    marginBottom: 10,
  },

  statLine: {
    fontSize: 12,
    marginTop: 6,
  },

  gold: {
    color: C.gold2,
    fontWeight: 'bold',
    fontSize: 14,
  },

  // EXPLORAÇÃO DO MAPA

  gameRoot: {
    flex: 1,
    backgroundColor: '#090909',
    overflow: 'hidden',
  },

  gameOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },

  gameHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  gameLevel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.65)',
    padding: 8,
    borderRadius: 5,
  },

  gamePlayer: {
    color: '#f2d8a7',
    fontSize: 10,
    marginTop: 4,
    marginLeft: 6,
    textShadowColor: '#000',
    textShadowRadius: 4,
  },

  menuButton: {
    width: 42,
    height: 42,
    backgroundColor: 'rgba(0,0,0,0.78)',
    borderWidth: 2,
    borderColor: '#506850',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuButtonText: {
    color: '#fff',
    fontSize: 22,
  },

  hud: {
    alignSelf: 'flex-start',
    width: 160,
    backgroundColor: 'rgba(0,0,0,0.78)',
    padding: 9,
    borderWidth: 1,
    borderColor: '#8b6b43',
    borderRadius: 6,
  },

  hudName: {
    color: C.gold2,
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  hudStat: {
    color: '#fff',
    fontSize: 10,
    marginTop: 3,
  },

  bar: {
    height: 7,
    backgroundColor: '#49433b',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 3,
    marginBottom: 3,
  },

  barFill: {
    height: '100%',
  },

  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 6,
  },

  dpad: {
    width: 166,
    height: 166,
    justifyContent: 'space-between',
  },

  dpadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  dpadButton: {
    width: 52,
    height: 52,
    backgroundColor: 'rgba(28,24,20,0.88)',
    borderWidth: 2,
    borderColor: '#a88455',
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dpadText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },

  dpadEmpty: {
    width: 52,
    height: 52,
  },

  dpadCenter: {
    width: 52,
    height: 52,
    backgroundColor: 'rgba(28,24,20,0.5)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dpadCenterText: {
    color: C.gold,
    fontSize: 22,
  },

  actionCircle: {
    width: 66,
    height: 66,
    borderRadius: 40,
    backgroundColor: 'rgba(28,24,20,0.9)',
    borderWidth: 2,
    borderColor: '#a88455',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  actionCircleText: {
    color: '#fff',
    fontSize: 23,
  },

  actionCaption: {
    color: C.gold2,
    fontSize: 8,
    fontWeight: 'bold',
  },

  toast: {
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 8,
    borderRadius: 5,
  },

  // DIÁLOGOS

  dialogueBackdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 12,
  },

  dialogueBox: {
    width: '100%',
    maxWidth: 760,
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(24,19,14,0.97)',
    borderWidth: 2,
    borderColor: C.gold,
    borderRadius: 8,
    padding: 9,
    gap: 10,
    elevation: 12,
  },

  dialoguePortrait: {
    width: 82,
    height: 96,
    backgroundColor: '#17120e',
    borderRadius: 5,
  },

  dialogueContent: {
    flex: 1,
    justifyContent: 'center',
  },

  dialogueName: {
    color: C.gold2,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 5,
  },

  dialogueText: {
    color: C.text,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 4,
  },

  menuBackdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 30,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  // BATALHA

  battleRoot: {
    flex: 1,
    backgroundColor: '#17251b',
    justifyContent: 'center',
  },

  battleScreen: {
    flex: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    justifyContent: 'space-between',
  },

  battleArena: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
    maxHeight: '72%',
  },

  battleSide: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 4,
  },

  battleEnemyImage: {
    width: '43%',
    maxWidth: 128,
  },

  battlePlayerImage: {
    width: '43%',
    maxWidth: 128,
  },

  battleInfoPanel: {
    flex: 1,
    minWidth: 0,
    padding: 6,
    borderWidth: 1,
    borderRadius: 5,
  },

  battleName: {
    color: C.gold2,
    fontSize: 10,
    fontWeight: '900',
  },

  battleMeta: {
    color: C.text,
    fontSize: 9,
    marginTop: 2,
  },

  battleVersus: {
    color: C.gold2,
    fontWeight: '900',
    fontSize: 13,
    paddingHorizontal: 2,
  },

  battleActionPanel: {
    backgroundColor: 'rgba(39,75,55,0.96)',
    borderWidth: 1,
    borderColor: '#9cba8e',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 4,
  },

  battleMessage: {
    color: '#fff',
    fontSize: 10,
    lineHeight: 13,
    marginBottom: 2,
  },

  battleActionGrid: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    gap: 5,
  },

  battleActionButton: {
    flex: 1,
    minWidth: 0,
  },

  spellArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  spellList: {
    alignItems: 'center',
    gap: 5,
  },

  spellButton: {
    minWidth: 110,
  },

  battleResult: {
    color: C.gold2,
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    paddingVertical: 5,
  },
});