# AI Agent Tool Reference

## Architecture

The agent has **3 read tools** and **3 mutation tools**. Use `search_knowledge` to learn which entity + filters to pass to `query_entity`. Use mutation tools to write data after reading first.

## Read Tools

## Available Tools

### 1. `search_students`
Search for students by name, admission number, or email. Always use this FIRST when you need to find a specific student.

**Role restrictions:**
- ❌ Students: cannot use
- 👤 Parents: can only search their own children
- ✅ Teachers, Admins, Principals: full access

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | Name, admission number, or email |
| `classId` | number | no | Filter by class ID |
| `limit` | number | no | Max results (1-50, default 10) |

**Returns:** `id` (StudentRecords.id), `name`, `email`, `admissionNo`, `class`, `section`.

---

### 2. `query_entity`
Fetch data for any entity type. The `entity` parameter selects what to query, and `filters` provide the lookup criteria.

**Entities & Filter Combos:**

| Entity | Required Filters | Optional Filters | Returns |
|--------|-----------------|-----------------|---------|
| `classes` | — | `query` (string), `showAll` (boolean) | Class list with sections, scoped by role |
| `class_students` | `classId` | `sectionId`, `limit` | Student roster for a class |
| `grades` | `studentId` | `examId` | Per-subject scores (CA, exam, total, grade, position) |
| `attendance` | `studentId` | `markingPeriodId` | Attendance summary + weekly records |
| `student_details` | `studentId` | — | Full profile (personal, admission, school, parent) |
| `timetable` | `studentId` OR `classId` | `sectionId` | Weekly schedule grouped by day |
| `subjects` | — | `schoolId`, `classId`, `teacherId`, `sectionId` | Subject list with teacher/class |
| `exams` | — | `schoolId`, `markingPeriodId`, `acadYearId`, `limit` | Exam list with names, periods |
| `marking_periods` | — | `schoolId`, `acadYearId`, `limit` | Term list with dates, flags |
| `academic_years` | — | `schoolId`, `limit` | Session list with dates, active status |
| `lesson_plans` | `classId` | `subjectId`, `teacherId`, `limit` | Detailed plans (topic, duration, status) |
| `lessons` | `classId`, `subjectId` | `markingPeriodId`, `limit` | Lightweight lesson titles/descriptions |

**Role restrictions per entity (built into the tool):**

| Entity | Student | Parent | Teacher | Admin |
|--------|---------|--------|---------|-------|
| `classes` | Own class only | Children's classes | Own classes only | All |
| `class_students` | ❌ Blocked | Redirected | Own classes only | All |
| `grades` | Self only | Children only | All | All |
| `attendance` | Self only | Children only | All | All |
| `student_details` | Self only | Children only | All | All |
| `timetable` | Self only | Children only | Own classes only | All |
| `subjects` | All | All | All | All |
| `exams` | All | All | All | All |
| `marking_periods` | All | All | All | All |
| `academic_years` | All | All | All | All |
| `lesson_plans` | ❌ Blocked | ❌ Blocked | Own classes only | All |
| `lessons` | ❌ Blocked | ❌ Blocked | Own classes only | All |

**Important:** You MUST use `search_knowledge` when unsure which entity + filters to use for a given question.

---

### 3. `search_knowledge`
Search SYSTEM.md, AGENTS.md, or this file for documentation on database schema, report endpoints, entity relationships, user roles, and workflows.

**Use this FIRST** before making assumptions about the data model. Always try searching before guessing.

**Parameter:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | yes | What you want to learn about (e.g. "attendance model", "student report", "lesson plan schema", "timetable filters") |

---

## Mutation Tools

### 4. `mark_attendance`
Mark or update attendance for one or more students in a class section for a specific week and AM/PM session.

**Role restrictions:**
- ❌ Students, Parents: cannot use
- ✅ Teachers: own classes only
- ✅ Admins: all classes

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `confirm` | boolean | no | Must be `true` to execute. Always ask user first. |
| `records` | array | yes | Array of attendance record objects |

