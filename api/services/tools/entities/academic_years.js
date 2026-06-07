import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId: ctxSchoolId } = authContext

    return new DynamicStructuredTool({
      name: 'query_academic_years',
      description: 'Retrieve academic years/sessions available in the school.',
      schema: z.object({
        schoolId: z.number().nullable().optional().describe('School ID (defaults to current school)'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ schoolId: filterSchoolId, limit }) => {
        const sid = filterSchoolId || ctxSchoolId
        const years = await db.academic_calendar.findAll({
          where: { school_id: sid, owner_id: ownerId, active: true },
          attributes: ['id', 'title', 'start_date', 'end_date', 'active'],
          order: [['start_date', 'DESC']],
          limit: Math.min(limit || 20, 50)
        })
        if (years.length === 0) return 'No active academic years found for this school.'
        return JSON.stringify(years.map(y => ({
          id: y.id, title: y.title,
          startDate: y.start_date, endDate: y.end_date,
          isActive: !!y.active
        })))
      }
    })
  }
}
