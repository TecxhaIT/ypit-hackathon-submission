import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsTeacher, userIsParent } = require('../../../utils/accessGroups')

export default {
  allowedRoles: ['teacher', 'admin'],
  create: (deps) => {
    const { authContext, db, _getTeacherClassIds, _getOwnStudentIds } = deps
    const { ownerId, schoolId, userId } = authContext
    const user = { id: userId, user_type: authContext.userType }

    return new DynamicStructuredTool({
      name: 'query_class_students',
      description: 'Retrieve the list of students in a specific class/grade. Requires classId. Optionally filter by sectionId. Not available for students or parents.',
      schema: z.object({
        classId: z.number().describe('Grade level ID'),
        sectionId: z.number().nullable().optional().describe('Section ID to filter by'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ classId, sectionId, limit }) => {
        if (userIsStudent(user)) return 'You do not have permission to view class rosters.'
        if (userIsTeacher(user)) {
          const tIds = await _getTeacherClassIds(userId)
          if (!tIds.includes(classId)) return 'You do not have permission to view students in this class.'
        }
        if (userIsParent(user)) {
          const ownIds = await _getOwnStudentIds(userId, schoolId)
          if (!ownIds || ownIds.length === 0) return 'No student records found for your children.'
          return JSON.stringify({ message: 'Use search_students or query_grades/query_attendance to look up your children\'s data individually.', ownStudentIds: ownIds })
        }
        const where = { my_class_id: classId, owner_id: ownerId, school_id: schoolId }
        if (sectionId) where.section_id = sectionId
        const students = await db.StudentRecords.findAll({
          where,
          include: [
            { model: db.users, attributes: ['name', 'email', 'photo'], required: true },
            { model: db.sections, attributes: ['name'] },
            { model: db.grade_levels, attributes: ['title'] }
          ],
          limit: Math.min(limit || 50, 200),
          order: [['id', 'ASC']]
        })
        if (students.length === 0) return 'No students found in this class.'
        return JSON.stringify({
          class: students[0]?.grade_level?.title || 'Unknown',
          total: students.length,
          students: students.map(s => ({ id: s.id, name: s.user?.name, admissionNo: s.adm_no, section: s.section?.name }))
        })
      }
    })
  }
}