**Each record:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `studentId` | number | yes | Actual StudentRecords.id from `search_students` — NOT array index |
| `sectionId` | number | yes | Section ID |
| `markingPeriodId` | number | yes | Term/marking period ID |
| `acadYearId` | number | yes | Academic year ID (from Additional Context) |
| `classId` | number | yes | Class/grade level ID (for permission scoping) |
| `week` | number | yes | Week number in the term |
| `daylight` | string | yes | `AM` or `PM` session |
| `dayStatuses` | object | yes | Day-by-day status, e.g. `{"1":{"status":"present"},"2":{"status":"absent","description":"S"}}`. Keys 1-7 (Mon-Sun). Status values: `present`, `absent`, `late`, or `""`. |

**Example:**
```
mark_attendance({ confirm: true, records: [{ studentId: 5, sectionId: 3, markingPeriodId: 2, acadYearId: 1, classId: 1, week: 6, daylight: "AM", dayStatuses: { "1": { "status": "present" }, "2": { "status": "absent", "description": "S" }, "3": { "status": "present" }, "4": { "status": "present" }, "5": { "status": "present" } } }] })
```

**Returns:** `{ created: N, updated: N }`

---

### 5. `store_marks`
Save or update exam marks/scores for one or more students. Uses upsert — if a mark record already exists for the same student+subject+exam+class, it updates the scores.

**Role restrictions:**
- ❌ Students, Parents: cannot use
- ✅ Teachers: own classes only
- ✅ Admins: all classes

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `confirm` | boolean | no | Must be `true` to execute. Always ask user first. |
| `marks` | array | yes | Array of mark record objects |

**Each mark:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `studentId` | number | yes | Actual StudentRecords.id from `search_students` — NOT array index |
| `subjectId` | number | yes | Subject ID |
| `examId` | number | yes | Exam ID |
| `classId` | number | yes | Class/grade level ID (for permission scoping) |
| `sectionId` | number | yes | Section ID |
| `acadYearId` | number | yes | Academic year ID (from Additional Context) |
| `caScore` | number | no | Continuous assessment score |
| `examScore` | number | no | Exam score |
| `cum` | number | no | Cumulative total score |
| `gradeId` | number | no | Grade ID (A=1, B=2, etc.) |
| `comments` | string | no | Teacher comments |

**Upsert key:** Records are matched by `(student_id, subject_id, exam_id, my_class_id)` — if a record already exists, only the provided score fields are updated.

**Returns:** `{ saved: N, message: "Marks saved successfully." }`

---

### 6. `store_communication_book`
Create or update a daily communication book entry for a student. Automatically triggers a notification to the student's parent.

**Role restrictions:**
- ❌ Students, Parents: cannot use
- ✅ Teachers: own students only
- ✅ Admins: all students

**Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `confirm` | boolean | no | Must be `true` to execute. Always ask user first. |
| `studentId` | number | yes | StudentRecords ID |
| `date` | string | yes | Date in YYYY-MM-DD format |
| `sectionId` | number | yes | Section ID |
| `classId` | number | yes | Class/grade level ID (for permission scoping) |
| `activity` | object | yes | Activity data — e.g. `{"mood":"happy","activities":["reading","drawing"],"notes":"Great progress today"}` |

**Example:**
```
store_communication_book({ studentId: 5, date: "2026-06-02", sectionId: 3, classId: 1, activity: { mood: "happy", notes: "Participated well in class" } })
```

**Returns:** `{ action: "created" | "updated", studentId, date, message }`

---

## Workflow Best Practices

**Always read before writing — always ask for confirmation:**
1. Use `search_students` + `query_entity` to verify data first
2. Present what you found and confirm with the user before mutating
3. Call the mutation tool with `confirm: true`, report the result

**Example — "Mark John present for this week":**
1. `search_students({ query: "John" })` → get studentId, classId, sectionId
2. `query_entity("marking_periods")` → get current markingPeriodId
3. Present confirmation to user
4. `mark_attendance({ confirm: true, records: [{ studentId: 3, sectionId: 2, markingPeriodId: 1, classId: 1, week: 6, daylight: "AM", dayStatuses: { "1": {"status":"present"}, "2": {"status":"present"}, "3": {"status":"present"}, "4": {"status":"present"}, "5": {"status":"present"} } }] })`
5. Report result

