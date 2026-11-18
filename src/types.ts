export type Classe = 'guerreiro' | 'mago' | 'ladino';
export interface TokenResposta { access_token: string; token_type: string; expira_em_segundos: number }
export interface AvatarResposta { codigo: string; nome: string; vida: number; mana: number; ataque: number; defesa: number; vida_por_nivel: number; mana_por_nivel: number; ataque_por_nivel: number; defesa_por_nivel: number }
export interface Personagem { id: string; nome: string; avatar: string; nivel: number; experiencia: number; xp_proximo_nivel: number | null; vida_atual: number; vida_maxima: number; mana_atual: number; mana_maxima: number; ataque: number; defesa: number; pocoes: number; descanso_liberado_em: string | null }
export interface Evento { tipo: string; ator: string; alvo: string; valor: number; vida_restante: number; magia: string; habilidade: string }
export interface Efeito { codigo: string; nome: string; turnos_restantes: number }
export interface Batalha { id: string; situacao: 'em_andamento' | 'vitoria' | 'derrota' | 'fuga'; personagem: { id: string; nome: string; vida_atual: number; vida_maxima: number; mana_atual: number; mana_maxima: number; ataque: number; efeitos: Efeito[]; pocoes: number; nivel: number; experiencia: number }; inimigo: { nome: string; vida_atual: number; vida_maxima: number; codigo: string; nivel: number; chefe: boolean; xp_da_vitoria: number }; prazo_do_turno: string; segundos_restantes: number; registro: Evento[] }
export interface Magia { codigo: 'bola_de_fogo' | 'golpe_furtivo' | 'grito_de_guerra'; nome: string; avatar: string; custo: number; causa_dano: boolean; descricao: string }
export interface TurnoResposta { eventos: Evento[]; batalha: Batalha }
export interface DescansoResposta { personagem: Personagem; vida_recuperada: number; mana_recuperada: number; pocoes_repostas: number; proximo_descanso_em: string; segundos_para_proximo_descanso: number }
export interface Fala { personagem: 'esquerda' | 'direita'; nome: string; texto: string; avatar?: string }
