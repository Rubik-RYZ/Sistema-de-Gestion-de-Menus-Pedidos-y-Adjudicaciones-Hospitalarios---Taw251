import { isAxiosError } from 'axios';
import type { PlanMenu } from '../types';
import planesData from '../data/planes.json';

export async function getPlanes(): Promise<PlanMenu[]> {
  try {
    return Promise.resolve(planesData as PlanMenu[]);
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function getPlan(id: number): Promise<PlanMenu | undefined> {
  try {
    return Promise.resolve((planesData as PlanMenu[]).find((p) => p.id === id));
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function createPlan(data: Omit<PlanMenu, 'id'>): Promise<PlanMenu> {
  try {
    return Promise.resolve({ ...data, id: Date.now() } as PlanMenu);
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function updatePlan(id: number, data: Partial<PlanMenu>): Promise<PlanMenu> {
  try {
    const plan = (planesData as PlanMenu[]).find((p) => p.id === id);
    if (!plan) throw new Error(`Plan ${id} no encontrado`);
    return Promise.resolve({ ...plan, ...data });
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}

export async function deletePlan(): Promise<string> {
  try {
    return Promise.resolve('Plan archivado correctamente');
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error);
    }
    throw error;
  }
}
