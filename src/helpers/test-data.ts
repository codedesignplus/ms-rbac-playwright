/**
 * test-data.ts
 * Helpers para generar datos de prueba válidos para Rbac
 */

import type { APIRequestContext } from '@playwright/test';
import { cleanupTracker } from './cleanup-tracker';
import { CreateRbacDto, UpdateRbacDto, RbacPermissionDto, Role, Resource, HttpMethodEnum, AddPermissionDto } from '../types';

/**
 * Genera datos de prueba para Role
 */
export function generateTestRole(overrides: Partial<Role> = {}): Role {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    name: overrides.name ?? `Test Role ${Date.now()}`,
  };
}

/**
 * Genera datos de prueba para Resource
 */
export function generateTestResource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    module: overrides.module ?? 'TestModule',
    service: overrides.service ?? 'TestService',
    controller: overrides.controller ?? 'TestController',
    action: overrides.action ?? 'TestAction',
    method: overrides.method ?? HttpMethodEnum.GET,
  };
}

/**
 * Genera datos de prueba para RbacPermission
 */
export function generateTestPermission(overrides: Partial<RbacPermissionDto> = {}): RbacPermissionDto {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    role: overrides.role ?? generateTestRole(),
    resource: overrides.resource ?? generateTestResource(),
  };
}

/**
 * Genera un Rbac de prueba con datos válidos.
 * @param overrides Sobreescribir campos específicos
 * @param autoCleanup Si es true, registra el rbac para limpieza automática
 */
export function generateTestRbac(
  overrides: Partial<CreateRbacDto> = {},
  autoCleanup: boolean = true
): CreateRbacDto {
  const timestamp = Date.now();
  const rbacId = overrides.id ?? crypto.randomUUID();

  const rbac: CreateRbacDto = {
    id: rbacId,
    name: `Test Rbac ${timestamp}`,
    description: `Description for test rbac ${timestamp}`,
    rbacPermissions: overrides.rbacPermissions ?? [generateTestPermission()],
    ...overrides,
  };

  if (autoCleanup) {
    cleanupTracker.trackRbac(rbacId);
  }

  return rbac;
}

/**
 * Crea un Rbac de prueba en el API.
 * @param api Cliente HTTP autenticado
 * @param overrides Sobreescribir campos específicos
 * @param autoCleanup Si es true, registra el rbac para limpieza automática
 * @returns ID del rbac creado
 */
export async function createTestRbac(
  api: APIRequestContext,
  overrides: Partial<CreateRbacDto> = {},
  autoCleanup: boolean = true
): Promise<string> {
  const rbac = generateTestRbac(overrides, autoCleanup);

  const res = await api.post('/api/rbac', { data: rbac });

  if (!res.ok()) {
    throw new Error(`Failed to create test rbac: ${res.status()} ${await res.text()}`);
  }

  return rbac.id!;
}

/**
 * Genera datos de prueba para AddPermission
 */
export function generateAddPermissionDto(
  rbacId: string,
  overrides: Partial<AddPermissionDto> = {}
): AddPermissionDto {
  return {
    id: rbacId,
    idRbacPermission: overrides.idRbacPermission ?? crypto.randomUUID(),
    role: overrides.role ?? generateTestRole(),
    resource: overrides.resource ?? generateTestResource(),
  };
}
