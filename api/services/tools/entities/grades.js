import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsParent } = require('../../../utils/accessGroups')

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db, _denyIfNotOwnStudent } = deps
    const { ownerId, userId, schoolId, userType } = authContext
    const user = { id: userId, user_type: userType, owner_id: ownerId }

    return new DynamicStructuredTool({
      name: 'query_grades',
      description: 'Retrieve exam grades, scores, marks, results for a specific student. Requires studentId. Optional: examId to filter by a specific exam.',
      schema: z.object({
        studentId: z.number().describe('StudentRecords ID'),
        examId: z.number().nullable().optional().describe('Filter by specific exam ID')
      }),
      func: async ({ studentId, examId }) => {
        const denied = await _denyIfNotOwnStudent(studentId, userId, schoolId, userType)
        if (denied) return denied
        if (!studentId) return 'Provide a studentId to query grades.'
        const where = { student_id: studentId, owner_id: ownerId }
        if (examId) where.exam_id = examId
        const marks = await db.Marks.findAll({
          where,
          include: [
            { model: db.subjects, attributes: ['name'] },
            { model: db.exams, attributes: ['name'] },
            { model: db.Grade, attributes: ['name', 'remark'] }
          ],
          order: [['subject_id', 'ASC']],
          limit: 100
        })
        if (marks.length === 0) return 'No grades found for this student.'
        return JSON.stringify(marks.map(m => ({
          subject: m.subject?.name || 'Unknown',
          exam: m.exam?.name || 'Unknown',
          caScore: m.ca_score,
          examScore: m.exam_score,
          total: m.cum,
          grade: m.Grade?.name,
          remark: m.Grade?.remark,
          position: m.pos
        })))
      }
    })
  }
}
