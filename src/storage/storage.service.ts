import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

@Injectable()
export class StorageService {
  private readonly bucketName = process.env.S3_BUCKET_NAME;
  private readonly publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;
  private readonly s3Client = new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    },
  });

  async uploadPublicFile(file: Express.Multer.File, folder = 'uploads') {
    if (!this.bucketName) {
      throw new InternalServerErrorException('S3 bucket is not configured');
    }

    const extension = extname(file.originalname).toLowerCase();
    const key = `${folder}/${randomUUID()}${extension}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
      }),
    );

    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl.replace(/\/$/, '')}/${key}`;
    }

    return `${process.env.S3_ENDPOINT?.replace(/\/$/, '')}/${this.bucketName}/${key}`;
  }
}
