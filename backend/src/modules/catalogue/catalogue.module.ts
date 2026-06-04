import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Formateur } from '../auth/entities/formateur.entity';
import { Categorie } from './entities/categorie.entity';
import { Cours } from './entities/cours.entity';
import { Lecon } from './entities/lecon.entity';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({}),
    TypeOrmModule.forFeature([Cours, Categorie, Lecon, Formateur]),
  ],
  controllers: [CoursesController],
  providers: [CoursesService],
})
export class CatalogueModule {}
