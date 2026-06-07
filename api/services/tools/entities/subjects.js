import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId: ctxSchoolId } = authContext

    return new DynamicStructuredTool({
      name: 'query_subjects',
      description: 'Retrieve subjects offered. Can filter by classId, sectionId, or teacherId.',
      schema: z.object({
        classId: z.number().nullable().optional().describe('Grade level ID'),
        sectionId: z.number().nullable().optional().describe('Section ID'),
        teacherId: z.number().nullable().optional().describe('Filter by teacher user ID'),
        schoolId: z.number().nullable().optional().describe('School ID (defaults to current school)'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ classId, sectionId, teacherId, schoolId: filterSchoolId, limit }) => {
        const sid = filterSchoolId || ctxSchoolId
        if (sectionId) {
          const shs = await db.section_has_subjects.findAll({
            where: { section_id: sectionId },
            include: [
              { model: db.subjects, include: [
                { model: db.grade_levels, attributes: ['title'] },
                { model: db.users, attributes: ['name'] }
              ]},
              { model: db.sections, attributes: ['name'] }
            ],
            limit: 100
          })
          if (shs.length === 0) return 'No subjects found for this section.'
          return JSON.stringify(shs.map(s => ({
            id: s.subject?.id, name: s.subject?.name,
            class: s.subject?.grade_level?.title || null,
            teacher: s.subject?.user?.name || null,
            section: s.section?.name || null
          })))
        }
        const where = { school_id: sid, owner_id: ownerId }
        if (classId) where.my_class_id = classId
        if (teacherId) where.teacher_id = teacherId
        const subjects = await db.subjects.findAll({
          where,
          include: [
            { model: db.grade_levels, attributes: ['title'] },
            { model: db.users, attributes: ['name'] }
          ],
          order: [['name', 'ASC']],
          limit: Math.min(limit || 100, 200)
        })
        if (subjects.length === 0) return 'No subjects found.'
        return JSON.stringify(subjects.map(s => ({
          id: s.id, name: s.name,
          class: s.grade_level?.title || null,
          teacher: s.user?.name || null
        })))
      }
    })
  }
}
