import { Global, Module } from '@nestjs/common';
import { DocumentFiles } from './document-files.js';
import { LocalStorage } from './local-storage.js';
import { Storage } from './storage.js';

@Global()
@Module({
  providers: [{ provide: Storage, useClass: LocalStorage }, DocumentFiles],
  exports: [Storage, DocumentFiles],
})
export class StorageModule {}
