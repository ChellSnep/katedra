import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSystem } from './game-system.entity';
// TODO (Lab 6): GameSystemsController, GameSystemsService, DTO

@Module({
  imports: [TypeOrmModule.forFeature([GameSystem])],
})
export class GameSystemsModule {}
