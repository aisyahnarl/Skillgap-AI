import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { ensureUsersTable, query } from '../../lib/db';
import { signJWT } from '../../lib/jwt';
import { authService, type UserProfile } from '../../services/auth-service';

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: 'Format email atau password tidak valid.' }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    let authenticatedUser: UserProfile & { id?: number | string } | null = null;

    // 1. Pastikan tabel users siap lalu verifikasi via basis data PostgreSQL
    await ensureUsersTable();
    const dbResult = await query(
      'SELECT id, name, email, password, role, jenjang, job_category FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    );

    if (dbResult && dbResult.rows.length > 0) {
      const row = dbResult.rows[0];
      const match = typeof row.password === 'string' && row.password.length > 0
        ? await bcrypt.compare(password, row.password)
        : false;
      if (match) {
        authenticatedUser = {
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role,
          jenjang: row.jenjang,
          jobCategory: row.job_category ?? null,
        };
      }
    }

    // 2. Fallback ke authService jika DB offline atau belum dimigrasikan
    if (!authenticatedUser) {
      const localUser = authService.login(normalizedEmail, password);
      if (localUser) {
        authenticatedUser = localUser;
      }
    }

    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, message: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    // 3. Terbitkan Signed JWT Token (HMAC-SHA256) sesuai FR-01 & NFR-01
    const token = await signJWT({
      id: authenticatedUser.id,
      email: authenticatedUser.email,
      name: authenticatedUser.name,
      role: authenticatedUser.role,
      jenjang: authenticatedUser.jenjang,
    });

    const isSecure = process.env.NODE_ENV === 'production';
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user: {
        id: authenticatedUser.id,
        name: authenticatedUser.name,
        email: authenticatedUser.email,
        role: authenticatedUser.role,
        jenjang: authenticatedUser.jenjang,
        jobCategory: authenticatedUser.jobCategory ?? null,
      },
    });

    // Pasang signed cookie HTTP
    response.cookies.set('session', token, {
      path: '/',
      httpOnly: false, // Memungkinkan client reading bila diperlukan
      secure: isSecure,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
    });

    response.cookies.set('session-role', encodeURIComponent(authenticatedUser.role), {
      path: '/',
      secure: isSecure,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[API Login Error]:', errorMsg);
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan internal server saat login.' },
      { status: 500 }
    );
  }
}
