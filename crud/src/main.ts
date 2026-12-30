import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module.js'
import './shared/config.js'
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common'
import { LoggingInterceptor } from './shared/interceptor/logging.interceptor.js'
import { TransformInterceptor } from './shared/interceptor/transform.interceptor.js'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.useGlobalPipes(
    new ValidationPipe({
      // tự động loại bỏ các thuộc tính không được khai báo trong DTO
      whitelist: true,
      // báo lỗi khi có thuộc tính không được khai báo trong DTO
      forbidNonWhitelisted: true,
      // tự động chuyển đổi các giá trị đầu vào sang kiểu dữ liệu trong DTO
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const messages = errors.map((error) => {
          return `${error.property} has wrong value ${error.value}, ${Object.values(error.constraints as Record<string, string>).join(', ')}`
        })
        return new UnprocessableEntityException(messages.join('; '))
      },
    }),
  )
  app.useGlobalInterceptors(new LoggingInterceptor())
  app.useGlobalInterceptors(new TransformInterceptor())
  await app.listen(process.env.PORT ?? 3000)
}
await bootstrap()
