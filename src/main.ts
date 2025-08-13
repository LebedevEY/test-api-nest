import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'
import helmet from '@fastify/helmet'
import cors from '@fastify/cors'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { RawServerDefault } from 'fastify'

async function bootstrap() {
  const adapter = new FastifyAdapter()
  const app = await NestFactory.create<NestFastifyApplication<RawServerDefault>>(AppModule, adapter)
  await app.register(helmet)
  await app.register(cors, { origin: true })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  const config = new DocumentBuilder().setTitle('API').setDescription('API').setVersion('1.0').addBearerAuth().build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('docs', app, document)

  await app.listen(process.env.PORT ? parseInt(process.env.PORT, 10) : 3000, '0.0.0.0')
}

bootstrap()
