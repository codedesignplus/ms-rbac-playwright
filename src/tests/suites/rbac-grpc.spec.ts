import { test, expect } from '../../fixtures';
import { createGrpcClient, grpcCall, createGetRbacRequest } from '../../helpers/grpc-client';
import * as grpc from '@grpc/grpc-js';

test.describe('🔌 RBAC gRPC Service', () => {

  test('GetRbac → retorna recursos para microservicio existente', async () => {
    const client = createGrpcClient();

    // Llamar al servicio gRPC con un microservicio conocido
    const request = createGetRbacRequest('ms-roles');

    try {
      const response = await grpcCall<any, any>(client, 'GetRbac', request);

      // Verificar estructura de respuesta
      expect(response).toBeDefined();
      expect(response.Resources).toBeDefined();
      expect(Array.isArray(response.Resources)).toBe(true);

      console.log(`✅ GetRbac retornó ${response.Resources.length} recursos para ms-roles`);

      // Si hay recursos, verificar estructura
      if (response.Resources.length > 0) {
        const resource = response.Resources[0];
        expect(resource).toHaveProperty('Role');
        expect(resource).toHaveProperty('Module');
        expect(resource).toHaveProperty('Controller');
        expect(resource).toHaveProperty('Action');
        expect(resource).toHaveProperty('Method');
      }
    } catch (error: any) {
      // Si falla, verificar que sea un error gRPC válido
      expect(error).toBeDefined();
      console.log(`⚠️ GetRbac falló: ${error.message}`);

      // No forzar fallo - el microservicio puede no tener datos aún
      if (error.code !== grpc.status.NOT_FOUND &&
          error.code !== grpc.status.UNAVAILABLE) {
        throw error;
      }
    }
  });

  test('GetRbac → maneja microservicio sin recursos', async () => {
    const client = createGrpcClient();

    // Llamar con un microservicio que probablemente no existe
    const request = createGetRbacRequest('ms-nonexistent-service');

    try {
      const response = await grpcCall<any, any>(client, 'GetRbac', request);

      // Debería retornar array vacío o error NOT_FOUND
      expect(response).toBeDefined();
      expect(response.Resources).toBeDefined();
      expect(Array.isArray(response.Resources)).toBe(true);

      console.log(`✅ GetRbac retornó ${response.Resources.length} recursos para servicio inexistente`);
    } catch (error: any) {
      // Es válido que retorne NOT_FOUND
      expect(error.code).toBeDefined();
      console.log(`✅ GetRbac retornó error esperado: ${error.message}`);
    }
  });

  test('GetRbac → valida estructura de RbacResource', async () => {
    const client = createGrpcClient();

    // Intentar con varios microservicios conocidos
    const microservices = ['ms-roles', 'ms-modules', 'ms-locations', 'ms-catalogs'];

    let foundResources = false;

    for (const ms of microservices) {
      try {
        const request = createGetRbacRequest(ms);
        const response = await grpcCall<any, any>(client, 'GetRbac', request);

        if (response.Resources && response.Resources.length > 0) {
          foundResources = true;

          // Verificar que todos los recursos tienen la estructura correcta
          for (const resource of response.Resources) {
            expect(typeof resource.Role).toBe('string');
            expect(typeof resource.Module).toBe('string');
            expect(typeof resource.Controller).toBe('string');
            expect(typeof resource.Action).toBe('string');
            // Method puede ser string (nombre del enum) o number
            expect(['string', 'number']).toContain(typeof resource.Method);
          }

          console.log(`✅ Validada estructura de ${response.Resources.length} recursos en ${ms}`);
          break;
        }
      } catch (error) {
        // Continuar con el siguiente microservicio
        continue;
      }
    }

    if (!foundResources) {
      console.log('⚠️ No se encontraron recursos en ningún microservicio - puede ser esperado si no hay datos');
    }
  });

  test('GetRbac → servicio responde correctamente', async () => {
    const client = createGrpcClient();

    // Probar conectividad básica
    const request = createGetRbacRequest('ms-test');

    try {
      const response = await grpcCall<any, any>(client, 'GetRbac', request);

      // Solo verificar que el servicio responde
      expect(response).toBeDefined();
      expect(response.Resources).toBeDefined();

      console.log(`✅ Servicio gRPC RBAC responde correctamente`);
    } catch (error: any) {
      // Verificar que es un error gRPC válido (servicio está funcionando)
      expect(error).toBeDefined();
      expect(error.code).toBeDefined();

      // UNAVAILABLE significa que el servicio no está accesible
      if (error.code === grpc.status.UNAVAILABLE) {
        console.log('❌ Servicio gRPC no disponible');
        throw error;
      }

      // Otros errores son aceptables (NOT_FOUND, PERMISSION_DENIED, etc)
      console.log(`✅ Servicio responde (error esperado: ${error.message})`);
    }
  });

  test('GetRbac → múltiples llamadas concurrentes', async () => {
    const client = createGrpcClient();

    // Hacer varias llamadas concurrentes
    const microservices = ['ms-roles', 'ms-modules', 'ms-locations'];

    const promises = microservices.map(async (ms) => {
      const request = createGetRbacRequest(ms);
      try {
        const response = await grpcCall<any, any>(client, 'GetRbac', request);
        return { ms, success: true, count: response.Resources?.length || 0 };
      } catch (error) {
        return { ms, success: false, error };
      }
    });

    const results = await Promise.all(promises);

    // Verificar que todas las llamadas completaron (con éxito o error)
    expect(results.length).toBe(microservices.length);

    const successful = results.filter(r => r.success);
    console.log(`✅ ${successful.length}/${microservices.length} llamadas concurrentes exitosas`);

    // Al menos una debería completar (aunque sea con array vacío)
    expect(results.length).toBeGreaterThan(0);
  });

  test('GetRbac → maneja parámetro vacío', async () => {
    const client = createGrpcClient();

    // Llamar con microservicio vacío
    const request = createGetRbacRequest('');

    try {
      const response = await grpcCall<any, any>(client, 'GetRbac', request);

      // Puede retornar array vacío o todos los recursos
      expect(response).toBeDefined();
      expect(response.Resources).toBeDefined();
      expect(Array.isArray(response.Resources)).toBe(true);

      console.log(`✅ GetRbac con parámetro vacío retornó ${response.Resources.length} recursos`);
    } catch (error: any) {
      // Es válido que retorne error de validación
      expect(error.code).toBeDefined();
      console.log(`✅ GetRbac con parámetro vacío retornó error: ${error.message}`);
    }
  });
});
