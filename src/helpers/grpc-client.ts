/**
 * grpc-client.ts
 * Cliente gRPC para el servicio RBAC con autenticación
 */

import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { getConfig } from '../config/environments';
import path from 'path';

const PROTO_PATH = path.join(__dirname, '../protos/rbac.proto');

// Opciones de carga del proto
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
const rbacProto = protoDescriptor.Rbac;

/**
 * Crea un cliente gRPC con autenticación
 */
export function createGrpcClient() {
  const config = getConfig();
  const grpcUrl = config.name === 'staging'
    ? 'ms-rbac-grpc.kappali.svc.cluster.local:5001'
    : 'localhost:5001';

  // Para staging usamos SSL, para local no
  const credentials = config.name === 'staging'
    ? grpc.credentials.createSsl()
    : grpc.credentials.createInsecure();

  const client = new rbacProto.Rbac(grpcUrl, credentials);

  return client;
}

/**
 * Crea metadata con el token de autenticación
 */
export function createAuthMetadata(): grpc.Metadata {
  const config = getConfig();
  const metadata = new grpc.Metadata();

  if (config.authToken) {
    metadata.add('authorization', `Bearer ${config.authToken}`);
  }

  return metadata;
}

/**
 * Wrapper para hacer llamadas gRPC con promesas y autenticación
 */
export function grpcCall<TRequest, TResponse>(
  client: any,
  method: string,
  request: TRequest
): Promise<TResponse> {
  return new Promise((resolve, reject) => {
    const metadata = createAuthMetadata();

    client[method](request, metadata, (error: grpc.ServiceError | null, response: TResponse) => {
      if (error) {
        reject(error);
      } else {
        resolve(response);
      }
    });
  });
}

/**
 * Helper para crear request de GetRbac
 */
export function createGetRbacRequest(microservice: string) {
  return {
    Microservice: microservice
  };
}
