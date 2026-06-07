# TAMS360 — System Knowledge Base

## Identity <!-- @role:all -->
**TAMS** (The Academic Management System) — a full‑featured school management platform powering admissions, attendance, grading, exams (CBT), timetables, fees/payments, messaging, lesson planning, analytics, and AI‑assisted reporting.

## Architecture <!-- @role:all -->

```
schoolManagementV.1.0/
├── api/                 # Express + Sequelize + MySQL
│   ├── controllers/     # Route handlers
│   ├── models/          # Sequelize models (~101 tables)
│   ├── routes/api/      # Route definitions
│   ├── middlewares/      # Auth, RBAC, subscription checks
│   ├── services/        # AIService.mjs, notificationService, grokService
│   ├── workers/         # Background job workers
│   ├── config/          # DB, multer, socket, nodemailer, cache
│   ├── migrations/      # Sequelize migrations
│   └── utils/           # Helpers, cronJobs, queryBuilder
├── frontend/            # Vue 3 + Vite + Tailwind + Vuetify + Ant Design
└── AGENTS.md            # Agent rules & conventions (always read first)
```

## Tech Stack <!-- @role:all -->

| Layer | Technology |
|-------|-----------|
| **Frontend framework** | Vue 3 (Composition API, `<script setup>`) |
| **Routing** | Vue Router 4 (`createWebHistory`) |
| **State** | Pinia with `pinia-plugin-persistedstate` |
| **CSS** | Tailwind CSS 3 + Vuetify 3 + Ant Design Vue 4 |
| **Charts** | ApexCharts (`vue3-apexcharts`) |
| **Backend** | Express 4 |
| **ORM** | Sequelize 6 + MySQL 2 |
| **Auth** | JWT (access 15min + refresh 7d) in httpOnly cookies + Google OAuth |
| **Real-time** | Socket.io (chat, exam proctoring) |
| **AI** | LangChain (OpenAI, Groq, OpenRouter), @xenova/transformers (local) |
| **Payments** | Paystack |
| **PWA** | vite-plugin-pwa with injectManifest + Workbox |
| **Offline DB** | Dexie (IndexedDB) |
| **Email** | Nodemailer + web-push |
| **File uploads** | Multer + sharp (image compression) |
| **PDF** | Puppeteer, pdfmake, jspdf |
| **Date handling** | dayjs (NOT date-fns or moment) |
| **Language** | Plain JavaScript (NO TypeScript) |

## Database Model Quick Reference <!-- @role:all -->

### Core Entities

| Table | Key Columns | Relations |
|-------|------------|-----------|
| `users` | id, name, email, username, user_type, password, photo, active, owner_id, branch_id | → usertypes, StudentRecords, sections |
| `StudentRecords` | id, user_id, school_id, my_class_id, section_id, adm_no, my_parent_id, acad_year_id | → users, schools, grade_levels, sections |
| `schools` | id, name, address, email, owner_id, active, curriculum_id | → grade_levels, sections, subjects, academic_calendar |
| `grade_levels` | id, school_id, acad_year_id, title, next_grade_id | classes (Year 1, Year 2, etc.) |
| `sections` | id, school_id, name, my_class_id, teacher_id | sections within a grade (A, B, C) |
| `subjects` | id, school_id, name, my_class_id, teacher_id | → grade_levels, section_has_subjects |
| `academic_calendars` | id, school_id, title, start_date, end_date, active | school sessions/terms |
| `marking_periods` | id, school_id, acad_year_id, mp_type, title, start_date, end_date | terms within a session |
| `exams` | id, school_id, name, marking_period_id, acad_year_id | → marks, exam_records |
| `Marks` | id, student_id, subject_id, exam_id, ca_score, exam_score, pos | → exams, StudentRecords, subjects |
| `exam_records` | id, exam_id, student_id, total, ave, pos, published | report card records |
| `section_has_subjects` | id, section_id, subject_id, teacher_id | links sections, subjects, and teachers |

### Supporting Entities

| Domain | Tables |
|--------|-------|
| **Attendance** | attendanceRecords (per student/week/marking period) |
| **Payments** | payments, payments_invoice, payment_records, receipts |
| **Timetable** | time_table_records, time_tables, class_periods, time_slots |
| **Quiz/CBT** | quizzes, quiz_questions, quiz_settings, quiz_results, quiz_responses, quizSession |
| **Messaging** | conversations, conversation_participants, messages, message_attachments |
| **Lessons** | lessons, lesson_plans, lesson_plan_review, schemes, schemeContents |
| **Notifications** | notifications, notification_map, notificationv2 |
| **Subscriptions** | subscription_plans, subscriptions, owner_payment_invoices |
| **AI** | agent_conversations, agent_messages, ai_usages |

