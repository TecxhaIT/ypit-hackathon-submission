import { createRequire } from 'module'
import { fileURLToPath } from 'url'
import path from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const require = createRequire(import.meta.url)
const { Op } = require('sequelize')
const db = require(path.resolve(__dirname, '../../models'))

export function getOp() {
  return Op
}

export async function _getOwnStudentIds(userId, schoolId) {
  const records = await db.StudentRecords.findAll({
    where: { my_parent_id: userId, school_id: schoolId },
    attributes: ['id']
  })
  return records.map(r => r.id)
}

export async function _denyIfNotOwnStudent(studentId, userId, schoolId, userType) {
  if (!studentId) return null
  if (userType === 'student') {
    const record = await db.StudentRecords.findOne({
      where: { id: studentId, user_id: userId, school_id: schoolId }
    })
    if (!record) return 'You do not have permission to view this student\'s data.'
    return null
  }
  if (userType === 'parent') {
    const record = await db.StudentRecords.findOne({
      where: { id: studentId, my_parent_id: userId, school_id: schoolId }
    })
    if (!record) return 'You do not have permission to view this student\'s data.'
    return null
  }
  return null
}

export async function _getTeacherClassIds(userId) {
  const classIds = new Set()

  // Get class IDs from sections where user is assigned as teacher
  const sections = await db.sections.findAll({
    where: { teacher_id: userId },
    attributes: ['my_class_id']
  })
  for (const s of sections) {
    if (s.my_class_id) classIds.add(s.my_class_id)
  }

  // Get class IDs from section_has_subjects where user is assigned as teacher
  const assignments = await db.section_has_subjects.findAll({
    where: { teacher_id: userId },
    include: [{ model: db.sections, attributes: ['my_class_id'], required: true }]
  })
  for (const a of assignments) {
    if (a.section && a.section.my_class_id) classIds.add(a.section.my_class_id)
  }

  return [...classIds]
}

export async function _getTeacherSectionIds(userId) {
  const sectionIds = new Set()

  const sections = await db.sections.findAll({
    where: { teacher_id: userId },
    attributes: ['id']
  })
  for (const s of sections) {
    sectionIds.add(s.id)
  }

  const assignments = await db.section_has_subjects.findAll({
    where: { teacher_id: userId },
    attributes: ['section_id']
  })
  for (const a of assignments) {
    sectionIds.add(a.section_id)
  }

  return [...sectionIds]
}

export async function _denyIfNotOwnClass(classId, userId) {
  if (!classId) return null
  const tIds = await _getTeacherClassIds(userId)
  if (!tIds.includes(classId)) {
    return 'You do not have permission to access this class.'
  }
  return null
}

export async function _denyIfNotOwnSection(sectionId, userId) {
  if (!sectionId) return null
  const tIds = await _getTeacherSectionIds(userId)
  if (!tIds.includes(sectionId)) {
    return 'You do not have permission to access this section.'
  }
  return null
}

export function _allowWrite(userId, userType) {
  if (userType === 'parent' || userType === 'student') {
    return 'You do not have permission to perform write operations.'
  }
  return null
}

export async function _resolveStudentClassSection(studentId, ownerId) {
  const record = await db.StudentRecords.findOne({
    where: { id: studentId, owner_id: ownerId },
    include: [
      { model: db.grade_levels, attributes: ['id', 'title'] },
      { model: db.sections, attributes: ['id', 'name'] }
    ]
  })
  if (!record) return null
  return {
    classId: record.my_class_id,
    className: record.grade_level?.title || null,
    sectionId: record.section_id,
    sectionName: record.section?.name || null
  }
}
