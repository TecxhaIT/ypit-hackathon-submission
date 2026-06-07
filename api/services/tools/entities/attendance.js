import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId } = authContext

    const parseStatus = (status) => {
      const raw = typeof status === 'string' ? JSON.parse(status) : (status || {})
      const days = {}
      for (let i = 1; i <= 5; i++) {
        const d = raw[i]
        days[i] = { status: d?.status || '', description: d?.description || '' }
      }
      return days
    }

    return new DynamicStructuredTool({
      name: 'query_attendance',
      description: 'Retrieve attendance records (present/absent/late) for a student, class, or section. At least one of: studentId, classId, or sectionId required.',
      schema: z.object({
        studentId: z.number().nullable().optional().describe('StudentRecords ID'),
        classId: z.number().nullable().optional().describe('Grade level ID'),
        sectionId: z.number().nullable().optional().describe('Section ID'),
        markingPeriodId: z.number().nullable().optional().describe('Filter by marking period'),
        acadYearId: z.number().nullable().optional().describe('Filter by academic year')
      }),
      func: async ({ studentId, classId, sectionId, markingPeriodId, acadYearId }) => {
        const where = { owner_id: ownerId, school_id: schoolId }
        if (studentId) where.student_id = studentId
        if (classId) where.my_class_id = classId
        if (sectionId) where.section_id = sectionId
        if (markingPeriodId) where.marking_period_id = markingPeriodId
        if (acadYearId) where.acad_year_id = acadYearId
        if (!studentId && !classId && !sectionId) return 'Provide studentId, classId, or sectionId.'

        const records = await db.attendanceRecords.findAll({
          where,
          include: [
            { model: db.grade_levels, attributes: ['title'] },
            { model: db.StudentRecords, attributes: ['id', 'my_class_id', 'section_id'], include: [{ model: db.users, attributes: ['name'] }] }
          ],
          limit: 500,
          order: [['week', 'ASC']]
        })
        if (records.length === 0) return 'No attendance records found.'

        if (studentId) {
          let totalSlots = 0; let presentSlots = 0
          const weekData = records.map(r => {
            const statuses = parseStatus(r.attendance_status)
            const dayEntries = Object.entries(statuses).map(([day, s]) => ({ day: Number(day), status: s.status, description: s.description }))
            totalSlots += dayEntries.length
            presentSlots += dayEntries.filter(d => d.status === 'present').length
            return { week: r.week, period: r.daylight, class: r.grade_level?.title, days: dayEntries, attendance_status: statuses }
          })
          return JSON.stringify({
            summary: {
              totalSlots, presentSlots,
              absentSlots: totalSlots - presentSlots,
              rate: totalSlots > 0 ? Math.round((presentSlots / totalSlots) * 100) + '%' : 'N/A'
            },
            records: weekData
          })
        }

        const studentMap = {}
        for (const r of records) {
          const sid = r.student_id
          if (!studentMap[sid]) {
            studentMap[sid] = {
              studentId: sid,
              name: r.StudentRecord?.user?.name || 'Unknown',
              totalSlots: 0, presentSlots: 0, records: []
            }
          }
          const statuses = parseStatus(r.attendance_status)
          const dayEntries = Object.values(statuses).filter(d => d.status)
          studentMap[sid].totalSlots += dayEntries.length
          studentMap[sid].presentSlots += dayEntries.filter(d => d.status === 'present').length
          studentMap[sid].records.push({
            week: r.week, period: r.daylight, markingPeriodId: r.marking_period_id,
            attendance_status: statuses
          })
        }

        return JSON.stringify({
          totalRecords: records.length,
          students: Object.values(studentMap).map(s => ({
            studentId: s.studentId, name: s.name,
            rate: s.totalSlots > 0 ? Math.round((s.presentSlots / s.totalSlots) * 100) + '%' : 'N/A',
            records: s.records
          }))
        })
      }
    })
  }
}
