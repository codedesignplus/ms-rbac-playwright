# ms-rbac-playwright

E2E, smoke y regression tests para el microservicio RBAC (Role-Based Access Control) usando Playwright.

## Estructura del Proyecto

```
ms-rbac-playwright/
├── src/
│   ├── config/
│   │   └── environments.ts          # Configuración por ambiente (local/staging)
│   ├── fixtures/
│   │   └── index.ts                 # Fixtures de Playwright (api, anonApi, env)
│   ├── helpers/
│   │   ├── cleanup-tracker.ts       # Sistema de limpieza automática de recursos
│   │   ├── test-data.ts             # Helpers para generar datos de prueba
│   │   └── settings-cache.ts        # Manejo de cache de tokens de autenticación
│   ├── types/
│   │   └── index.ts                 # TypeScript types y DTOs
│   └── tests/
│       ├── suites/
│       │   ├── rbac-crud.spec.ts           # Tests de CRUD básico (17 tests)
│       │   └── rbac-permissions.spec.ts    # Tests de permisos (10 tests)
│       └── flows/
│           └── smoke.flow.ts               # Flujos E2E completos (2 tests)
├── .env.local                       # Variables de entorno para local
├── .env.staging                     # Variables de entorno para staging
├── global-setup.ts                  # Setup global (autenticación)
├── playwright.config.ts             # Configuración de Playwright
└── package.json
```

## Características Principales

### 1. Sistema de Limpieza Automática
- **cleanup-tracker.ts**: Registra todos los recursos creados durante los tests
- **Limpieza automática**: Los fixtures ejecutan `cleanupTracker.cleanupAll()` después de cada test
- **Cero residuos**: Garantiza que no queden documentos en la base de datos después de los tests

### 2. Helpers de Datos de Prueba
- **generateTestRbac()**: Genera datos de prueba para RBAC
- **createTestRbac()**: Crea un RBAC en el API y lo registra para limpieza
- **generateTestPermission()**: Genera permisos de prueba
- **generateTestRole()**: Genera roles de prueba
- **generateTestResource()**: Genera recursos de prueba
- **autoCleanup**: Parámetro que controla si el recurso se registra para limpieza (default: true)

### 3. Autenticación
- Token de Azure AD obtenido en global-setup
- Cache de tokens en `.settings-cache.json`
- Reutilización de tokens válidos (evita requests innecesarias)
- Fixtures `api` (autenticado) y `anonApi` (anónimo)

## Tests Implementados

### Suite: RBAC CRUD (17 tests)
- ✅ POST /api/rbac → 401 sin autenticación
- ✅ POST /api/rbac → 204 crea rbac con datos válidos
- ✅ POST /api/rbac → 400 cuando falta campo requerido (name)
- ✅ POST /api/rbac → 400 cuando falta campo requerido (description)
- ✅ GET /api/rbac → 200 retorna lista paginada de rbacs
- ✅ GET /api/rbac → 401 sin autenticación
- ✅ GET /api/rbac/{id} → 200 retorna rbac existente
- ✅ GET /api/rbac/{id} → 401 sin autenticación
- ✅ GET /api/rbac/{id} → 400 cuando rbac no existe
- ✅ PUT /api/rbac/{id} → 401 sin autenticación
- ✅ PUT /api/rbac/{id} → 204 actualiza rbac existente
- ✅ PUT /api/rbac/{id} → 400 Problem Details cuando rbac no existe
- ✅ PUT /api/rbac/{id} → puede desactivar rbac
- ✅ DELETE /api/rbac/{id} → 401 sin autenticación
- ✅ DELETE /api/rbac/{id} → 204 elimina rbac existente
- ✅ DELETE /api/rbac/{id} → 400 Problem Details cuando rbac no existe
- ✅ permite crear rbacs con nombre duplicado

### Suite: RBAC Permissions (10 tests)
- ✅ POST /api/rbac/{id}/permissions → 401 sin autenticación
- ✅ POST /api/rbac/{id}/permissions → 204 agrega permiso a rbac existente
- ✅ POST /api/rbac/{id}/permissions → 400 cuando rbac no existe
- ✅ POST /api/rbac/{id}/permissions → puede agregar múltiples permisos
- ✅ DELETE /api/rbac/{id}/permissions/{idRbacPermission} → 401 sin autenticación
- ✅ DELETE /api/rbac/{id}/permissions/{idRbacPermission} → 204 elimina permiso existente
- ✅ DELETE /api/rbac/{id}/permissions/{idRbacPermission} → 400 cuando rbac no existe
- ✅ DELETE /api/rbac/{id}/permissions/{idRbacPermission} → 400 cuando permiso no existe
- ✅ puede crear rbac con múltiples permisos iniciales
- ✅ puede actualizar permisos de rbac con PUT

### Flow: Smoke Tests (2 tests)
- ✅ Flujo completo: crear → listar → obtener → agregar permiso → actualizar → eliminar permiso → eliminar
- ✅ Flujo rápido: crear y eliminar RBAC básico

