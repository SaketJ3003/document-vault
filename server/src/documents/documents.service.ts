import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DocumentFiles } from '../storage/document-files.js';
import { Storage } from '../storage/storage.js';
import type { ListDocumentsDto, UpdateDocumentDto } from './documents.dto.js';
import { nameFromUpload } from './file-name.js';
import { detectMimeType } from './file-type.js';

const PAGE_SIZE = 24;

/** The columns the browser may see. storageKey and ownerId stay on the server. */
const VISIBLE = {
  id: true,
  name: true,
  category: true,
  mimeType: true,
  sizeBytes: true,
  createdAt: true,
} satisfies Prisma.DocumentSelect;

/** Every method takes ownerId and puts it in the query, so other people's files are never found. */
@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: Storage,
    private readonly files: DocumentFiles,
  ) {}

  async upload(ownerId: string, originalName: string, content: Buffer) {
    const mimeType = detectMimeType(content);
    if (!mimeType) {
      throw new UnsupportedMediaTypeException('Only PDF, JPG and PNG files can be uploaded');
    }

    const storageKey = randomUUID();
    await this.storage.save(storageKey, content, mimeType);
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Checking and adding in one update means parallel uploads cannot pass the limit together.
        const updatedUsers = await tx.$executeRaw`
          UPDATE users
          SET storage_used_bytes = storage_used_bytes + ${content.length}::int
          WHERE id = ${ownerId}::uuid
            AND storage_used_bytes + ${content.length}::int <= storage_limit_bytes`;
        if (updatedUsers === 0) {
          throw new ConflictException('There is not enough storage left for this file');
        }
        return tx.document.create({
          data: {
            ownerId,
            name: nameFromUpload(originalName),
            mimeType,
            sizeBytes: content.length,
            storageKey,
          },
          select: VISIBLE,
        });
      });
    } catch (error) {
      await this.storage.delete(storageKey); // nothing was saved in the database, so keep no file
      throw error;
    }
  }

  async list(ownerId: string, { search, category, type, page }: ListDocumentsDto) {
    const where: Prisma.DocumentWhereInput = { ownerId, category };
    if (search?.trim()) {
      where.name = { contains: search.trim(), mode: 'insensitive' };
    }
    if (type) {
      where.mimeType = type === 'pdf' ? 'application/pdf' : { startsWith: 'image/' };
    }

    const [items, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        select: VISIBLE,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.document.count({ where }),
    ]);
    return { items, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
  }

  /** The newest three, for the Home page. */
  listRecent(ownerId: string) {
    return this.prisma.document.findMany({
      where: { ownerId },
      select: VISIBLE,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 3,
    });
  }

  async get(ownerId: string, id: string) {
    const document = await this.prisma.document.findFirst({
      where: { id, ownerId },
      select: VISIBLE,
    });
    return document ?? this.notFound();
  }

  async update(ownerId: string, id: string, changes: UpdateDocumentDto) {
    const { count } = await this.prisma.document.updateMany({
      where: { id, ownerId },
      // undefined means "leave as it is"
      data: { name: changes.name ?? undefined, category: changes.category ?? undefined },
    });
    return count === 0 ? this.notFound() : this.get(ownerId, id);
  }

  async openFile(ownerId: string, id: string) {
    const document = await this.findOwned(ownerId, id);
    return { document, stream: await this.files.open(document) };
  }

  /** Removes the file first. If storage fails, the document stays visible and can be deleted again. */
  async delete(ownerId: string, id: string): Promise<void> {
    const document = await this.findOwned(ownerId, id);
    await this.files.delete(document);

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.document.deleteMany({ where: { id, ownerId } });
      // count is 0 if a second click already deleted it. Give the space back only once.
      if (count === 1) {
        await tx.user.update({
          where: { id: ownerId },
          data: { storageUsedBytes: { decrement: document.sizeBytes } },
        });
      }
    });
  }

  private async findOwned(ownerId: string, id: string) {
    return (await this.prisma.document.findFirst({ where: { id, ownerId } })) ?? this.notFound();
  }

  /** The same answer for "does not exist" and "belongs to someone else". */
  private notFound(): never {
    throw new NotFoundException('Document not found');
  }
}