**Example — "Record a communication book entry for Rachael":**
1. `search_students({ query: "Rachael" })` → get studentId, classId, sectionId
2. Present confirmation to user
3. `store_communication_book({ confirm: true, studentId: 3, date: "2026-06-02", sectionId: 2, classId: 1, activity: { mood: "happy", activities: ["reading"], notes: "Good progress" } })`
4. Report result

---

## How to Find the Right Entity

1. **User asks about a person?** → `search_students`, then optionally `query_entity(student_details)` for their full profile
2. **User asks about a student's grades/results?** → `search_students` → `query_entity(grades, {studentId, examId?})`
3. **User asks about attendance?** → `search_students` → `query_entity(attendance, {studentId, markingPeriodId?})`
4. **User asks about a class roster?** → `query_entity(class_students, {classId})`
5. **User asks about available classes?** → `query_entity(classes, {showAll: true})`
6. **User asks about timetable/schedule?** → `query_entity(timetable, {studentId})` or `query_entity(timetable, {classId})`
7. **User asks about subjects/exams/terms?** → `query_entity(subjects/exams/marking_periods/academic_years)`
8. **User asks about lesson plans/lessons?** → `query_entity(lesson_plans/lessons, {classId, subjectId?})`

## Multi-Step Reasoning

- *"How is John doing in Maths?"* → `search_students("John")` → `query_entity(grades, {studentId, examId})`
- *"Show me attendance for all Year 5 students"* → `query_entity(classes, {query: "Year 5"})` → `query_entity(class_students, {classId})` → `query_entity(attendance, {studentId})` for each
- *"What's the timetable for my child?"* → `search_students("child")` → `query_entity(timetable, {studentId})`
- *"When are the exams this term?"* → `query_entity(marking_periods, {schoolId})` → `query_entity(exams, {schoolId, markingPeriodId})`
- *"Show me lesson plans for Year 4 Maths"* → `query_entity(classes, {query: "Year 4"})` → `query_entity(subjects, {classId})` → `query_entity(lesson_plans, {classId, subjectId})`

## Parameter Mapping

| Filter Key | DB Table | DB Column | Meaning |
|------------|----------|-----------|---------|
| `classId` | `grade_levels` | `id` | Class/grade level |
| `sectionId` | `sections` | `id` | Classroom division (A, B, C) |
| `studentId` | `StudentRecords` | `id` | Enrollment record ID (not users.id) |
| `examId` | `Exams` | `id` | Specific exam event |
| `markingPeriodId` | `marking_periods` | `id` | Term within an academic year |
| `schoolId` | `schools` | `id` | School/tenant ID |
| `acadYearId` | `academic_calendars` | `id` | Academic year/session |
| `teacherId` | `users` | `id` | Teacher user ID |
| `subjectId` | `subjects` | `id` | Subject offering ID |

## Best Practices

- **Use search_knowledge first** when uncertain about available entities or filter combos
- **Avoid over-calling.** If you already have data from a previous call, don't call tools again
- **Handle empty results gracefully.** Report "No data found" clearly — never fabricate
- **Never expose raw IDs.** Use names and human-readable descriptions
- **Format with Markdown.** Tables for structured data, headings for sections
- **Total = CA + Exam.** Grade totals are continuous assessment + exam score

## Key Instructions

### Read the Context First
The Additional Context section contains current school_id, acad_year_id, term_id, current_date, current_day, week_number, term_start, term_end. You do NOT need to ask the user for these — they are automatically available.

### Class Scoping by Role
The `classes` entity automatically scopes results:
- **Teachers** → only classes they teach
- **Students** → their own class only
- **Parents** → their children's classes only
- **Admins** → all classes

Use `showAll: true` to bypass role scoping when the user asks for a full catalog.
