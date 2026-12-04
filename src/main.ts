import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import NestjsLoggerServiceAdapter from './shared/infrastructure/logger/infrastructure/winston/nestjs/nestjsLoggerServiceAdapter';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useLogger(app.get(NestjsLoggerServiceAdapter));

    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.GRPC,
        options: {
            package: 'fileprovider',
            protoPath: join(__dirname, 'modules', 'file-provider', 'protos', 'file-provider.proto'),
            url: '0.0.0.0:50051',
        },
    });
    await app.startAllMicroservices();

    app.setGlobalPrefix('api', {
        exclude: [{ path: 'api/{*path}', method: RequestMethod.ALL }],
    });

    app.useGlobalPipes(new ValidationPipe({}));

    app.enableCors();

    app.useStaticAssets(join(__dirname, 'swagger-assets'), {
        prefix: '/swagger-assets/',
    });

    const config = new DocumentBuilder()
        .setTitle('Search API')
        .setDescription('Документация для API сервиса Search')
        .setVersion('1.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
            'access-token',
        )
        .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('docs', app, document, {
        jsonDocumentUrl: '/docs-json',
        customCssUrl: '/swagger-assets/swagger-ui.css',
        customJs: ['/swagger-assets/swagger-ui-bundle.js', '/swagger-assets/swagger-ui-standalone-preset.js'],
        customfavIcon: '/swagger-assets/favicon-32x32.png',
    });

    await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
