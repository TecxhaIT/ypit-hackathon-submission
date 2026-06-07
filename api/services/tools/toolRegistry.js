import { z } from 'zod'
import { DynamicStructuredTool } from '@langchain/core/tools'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { userIsStudent, userIsParent, userIsTeacher, userIsAdministrative, userIsPrincipal } = require('../../utils/accessGroups')

import gradesTool from './entities/grades.js'
import attendanceTool from './entities/attendance.js'
import timetableTool from './entities/timetable.js'
import subjectsTool from './entities/subjects.js'
import examsTool from './entities/exams.js'
import markingPeriodsTool from './entities/marking_periods.js'
import academicYearsTool from './entities/academic_years.js'
import studentDetailsTool from './entities/student_details.js'
import classStudentsTool from './entities/class_students.js'
import lessonPlansTool from './entities/lesson_plans.js'
import lessonsTool from './entities/lessons.js'
import classesTool from './entities/classes.js'

const toolDefinitions = {
  search_students: {
    allowedRoles: ['parent', 'teacher', 'admin'],
    create: (deps) => {
      const { authContext, db, Op, _getOwnStudentIds, _denyIfNotOwnStudent, _getTeacherClassIds, _getTeacherSectionIds, _denyIfNotOwnClass, _denyIfNotOwnSection, _allowWrite, _resolveStudentClassSection, loadKnowledgeFiles, searchInFile, getRoleCategory } = deps
      const { ownerId, schoolId, userId, userType } = authContext
      const user = { id: userId, user_type: userType, owner_id: ownerId }
      const roleCategory = getRoleCategory(userType)

      const searchStudentsDesc = roleCategory === 'parent'
        ? 'Search your children by name/admission.'
        : 'Search students by name/admission/email.'

      return new DynamicStructuredTool({
        name: 'search_students',
        description: searchStudentsDesc,
        schema: z.object({
          query: z.string().describe('Name/admission/email'),
          classId: z.number().nullable().describe('Grade level ID'),
          limit: z.number().default(10)
        }),
        func: async ({ query, classId, limit }) => {
          if (userIsStudent(user)) {
            return 'You do not have permission to search for students. You can only view your own data.'
          }
          const where = { owner_id: ownerId, school_id: schoolId }
          if (userIsParent(user)) {
            where.my_parent_id = userId
          }
          if (classId) where.my_class_id = classId
          if (query && !userIsParent(user)) {
            where[Op.or] = [
              { adm_no: { [Op.like]: `%${query}%` } },
              { '$user.name$': { [Op.like]: `%${query}%` } },
              { '$user.email$': { [Op.like]: `%${query}%` } }
            ]
          }
          const students = await db.StudentRecords.findAll({
            where,
            include: [
              { model: db.users, as: 'user', attributes: ['name', 'email', 'photo'], required: true },
              { model: db.grade_levels, attributes: ['title'] },
              { model: db.sections, attributes: ['name'] }
            ],
            limit: Math.min(limit || 10, 50),
            order: [['id', 'ASC']]
          })
          if (students.length === 0) {
            return 'No students found matching your search.'
          }
          return JSON.stringify(students.map(s => ({
            id: s.id,
            name: s.user?.name,
            email: s.user?.email,
            admissionNo: s.adm_no,
            class: s.grade_level?.title,
            section: s.section?.name
          })))
        }
      })
    }
  },
  grades: gradesTool,
  attendance: attendanceTool,
  timetable: timetableTool,
  subjects: subjectsTool,
  exams: examsTool,
  marking_periods: markingPeriodsTool,
  academic_years: academicYearsTool,
  student_details: studentDetailsTool,
  class_students_entity: classStudentsTool,
  lesson_plans: lessonPlansTool,
  lessons: lessonsTool,
  classes: classesTool,
  mark_attendance: {
    allowedRoles: ['teacher', 'admin'],
    create: (deps) => {
      const { authContext, db, _denyIfNotOwnClass, _denyIfNotOwnSection, _allowWrite } = deps
      const { ownerId, schoolId, userId, userType } = authContext
      return new DynamicStructuredTool({
        name: 'mark_attendance',
        description: 'Mark attendance for a section/week/session. require confirm:true',
        schema: z.object({
          confirm: z.boolean().nullable().optional().describe('true to execute'),
          records: z.array(z.object({
            studentId: z.number().describe('StudentRecords.id'),
            sectionId: z.number().nullable().optional().describe('Section ID, may be null if not applicable'),
            markingPeriodId: z.number(),
            acadYearId: z.number().describe('From context'),
            classId: z.number().nullable().optional().describe('Grade level ID, may be null if not applicable'),
            week: z.number(),
            daylight: z.enum(['AM', 'PM']),
            dayStatuses: z.record(z.object({
              status: z.enum(['present', 'absent', 'late', '']).nullable().optional(),
              description: z.string().nullable().optional()
            })).describe('{"1":{"status":"present"}} keys=1-7')
          }))
        }),
        func: async ({ confirm, records }) => {
          if (confirm !== true) return 'Please confirm you want to mark attendance. Present a summary to the user and ask for approval. When the user approves, call mark_attendance with confirm: true.'

          for (const r of records) {
            const deniedClass = await _denyIfNotOwnClass(r.classId, userId)
            if (deniedClass) return deniedClass
            const deniedSec = await _denyIfNotOwnSection(r.sectionId, userId)
            if (deniedSec) return deniedSec
          }

          const results = { created: 0, updated: 0, errors: [] }

          for (const r of records) {
            try {
              const where = {
                section_id: r.sectionId,
                marking_period_id: r.markingPeriodId,
                acad_year_id: r.acadYearId,
                student_id: r.studentId,
                week: r.week,
                daylight: r.daylight
              }

              const payload = {
                ...where,
                my_class_id: r.classId,
                school_id: schoolId,
                owner_id: ownerId,
                attendance_status: r.dayStatuses
              }

              const existing = await db.attendanceRecords.findOne({ where })
              if (existing) {
                const existingStatus = typeof existing.attendance_status === 'string'
                  ? JSON.parse(existing.attendance_status)
                  : (existing.attendance_status || {})
                const merged = { ...existingStatus, ...r.dayStatuses }
                await existing.update({ attendance_status: merged })
                results.updated++
              } else {
                await db.attendanceRecords.create(payload)
                results.created++
              }
            } catch (e) {
              results.errors.push(`student ${r.studentId} week ${r.week} ${r.daylight}: ${e.message}`)
            }
          }

          if (results.errors.length > 0) {
            return JSON.stringify({ ...results, warning: 'Some records had errors' })
          }
          return JSON.stringify(results)
        }
      })
    }
  },
  store_marks: {
    allowedRoles: ['teacher', 'admin'],
    create: (deps) => {
      const { authContext, db, _denyIfNotOwnClass, _allowWrite } = deps
      const { ownerId, schoolId, userId, userType } = authContext
      return new DynamicStructuredTool({
        name: 'store_marks',
        description: 'Save/update exam marks (upsert). require confirm:true',
        schema: z.object({
          confirm: z.boolean().nullable().optional().describe('true to execute'),
          marks: z.array(z.object({
            studentId: z.number().describe('StudentRecords.id'),
            subjectId: z.number(),
            examId: z.number(),
            classId: z.number().describe('Grade level ID'),
            sectionId: z.number(),
            acadYearId: z.number().describe('From context'),
            caScore: z.number().nullable().optional(),
            examScore: z.number().nullable().optional(),
            cum: z.number().nullable().optional(),
            gradeId: z.number().nullable().optional(),
            comments: z.string().nullable().optional()
          }))
        }),
        func: async ({ confirm, marks }) => {
          if (confirm !== true) return 'Please confirm you want to save marks. Present a summary to the user and ask for approval. When the user approves, call store_marks with confirm: true.'
          const denied = _allowWrite(userId, userType)
          if (denied) return denied

          for (const m of marks) {
            const deniedClass = await _denyIfNotOwnClass(m.classId, userId)
            if (deniedClass) return deniedClass
          }

          try {
            // Auto-calculate cum from caScore + examScore if cum not provided
            const rows = marks.map(m => {
              const ca = m.caScore ?? null
              const exam = m.examScore ?? null
              const cum = m.cum ?? (ca !== null && exam !== null ? ca + exam : null)
              return {
                student_id: m.studentId,
                subject_id: m.subjectId,
                exam_id: m.examId,
                my_class_id: m.classId,
                section_id: m.sectionId,
                acad_year_id: m.acadYearId,
                ca_score: ca,
                exam_score: exam,
                cum,
                grade_id: m.gradeId ?? null,
                comments: m.comments ?? null,
                owner_id: ownerId
              }
            })

            await db.Marks.bulkCreate(rows, {
              updateOnDuplicate: [
                'ca_score', 'exam_score', 'cum', 'grade_id', 'comments', 'updatedAt'
              ]
            })

            // Recalculate positions — group by (subjectId, examId, sectionId, classId, acadYearId)
            const combos = new Set()
            for (const m of marks) {
              combos.add(`${m.subjectId}_${m.examId}_${m.sectionId}_${m.classId}_${m.acadYearId}`)
            }
            for (const key of combos) {
              const [subjectId, examId, sectionId, classId, acadYearId] = key.split('_').map(Number)
              const allMarks = await db.Marks.findAll({
                where: { subject_id: subjectId, exam_id: examId, section_id: sectionId, my_class_id: classId, acad_year_id: acadYearId },
                order: [['cum', 'DESC']],
                attributes: ['id', 'cum']
              })
              const hasCum = allMarks.some(m => m.cum !== null)
              if (!hasCum || allMarks.length === 0) continue
              let rank = 0, prevCum = null
              for (let i = 0; i < allMarks.length; i++) {
                if (allMarks[i].cum !== prevCum) {
                  rank = i + 1
                  prevCum = allMarks[i].cum
                }
                await db.Marks.update({ pos: rank }, { where: { id: allMarks[i].id } })
              }
            }

            return JSON.stringify({ saved: rows.length, message: 'Marks saved successfully.' })
          } catch (e) {
            return JSON.stringify({ error: e.message })
          }
        }
      })
    }
  },
  store_communication_book: {
    allowedRoles: ['teacher', 'admin'],
    create: (deps) => {
      const { authContext, db, _denyIfNotOwnClass, _denyIfNotOwnSection, _allowWrite } = deps
      const { ownerId, schoolId, userId, userType } = authContext
      return new DynamicStructuredTool({
        name: 'store_communication_book',
        description: 'Create/update daily comm book entry. Notifies parent. require confirm:true',
        schema: z.object({
          confirm: z.boolean().nullable().optional().describe('true to execute'),
          studentId: z.number(),
          date: z.string().describe('YYYY-MM-DD'),
          sectionId: z.number(),
          classId: z.number().describe('Grade level ID'),
          activity: z.record(z.any()).describe('Mood, activities, notes')
        }),
        func: async ({ confirm, studentId, date, sectionId, classId, activity }) => {
          if (confirm !== true) return 'Please confirm you want to save this communication book entry. Present a summary to the user and ask for approval. When the user approves, call store_communication_book with confirm: true.'
          const denied = _allowWrite(userId, userType)
          if (denied) return denied

          const deniedClass = await _denyIfNotOwnClass(classId, userId)
          if (deniedClass) return deniedClass
          const deniedSec = await _denyIfNotOwnSection(sectionId, userId)
          if (deniedSec) return deniedSec

          try {
            const [entry, created] = await db.communication_book_entries.findOrCreate({
              where: { student_id: studentId, section_id: sectionId, date },
              defaults: {
                student_id: studentId,
                date,
                section_id: sectionId,
                my_class_id: classId,
                school_id: schoolId,
                teacher_id: userId,
                owner_id: ownerId,
                activity
              }
            })

            if (!created) {
              await entry.update({ activity })
            }

            return JSON.stringify({
              action: created ? 'created' : 'updated',
              studentId,
              date,
              message: `Communication book entry ${created ? 'created' : 'updated'} successfully.`
            })
          } catch (e) {
            return JSON.stringify({ error: e.message })
          }
        }
      })
    }
  }
}

export default toolDefinitions