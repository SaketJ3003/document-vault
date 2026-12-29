import { randomUUID } from 'node:crypto';
import { buffer } from 'node:stream/consumers';
import {
  CreateBucketCommand,
  ListObjectVersionsCommand,
  PutBucketVersioningCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { S3Storage } from '../src/storage/s3-storage.js';

const endpoint = process.env.TEST_S3_ENDPOINT;

// Needs an S3-compatible server. CI always has one; on a laptop this is optional.
(endpoint ? describe : describe.skip)('cloud storage', () => {
  const bucket = `test-${randomUUID()}`;
  const keys = { accessKeyId: 'local', secretAccessKey: 'local' };
  const s3 = new S3Client({ endpoint, region: 'local', forcePathStyle: true, credentials: keys });
  const storage = new S3Storage({ endpoint: endpoint!, region: 'local', bucket, ...keys });

  beforeAll(async () => {
    await s3.send(new CreateBucketCommand({ Bucket: bucket }));
    // Backblaze buckets always keep old versions, so the test bucket does too.
    await s3.send(
      new PutBucketVersioningCommand({
        Bucket: bucket,
        VersioningConfiguration: { Status: 'Enabled' },
      }),
    );
  });

  it('returns exactly the bytes that were saved', async () => {
    const content = Buffer.from([0, 255, 37, 80, 68, 70, 10, 13]);
    await storage.save('one', content, 'application/pdf');
    expect(await buffer(await storage.open('one'))).toEqual(content);
  });

  it('really deletes a file, with all old versions, and nothing else', async () => {
    await storage.save('two', Buffer.from('old'), 'image/png');
    await storage.save('two', Buffer.from('new'), 'image/png');
    await storage.save('two-more', Buffer.from('stays'), 'image/png');

    await storage.delete('two');
    await storage.delete('two'); // deleting again is fine

    await expect(storage.open('two')).rejects.toThrow();
    const left = await s3.send(new ListObjectVersionsCommand({ Bucket: bucket, Prefix: 'two' }));
    const names = [...(left.Versions ?? []), ...(left.DeleteMarkers ?? [])].map(({ Key }) => Key);
    expect(names).toEqual(['two-more']);
    expect((await buffer(await storage.open('two-more'))).toString()).toBe('stays');
  });
});
