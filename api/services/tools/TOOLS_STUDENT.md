# AI Agent Tool Reference — Student

## Available Tools

You have **2 tools**:

### 1. `query_entity`
Fetch data about yourself. The `entity` parameter selects what to query, and `filters` provide the lookup criteria.

**Entities you can query:**

| Entity | Required Filters | Optional Filters | Returns |
|--------|-----------------|-----------------|---------|
| `classes` | — | `query` (string) | Your class with sections |
| `grades` | `studentId` | `examId` | Per-subject scores (CA, exam, total, grade, position) |
| `attendance` | `studentId` | `markingPeriodId` | Attendance summary + weekly records |
| `student_details` | `studentId` | — | Full profile (personal, admission, school, parent) |
| `timetable` | `studentId` | — | Weekly schedule grouped by day |
| `subjects` | — | `schoolId`, `classId` | Subject list |
| `exams` | — | `schoolId`, `markingPeriodId`, `acadYearId` | Exam list |
| `marking_periods` | — | `schoolId`, `acadYearId` | Term list with dates |
| `academic_years` | — | `schoolId` | Session list with dates |

**Important:** Your `studentId` is your own StudentRecord ID. You can only query data for yourself. You cannot access other students' data.

---

### 2. `search_knowledge`
Search documentation for information about available entities, filters, and how to query your data.

**Parameter:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | What you want to learn about (e.g. "grades filters", "timetable query", "attendance fields") |

---

## How to Find the Right Entity

1. **You ask about your grades/results?** → `query_entity(grades, {studentId})`
2. **You ask about your attendance?** → `query_entity(attendance, {studentId})`
3. **You ask about your timetable?** → `query_entity(timetable, {studentId})`
4. **You ask about your profile?** → `query_entity(student_details, {studentId})`
5. **You ask about your class?** → `query_entity(classes)`
6. **You ask about subjects/exams/terms?** → `query_entity(subjects/exams/marking_periods/academic_years)`

## Best Practices

- Use `search_knowledge` when unsure about available entities or filter combos.
- Avoid over-calling. If you already have the data, do not call tools again.
- Handle empty results gracefully. Report "No data found" clearly — never fabricate.
- Never expose raw IDs. Use names and human-readable descriptions.
- Format with Markdown. Tables for structured data, headings for sections.
