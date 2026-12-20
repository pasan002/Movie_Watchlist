import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Creates a serialized, atomic JSON file storage manager for movie records.
 * @param {string} filePath - Absolute path to the JSON storage file.
 */
export function createStorage(filePath) {
  let writeQueue = Promise.resolve();

  async function ensureFile() {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      await atomicWrite([]);
    }
  }

  async function atomicWrite(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    const serialized = JSON.stringify(data, null, 2);
    await fs.writeFile(tempPath, serialized, 'utf-8');
    await fs.rename(tempPath, filePath);
  }

  async function readAll() {
    await ensureFile();
    const raw = await fs.readFile(filePath, 'utf-8');
    if (!raw.trim()) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }

  /**
   * Executes a read-modify-write mutation sequentially to prevent race conditions.
   * @param {(movies: Array<object>) => Promise<{movies: Array<object>, result: any}> | {movies: Array<object>, result: any}} mutator
   */
  function mutate(mutator) {
    const task = writeQueue.then(async () => {
      const current = await readAll();
      const { movies, result } = await mutator(current);
      await atomicWrite(movies);
      return result;
    });

    // Keep the queue alive even if one mutation rejects
    writeQueue = task.catch(() => {});
    return task;
  }

  return {
    filePath,
    readAll,
    mutate,
  };
}
