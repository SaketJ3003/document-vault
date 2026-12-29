import type { Readable } from 'node:stream';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectVersionsCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Storage } from './storage.js';

export type S3Settings = {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

/** Keeps files in a private bucket of any S3-compatible service, such as Backblaze B2. */
export class S3Storage extends Storage {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor({ endpoint, region, bucket, accessKeyId, secretAccessKey }: S3Settings) {
    super();
    this.bucket = bucket;
    this.client = new S3Client({
      endpoint,
      region,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
      // Newer checksums are on by default, but not every S3-compatible service knows them.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }

  async save(key: string, content: Buffer, mimeType: string): Promise<void> {
    await this.client.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: content, ContentType: mimeType }),
    );
  }

  async open(key: string): Promise<Readable> {
    const file = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    return file.Body as Readable; // in Node.js the body is always a readable stream
  }

  /**
   * Backblaze keeps old versions, and a normal delete only hides the file.
   * Deleting every version by its id really removes it.
   */
  async delete(key: string): Promise<void> {
    const { Versions = [], DeleteMarkers = [] } = await this.client.send(
      new ListObjectVersionsCommand({ Bucket: this.bucket, Prefix: key }),
    );
    for (const { Key, VersionId } of [...Versions, ...DeleteMarkers]) {
      if (Key !== key) {
        continue; // the list has every key that starts with ours
      }
      await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key, VersionId }));
    }
  }
}
