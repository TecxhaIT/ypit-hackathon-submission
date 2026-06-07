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
      name: 'query_lesson_plans',
      description: 'Retrieve lesson plans for a class. Requires classId. Optionally filter by subjectId or teacherId.',
      schema: z.object({
        classId: z.number().describe('Grade level ID'),
        subjectId: z.number().nullable().optional().describe('Filter by subject ID'),
        teacherId: z.number().nullable().optional().describe('Filter by teacher user ID'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ classId, subjectId, teacherId, limit }) => {
        if (userIsStudent(user)) return 'Students cannot view lesson plans.'
        if (userIsTeacher(user)) {
          const tIds = await _getTeacherClassIds(userId)
          if (!tIds.includes(classId)) return 'You do not have permission to view lesson plans for this class.'
        }
        const where = { my_class_id: classId, school_id: schoolId }
        if (subjectId) where.subject_id = subjectId
        if (teacherId) where.added_by = teacherId
        const plans = await db.lesson_plan.findAll({
          where,
          include: [
            { model: db.subjects, attributes: ['name'] },
            { model: db.grade_levels, attributes: ['title'] },
            { model: db.users, attributes: ['name'] }
          ],
          order: [['createdAt', 'DESC']],
          limit: Math.min(limit || 20, 50)
        })
        if (plans.length === 0) return 'No lesson plans found.'
        return JSON.stringify(plans.map(p => ({
          topic: p.topic, subject: p.subject?.name || null,
          class: p.grade_level?.title || null, duration: p.duration,
          week: p.week_id, status: p.status || 'draft',
          teacher: p.user?.name || null, learningObjective: p.learning_objective || null
        })))
      }
    })
  }
}
