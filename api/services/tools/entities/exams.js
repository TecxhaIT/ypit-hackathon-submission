import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId: ctxSchoolId } = authContext

    return new DynamicStructuredTool({
      name: 'query_exams',
      description: 'Retrieve exams/assessments available in the school. Can filter by marking period or academic year.',
      schema: z.object({
        markingPeriodId: z.number().nullable().optional().describe('Filter by marking period ID'),
        acadYearId: z.number().nullable().optional().describe('Filter by academic year ID'),
        schoolId: z.number().nullable().optional().describe('School ID (defaults to current school)'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ markingPeriodId, acadYearId, schoolId: filterSchoolId, limit }) => {
        const sid = filterSchoolId || ctxSchoolId
        const where = { school_id: sid, owner_id: ownerId }
        if (markingPeriodId) where.marking_period_id = markingPeriodId
        if (acadYearId) where.acad_year_id = acadYearId
        const exams = await db.exams.findAll({
          where,
          include: [
            { model: db.marking_periods, attributes: ['title'] },
            { model: db.exams, as: 'parent', attributes: ['name'] }
          ],
          order: [['id', 'ASC']],
          limit: Math.min(limit || 100, 200)
        })
        if (exams.length === 0) return 'No exams found.'
        return JSON.stringify(exams.map(e => ({
          id: e.id, name: e.name,
          markingPeriod: e.marking_period?.title || null,
          parentExam: e.parent?.name || null
        })))
      }
    })
  }
}
