import { HttpStatusCode } from 'axios';
import { userService } from 'backend/services/entities/user.service';
import * as bcrypt from 'bcrypt';
import { CUSTOM_HEADERS } from 'configs/constants';
import { ROUTES } from 'configs/routes';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { NextResponse } from 'next/server';

export const { auth, handlers, signIn, signOut } = NextAuth({
  callbacks: {
    authorized: async ({ auth, request }) => {
      const origin = request.nextUrl.origin;
      if (!auth) {
        if (request.nextUrl.pathname.includes('/api'))
          return NextResponse.json({}, { status: HttpStatusCode.Unauthorized });

        const callbackUrl = request.nextUrl.pathname === '/'
          ? ''
          : `?callbackUrl=${encodeURI(request.nextUrl.pathname)}`;
        const newUrl = new URL(`${ROUTES.SIGN_IN}${callbackUrl}`, origin);
        return NextResponse.redirect(newUrl);
      }
      if (request.nextUrl.pathname === '/api/auth/signin' || request.nextUrl.pathname === '/api/auth/signout') {
        if (request.method === 'GET')
          return NextResponse.redirect(new URL(ROUTES.HOME, origin));
      }

      const headers = new Headers(request.headers);
      headers.set(CUSTOM_HEADERS.PATH_NAME, request.nextUrl.pathname);
      return NextResponse.next({ headers });
    },
  },
  logger: {
    error: (error) => {
      if (error.name === 'JWTSessionError') {
        console.log('[auth] invalid session cookie, new sign in required');
        return;
      }
      if (error.name === 'CredentialsSignin') {
        return;
      }
      console.error(`[auth][error] ${error}`);
    },
  },
  providers: [
    Credentials({
      authorize: async (credentials) => {
        const username = typeof credentials.username === 'string'
          ? credentials.username
          : '';
        const password = typeof credentials.password === 'string'
          ? credentials.password
          : '';

        const user = await userService.get(username);
        if (!user) {
          console.log(`[auth] sign in failed with wrong credentials. no user ${username}`);
          return null;
        }

        if (bcrypt.compareSync(password, user.password)) {
          console.log(`[auth] new sign in: ${user.username}`);
          return {
            id: user.id,
            name: username,
          };
        }
        console.log(`[auth] user ${user.username} failed to sign in with wrong credentials`);
        return null;
      },
      credentials: {
        password: {},
        username: {},
      },
    }),
  ],
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: 'jwt',
  },
  trustHost: true,
});
