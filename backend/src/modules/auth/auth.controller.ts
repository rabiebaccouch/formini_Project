import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ok } from '../../common/api-response';
import { CurrentUser, RequestUser } from '../../common/current-user.decorator';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { Roles } from '../../common/roles.decorator';
import { RolesGuard } from '../../common/roles.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return ok(await this.authService.register(dto), 'Account created successfully');
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return ok(await this.authService.login(dto), 'Logged in successfully');
  }

  @Post('google')
  async google(@Body() dto: { idToken: string; role?: 'CANDIDAT' | 'FORMATEUR' }) {
    return ok(await this.authService.googleLogin(dto), 'Logged in with Google');
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    return ok(await this.authService.refresh(dto.refreshToken), 'Token refreshed');
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateMe(@CurrentUser() user: RequestUser, @Body() dto: any) {
    return ok(await this.authService.updateProfile(user.sub, dto), 'Profile updated');
  }

  @Get('admin/pending-trainers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async pendingTrainers() {
    return ok(await this.authService.pendingTrainers(), 'Pending trainers loaded');
  }

  @Patch('admin/trainers/:userId/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateTrainerStatus(@CurrentUser() user: RequestUser, @Param('userId') userId: string, @Body() dto: { statut: 'VALIDE' | 'REJETE' }) {
    return ok(await this.authService.updateTrainerStatus(userId, dto.statut, user.sub), 'Trainer status updated');
  }

  @Get('admin/users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async adminUsers(@Query() query: any) {
    return ok(await this.authService.adminUsers(query), 'Users loaded');
  }
}
