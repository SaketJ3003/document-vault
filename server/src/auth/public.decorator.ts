import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Marks an endpoint that works without signing in. Everything else needs a session. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
