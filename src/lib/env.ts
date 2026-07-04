import dotenv from 'dotenv';

dotenv.config({ quiet: true });

class EnvValue extends String {
  get value() {
    return this.valueOf();
  }
  transform<T>(transformFn: (value: string) => T): T {
    return transformFn(this.valueOf());
  }
}

export class Env {
  constructor() {}

  get(key: keyof NodeJS.ProcessEnv, defaultValue?: string): EnvValue {
    const value = process.env[key] ?? defaultValue;
    if (value === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return new EnvValue(value);
  }

  find(key: keyof NodeJS.ProcessEnv): string {
    const value = process.env[key];
    if (value === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value;
  }

  set(key: keyof NodeJS.ProcessEnv, value: string): void {
    process.env[key] = value;
  }

  has(key: keyof NodeJS.ProcessEnv): boolean {
    return Object.prototype.hasOwnProperty.call(process.env, key);
  }
}

const env = new Env();
export default env;
