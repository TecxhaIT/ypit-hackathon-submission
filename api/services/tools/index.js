import { DynamicStructuredTool } from '@langchain/core/tools'
import { z } from 'zod'
import { createRequire } from 'module'
import { readFileSync, promises as fsPromises } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'
const require = createRequire(import.meta.url)
const db = require('../../models')
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

import toolDefinitions from './toolRegistry.js'
import { getOp, _getOwnStudentIds, _denyIfNotOwnStudent, _getTeacherClassIds, _getTeacherSectionIds, _denyIfNotOwnClass, _denyIfNotOwnSection, _allowWrite, _resolveStudentClassSection } from './utils.js'

const { userIsAdministrative, userIsTeacher, userIsStudent, userIsParent, userIsPrincipal } = require('../../utils/accessGroups')

const _knowledgeCache = {}

const roleKnowledgeFiles = {
  student: ['AGENTS_STUDENT.md', 'TOOLS_STUDENT.md'],
  parent: ['AGENTS_PARENT.md', 'TOOLS_PARENT.md'],
  teacher: ['AGENTS_TEACHER.md', 'TOOLS_TEACHER.md'],
  admin: ['AGENTS.md', 'TOOLS.md'],
}

function getRoleCategory(userType) {
  if (userType === 'student') return 'student'
  if (userType === 'parent') return 'parent'
  if (userType === 'teacher') return 'teacher'
  return 'admin'
}

function filterSystemByRole(content, roleCategory) {
  const lines = content.split('\n')
  const sections = []
  let currentSection = []

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentSection.length > 0) {
        sections.push(currentSection.join('\n'))
        currentSection = []
      }
    }
    currentSection.push(line)
  }
  if (currentSection.length > 0) sections.push(currentSection.join('\n'))

  const header = sections[0]
  const bodySections = sections.slice(1)
  const kept = [header]

  for (const section of bodySections) {
    const firstLine = section.split('\n')[0]
    const roleMatch = firstLine.match(/<!--\s*@role:([\w,]+)\s*-->/)
    const allowedRoles = roleMatch ? roleMatch[1].split(',') : ['all']
    if (allowedRoles.includes(roleCategory) || allowedRoles.includes('all')) {
      kept.push(section.replace(/<!--\s*@role:[\w,]+\s*-->/g, '').trim())
    }
  }

  return kept.join('\n\n')
}

function loadKnowledgeFiles(roleCategory) {
  const cacheKey = roleCategory || 'admin'
  if (_knowledgeCache[cacheKey]) return _knowledgeCache[cacheKey]

  const files = {}
  const fileList = roleKnowledgeFiles[roleCategory] || roleKnowledgeFiles.admin
  for (const name of fileList) {
    try {
      files[name] = readFileSync(path.join(__dirname, name), 'utf-8')
    } catch {
      files[name] = ''
    }
  }

  try {
    const rawSystem = readFileSync(path.join(__dirname, 'SYSTEM.md'), 'utf-8')
    files['SYSTEM.md'] = filterSystemByRole(rawSystem, roleCategory)
  } catch {
    files['SYSTEM.md'] = ''
  }

  _knowledgeCache[cacheKey] = files
  return files
}

function searchInFile(content, query, filename) {
  const lines = content.split('\n')
  const lowerQuery = query.toLowerCase()
  const results = []
  const contextLines = 1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes(lowerQuery)) {
      const start = Math.max(0, i - contextLines)
      const end = Math.min(lines.length, i + contextLines + 1)
      const snippet = lines.slice(start, end).map((l, idx) => {
        const lineNum = start + idx + 1
        return `${lineNum}:${l}`
      }).join('\n')
      results.push({ filename, line: i + 1, snippet })
      i = end
    }
  }
  return results
}

const _toolSystemPromptCache = {};
const _toolRoleSpecificCache = {};

export function buildToolSystemPrompt(authContext = null) {
  const category = authContext ? getRoleCategory(authContext.userType) : 'admin'

  if (!_toolSystemPromptCache.template) {
    _toolSystemPromptCache.template = readFileSync(path.join(__dirname, '../tool_system_prompt.md'), 'utf-8');
  }
  if (!_toolRoleSpecificCache.data) {
    _toolRoleSpecificCache.data = JSON.parse(readFileSync(path.join(__dirname, '../tool_role_specific.json'), 'utf-8'));
  }

  const roleSpecificText = _toolRoleSpecificCache.data[category] || _toolRoleSpecificCache.data.admin;

  // Replace placeholders in the template
  return _toolSystemPromptCache.template
    .replace('{roleSpecific}', roleSpecificText)
    .trim();
}

function buildToolDependencies(authContext) {
  const { ownerId, schoolId, userId, userType } = authContext
  return {
    authContext,
    ownerId,
    schoolId,
    userId,
    userType,
    db,
    Op: getOp(),
    _getOwnStudentIds,
    _denyIfNotOwnStudent,
    _getTeacherClassIds,
    _getTeacherSectionIds,
    _denyIfNotOwnClass,
    _denyIfNotOwnSection,
    _allowWrite,
    _resolveStudentClassSection,
    loadKnowledgeFiles,
    searchInFile,
    getRoleCategory
  }
}

export async function createTools(authContext) {
  const roleCategory = getRoleCategory(authContext.userType)
  const deps = buildToolDependencies(authContext)
  const tools = []

  for (const toolName in toolDefinitions) {
    const toolDef = toolDefinitions[toolName];
    const allowedRoles = Array.isArray(toolDef.allowedRoles)
      ? toolDef.allowedRoles
      : ['student', 'parent', 'teacher', 'admin']
    if (allowedRoles.includes(roleCategory)) {
      const tool = toolDef.create(deps);
      tools.push(tool);
    }
  }

  return tools;
}
