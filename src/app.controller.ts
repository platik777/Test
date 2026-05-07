import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Render,
  Req,
  Res,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import express from 'express';
import EmailPassword from 'supertokens-node/recipe/emailpassword';
import Session from 'supertokens-node/recipe/session';
import supertokens from 'supertokens-node';
import { SpecialistsService } from './specialists/specialists.service';
import { UsersService } from './users/users.service';
import { ServicesService } from './services/services.service';
import { AppointmentsService } from './appointments/appointments.service';
import { PrismaService } from './prisma/prisma.service';
import { PublicAccess } from './auth/decorators/public.decorator';

const MENU_ITEMS = [
  { path: '/', label: 'Главная' },
  { path: '/about', label: 'О нас' },
  { path: '/services', label: 'Услуги' },
  { path: '/specialists', label: 'Психологи' },
  { path: '/contacts', label: 'Контакты' },
  { path: '/feedback', label: 'Отзывы' },
];

const DEFAULT_SERVICES = [
  {
    icon: '💬',
    title: 'Индивидуальная терапия',
    description: 'Персональные сессии с квалифицированными специалистами',
    duration: '50',
    price: '3 500 ₽',
  },
  {
    icon: '👨‍👩‍👧‍👦',
    title: 'Семейная терапия',
    description: 'Работа с семейными отношениями',
    duration: '90',
    price: '5 000 ₽',
  },
  {
    icon: '💻',
    title: 'Онлайн консультация',
    description: 'Дистанционный формат',
    duration: '50',
    price: '3 000 ₽',
  },
];

function getMenuItems(currentPath: string) {
  return MENU_ITEMS.map((item) => ({
    ...item,
    isActive: item.path === currentPath,
  }));
}

@Controller()
@ApiExcludeController()
@PublicAccess()
export class AppController {
  constructor(
    private readonly specialistsService: SpecialistsService,
    private readonly usersService: UsersService,
    private readonly servicesService: ServicesService,
    private readonly appointmentsService: AppointmentsService,
    private readonly prisma: PrismaService,
  ) {}

  private async getSessionUser(req: express.Request, res: express.Response) {
    try {
      const session = await Session.getSession(req as any, res as any, {
        sessionRequired: false,
      });
      if (!session) return null;

      const stUser = await supertokens.getUser(session.getUserId());
      const email = stUser?.loginMethods?.[0]?.email;
      if (!email) return null;

      return this.usersService.findByEmail(email);
    } catch (err) {
      console.error('[getSessionUser] error:', err);
      return null;
    }
  }

  private formatPrice(value: number | string) {
    const num = typeof value === 'string' ? Number(value) : value;
    return `${Math.round(num).toLocaleString('ru-RU')} ₽`;
  }

