import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db, _denyIfNotOwnStudent } = deps
    const { ownerId, userId, schoolId, userType } = authContext

    return new DynamicStructuredTool({
      name: 'query_student_details',
      description: 'Retrieve full profile details for a specific student including personal info, admission info, class, section, dorm, parent contacts. Requires studentId.',
      schema: z.object({
        studentId: z.number().describe('StudentRecords ID')
      }),
      func: async ({ studentId }) => {
        const denied = await _denyIfNotOwnStudent(studentId, userId, schoolId, userType)
        if (denied) return denied
        if (!studentId) return 'Provide a studentId to query student details.'
        const record = await db.StudentRecords.findOne({
          where: { id: studentId, owner_id: ownerId },
          include: [
            { model: db.users, attributes: ['name', 'email', 'phone', 'phone2', 'address', 'dob', 'gender', 'photo'] },
            { model: db.users, as: 'parent', attributes: ['name', 'email', 'phone'] },
            { model: db.grade_levels, attributes: ['title'] },
            { model: db.sections, attributes: ['name'] },
            { model: db.dorms, attributes: ['name'] },
            { model: db.academic_calendar, attributes: ['academic_year'] }
          ]
        })
        if (!record) return 'Student record not found.'
        return JSON.stringify({
          personal: {
            name: record.user?.name || 'N/A', email: record.user?.email || 'N/A',
            phone: record.user?.phone || 'N/A', phone2: record.user?.phone2 || 'N/A',
            address: record.user?.address || 'N/A', dateOfBirth: record.user?.dob || 'N/A',
            gender: record.user?.gender || 'N/A', photo: record.user?.photo || null
          },
          admission: { admissionNo: record.adm_no || 'N/A', yearAdmitted: record.year_admitted || 'N/A', house: record.house || 'N/A' },
          school: {
            class: record.grade_level?.title || 'N/A', section: record.section?.name || 'N/A',
            dorm: record.dorm?.name || null, dormRoomNo: record.dorm_room_no || null,
            academicYear: record.academic_calendar?.academic_year || 'N/A'
          },
          parent: record.parent ? { name: record.parent.name || 'N/A', email: record.parent.email || 'N/A', phone: record.parent.phone || 'N/A' } : null
        })
      }
    })
  }
}
