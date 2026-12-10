import { config } from 'dotenv';

config({ quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name} (revisa el archivo .env)`);
  return value;
}

export const env = {
  DATABASE_URL: required('DATABASE_URL'),
  API_KEY: required('API_KEY'),
  PORT: Number(process.env.PORT ?? 3000),
};