**Total: 29 tests** (más 2 duplicados en proyecto smoke)

## Instalación

```bash
npm install
```

## Ejecución

```bash
# Todos los tests en local
npm test

# Tests en staging
npm run test:staging

# Solo smoke tests
npm run test:smoke

# Solo suites
npm run test:suites

# Solo flows
npm run test:flows

# Con UI interactiva
npm run test:ui

# En modo debug
npm run test:debug
```

## Configuración de Ambientes

### Local
- Base URL: `http://localhost:5000`
- API Path: `` (vacío)
- Full URL: `http://localhost:5000/api/rbac`

### Staging
- Base URL: `https://services.kappali.com`
- API Path: `/ms-rbac`
- Full URL: `https://services.kappali.com/ms-rbac/api/rbac`

## Endpoints del API

### RBAC
- `GET /api/rbac` - Obtener todos los RBACs (paginado)
- `GET /api/rbac/{id}` - Obtener RBAC por ID
- `POST /api/rbac` - Crear nuevo RBAC
- `PUT /api/rbac/{id}` - Actualizar RBAC existente
- `DELETE /api/rbac/{id}` - Eliminar RBAC (soft delete)

### Permisos
- `POST /api/rbac/{id}/permissions` - Agregar permiso a RBAC
- `DELETE /api/rbac/{id}/permissions/{idRbacPermission}` - Remover permiso de RBAC

## Modelo de Datos

### CreateRbacDto
```typescript
{
  id?: string;
  name: string;
  description: string;
  rbacPermissions?: RbacPermissionDto[];
}
```

### UpdateRbacDto
```typescript
{
  id?: string;
  name: string;
  description: string;
  isActive: boolean;
  rbacPermissions?: RbacPermissionDto[];
}
```

### AddPermissionDto
```typescript
{
  id?: string;
  idRbacPermission: string;
  role: Role;
  resource: Resource;
}
```

### RbacPermissionDto
```typescript
{
  id: string;
  role: Role;
  resource: Resource;
}
```

### Role
```typescript
{
  id: string;
  name: string;
}
```

### Resource
```typescript
{
  id: string;
  module: string;
  service: string;
  controller: string;
  action: string;
  method: HttpMethodEnum;
}
```

### HttpMethodEnum
```typescript
enum HttpMethodEnum {
  None = 0,
  POST = 1,
  PUT = 2,
  DELETE = 3,
  PATH = 4,
  GET = 5
}
```

## Patrones de Uso

### ❌ NUNCA hagas esto (sin cleanup)
```typescript
test('bad example', async ({ api }) => {
  const rbac = {
    id: crypto.randomUUID(),
    name: 'Test',
    description: 'Test'
  };
  await api.post('/api/rbac', { data: rbac });
  // ⚠️ Este recurso nunca se limpiará
});
```

### ✅ SIEMPRE usa los helpers
```typescript
test('good example', async ({ api }) => {
  const rbacId = await createTestRbac(api);
  // ✅ Se limpiará automáticamente al finalizar el test
});
```

### ✅ Con sobrescritura de datos
```typescript
test('custom data', async ({ api }) => {
  const rbacId = await createTestRbac(api, {
    name: 'Custom Name',
    description: 'Custom Description'
  });
  // ✅ Se limpiará automáticamente
});
```

### ⚠️ Desactivar auto-cleanup (casos especiales)
```typescript
test('manual cleanup', async ({ api }) => {
  const rbacId = await createTestRbac(api, {}, false);
  // Hacer algo...
  await api.delete(`/api/rbac/${rbacId}`);
  // ⚠️ Debes limpiar manualmente
});
```

## Reportes

Los reportes se generan automáticamente en:
- `reports/html/` - Reporte HTML interactivo
- `reports/junit.xml` - Reporte JUnit para CI/CD

Ver reporte HTML:
```bash
npm run report
```

## Notas de Implementación

1. **Soft Delete**: El endpoint DELETE marca los RBACs como inactivos (`isActive: false`) en lugar de eliminarlos físicamente
2. **Permisos Iniciales**: Se pueden crear RBACs con permisos desde el inicio usando `rbacPermissions` en CreateRbacDto
3. **Actualización de Permisos**: PUT permite actualizar la lista completa de permisos reemplazando los existentes
4. **Validaciones**: El API valida campos requeridos y retorna Problem Details (RFC 7807) en errores 400
5. **Autenticación**: Todos los endpoints requieren autenticación excepto donde se prueba explícitamente el 401

## Dependencias del Servicio Local

Para ejecutar el servicio RBAC localmente, se requieren:
- MongoDB (puerto 27017)
- RabbitMQ (puerto 5672)
- Redis (puerto 6379)
- Vault (puerto 8200)
- ms-services gRPC (puerto 5001)

Recomendación: Usar Docker Compose para levantar todas las dependencias.

## CI/CD

El proyecto está listo para integrarse en pipelines de CI/CD:

```bash
npm run test:ci
```

Esto ejecutará los tests en staging y generará un reporte JUnit en `reports/junit.xml`.
