import { NextResponse } from 'next/server';
import { requireAdminCaller, serviceClient, generateTempPassword } from '@/src/utils/serverAdminAuth';

// POST /api/staff-accounts — admin creates a staff member + portal login.
// The Supabase auth user is created with the service-role key (never exposed
// to the browser); the auto-generated default password is returned ONCE to
// the admin UI to hand to the staff member. Body:
// { name, sex, address, class_assigned, designation, department, subjects[],
//   email, phone, profile_pic? }
export async function POST(request: Request) {
  try {
    const caller = await requireAdminCaller(request);
    if (!caller) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 401 });
    }

    const body = await request.json();
    const { name, sex, address, class_assigned, designation, department, subjects, email, phone, profile_pic } = body || {};

    if (!name || !email) {
      return NextResponse.json({ error: 'NAME and EMAIL are required' }, { status: 400 });
    }

    const admin = serviceClient();

    // Reject duplicate staff emails early (both in directory and auth)
    const { data: existing } = await admin.from('jmis_staff').select('id, email').ilike('email', email).maybeSingle();
    if (existing) {
      return NextResponse.json({ error: 'A staff member with this email already exists' }, { status: 409 });
    }

    const tempPassword = generateTempPassword();
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: name, role: 'staff' },
    });
    if (createErr || !created?.user) {
      return NextResponse.json({ error: 'Failed to create portal login: ' + (createErr?.message || 'unknown error') }, { status: 500 });
    }

    const { data: staffRow, error: insertErr } = await admin
      .from('jmis_staff')
      .insert({
        name,
        sex: sex || null,
        address: address || null,
        class_assigned: class_assigned || null,
        designation: designation || null,
        department: department || 'Academic',
        subjects: Array.isArray(subjects) ? subjects : subjects ? [subjects] : [],
        email,
        phone: phone || null,
        profile_pic: profile_pic || null,
        auth_user_id: created.user.id,
        status: 'active',
      })
      .select('*')
      .single();
    if (insertErr) {
      // roll back the orphaned auth user so retries are clean
      try { await admin.auth.admin.deleteUser(created.user.id); } catch { /* best effort */ }
      return NextResponse.json({ error: 'Failed to save staff record: ' + insertErr.message }, { status: 500 });
    }

    return NextResponse.json({ staff: staffRow, tempPassword });
  } catch (error: any) {
    console.error('staff-accounts POST error:', error);
    return NextResponse.json({ error: error.message || 'Request failed' }, { status: 500 });
  }
}
