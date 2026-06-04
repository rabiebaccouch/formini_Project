import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';

@Controller()
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}

  @Get('cours')
  list(@Query() query: any) {
    return this.courses.list(query);
  }

  @Get('categories')
  async categories() {
    return ok(await this.courses.categoriesList(), 'Categories loaded');
  }

  @Get('trainers/:id')
  async trainerProfile(@Param('id') id: string) {
    return ok(await this.courses.trainerProfile(id), 'Trainer profile loaded');
  }

  @Post('admin/categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async saveCategory(@Body() dto: any) {
    return ok(await this.courses.saveCategory(dto), 'Category saved');
  }

  @Delete('admin/categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async deleteCategory(@Param('id') id: string) {
    return ok(await this.courses.deleteCategory(id), 'Category deleted');
  }

  @Get('admin/categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async adminCategories(@Query() query: any) {
    return ok(await this.courses.adminCategories(query), 'Admin categories loaded');
  }

  @Get('cours/formateur/mes-cours')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('FORMATEUR')
  async mine(@CurrentUser() user: RequestUser) {
    return ok(await this.courses.mine(user.sub), 'Trainer courses loaded');
  }

  @Get('cours/:slug')
  async bySlug(@Param('slug') slug: string) {
    return ok(await this.courses.findBySlug(slug), 'Course loaded');
  }

  @Get('recommendations/courses')
  async recommendations(@Query() query: any) {
    return ok(await this.courses.recommendations(query), 'Recommendations loaded');
  }

  @Post('cours')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('FORMATEUR')
  async create(@CurrentUser() user: RequestUser, @Body() dto: CreateCourseDto) {
    return ok(await this.courses.create(user.sub, dto), 'Course draft created');
  }

  @Patch('cours/:id/soumettre')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('FORMATEUR')
  async submit(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return ok(await this.courses.submitForReview(id, user.sub), 'Course submitted for review');
  }

  @Patch('admin/cours/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async adminStatus(@Param('id') id: string, @Body() dto: { statut: 'PUBLIE' | 'REJETE' | 'ARCHIVE' }) {
    return ok(await this.courses.updateStatus(id, dto.statut), 'Course status updated');
  }

  @Get('admin/cours')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async adminCourses(@Query() query: any) {
    return ok(await this.courses.adminList(query), 'Admin courses loaded');
  }

  @Get('admin/analytics/platform')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async platformAnalytics() {
    return ok(await this.courses.platformAnalytics(), 'Platform analytics loaded');
  }
}
