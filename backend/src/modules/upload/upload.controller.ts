import { Controller, Post, UploadedFile, UseGuards, UseInterceptors, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  @Post('image')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/images',
      filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase();
      if (!file.mimetype.startsWith('image/') || !['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
        return cb(new BadRequestException('Only jpg, png, webp, or gif image files are allowed') as any, false);
      }
      cb(null, true);
    },
  }))
  uploadImage(@UploadedFile() file: any) {
    if (!file) throw new BadRequestException('No image uploaded');
    return {
      success: true,
      data: {
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/images/${file.filename}`,
      },
    };
  }

  @Post('message-file')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/messages',
      filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase();
      const allowed = file.mimetype.startsWith('image/')
        || file.mimetype.startsWith('audio/')
        || ['application/pdf', 'text/plain', 'application/zip', 'application/x-zip-compressed', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.mimetype);
      const allowedExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp3', '.wav', '.ogg', '.webm', '.pdf', '.txt', '.zip', '.doc', '.docx'];
      if (!allowed || !allowedExt.includes(ext)) return cb(new BadRequestException('Only image, audio, PDF, document, text, or zip files are allowed') as any, false);
      cb(null, true);
    },
  }))
  uploadMessageFile(@UploadedFile() file: any) {
    if (!file) throw new BadRequestException('No file uploaded');
    return {
      success: true,
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: `/uploads/messages/${file.filename}`,
      },
    };
  }
}
