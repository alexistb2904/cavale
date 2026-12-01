import path from 'node:path';

// Imported first so every other module sees the .env values at load time.
try {
  process.loadEnvFile(path.resolve(import.meta.dirname, '..', '.env'));
} catch {
  // No .env file: defaults apply.
}
