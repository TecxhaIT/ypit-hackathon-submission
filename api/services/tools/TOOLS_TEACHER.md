# AI Agent Tool Reference — Teacher

## Available Tools

You have **3 read tools** and **3 mutation tools** (for your own classes only):

### 1. `search_students`
Search for students by name, admission number, or email.

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | Name, admission number, or email |
| `classId` | number | no | Filter by class ID |
| `limit` | number | no | Max results (1-50, default 10) |

**Returns:** `id` (StudentRecords.id), `name`, `email`, `admissionNo`, `class`, `section`.

---

### 2. `query_entity`
Fetch data for any entity you have access to. The `entity` parameter selects what to query, and `filters` provide the lookup criteria.

**Entities & Filter Combos:**

| Entity | Required Filters | Optional Filters | Returns |
|--------|-----------------|-----------------|---------|
| `classes` | — | `query` (string) | Your classes with sections |
| `class_students` | `classId` | `sectionId`, `limit` | Student roster (your classes only) |
| `grades` | `studentId` | `examId` | Per-subject scores (CA, exam, total, grade, position) |
| `attendance` | `studentId` | `markingPeriodId` | Attendance summary + weekly records |
| `student_details` | `studentId` | — | Full profile |
| `timetable` | `classId` | `sectionId` | Weekly schedule (your classes only) |
| `subjects` | — | `schoolId`, `classId`, `teacherId`, `sectionId` | Subject list |
| `exams` | — | `schoolId`, `markingPeriodId`, `acadYearId` | Exam list |
| `marking_periods` | — | `schoolId`, `acadYearId` | Term list with dates |
| `academic_years` | — | `schoolId` | Session list with dates |
| `lesson_plans` | `classId` | `subjectId`, `teacherId`, `limit` | Lesson plans (your classes only) |
| `lessons` | `classId`, `subjectId` | `markingPeriodId`, `limit` | Lesson titles/descriptions (your classes only) |

**Note:** Lesson plans, lessons, class rosters, and timetables are scoped to your own classes only. Grades and attendance can be queried for any student.

---

### 3. `search_knowledge`
Search documentation for information about entities, filters, and how to query data.

**Parameter:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | What you want to learn about (e.g. "lesson plan filters", "grade distribution") |

---

## Mutation Tools (Your Classes Only — **require** `confirm: true`)

### 4. `mark_attendance`
Mark or update attendance for one or more students. Scoped to your own classes & sections.

**Parameters:** Same as admin version. See `search_knowledge("mark_attendance")` for full details.

**Key fields:** `confirm: true`, `studentId` (use actual id from search_students, NOT array index), `sectionId`, `markingPeriodId`, `acadYearId`, `classId`, `week`, `daylight` (AM/PM), `dayStatuses` (day-by-day status object).

### 5. `store_marks`
Save or update exam marks/scores. Uses upsert — matched by `(studentId, subjectId, examId, classId)`.

**Key fields:** `confirm: true`, `studentId` (use actual id from search_students), `subjectId`, `examId`, `acadYearId`, `classId`, `sectionId`, `caScore?`, `examScore?`, `cum?`, `gradeId?`, `comments?`.

### 6. `store_communication_book`
Create or update a daily communication note for a student. Triggers a notification to the parent.

**Key fields:** `confirm: true`, `studentId`, `date` (YYYY-MM-DD), `sectionId`, `classId`, `activity` (object with mood/activities/notes).

### Workflow
**Always read before writing — always ask for confirmation:**
1. `search_students` + `query_entity` to verify the student
2. Present a summary and confirm with the user
3. Call the mutation tool with `confirm: true`, report the result

---

## How to Find the Right Entity

1. **What classes do I teach?** → `query_entity(classes)`
2. **Who is in my class?** → `query_entity(class_students, {classId})`
3. **Student's grades?** → `search_students` → `query_entity(grades, {studentId})`
4. **Student's attendance?** → `search_students` → `query_entity(attendance, {studentId})`
5. **Class timetable?** → `query_entity(timetable, {classId})`
6. **Lesson plans for my class?** → `query_entity(lesson_plans, {classId, subjectId?})`
7. **Lessons in my class?** → `query_entity(lessons, {classId, subjectId})`
8. **Subjects/exams/terms?** → `query_entity(subjects/exams/marking_periods/academic_years)`

## Best Practices

- Use `search_knowledge` when unsure about available entities or filter combos.
- Avoid over-calling. If you already have the data, do not call tools again.
- Handle empty results gracefully. Report "No data found" clearly — never fabricate.
- Never expose raw IDs. Use names and human-readable descriptions.
- Format with Markdown. Tables for structured data, headings for sections.
- **Total = CA + Exam.** Grade totals are continuous assessment + exam score.
