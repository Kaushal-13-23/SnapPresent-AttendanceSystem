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
    const studentId = searchParams.get('student_id');

    // 1. Fetch roster students for fallback & metadata resolution
    let rosterQuery = supabaseServer.from('students').select('*');
    if (department) rosterQuery = rosterQuery.eq('department', department);
    if (year) rosterQuery = rosterQuery.eq('year', year);
    if (division) rosterQuery = rosterQuery.eq('division', division);
    if (studentId) rosterQuery = rosterQuery.eq('studentId', studentId);

    const { data: rosterStudents } = await rosterQuery;
    const rosterMap = new Map<string, { studentId: string; studentName?: string; department?: string; year?: string; division?: string }>();
    (rosterStudents || []).forEach((st) => {
      if (st.studentId) rosterMap.set(String(st.studentId), st);
    });

    // 2. Query attendance session records
    let attQuery = supabaseServer.from('attendance_records').select('*');
    if (date) attQuery = attQuery.eq('date', date);
    if (department) attQuery = attQuery.eq('department', department);
    if (year) attQuery = attQuery.eq('year', year);
    if (division) attQuery = attQuery.eq('division', division);
    if (subject) attQuery = attQuery.ilike('subject', `%${subject}%`);

    const { data: sessions } = await attQuery.order('created_at', { ascending: false }).limit(50);

    const attendanceList: Array<{
      id?: string;
      studentId: string;
      studentName: string;
      date: string;
      subject: string;
      department: string;
      year: string;
      division: string;
      status: 'present' | 'absent';
      markedAt: string | null;
    }> = [];

    // CASE A: Sessions exist -> extract actual session attendance
    if (sessions && sessions.length > 0) {
      sessions.forEach((sessionDoc) => {
        const sessDate = sessionDoc.date || new Date().toISOString().split('T')[0];
        const sessSubj = sessionDoc.subject || 'Lecture Session';
        const sessDept = sessionDoc.department || '';
        const sessYear = sessionDoc.year || '';
        const sessDiv = sessionDoc.division || '';

        const rawStudents = Array.isArray(sessionDoc.students) ? sessionDoc.students : [];
        const seenInSession = new Set<string>();

        rawStudents.forEach((st: { student_id?: string; studentId?: string; student_name?: string; studentName?: string; present?: boolean; status?: string; marked_at?: string; markedAt?: string }) => {
          const sid = String(st.student_id || st.studentId || '');
          if (!sid || seenInSession.has(sid)) return;
          seenInSession.add(sid);

          if (studentId && sid !== studentId) return;

          const isPresent =
            st.present === true ||
            String(st.present).toLowerCase() === 'true' ||
            String(st.status || '').toLowerCase().includes('present');
          const rosterInfo = rosterMap.get(sid);

          attendanceList.push({
            id: `${sessionDoc.id}-${sid}`,
            studentId: sid,
            studentName: st.student_name || st.studentName || rosterInfo?.studentName || 'Student',
            date: sessDate,
            subject: sessSubj,
            department: sessDept || rosterInfo?.department || '',
            year: sessYear || rosterInfo?.year || '',
            division: sessDiv || rosterInfo?.division || '',
            status: isPresent ? 'present' : 'absent',
            markedAt: st.marked_at || st.markedAt || null,
          });
        });

        // If faculty view (no specific studentId filter), include roster students who were absent
        if (!studentId && rosterStudents) {
          rosterStudents.forEach((rst) => {
            const sid = String(rst.studentId);
            if (seenInSession.has(sid)) return;
            if (sessDept && rst.department && rst.department !== sessDept) return;
            if (sessYear && rst.year && rst.year !== sessYear) return;
            if (sessDiv && rst.division && rst.division !== sessDiv) return;

            seenInSession.add(sid);
            attendanceList.push({
              id: `${sessionDoc.id}-${sid}`,
              studentId: sid,
              studentName: rst.studentName || 'Student',
              date: sessDate,
              subject: sessSubj,
              department: rst.department || sessDept,
              year: rst.year || sessYear,
              division: rst.division || sessDiv,
              status: 'absent',
              markedAt: null,
            });
          });
        }
      });
    }

    // CASE B: No matching sessions found -> fallback to showing roster as absent
    if (attendanceList.length === 0 && rosterStudents && rosterStudents.length > 0) {
      rosterStudents.forEach((st) => {
        const sid = String(st.studentId);
        if (studentId && sid !== studentId) return;

        attendanceList.push({
          id: `roster-${sid}`,
          studentId: sid,
          studentName: st.studentName || 'Student',
          date: date || new Date().toISOString().split('T')[0],
          subject: subject || 'No Session Recorded',
          department: st.department || department || '',
          year: st.year || year || '',
          division: st.division || division || '',
          status: 'absent',
          markedAt: null,
        });
      });
    }

    // De-duplicate by (date, subject, studentId) so duplicate test sessions on the same day don't multiply rows
    const consolidatedMap = new Map<string, (typeof attendanceList)[0]>();
    attendanceList.forEach((item) => {
      const key = `${item.date}__${item.subject.toLowerCase().trim()}__${item.studentId}`;
      const existing = consolidatedMap.get(key);
      if (!existing) {
        consolidatedMap.set(key, item);
      } else {
        if (item.status === 'present' && existing.status !== 'present') {
          consolidatedMap.set(key, item);
        } else if (item.status === 'present' && existing.status === 'present') {
          if (item.markedAt && !existing.markedAt) {
            consolidatedMap.set(key, item);
          }
        }
      }
    });

    const finalRecords = Array.from(consolidatedMap.values());
    const total = finalRecords.length;
    const presentCount = finalRecords.filter((r) => r.status === 'present').length;
    const absentCount = total - presentCount;
    const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

    return NextResponse.json({
      success: true,
      attendance: finalRecords,
      stats: {
        totalStudents: total,
        presentToday: presentCount,
        absentToday: absentCount,
        attendanceRate: rate,
      },
    });
  } catch (err: unknown) {
    console.error('Attendance fetch exception:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch attendance records' },
      { status: 500 }
    );
  }
}
