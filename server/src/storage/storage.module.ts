import { Global, Logger, Module } from '@nestjs/common';
import { config } from '../config.js';
import { DocumentFiles } from './document-files.js';
import { LocalStorage } from './local-storage.js';
import { S3Storage } from './s3-storage.js';
import { Storage } from './storage.js';

function createStorage(): Storage {
  if (config.s3) {
    return new S3Storage(config.s3);
  }
  if (config.isProduction) {
    new Logger('Storage').warn('S3_BUCKET is not set: uploads are lost when this container is replaced');
  }
  return new LocalStorage();
}

@Global()
@Module({
  providers: [{ provide: Storage, useFactory: createStorage }, DocumentFiles],
  exports: [Storage, DocumentFiles],
})
export class StorageModule {}
