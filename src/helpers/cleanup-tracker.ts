/**
 * cleanup-tracker.ts
 * Registro global de recursos creados en tests para limpieza automática
 * después de cada test.
 */

import type { APIRequestContext } from '@playwright/test';

class CleanupTracker {
  private rbacIds: Set<string> = new Set();

  /**
   * Registra un Rbac para limpieza automática.
   */
  trackRbac(id: string): void {
    this.rbacIds.add(id);
  }

  /**
   * Limpia todos los recursos registrados.
   */
  async cleanupAll(api: APIRequestContext): Promise<void> {
    // Eliminar Rbacs
    for (const id of this.rbacIds) {
      try {
        await api.delete(apiPath(`/api/rbac/${id}`));
      } catch (error) {
        console.warn(`⚠️ No se pudo eliminar Rbac ${id}:`, error);
      }
    }

    this.reset();
  }

  /**
   * Reinicia el tracker (útil para tests beforeAll/afterAll).
   */
  reset(): void {
    this.rbacIds.clear();
  }
}

export const cleanupTracker = new CleanupTracker();
