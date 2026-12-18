import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.password_hash) throw new UnauthorizedException('Identifiants invalides');
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new UnauthorizedException('Identifiants invalides');
    const payload = { sub: user.id, email: user.email, role: user.role };
    const { password_hash, ...safeUser } = user;
    return { access_token: this.jwtService.sign(payload), user: safeUser };
  }

  async register(email: string, password: string, nom: string) {
    const hash = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({ email, password_hash: hash, nom });
    const { password_hash, ...safeUser } = user;
    return safeUser;
  }
}
