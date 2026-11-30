import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase-server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const department = searchParams.get('department');
    const year = searchParams.get('year');
    const division = searchParams.get('division');
    const subject = searchParams.get('subject');

    let query = supabaseServer
      .from('attendance_records')
      .select('*')
      .order('created_at', { ascending: false });

    if (date) query = query.eq('date', date);
    if (department && department !== 'all') query = query.eq('department', department);
    if (year && year !== 'all') query = query.eq('year', year);
    if (division && division !== 'all') query = query.eq('division', division);
    if (subject && subject !== 'all') query = query.eq('subject', subject);

    const { data: sessions, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const dedupMap = new Map<string, Record<string, unknown>>();
    (sessions || []).forEach((sess) => {
      if (Array.isArray(sess.students)) {
        sess.students.forEach((st: { student_id?: string; student_name?: string; present?: boolean; marked_at?: string }) => {
          const sid = st.student_id || '';
          if (!sid) return;
          const key = `${sess.date}__${String(sess.subject || '').toLowerCase().trim()}__${sid}`;
          const isPresent = st.present === true;
          const row = {
            date: sess.date,
            subject: sess.subject,
            department: sess.department,
            year: sess.year,
            division: sess.division,
            studentId: sid,
            studentName: st.student_name || 'Student',
            status: isPresent ? 'Present' : 'Absent',
            markedAt: st.marked_at || null,
          };

          const existing = dedupMap.get(key);
          if (!existing) {
            dedupMap.set(key, row);
          } else if (isPresent && existing.status !== 'Present') {
            dedupMap.set(key, row);
          }
        });
      }
    });

    const flatRows = Array.from(dedupMap.values());

    return NextResponse.json({ success: true, data: flatRows });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: (err as Error)?.message || 'Export error' },
      { status: 500 }
    );
  }
}
