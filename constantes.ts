// constantes.ts
export type Estado = 'pendiente' | 'en curso' | 'terminada' | 'cancelada';
export type Dificultad = 'fácil' | 'medio' | 'difícil';

export const DIFICULTAD_MAP: { [key: number]: Dificultad } = {
    1: 'fácil',
    2: 'medio',
    3: 'difícil',
};

export const DIFICULTAD_EMOJI: { [key in Dificultad]: string } = {
    'fácil': '⭐',
    'medio': '⭐⭐',
    'difícil': '⭐⭐⭐',
};

export const ESTADO_MAP: { [key: number]: Estado } = {
    1: 'pendiente',
    2: 'en curso',
    3: 'terminada',
    4: 'cancelada',
};

// Constantes del archivo tarea.ts original
export const ESTADOS = Object.freeze({
  PENDIENTE: 'pendiente',
  EN_CURSO: 'en curso',
  TERMINADA: 'terminada',
  CANCELADA: 'cancelada'
});

export const DIFICULTADES = Object.freeze({
  FACIL: 'fácil',
  MEDIO: 'medio',
  DIFICIL: 'difícil'
});