## Key API Endpoints <!-- @role:admin,super_admin,owner,principal,accountant,teacher -->

### Auth (`/api/auth`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/login` | Login (4 account types: 0=school, 1=owner, 2=master, 3=parent) |
| POST | `/refresh-token` | Rotate refresh token |
| GET | `/logout` | Clear session |
| GET | `/checkAuth` | Validate session, return user |

### Students (`/api/students`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List students (with filters: school_id, class_id, section_id) |
| POST | `/` | Create student |
| GET | `/:id` | Get student profile |
| PUT | `/:id` | Update student |
| POST | `/bulk-save` | Bulk import |
| GET | `/student-subjects` | Get student subject enrollments |

### Marks & Exams
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/marks` | List marks (query: exam_id, section_id, student_id) |
| POST | `/api/marks` | Create/update mark |
| GET | `/api/exam-records` | List exam records (query: exam_id, section_id) |
| GET | `/api/exams` | List exams |
| POST | `/api/exams` | Create exam |

### Reports (`/api/reports`)
All report endpoints are GET requests unless noted.

**Class Reports:**
| Path | Query Params | Description |
|------|-------------|-------------|
| `/class/overview` | my_class_id, section_id, exam_id, term_id | Class overview with performance distribution, subject averages, attendance stats |
| `/class/attendance` | my_class_id, section_id, term_id | Weekly attendance trend, per-student register, absence reasons, stats |
| `/class/academic-performance` | my_class_id, section_id, exam_id, term_id, acad_year_id | Current term stats, term trend, top 5 students, declining students |
| `/class/student-breakdown` | my_class_id, section_id, exam_id, term_id | Student roster with per-subject scores, averages, attendance rates |
| `/class/ranking` | my_class_id, section_id, exam_id, term_id | Ranked student list with positions, per-subject scores, pass/fail counts |
| `/class/grade-distribution` | my_class_id, section_id, exam_id, term_id | Overall + per-subject grade counts (A/B/C/D/F), pass/fail stats |
| `/class/subject-performance` | my_class_id, section_id, exam_id, subject_id, school_id | Per-subject grade distribution, pass rates, average scores |
| `/class/performance-overview` | my_class_id, section_id, exam_id, school_id | Distribution, top performers, stats |

**Student Reports:**
| Path | Query Params | Description |
|------|-------------|-------------|
| `/student/overview` | student_id, marking_period_id, acad_year_id, exam_id | Student profile with term average, subject scores chart, term trend, attendance summary |
| `/student/academic-performance` | student_id, marking_period_id, acad_year_id, exam_id | Student subject scores vs class averages, term-by-term history, grade distribution |
| `/student/attendance-report` | student_id, marking_period_id | Weekly attendance breakdown, AM/PM status per day, stats |
| `/student/exam-performance` | student_id, exam_id | Exam-level score breakdown, grade distribution, performance insights |
| `/student/transcript` | student_id, acad_year_id | Full academic history across all terms, cumulative averages, subject scores |

**Teacher/Faculty Reports:**
| Path | Query Params | Description |
|------|-------------|-------------|
| `/teacher/teaching-load` | school_id, acad_year_id, term_id | All teachers with their assigned sections and subjects, grouped by teacher |
| `/teacher/advisee-list` | school_id, section_id, teacher_id | Students under a teacher's advisory, with section summaries and full roster |

**Attendance (raw data):**
| Path | Query Params | Description |
|------|-------------|-------------|
| `/attendance/student` | student_id, marking_period_id | Raw attendance records for a student |
| `/attendance/class` | section_id, marking_period_id, student_id | Attendance records for a class section |
| `/attendance/section` | section_id, marking_period_id | Section attendance with student names |
| `/grade/student` | student_id, section_id, marking_period_id | Student grade report for a marking period |

### AI (`/api/ai`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/report-agent` | Non-streaming report Q&A |
| GET | `/report-agent/stream` | Streaming report Q&A |
| POST | `/conversations` | Save conversation |
| GET | `/conversations` | List conversations |
| DELETE | `/conversations/:id` | Delete conversation |
| POST | `/conversations/generate-title` | AI title generation |
| PUT | `/conversations` | Update conversation |
| POST | `/generic-chat` | General AI chat |
| POST | `/summarizer` | Local summarization |
| POST | `/quiz` | AI quiz generation |

