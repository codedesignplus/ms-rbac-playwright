/**
 * Types & DTOs for ms-rbac
 */

// ─────────────────────────────────────────────────────────────────────────────
// Value Objects
// ─────────────────────────────────────────────────────────────────────────────

export enum HttpMethodEnum {
  None = 0,
  POST = 1,
  PUT = 2,
  DELETE = 3,
  PATH = 4,
  GET = 5
}

export interface Role {
  id: string;
  name: string;
}

export interface Resource {
  id: string;
  module: string;
  service: string;
  controller: string;
  action: string;
  method: HttpMethodEnum;
}

// ─────────────────────────────────────────────────────────────────────────────
// RBAC DTOs
// ─────────────────────────────────────────────────────────────────────────────

export interface RbacPermissionDto {
  id: string;
  role: Role;
  resource: Resource;
}

export interface RbacDto {
  id: string;
  name: string;
  description: string;
  permissions: RbacPermissionDto[];
  isActive: boolean;
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Paginación (CodeDesignPlus.Net.Core.Abstractions.Models.Pager)
// ─────────────────────────────────────────────────────────────────────────────

export interface Pagination<T> {
  data: T[];
  totalCount: number;
  limit: number;
  skip: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Comandos (Request DTOs)
// ─────────────────────────────────────────────────────────────────────────────

export interface CreateRbacDto {
  id?: string;
  name: string;
  description: string;
  rbacPermissions?: RbacPermissionDto[];
}

export interface UpdateRbacDto {
  id?: string;
  name: string;
  description: string;
  isActive: boolean;
  rbacPermissions?: RbacPermissionDto[];
}

export interface AddPermissionDto {
  id?: string;
  idRbacPermission: string;
  role: Role;
  resource: Resource;
}

// ─────────────────────────────────────────────────────────────────────────────
// Problem Details (RFC 7807) - Respuestas de error 400
// ─────────────────────────────────────────────────────────────────────────────

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
  extensions?: {
    layer?: string;        // "Application", "Infrastructure", "Domain"
    error_code?: string;   // Código de error específico (ej: "203")
    [key: string]: any;    // Permite otras extensiones
  };
}
