import 'dotenv/config';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
const yaml = require('js-yaml') as { dump: (value: unknown, options?: Record<string, unknown>) => string };
import { AppModule } from '../src/app.module';

/**
 * 从 NestJS 控制器和 DTO 生成 OpenAPI 文档。
 * 运行：npm run docs:openapi
 */
async function exportOpenApi(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  try {
    app.setGlobalPrefix('api');
    const config = new DocumentBuilder()
      .setTitle('仿美团网站 API')
      .setDescription('《软件体系架构》大作业 - 仿美团网站')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    const target = resolve(__dirname, '../../docs/api/openapi.yaml');
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, yaml.dump(document, { noRefs: true, lineWidth: -1 }), 'utf8');
    process.stdout.write(`OpenAPI 文档已生成：${target}\n`);
  } finally {
    await app.close();
  }
}

void exportOpenApi();
