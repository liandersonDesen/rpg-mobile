import { api } from './api';
import type { AvatarResposta, Batalha, Classe, DescansoResposta, Magia, Personagem, TokenResposta, TurnoResposta } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  async login(email: string, senha: string) {
    const token = await api.post<TokenResposta>('/login', { email, senha });
    await AsyncStorage.setItem('access_token', token.access_token);
    return token;
  },
  cadastrar(email: string, senha: string) { return api.post('/jogadores', { email, senha }); },
  async logout() { await AsyncStorage.multiRemove(['access_token', 'personagem_id', 'codigo_avatar']); },
};
export const personagemService = {
  listar: () => api.get<Personagem[]>('/personagens'),
  criar: (nome: string, avatar: Classe) => api.post<Personagem>('/personagens', { nome, avatar }),
  descansar: (id: string) => api.post<DescansoResposta>(`/personagens/${id}/descanso`),
  buscar: (id: string) => api.get<Personagem>(`/personagens/${id}`),
};
export const avatarService = { listar: () => api.get<AvatarResposta[]>('/avatares') };
export const batalhaService = {
  iniciar: (personagem_id: string, inimigo?: string) => api.post<Batalha>('/batalhas', { personagem_id, ...(inimigo ? { inimigo } : {}) }),
  emAndamento: (id: string) => api.get<Batalha>(`/batalhas/em-andamento?personagem_id=${encodeURIComponent(id)}`),
  buscar: (id: string) => api.get<Batalha>(`/batalhas/${id}`),
  acao: (id: string, acao: 'atacar' | 'beber_pocao' | 'fugir') => api.post<TurnoResposta>(`/batalhas/${id}/acoes`, { acao }),
  magia: (id: string, magia: Magia['codigo']) => api.post<TurnoResposta>(`/batalhas/${id}/acoes`, { acao: 'magia', magia }),
};
export const magiaService = { listar: () => api.get<Magia[]>('/magias') };
export const inimigoService = { listar: () => api.get<Array<{ codigo: string }>>('/inimigos') };
