import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, type JwtUserPayload } from '../../common/decorators/current-user.decorator';
import {
  ApiCreatedEnvelope,
  ApiErrorConflict,
  ApiErrorNotFound,
  ApiErrorUnauthorized,
  ApiOkEnvelope,
} from '../../common/swagger/api-envelope.decorators';
import {
  AuthTokenPayloadResponseDto,
  UserPublicResponseDto,
} from '../../common/swagger/dto/responses/auth.response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Register a new customer account',
    description:
      'Creates a `customer` role user, initial `user_profiles` row, and returns a JWT.',
  })
  @ApiCreatedEnvelope(AuthTokenPayloadResponseDto)
  @ApiErrorConflict()
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiOkEnvelope(AuthTokenPayloadResponseDto)
  @ApiErrorUnauthorized()
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Current authenticated user (password never returned)' })
  @ApiOkEnvelope(UserPublicResponseDto)
  @ApiErrorUnauthorized()
  @ApiErrorNotFound()
  profile(@CurrentUser() user: JwtUserPayload) {
    return this.authService.getProfile(user.userId);
  }
}
