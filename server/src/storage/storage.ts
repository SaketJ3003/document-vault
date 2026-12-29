import type { Readable } from 'node:stream';

/**
 * Where files are kept. The rest of the app knows only these three actions, so moving from a
 * folder on a laptop to cloud storage changes nothing else.
 */
export abstract class Storage {
  abstract save(key: string, content: Buffer, mimeType: string): Promise<void>;

  /** Fails if the file is missing, before anything is sent to the browser. */
  abstract open(key: string): Promise<Readable>;

  /** Succeeds if the file is already gone, so a failed delete can be tried again. */
  abstract delete(key: string): Promise<void>;
}