## Frontend Route Map <!-- @role:admin,super_admin,owner,principal,accountant,teacher -->

### Auth Routes (no sidebar)
- `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password/:token`
- `/auth/owner`, `/auth/master` — separate portals
- `/auth/register-new-school` — self-registration

### Main App (sidebar, requires auth)
| Path | Page | Access |
|------|------|--------|
| `/dashboard` | Dashboard | All |
| `/agent` | AI Agent Chat | All |
| `/students/view` | Student list | Administrative |
| `/students/profile/:id` | Student profile | All |
| `/users` | User management | Team SA |
| `/sections` | Class sections | Team SAT |
| `/subjects` | Subjects | Team SAT |
| `/exams` | Exams | Administrative |
| `/marks/gradebook` | Gradebook | Team SAT |
| `/marks/tabulation` | Tabulation sheet | Team SAT |
| `/attendance` | Attendance | Academic |
| `/timetable` | Timetable | Academic |
| `/payments/payment-records` | Payment records | Team Account |
| `/reports/*` | Reports | All |
| `/quiz` | Quiz manager | Team SAT |
| `/learn/plans` | Lesson plans | Team SAT |
| `/learn/work-schemes` | Schemes of work | Team SAT |
| `/learn/Aicenter` | AI tools | Team SAT |
| `/messages` | Messaging | All |
| `/notifications` | Notifications | All |
| `/settings` | School settings | Team SA |
| `/my-account` | Profile | All |

### Owner Portal (`/owner/*`)
Dashboard, schools, students, payments, staff, billing, reports.

### Master Portal (`/master/*`)
System-wide: subscription plans, owners, billing, curriculum, user types.

## User Roles & Permissions <!-- @role:all -->

| Role | Level | Description |
|------|-------|-------------|
| `master` | 100 | System administrator (TAMS staff) |
| `owner` | 90 | School owner (tenant) |
| `super_admin` | 80 | School administrator with full access |
| `admin` | 70 | School administrator (limited) |
| `principal` | 60 | School principal |
| `accountant` | 50 | Finance management |
| `teacher` | 40 | Classroom teacher |
| `student` | 10 | Student |
| `parent` | 5 | Parent/guardian |

Access group functions:
- `userIsTeamSA` → super_admin, admin, owner
- `userIsTeamSAT` → teacher, admin, super_admin, principal, owner
- `userIsAdministrative` → admin, super_admin, owner, principal
- `userIsAcademic` → admin, super_admin, teacher, student, owner, principal
- `userIsAccount` → admin, super_admin, accountant, owner
- `userIsTeamTS` → teacher, student, parent, principal

## Common Workflows <!-- @role:admin,super_admin,owner,principal,accountant,teacher -->

### Report Page Pattern
1. Route: `/reports/:category` → `pages/reports/[category]/index.vue`
2. Uses `useAIPanel` composable for AI agent integration
3. Context (school_id, acad_year_id, term_id) passed to agent for Q&A

### AI Agent Integration (for adding a new page with agent)
1. Import `useAIAgent` composable
2. Import `AgentPanel` component
3. Wrap in `<AgentPanel>` with props: `planSteps`, `isProcessing`, `messages`, etc.
4. Handle `plan`, `tool_call`, `tool_result`, `text`, `done`, `error` events
5. Pass `reportContext` with school/academic/term IDs

## Key Files Reference (AI) <!-- @role:all -->

- `api/services/AIService.mjs` — LangChain orchestration (streaming, tools, agents)
- `api/services/tools/index.js` — Agent tool definitions (search_students, get_grades, etc.)
- `api/services/tools/SYSTEM.md` — This file (system knowledge)
- `api/services/tools/AGENTS.md` — Agent behavior rules
- `api/services/tools/TOOLS.md` — Tool reference documentation
- `api/services/grokService.js` — Groq LLM service
- `api/controllers/aiTools.js` — AI endpoint controllers
- `frontend/src/stores/agentStore.js` — Agent conversation state + Dexie
- `frontend/src/composables/useAIAgent.js` — Streaming fetch composable
- `frontend/src/components/agent/AgentPanel.vue` — Agent UI component
- `frontend/src/pages/agent/Home.vue` — Full agent chat page
