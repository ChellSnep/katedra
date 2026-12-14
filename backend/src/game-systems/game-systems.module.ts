import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSystem } from './game-system.entity';
import { GameSystemsController } from './game-systems.controller';
import { GameSystemsService } from './game-systems.service';

@Module({
  imports: [TypeOrmModule.forFeature([GameSystem])],
  controllers: [GameSystemsController],
  providers: [GameSystemsService],
})
export class GameSystemsModule {}
