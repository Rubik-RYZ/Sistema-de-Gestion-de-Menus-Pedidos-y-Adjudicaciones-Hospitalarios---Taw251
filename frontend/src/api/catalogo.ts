import { isAxiosError } from 'axios';
import type { Alimento } from '../types';
import alimentosData from '../data/alimentos.json';

export async function getAlimentos(): Promise<Alimento[]> {
  try {
    return Promise.resolve(alimentosData as Alimento[]);
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function getAlimento(id: number): Promise<Alimento | undefined> {
  try {
    return Promise.resolve((alimentosData as Alimento[]).find((a) => a.id === id));
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function createAlimento(data: Omit<Alimento, 'id'>): Promise<Alimento> {
  try {
    return Promise.resolve({ ...data, id: Date.now() } as Alimento);
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function updateAlimento(id: number, data: Partial<Alimento>): Promise<Alimento> {
  try {
    const alimento = (alimentosData as Alimento[]).find((a) => a.id === id);
    if (!alimento) throw new Error(`Alimento ${id} no encontrado`);
    return Promise.resolve({ ...alimento, ...data });
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function deleteAlimento(): Promise<string> {
  try {
    return Promise.resolve('Alimento desactivado correctamente');
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}