  @Get()
  @Render('index')
  async getIndex(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    const [servicesDb, specialistsDb] = await Promise.all([
      this.servicesService.findAll(),
      this.specialistsService.findAll(),
    ]);

    const services =
      servicesDb.length > 0
        ? servicesDb.map((s) => ({
            icon: s.icon ?? '💬',
            title: s.title,
            description: s.description ?? '',
          }))
        : DEFAULT_SERVICES.map((s) => ({
            icon: s.icon,
            title: s.title,
            description: s.description,
          }));
    const pricing =
      servicesDb.length > 0
        ? servicesDb.map((s) => ({
            icon: s.icon ?? '💬',
            name: s.title,
            duration: String(s.durationMin),
            price: this.formatPrice(String(s.price)),
          }))
        : DEFAULT_SERVICES.map((s) => ({
            icon: s.icon,
            name: s.title,
            duration: s.duration,
            price: s.price,
          }));

    return {
      menuItems: getMenuItems('/'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
      services,
      pricing,
      specialists: specialistsDb,
    };
  }

  @Get('about')
  @Render('about')
  async getAbout(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    return {
      menuItems: getMenuItems('/about'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
    };
  }

  @Get('services')
  @Render('services')
  async getServices(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    const servicesDb = await this.servicesService.findAll();
    const services =
      servicesDb.length > 0
        ? servicesDb.map((s) => ({
            icon: s.icon ?? '💬',
            title: s.title,
            description: s.description ?? '',
          }))
        : DEFAULT_SERVICES.map((s) => ({
            icon: s.icon,
            title: s.title,
            description: s.description,
          }));
    return {
      menuItems: getMenuItems('/services'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
      services,
    };
  }

  @Get('specialists')
  @Render('specialists')
  async getSpecialists(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    const specialists = await this.specialistsService.findAll();
    return {
      menuItems: getMenuItems('/specialists'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
      specialists,
    };
  }

  @Get('contacts')
  @Render('contacts')
  async getContacts(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    return {
      menuItems: getMenuItems('/contacts'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
    };
  }

  @Post('contacts')
  async createContactRequest(
    @Body('clientName') clientName: string,
    @Body('email') email: string,
    @Body('message') message: string,
    @Res() res: express.Response,
  ) {
    if (!clientName || !email || !message) {
      return res.redirect(302, '/contacts?sent=0');
    }

    await this.prisma.contactRequest.create({
      data: {
        name: clientName.trim(),
        email: email.trim(),
        message: message.trim(),
      },
    });

    return res.redirect(302, '/contacts?sent=1');
  }

  @Get('feedback')
  @Render('feedback')
  async getFeedback(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    const extraScripts =
      '<script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.4/moment-with-locales.min.js" defer></script>' +
      '<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js" defer></script>';
    return {
      menuItems: getMenuItems('/feedback'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
      extraScripts,
    };
  }

  @Get('login')
  @Render('login')
  async getLogin(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    return {
      menuItems: getMenuItems('/login'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
    };
  }

  @Post('login')
  async postLogin(
    @Body('email') email: string,
    @Body('password') password: string,
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    if (!email || !password) {
      return res.redirect(302, '/login?error=1');
    }

    try {
      const result = await EmailPassword.signIn('public', email, password);

      if (result.status !== 'OK') {
        return res.redirect(302, '/login?error=1');
      }

      await Session.createNewSession(
        req as any,
        res as any,
        'public',
        result.user.loginMethods[0].recipeUserId,
      );

      return res.redirect(302, '/');
    } catch (err) {
      console.error('[postLogin] error:', err);
      return res.redirect(302, '/login?error=1');
    }
  }

  @Get('register')
  @Render('register')
  async getRegister(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    return {
      menuItems: getMenuItems('/register'),
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      user,
    };
  }

  @Post('register')
  async postRegister(
    @Body('name') name: string,
    @Body('email') email: string,
    @Body('password') password: string,
    @Body('passwordConfirm') passwordConfirm: string,
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    if (!name || !email || !password || password !== passwordConfirm) {
      return res.redirect(302, '/register?error=1');
    }

    try {
      const result = await EmailPassword.signUp('public', email, password);

      if (result.status === 'EMAIL_ALREADY_EXISTS_ERROR') {
        return res.redirect(302, '/register?error=exists');
      }
      if (result.status !== 'OK') {
        return res.redirect(302, '/register?error=1');
      }

      const existingUser = await this.usersService.findByEmail(email);
      if (!existingUser) {
        await this.usersService.create({ name, email, password });
      } else {
        await this.usersService.update(existingUser.id, { name });
      }

      await Session.createNewSession(
        req as any,
        res as any,
        'public',
        result.user.loginMethods[0].recipeUserId,
      );

      return res.redirect(302, '/');
    } catch (err) {
      console.error('[postRegister] error:', err);
      return res.redirect(302, '/register?error=1');
    }
  }

  @Get('logout')
  async logout(@Req() req: express.Request, @Res() res: express.Response) {
    try {
      const session = await Session.getSession(req as any, res as any, {
        sessionRequired: false,
      });
      if (session) {
        await session.revokeSession();
      }
    } catch {
    }
    return res.redirect(302, '/');
  }

  @Get('profile')
  @Render('profile')
  async getProfile(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    if (!user) return res.redirect(302, '/login');
    return {
      menuItems: getMenuItems('/profile'),
      isAuthenticated: true,
      isAdmin: user.role === 'ADMIN',
      user,
    };
  }

  @Get('admin')
  @Render('admin')
  async getAdmin(
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.getSessionUser(req, res);
    if (!user) return res.redirect(302, '/login');
    if (user.role !== 'ADMIN') return res.redirect(302, '/');
    return {
      menuItems: getMenuItems('/admin'),
      isAuthenticated: true,
      isAdmin: true,
      user,
    };
  }

  @Post('profile/change-email')
  async changeEmail(
    @Body('email') email: string,
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Некорректный email' });
    }

    let session: Awaited<ReturnType<typeof Session.getSession>>;
    try {
      session = await Session.getSession(req as any, res as any, {
        sessionRequired: true,
      });
    } catch {
      return res.status(401).json({ message: 'Требуется аутентификация' });
    }

    const stUser = await supertokens.getUser(session.getUserId());
    const recipeUserId = stUser?.loginMethods?.[0]?.recipeUserId;
    if (!recipeUserId) {
      return res
        .status(400)
        .json({ message: 'Не удалось определить пользователя' });
    }

    const result = await EmailPassword.updateEmailOrPassword({
      recipeUserId,
      email,
    });

    if (result.status === 'EMAIL_ALREADY_EXISTS_ERROR') {
      return res.status(409).json({ message: 'Этот email уже занят' });
    }
    if (result.status !== 'OK') {
      return res.status(400).json({ message: 'Не удалось сменить email' });
    }

    const dbUser = await this.usersService.findByEmail(
      stUser.loginMethods[0].email ?? '',
    );
    if (dbUser) {
      await this.usersService.update(dbUser.id, { email });
    }

    return res.status(200).json({ message: 'Email успешно изменён' });
  }

  @Post('profile/change-password')
  async changePassword(
    @Body('password') password: string,
    @Req() req: express.Request,
    @Res() res: express.Response,
  ) {
    if (!password || password.length < 8) {
      return res
        .status(400)
        .json({ message: 'Пароль должен содержать минимум 8 символов' });
    }

    let session: Awaited<ReturnType<typeof Session.getSession>>;
    try {
      session = await Session.getSession(req as any, res as any, {
        sessionRequired: true,
      });
    } catch {
      return res.status(401).json({ message: 'Требуется аутентификация' });
    }

    const stUser = await supertokens.getUser(session.getUserId());
    const recipeUserId = stUser?.loginMethods?.[0]?.recipeUserId;
    if (!recipeUserId) {
      return res
        .status(400)
        .json({ message: 'Не удалось определить пользователя' });
    }

    const result = await EmailPassword.updateEmailOrPassword({
      recipeUserId,
      password,
    });

    if (result.status === 'PASSWORD_POLICY_VIOLATED_ERROR') {
      return res.status(400).json({
        message: `Пароль не соответствует требованиям: ${result.failureReason}`,
      });
    }
    if (result.status !== 'OK') {
      return res.status(400).json({ message: 'Не удалось сменить пароль' });
    }

    return res.status(200).json({ message: 'Пароль успешно изменён' });
  }

  @Post('appointments/add')
  async createAppointmentFromForm(
    @Req() req: express.Request,
    @Res() res: express.Response,
    @Body('clientName') clientName: string,
    @Body('phone') phone: string,
    @Body('email') email: string,
    @Body('specialist') specialistCode: string,
    @Body('serviceType') serviceType: string,
    @Body('problem') problem: string,
  ) {
    const user = await this.getSessionUser(req, res);
    if (!user) {
      return res.redirect(302, '/login');
    }

    await this.appointmentsService.create({
      userId: user.id,
      clientName: clientName || user.name,
      clientEmail: email || user.email,
      clientPhone: phone || '',
      specialistName: specialistCode || 'Любой доступный специалист',
      serviceType: serviceType || 'Индивидуальная консультация',
      problemText: problem || '',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    });
    return res.redirect(302, '/?booked=1');
  }

  @Get('index.html')
  redirectToIndex(@Res() res: express.Response, @Query('auth') auth?: string) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/${query}`);
  }

  @Get('about.html')
  redirectToAbout(@Res() res: express.Response, @Query('auth') auth?: string) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/about${query}`);
  }

  @Get('services.html')
  redirectToServices(
    @Res() res: express.Response,
    @Query('auth') auth?: string,
  ) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/services${query}`);
  }

  @Get('specialists.html')
  redirectToSpecialists(
    @Res() res: express.Response,
    @Query('auth') auth?: string,
  ) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/specialists${query}`);
  }

  @Get('contacts.html')
  redirectToContacts(
    @Res() res: express.Response,
    @Query('auth') auth?: string,
  ) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/contacts${query}`);
  }

  @Get('feedback.html')
  redirectToFeedback(
    @Res() res: express.Response,
    @Query('auth') auth?: string,
  ) {
    const query = auth ? `?auth=${auth}` : '';
    return res.redirect(301, `/feedback${query}`);
  }
}
