import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { NotDemoGuard } from '../auth/not-demo.guard.js';
import type { User } from '../generated/prisma/client.js';
import { ListDocumentsDto, UpdateDocumentDto } from './documents.dto.js';
import { DocumentsService } from './documents.service.js';
import { contentDisposition } from './file-name.js';
import { endingFor } from './file-type.js';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
  @UseGuards(NotDemoGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_BYTES, files: 1 } }))
  upload(@CurrentUser() user: User, @UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Choose a file to upload');
    }
    // Browsers send the name as UTF-8, but the upload parser reads it as Latin-1.
    const name = Buffer.from(file.originalname, 'latin1').toString('utf8');
    return this.documents.upload(user.id, name, file.buffer);
  }

  @Get()
  list(@CurrentUser() user: User, @Query() query: ListDocumentsDto) {
    return this.documents.list(user.id, query);
  }

  @Get(':id')
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.documents.get(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changes: UpdateDocumentDto,
  ) {
    return this.documents.update(user.id, id, changes);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.documents.delete(user.id, id);
  }

  /** Shows the file in the browser, or saves it when the address ends in ?download=1. */
  @Get(':id/file')
  async file(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('download') download: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { document, stream } = await this.documents.openFile(user.id, id);
    res.setHeader('Cache-Control', 'private, no-store'); // leave no copy on a shared computer
    return new StreamableFile(stream, {
      type: document.mimeType,
      length: document.sizeBytes,
      disposition: contentDisposition(
        download === '1' ? 'attachment' : 'inline',
        document.name + endingFor(document.mimeType),
      ),
    });
  }
}
