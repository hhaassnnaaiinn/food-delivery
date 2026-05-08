import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { UserAuth, UserAuthDocument, UserRole } from './schemas/user-auth.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(UserAuth.name) private userModel: Model<UserAuthDocument>,
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  private stripPassword(doc: UserAuthDocument) {
    const o = doc.toObject({ versionKey: false });
    delete (o as { password?: string }).password;
    return o;
  }

  async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({ email: dto.email });
    if (exists) {
      throw new ConflictException('Email already registered');
    }
    const phoneTaken = await this.userModel.findOne({ phone: dto.phone });
    if (phoneTaken) {
      throw new ConflictException('Phone already registered');
    }
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone,
      password: hash,
      role: UserRole.CUSTOMER,
    });
    await this.usersService.ensureProfileFromAuth(
      String(user._id),
      dto.fullName,
      dto.email,
      dto.phone,
    );
    const accessToken = this.signToken(user);
    return { accessToken, user: this.stripPassword(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel
      .findOne({ email: dto.email })
      .select('+password');
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.isActive) {
      throw new UnauthorizedException('Account deactivated');
    }
    const accessToken = this.signToken(user);
    return { accessToken, user: this.stripPassword(user) };
  }

  async validateUser(email: string, password: string) {
    const user = await this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password');
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;
    return user;
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.stripPassword(user);
  }

  private signToken(user: UserAuthDocument) {
    return this.jwtService.sign({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });
  }
}
