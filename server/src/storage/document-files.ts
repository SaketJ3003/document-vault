import { open } from 'node:fs/promises';
import { join } from 'node:path';
import type { Readable } from 'node:stream';
import { Injectable } from '@nestjs/common';
import { Storage } from './storage.js';

export const SAMPLE_DIR = join(import.meta.dirname, '../../sample-files');

type StoredDocument = { storageKey: string; isSample: boolean };

/**
 * Finds the file that belongs to a document. Demo documents all point to the same few sample files,
 * which are part of the app and are never deleted. All other files are in storage.
 */
@Injectable()
export class DocumentFiles {
  constructor(private readonly storage: Storage) {}

  async open({ storageKey, isSample }: StoredDocument): Promise<Readable> {
    if (isSample) {
      return (await open(join(SAMPLE_DIR, storageKey))).createReadStream();
    }
    return this.storage.open(storageKey);
  }

  async delete({ storageKey, isSample }: StoredDocument): Promise<void> {
    if (!isSample) {
      await this.storage.delete(storageKey);
    }
  }
}
