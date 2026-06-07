import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsParent, userIsTeacher, userIsAdministrative, userIsPrincipal } = require('../../../utils/accessGroups')

function expandSections(data, query) {
  const result = []
  for (const c of data) {
    const sections = c.sections || []
    if (sections.length > 0) {
      for (const s of sections) {
        if (!query || c.title.toLowerCase().includes(query.toLowerCase()) || s.name.toLowerCase().includes(query.toLowerCase())) {
          result.push({ classId: c.id, className: c.title, shortName: c.short_name, sectionId: s.id, sectionName: s.name, fullLabel: `${c.title}-${s.name}` })
        }
      }
    } else {
      if (!query || c.title.toLowerCase().includes(query.toLowerCase())) {
        result.push({ classId: c.id, className: c.title, shortName: c.short_name, sectionId: null, sectionName: null, fullLabel: c.title })
      }
    }
  }
  return result
}

export default {
  allowedRoles: ['student', 'parent', 'teacher', 'admin'],
  create: (deps) => {
    const { authContext, db } = deps
    const { ownerId, schoolId, userId } = authContext
    const user = { id: userId, user_type: authContext.userType }

    return new DynamicStructuredTool({
      name: 'query_classes',
      description: 'Retrieve class/grade level information. Use with showAll: true for admin to see full catalog. Use with query to search by class name or section name. Students/parents see only their own classes.',
      schema: z.object({
        query: z.string().nullable().optional().describe('Search by class name or section name'),
        showAll: z.boolean().nullable().optional().describe('Admin only: show all classes in the school'),
        limit: z.number().nullable().optional()
      }),
      func: async ({ query, showAll }) => {
        if (showAll) {
          if (!userIsAdministrative(user) && !userIsPrincipal(user)) {
            return 'You do not have permission to view all classes.'
          }
          const data = await db.grade_levels.findAll({
            where: { school_id: schoolId, owner_id: ownerId },
            attributes: ['id', 'title', 'short_name'],
            include: [{ model: db.sections, attributes: ['id', 'name'] }, { model: db.subjects, attributes: ['id', 'name'], required: false }],
            order: [['id', 'ASC']]
          })
          if (data.length === 0) return 'No classes found for this school.'
          return JSON.stringify(expandSections(data, query))
        }
        if (userIsAdministrative(user) || userIsPrincipal(user)) {
          const data = await db.grade_levels.findAll({
            where: { school_id: schoolId, owner_id: ownerId },
            attributes: ['id', 'title', 'short_name'],
            include: [{ model: db.sections, attributes: ['id', 'name'] }, { model: db.subjects, attributes: ['id', 'name'], required: false }],
            order: [['id', 'ASC']]
          })
          if (data.length === 0) return 'No classes found for this school.'
          return JSON.stringify(expandSections(data, query))
        }
        if (userIsTeacher(user)) {
          const teacherData = await db.users.findOne({
            where: { id: userId },
            include: [
              { model: db.sections, as: 'teacher', include: [{ model: db.grade_levels, attributes: ['id', 'title', 'school_id'] }] },
              { model: db.section_has_subjects, as: 'teacher_subjects', include: [{ model: db.sections, include: [{ model: db.grade_levels, attributes: ['id', 'title', 'school_id'] }] }] }
            ]
          })
          if (!teacherData) return 'No classes found for your account.'
          const classSet = new Map()
          for (const sec of (teacherData.teacher || [])) {
            if (sec.grade_level && sec.grade_level.school_id === parseInt(schoolId)) {
              if (!query || sec.grade_level.title.toLowerCase().includes(query.toLowerCase())) classSet.set(sec.grade_level.id, sec.grade_level)
            }
          }
          for (const shs of (teacherData.teacher_subjects || [])) {
            if (shs.section && shs.section.grade_level && shs.section.grade_level.school_id === parseInt(schoolId)) {
              if (!query || shs.section.grade_level.title.toLowerCase().includes(query.toLowerCase())) classSet.set(shs.section.grade_level.id, shs.section.grade_level)
            }
          }
          const ids = [...classSet.keys()]
          if (ids.length === 0) return 'No classes found for your account.'
          const data = await db.grade_levels.findAll({ where: { id: ids }, attributes: ['id', 'title', 'short_name'], include: [{ model: db.sections, attributes: ['id', 'name'] }], order: [['id', 'ASC']] })
          return JSON.stringify(expandSections(data, query))
        }
        if (userIsStudent(user)) {
          const record = await db.StudentRecords.findOne({
            where: { user_id: userId, school_id: schoolId },
            include: [{ model: db.grade_levels, attributes: ['id', 'title', 'short_name'], include: [{ model: db.sections, attributes: ['id', 'name'] }] }]
          })
          if (!record || !record.grade_level) return 'No class found for your account.'
          if (query && !record.grade_level.title.toLowerCase().includes(query.toLowerCase())) return 'No matching class found.'
          return JSON.stringify(expandSections([record.grade_level], null))
        }
        if (userIsParent(user)) {
          const wards = await db.StudentRecords.findAll({
            where: { my_parent_id: userId },
            include: [{ model: db.grade_levels, attributes: ['id', 'title', 'short_name'], include: [{ model: db.sections, attributes: ['id', 'name'] }] }]
          })
          const classMap = new Map()
          for (const w of wards) {
            if (w.grade_level && (!query || w.grade_level.title.toLowerCase().includes(query.toLowerCase()))) classMap.set(w.grade_level.id, w.grade_level)
          }
          const data = [...classMap.values()]
          if (data.length === 0) return 'No classes found for your children.'
          return JSON.stringify(expandSections(data, query))
        }
        const data = await db.grade_levels.findAll({
          where: { school_id: schoolId, owner_id: ownerId },
          attributes: ['id', 'title', 'short_name'],
          include: [{ model: db.sections, attributes: ['id', 'name'] }, { model: db.subjects, attributes: ['id', 'name'], required: false }],
          order: [['id', 'ASC']]
        })
        if (data.length === 0) return 'No classes found for this school.'
        return JSON.stringify(expandSections(data, query))
      }
    })
  }
}
