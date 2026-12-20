import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getVerifiedUser } from '../../lib/auth';
import { ensureUsersTable, query } from '../../lib/db';
import { authService } from '../../services/auth-service';

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(150).optional(),
  jenjang: z.string().trim().max(100).nullable().optional(),
  jobCategory: z.string().trim().max(150).nullable().optional(),
});

export async function GET(request: Request) {
  const verified = await getVerifiedUser(request);
  if (!verified) {
    return NextResponse.json({ success: false, message: 'Sesi login diperlukan.' }, { status: 401 });
  }

  try {
    await ensureUsersTable();
    const normalizedEmail = verified.email.trim().toLowerCase();
    const userRes = await query(
      'SELECT id, name, email, role, jenjang, job_category FROM users WHERE LOWER(email) = $1 LIMIT 1',
      [normalizedEmail]
    );

    const dbUser = userRes?.rows?.[0];
    const resolvedUserId = dbUser?.id ?? verified.id ?? null;

    let latestCv: {
      fileName: string;
      fileUrl: string;
      fileSize: number;
      uploadedAt: string;
    } | null = null;

    if (resolvedUserId !== null && Number.isFinite(Number(resolvedUserId))) {
      const cvRes = await query(
        `SELECT file_name, file_url, file_size, uploaded_at
         FROM uploaded_documents
         WHERE user_id = $1
         ORDER BY uploaded_at DESC
         LIMIT 1`,
        [Number(resolvedUserId)]
      );
      const cvRow = cvRes?.rows?.[0];
      if (cvRow?.file_name) {
        latestCv = {
          fileName: String(cvRow.file_name),
          fileUrl: String(cvRow.file_url || ''),
          fileSize: Number(cvRow.file_size || 0),
          uploadedAt: cvRow.uploaded_at ? new Date(cvRow.uploaded_at).toISOString() : '',
        };
      }
    }

    const fallbackUser = authService.getAllUsers().find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    return NextResponse.json({
      success: true,
      profile: {
        id: resolvedUserId ?? undefined,
        name: dbUser?.name ?? verified.name ?? fallbackUser?.name ?? '',
        email: dbUser?.email ?? normalizedEmail,
        role: dbUser?.role ?? verified.role ?? fallbackUser?.role ?? 'Mahasiswa',
        jenjang: dbUser?.jenjang ?? verified.jenjang ?? fallbackUser?.jenjang ?? '',
        jobCategory: dbUser?.job_category ?? fallbackUser?.jobCategory ?? null,
      },
      cv: latestCv,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.warn('[API Profile GET Warning]:', msg);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat profil pengguna.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const verified = await getVerifiedUser(request);
  if (!verified) {
    return NextResponse.json({ success: false, message: 'Sesi login diperlukan.' }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const parsed = updateProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message ?? 'Data profil tidak valid.' },
        { status: 400 }
      );
    }

    const normalizedEmail = verified.email.trim().toLowerCase();
    const cleanName = parsed.data.name;
    const cleanJenjang = parsed.data.jenjang === '' ? null : parsed.data.jenjang;
    const cleanJobCategory =
      parsed.data.jobCategory === undefined
        ? undefined
        : parsed.data.jobCategory === '' || parsed.data.jobCategory === null
          ? null
          : parsed.data.jobCategory;

    await ensureUsersTable();
    const updateRes = await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           jenjang = COALESCE($2, jenjang),
           job_category = CASE WHEN $3::boolean THEN $4 ELSE job_category END,
           updated_at = CURRENT_TIMESTAMP
       WHERE LOWER(email) = $5
       RETURNING id, name, email, role, jenjang, job_category`,
      [
        cleanName ?? null,
        cleanJenjang ?? null,
        cleanJobCategory !== undefined,
        cleanJobCategory ?? null,
        normalizedEmail,
      ]
    );

    authService.updateUser(normalizedEmail, {
      ...(cleanName ? { name: cleanName } : {}),
      ...(cleanJenjang ? { jenjang: cleanJenjang } : {}),
      ...(cleanJobCategory !== undefined ? { jobCategory: cleanJobCategory } : {}),
    });

    const row = updateRes?.rows?.[0];
    return NextResponse.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      profile: {
        id: row?.id ?? verified.id,
        name: row?.name ?? cleanName ?? verified.name,
        email: row?.email ?? normalizedEmail,
        role: row?.role ?? verified.role,
        jenjang: row?.jenjang ?? cleanJenjang ?? verified.jenjang ?? '',
        jobCategory:
          row !== undefined
            ? (row.job_category ?? null)
            : (cleanJobCategory ?? null),
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.warn('[API Profile PATCH Warning]:', msg);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan perubahan profil.' },
      { status: 500 }
    );
  }
}
