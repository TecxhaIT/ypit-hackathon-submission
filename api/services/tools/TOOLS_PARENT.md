# AI Agent Tool Reference — Parent

## Available Tools

You have **3 tools**:

### 1. `search_students`
Search for your own children by name or admission number. This tool is scoped to return only your registered children.

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | Your child's name, admission number, or email |
| `limit` | number | no | Max results (1-50, default 10) |

**Returns:** `id` (StudentRecords.id), `name`, `email`, `admissionNo`, `class`, `section`.

**Note:** You can only search for your own children.

---

### 2. `query_entity`
Fetch data about your children. The `entity` parameter selects what to query, and `filters` provide the lookup criteria.

**Entities you can query:**

| Entity | Required Filters | Optional Filters | Returns |
|--------|-----------------|-----------------|---------|
| `classes` | — | `query` (string) | Your children's classes |
| `grades` | `studentId` | `examId` | Per-subject scores (CA, exam, total, grade, position) |
| `attendance` | `studentId` | `markingPeriodId` | Attendance summary + weekly records |
| `student_details` | `studentId` | — | Full profile (personal, admission, school) |
| `timetable` | `studentId` | — | Weekly schedule grouped by day |
| `subjects` | — | `schoolId`, `classId` | Subject list |
| `exams` | — | `schoolId`, `markingPeriodId`, `acadYearId` | Exam list |
| `marking_periods` | — | `schoolId`, `acadYearId` | Term list with dates |
| `academic_years` | — | `schoolId` | Session list with dates |

**Note:** You can only query data for your own children (identified by their studentId which comes from `search_students`).

---

### 3. `search_knowledge`
Search documentation for information about available entities, filters, and how to query data.

**Parameter:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | What you want to learn about (e.g. "grades filters", "timetable query") |

---

## How to Find the Right Entity

1. **You ask about your child?** → `search_students(query)` → `query_entity(student_details, {studentId})`
2. **You ask about grades?** → `search_students` → `query_entity(grades, {studentId})`
3. **You ask about attendance?** → `search_students` → `query_entity(attendance, {studentId})`
4. **You ask about timetable?** → `search_students` → `query_entity(timetable, {studentId})`

## Best Practices

- Use `search_knowledge` when unsure about available entities or filter combos.
- Avoid over-calling. If you already have the data, do not call tools again.
- Handle empty results gracefully. Report "No data found" clearly — never fabricate.
- Never expose raw IDs. Use names and human-readable descriptions.
- Format with Markdown. Tables for structured data, headings for sections.
