/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Global, Module } from '@nestjs/common';
import { CloudinaryStorageService } from './cloudinary-storage.service';
import { ObjectStorageService } from './object-storage.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

/** The single place where the storage provider is chosen. */
@Global()
@Module({
  providers: [{ provide: ObjectStorageService, useClass: CloudinaryStorageService }],
  exports: [ObjectStorageService],
})
export class StorageModule {}
