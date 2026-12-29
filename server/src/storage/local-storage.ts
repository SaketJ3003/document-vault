import { mkdir, open, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Readable } from 'node:stream';
import { Injectable } from '@nestjs/common';
import { config } from '../config.js';
import { Storage } from './storage.js';

/** Keeps files in a folder. The keys are made by our server, never taken from a file name. */
@Injectable()
export class LocalStorage extends Storage {
  async save(key: string, content: Buffer): Promise<void> {
    await mkdir(config.storageDir, { recursive: true });
    await writeFile(join(config.storageDir, key), content);
  }

  async open(key: string): Promise<Readable> {
    const file = await open(join(config.storageDir, key));
    return file.createReadStream();
  }

  async delete(key: string): Promise<void> {
    await rm(join(config.storageDir, key), { force: true });
  }
}
