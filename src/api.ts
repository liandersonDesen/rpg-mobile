import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://rpg-medieval-0u11.onrender.com').replace(/\/$/, '');
export type ApiError = Error & { status?: number; retryAfter?: number };
let onUnauthorized: (() => void) | undefined;
export function setUnauthorizedHandler(handler?: () => void) { onUnauthorized = handler; }

function errorMessage(data: unknown): string {
  if (!data || typeof data !== 'object' || !('detail' in data)) return 'Erro inesperado ao comunicar com o servidor.';
  const detail = (data as { detail: unknown }).detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((item) => {
    if (!item || typeof item !== 'object') return String(item);
    const e = item as { loc?: unknown[]; msg?: string };
    return `${e.loc?.filter((x) => x !== 'body').join('.') || 'Campo'}: ${e.msg || 'valor inválido'}`;
  }).join(' | ');
  return String(detail);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = await AsyncStorage.getItem('access_token');
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return undefined as T;
  let data: unknown = null;
  try { data = await response.json(); } catch { data = null; }
  if (!response.ok) {
    if (response.status === 401 && endpoint !== '/login' && endpoint !== '/jogadores') {
      await AsyncStorage.multiRemove(['access_token', 'personagem_id', 'codigo_avatar']);
      onUnauthorized?.();
    }
    const error = new Error(errorMessage(data)) as ApiError;
    error.status = response.status;
    const retry = response.headers.get('Retry-After');
    error.retryAfter = retry ? Number(retry) : undefined;
    throw error;
  }
  return data as T;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T,>(path: string) => request<T>(path, { method: 'DELETE' }),
  async checkStatus() { try { return (await fetch(`${API_URL}/`)).ok; } catch { return false; } },
};
