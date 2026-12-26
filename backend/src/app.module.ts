import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import {
  resolveEnvFilePaths,
  resolveMongoConnection,
} from './database/database.config';
import { TasksModule } from './tasks/tasks.module';

const dbLogger = new Logger('Database');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolveEnvFilePaths(),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const { uri, dbName, mode, safeHost } =
          resolveMongoConnection(configService);
        dbLogger.log(
          `Kết nối MongoDB [mode=${mode.toUpperCase()}] host=${safeHost} db=${dbName}`,
        );
        return {
          uri,
          dbName,
          serverSelectionTimeoutMS: 10000,
        };
      },
    }),
    TasksModule,
  ],
})
export class AppModule {}
