import { Controller, Headers, HttpCode, Param, Post, StreamableFile } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { contentDisposition } from '../documents/file-name.js';
import { fullFileName } from '../documents/file-type.js';
import { describeDevice } from './device.js';
import { PublicLinksService } from './public-links.service.js';

/** Both are POST, so a chat app that previews the address cannot open or use up a link. */
@Public()
@Controller('public/links/:token')
export class PublicLinksController {
  constructor(private readonly publicLinks: PublicLinksService) {}

  @Post('open')
  @HttpCode(200)
  open(@Param('token') token: string, @Headers('user-agent') userAgent?: string) {
    return this.publicLinks.open(token, describeDevice(userAgent));
  }

  @Post('download')
  @HttpCode(200)
  async download(@Param('token') token: string, @Headers('user-agent') userAgent?: string) {
    const { document, stream } = await this.publicLinks.download(token, describeDevice(userAgent));
    return new StreamableFile(stream, {
      type: document.mimeType,
      length: document.sizeBytes,
      disposition: contentDisposition('attachment', fullFileName(document)),
    });
  }
}
