import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId: ctxSchoolId } = authContext

    return new DynamicStructuredTool({
      name: 'query_marking_periods',
      description: 'Retrieve terms/marking periods. Can filter by academic year.',
      schema: z.object({
        acadYearId: z.number().nullable().optional().describe('Filter by academic year ID'),
        schoolId: z.number().nullable().optional().describe('School ID (defaults to current school)'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ acadYearId, schoolId: filterSchoolId, limit }) => {
        const sid = filterSchoolId || ctxSchoolId
        const where = { school_id: sid, owner_id: ownerId }
        if (acadYearId) where.acad_year_id = acadYearId
        const periods = await db.marking_periods.findAll({
          where,
          attributes: ['id', 'mp_type', 'title', 'short_name', 'start_date', 'end_date', 'does_grades', 'does_exams'],
          order: [['start_date', 'ASC']],
          limit: Math.min(limit || 50, 100)
        })
        if (periods.length === 0) return 'No marking periods found.'
        return JSON.stringify(periods.map(p => ({
          id: p.id, type: p.mp_type, title: p.title,
          shortName: p.short_name, startDate: p.start_date, endDate: p.end_date,
          hasGrades: !!p.does_grades, hasExams: !!p.does_exams
        })))
      }
    })
  }
}
