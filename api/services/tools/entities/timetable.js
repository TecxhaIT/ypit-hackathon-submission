import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsTeacher } = require('../../../utils/accessGroups')

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db, _resolveStudentClassSection, _getTeacherClassIds } = deps
    const { ownerId, userId } = authContext
    const user = { id: userId, user_type: authContext.userType }

    return new DynamicStructuredTool({
      name: 'query_timetable',
      description: 'Retrieve the weekly timetable/schedule for a student (by studentId) or a class (by classId). Returns schedule grouped by day with subject, period, and time.',
      schema: z.object({
        studentId: z.number().nullable().optional().describe('StudentRecords ID'),
        classId: z.number().nullable().optional().describe('Grade level ID'),
        sectionId: z.number().nullable().optional().describe('Section ID (used with classId)')
      }),
      func: async ({ studentId, classId, sectionId }) => {
        if (studentId) {
          const info = await _resolveStudentClassSection(studentId, ownerId)
          if (!info) return 'Student record not found.'
          const ttrWhere = { my_class_id: info.classId, owner_id: ownerId }
          if (info.sectionId) ttrWhere.section_id = info.sectionId
          const ttr = await db.time_table_records.findOne({
            where: ttrWhere, attributes: ['id'],
            include: [{
              model: db.time_tables, attributes: ['id', 'day_num'],
              include: [
                { model: db.subjects, attributes: ['name'] },
                { model: db.class_periods, attributes: ['title', 'start_time', 'end_time'] }
              ]
            }]
          })
          if (!ttr) return 'No timetable found for this student.'
          const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
          const entries = (ttr.time_tables || []).map(tt => ({ day: tt.day_num, subject: tt.subject?.name || 'Unknown', periodTitle: tt.class_period?.title, startTime: tt.class_period?.start_time, endTime: tt.class_period?.end_time }))
          const grouped = {}
          for (const e of entries) {
            const dayLabel = dayNames[e.day - 1] || `Day ${e.day}`
            if (!grouped[dayLabel]) grouped[dayLabel] = []
            grouped[dayLabel].push({ subject: e.subject, period: e.periodTitle, startTime: e.startTime, endTime: e.endTime })
          }
          return JSON.stringify({ class: info.className, section: info.sectionName, schedule: grouped })
        }
        if (classId) {
          if (userIsStudent(user)) return 'You do not have permission to view timetables.'
          if (userIsTeacher(user)) {
            const tIds = await _getTeacherClassIds(userId)
            if (!tIds.includes(classId)) return 'You do not have permission to view this class timetable.'
          }
          const ttrWhere = { my_class_id: classId, owner_id: ownerId }
          if (sectionId) ttrWhere.section_id = sectionId
          const ttr = await db.time_table_records.findOne({
            where: ttrWhere, attributes: ['id'],
            include: [{
              model: db.time_tables, attributes: ['id', 'day_num'],
              include: [
                { model: db.subjects, attributes: ['name'] },
                { model: db.class_periods, attributes: ['title', 'start_time', 'end_time'] }
              ]
            }]
          })
          if (!ttr) return 'No timetable found for this class.'
          const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
          const entries = (ttr.time_tables || []).map(tt => ({ day: tt.day_num, subject: tt.subject?.name || 'Unknown', periodTitle: tt.class_period?.title, startTime: tt.class_period?.start_time, endTime: tt.class_period?.end_time }))
          const grouped = {}
          for (const e of entries) {
            const dayLabel = dayNames[e.day - 1] || `Day ${e.day}`
            if (!grouped[dayLabel]) grouped[dayLabel] = []
            grouped[dayLabel].push({ subject: e.subject, period: e.periodTitle, startTime: e.startTime, endTime: e.endTime })
          }
          return JSON.stringify({ schedule: grouped })
        }
        return 'Provide either studentId or classId for timetable queries.'
      }
    })
  }
}
