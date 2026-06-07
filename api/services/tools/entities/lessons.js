import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsTeacher } = require('../../../utils/accessGroups')

export default {
  allowedRoles: ['teacher', 'admin'],
  create: (deps) => {
    const { authContext, db, _getTeacherClassIds } = deps
    const { schoolId, userId } = authContext
    const user = { id: userId, user_type: authContext.userType }

    return new DynamicStructuredTool({
      name: 'query_lessons',
      description: 'Retrieve lessons for a specific class and subject. Requires classId and subjectId. Optionally filter by markingPeriodId.',
      schema: z.object({
        classId: z.number().describe('Grade level ID'),
        subjectId: z.number().describe('Subject ID'),
        markingPeriodId: z.number().nullable().optional().describe('Filter by marking period'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ classId, subjectId, markingPeriodId, limit }) => {
        if (userIsStudent(user)) return 'Students cannot view lessons.'
        if (userIsTeacher(user)) {
          const tIds = await _getTeacherClassIds(userId)
          if (!tIds.includes(classId)) return 'You do not have permission to view lessons for this class.'
        }
        const where = { my_class_id: classId, subject_id: subjectId, school_id: schoolId }
        if (markingPeriodId) where.marking_period_id = markingPeriodId
        const lessons = await db.lesson.findAll({
          where,
          attributes: ['id', 'title', 'description', 'createdAt'],
          order: [['createdAt', 'ASC']],
          limit: Math.min(limit || 100, 200)
        })
        if (lessons.length === 0) return 'No lessons found.'
        return JSON.stringify(lessons.map(l => ({
          title: l.title,
          description: l.description ? l.description.substring(0, 200) : null,
          createdAt: l.createdAt
        })))
      }
    })
  }
}
