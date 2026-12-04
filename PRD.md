# DailyCampus — Master Product Requirements Document (PRD) & Scratch-Build Prompt

**Project Name:** DailyCampus (Bangladesh University Academic OS)  
**Document Version:** 3.0.0 (Complete Production Specification)  
**Tech Stack:** TypeScript MERN Stack (MongoDB + Mongoose, Express.js, React + Vite, Node.js) + Redux Toolkit / RTK Query + Tailwind CSS + Offline-First PWA (Dexie.js IndexedDB + Service Worker + Web Push)  
**Target Institution:** Bangladesh University (`https://bu.edu.bd/`)  
**Engineering Partner:** Creative Nexus IT (`https://creativenexusit.com/`) — Nazmul Hasan  

---

## 1. Executive Summary & Vision

**DailyCampus** is an offline-first, role-based university operations and campus life platform built for students, teachers, department heads/coordinators, and central administrators. It unifies academic workflows (class routines, exam routines, attendance, assessments, admit cards, curriculum, bus tracking, notices) with campus community utilities (blood donors, unified cross-department clubs, 7-day auto-expiring jobs & hostel boards, alumni network, campus life gallery & map).

### Core Architectural Pillars
1. **Offline-First & Auto-Sync**: Class routines, exam routines, curriculum, and attendance queues are cached locally in **IndexedDB (Dexie.js)** and served via a **Network-First Service Worker (`sw.js`)**. Offline teacher attendance submissions queue with `UUIDv4` idempotency and auto-sync when connectivity returns.
2. **Absent-Only Attendance Compression**: Attendance sessions store only `absentStudentIds[]`, reducing database storage on MongoDB Atlas by ~90%.
3. **Role-Based Access Control (RBAC)**: Strict JWT + role/department-scoped middleware (`CENTRAL_ADMIN`, `DEPT_ADMIN` [Head/Coordinator], `TEACHER`, `STUDENT`).
4. **Mobile & Desktop Parity**: Clean, responsive UI with 3-column (`grid-cols-3`) quick grids, sticky search/filter headers, automatic scroll-to-top on route changes, and installable PWA support for Android & iPhone (iOS).

---

## 2. User Roles & Permissions (RBAC)

| Role | Code | Scope & Capabilities |
| :--- | :--- | :--- |
| **Central Admin** | `CENTRAL_ADMIN` | Full university control: departments, rooms, faculty, students, bus schedules/drivers, administration, notices, exam routines, jobs/hostel moderation, clubs. |
| **Dept Head / Coordinator** | `DEPT_ADMIN` (`HEAD` / `COORDINATOR`) | Department-scoped control: batches, curriculum, course assignments, class routine spreadsheet planner, exam routine management, admit card clearance override, department clubs, jobs/hostel moderation. |
| **Teacher** | `TEACHER` | Personal routine & courses, offline/online attendance & continuous assessment marks, exam invigilation duties, profile editing, posting/deleting own Jobs & Hostel listings. |
| **Student** | `STUDENT` | First-login phone/DOB verification, class & exam routines, attendance %, digital ID/QR, enrolled courses, posting/deleting own Jobs & Hostel listings. |
| **Public / Guest** | Unauthenticated | Home portal, public class/exam routines, bus schedules & live map, blood donors, unified clubs, jobs/hostel boards, faculty directory, campus life & map, `/about`, `/alumni`, global search. |

---

## 3. System Architecture (7-Domain Backend)

### 3.1 Backend Folder Structure (`backend/src/`)
- `config/`: `db.ts` (MongoDB), `jwt.ts`, `webPush.ts` (VAPID)
- `middlewares/`: `authMiddleware.ts` (`authenticate`), `roleCheck.ts` (`requireRoles`, `requireDepartmentScope`), `errorMiddleware.ts`
- `models/`, `controllers/`, `services/`, `routes/` organized into **7 Domains**:
  1. **Identity (`/api/identity`)**: `User`, `StudentProfile`, `TeacherProfile`, login, student first-login verification, refresh token rotation, password change, global logout (`tokenVersion`), student/teacher CRUD.
  2. **Infrastructure (`/api/infrastructure`)**: `Department`, `Batch`, `Course`, `Curriculum`, `Room`, `SemesterConfig`, `Administration` (offices & documents).
  3. **Academics (`/api/academics`)**: `CourseAssignment`, `CourseRegistration` (retake/drop/add-by-roll, student enrolled courses).
  4. **Routine & Transport (`/api/routine`)**: `ClassRoutine` (in-app spreadsheet & strict Excel validator + room conflict detector), `EmptyRoom`, `Notice` (triggers Web Push broadcast), `BusSchedule`, `BusDriver`, `PushSubscription`.
  5. **Attendance & Assessments (`/api/attendance`)**: `AttendanceSession` (absent-only compression + offline sync ingestion), `CourseAttendanceSheet`, `Assessment`, `AssessmentMark`, UGC grade calculator.
  6. **Examination (`/api/examination`)**: `ExamRoutine` (RBAC-protected slot upsert/delete/publish/Excel seed; student/teacher/dept queries), `AdmitCard` (80% attendance rule + coordinator override), `SemesterArchive` (end-of-semester purge & transcript rollup).
  7. **Campus Community (`/api/campus`)**:
     - `CampusPost` (`JOB` | `HOSTEL`): **7-day MongoDB TTL index** (`expiresAt`), active-only filtering, any authenticated user can create, **only Author, Central Admin, Dept Head, or Coordinator** can delete.
     - `CampusClub`: Cross-department clubs persisted in MongoDB; managed by Admin / Dept Head / Coordinator; publicly browsable on `/clubs`.

---

## 4. Frontend Functional & UI Specifications (`frontend/src/`)

### 4.1 Home Portal (`/` — Mobile & Desktop Parity)
1. **Academic Grid (`grid-cols-3` on both mobile & desktop)**:
   - **Student**: `Routine` (`/routine`), `Exam` (`/exam`), `Bus` (`/bus`), `Portal` (external university portal), `Department` (`/dept`), `Administration` (`/administration`).
   - **Teacher**: `Routine` (`/teacher/routine`), `Exam` (`/teacher/exam-routine`), `Bus` (`/bus`), `My Course` (`/teacher/courses`), `Department` (`/dept`), `Administration` (`/administration`).
2. **Campus Facilities Grid (`grid-cols-3` on both mobile & desktop)**:
   - `Blood` (`/blood`), `Club` (`/clubs`), `Jobs` (`/jobs`), `Hostel` (`/hostel`), `Alumni` (`/alumni`), `Faculty` (`/faculty`).
3. **Social Media Row (`grid-cols-4` compact boxes in 1 row)**:
   - `Facebook` (`https://web.facebook.com/BangladeshUniversityBd`), `YouTube` (`https://www.youtube.com/@BangladeshUniversity`), `Website` (`https://bu.edu.bd/`), `LinkedIn` (`https://www.linkedin.com/school/bangladesh-university`).
4. **App Install Card & Guided Modal (`AppDownloadModal.tsx`)**:
   - Supports **Android (Chrome)** one-click `beforeinstallprompt` + manual guide, **iPhone/iPad (Safari)** `Share → Add to Home Screen` guide, and a 1-tap **Enable Notice Push Notifications** button.
   - Companion **Campus Life** card button linking to `/campus-life`.
5. **Campus Life & Developer Contact Card**:
   - Clean card-style button to `/campus-life` directly above the Developer Card on both mobile and desktop.
   - **Developer Contact Card (`DeveloperContactCard.tsx`)**: Displays developer portrait, **Nazmul Hasan**, `Student, Dept. of CSE • BU`, Bengali service CTA, side-by-side `Founder → Creative Nexus IT` & `Co-Founder → BD Educators`, and icon-only links (`Facebook`, `LinkedIn`, `Website`).

### 4.2 Feature Pages & Routes
- **Profile Jobs & Hostel Tab (`/student/profile`, `/teacher/profile`)**: Allows any logged-in user to publish Job or Hostel listings (7-day auto-expiry countdown) and manage/delete their own active posts.
- **Jobs (`/jobs`) & Hostel (`/hostel`) Boards**: Live searchable listings with expiry badges and RBAC delete buttons (shown only to Author, Admin, Dept Head, Coordinator).
- **Unified Clubs Directory (`/clubs`)**: Aggregates clubs from all departments with sticky search & department filter pills.
- **Sticky Search & Filter Headers**: Implemented across `/clubs`, `/blood`, `/jobs`, `/hostel`, `/faculty`, and `/bus` so search/filter bars remain pinned at the top while content scrolls.
- **Live Global Search (`/search`)**: Indexes Departments, Faculty, Exam Routines, Jobs, Hostels, Clubs, Notices, and Bus Schedules in real time.
- **Campus Life (`/campus-life`)**: Bundled offline-ready campus photo gallery (lightbox zoom) + embedded Bangladesh University Permanent Campus Google Map & Directions link.
- **About Founder (`/about`)**: Biography and portrait of **Quazi Azher Ali** (Founder & First Vice-Chancellor of Bangladesh University), linked from the navbar **About** item and footer.
- **Alumni (`/alumni`)**: Bengali announcement for upcoming Alumni & Running Student mentorship/network registration.
- **Global Scroll-to-Top**: `ScrollToTop` inside `BrowserRouter` (`App.tsx`) ensures every route opens at `y = 0`.

### 4.3 Offline-First & Push Notification Flow
- **Dexie.js (`DailyCampus_OfflineDB` v2)**: Stores `attendanceQueue`, `cachedRoutines`, `cachedExamRoutines`, `cachedAttendance`, and `cachedCurriculum`.
- **Auto-Sync (`offlineSyncManager.ts`)**: Listens to `window` `online`/`offline` events, syncs pending offline attendance to `/api/attendance/sync-session`, and invalidates RTK Query tags (`Routine`, `Attendance`, `Examination`) to refresh UI state automatically.
- **Service Worker (`public/sw.js` + `manifest.webmanifest`)**: Network-first caching for `/api/routine/`, `/api/examination/routine/`, `/api/attendance/`, `/api/infrastructure/departments`, navigation routes, and `/assets/*` (including all campus photos), plus `push` and `notificationclick` handlers for campus notice alerts.

---

## 5. Non-Functional & Production Requirements
1. **Security**: Multi-origin `CLIENT_URL` CORS, security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`), bcrypt password hashing, JWT `tokenVersion` invalidation, and role middleware on all mutating endpoints.
2. **Environment & Secrets**: Store `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `CLIENT_URL` strictly in `.env` (never commit credentials to version control).
3. **HTTPS**: Required in production for Service Worker registration and Web Push notifications on Android & iOS.
4. **Recommended Enhancements**: Route-level `React.lazy()` code-splitting for admin/teacher chunks and `express-rate-limit` on `/api/identity/login` and `/api/campus/posts`.

---

## 6. Master AI Build Prompt (Build DailyCampus From Scratch)

Copy and paste the prompt below into any AI coding assistant to build the entire DailyCampus platform from scratch:

```text
Build "DailyCampus", a production-ready, offline-first University & Campus Operations Web Application (MERN + TypeScript + Vite + Tailwind CSS + Redux Toolkit/RTK Query + Dexie.js IndexedDB + Service Worker PWA + Web Push).

Follow these exact architecture and feature specifications in 9 sequential phases:

TECH STACK:
- Backend: Node.js, Express, TypeScript, MongoDB/Mongoose, JWT (access + refresh rotation + tokenVersion), bcryptjs, web-push, cors.
- Frontend: React 18, TypeScript, Vite, Tailwind CSS, Redux Toolkit + RTK Query, React Router v6, Dexie.js, lucide-react, qrcode.react.

PHASE 1 — BACKEND CORE & 7-DOMAIN ARCHITECTURE:
Create `backend/src/` with 7 domains mounted under `/api`:
1. `/identity`: User (`CENTRAL_ADMIN`, `DEPT_ADMIN` with `HEAD`/`COORDINATOR` departmentRole, `TEACHER`, `STUDENT`), StudentProfile, TeacherProfile, login, student first-login verification (Student ID + phone last 4 digits or DOB), password change, global logout, and CRUD.
2. `/infrastructure`: Department, Batch, Course, Curriculum, Room, SemesterConfig (Bi-semester / Tri-semester), Administration (offices & documents).
3. `/academics`: CourseAssignment, CourseRegistration (add-by-roll, drop/retake, student enrolled courses). Protect all write/delete endpoints with `authenticate` + `requireRoles`.
4. `/routine`: ClassRoutine (in-app spreadsheet planner, Excel validation, room/teacher conflict detection), EmptyRoom, Notice (broadcast Web Push on creation), BusSchedule, BusDriver, PushSubscription.
5. `/attendance`: AttendanceSession (absent-only compression storing `absentStudentIds[]` + `uuid` idempotency for offline sync at `POST /sync-session`), CourseAttendanceSheet (protected), Assessment, AssessmentMark, UGC grade calculator.
6. `/examination`: ExamRoutine (RBAC-protected slot upsert/delete/publish/seed), AdmitCard (auto-block < 80% attendance with coordinator override), SemesterArchive.
7. `/campus`:
   - `CampusPost` (`type: 'JOB' | 'HOSTEL'`): MongoDB TTL index on `expiresAt` (auto-deletes after 7 days). Any authenticated user can POST; ONLY the post author, `CENTRAL_ADMIN`, `DEPT_ADMIN`, `HEAD`, or `COORDINATOR` can DELETE.
   - `CampusClub`: Unified cross-department clubs collection; public GET, Admin/Dept Head/Coordinator upsert & delete.

PHASE 2 — FRONTEND SHELL, NAVIGATION & ROLE-BASED 3-COLUMN HOME GRIDS:
- Add `<ScrollToTop />` inside `<BrowserRouter>` so every route opens at `window.scrollTo(0, 0)`.
- Build responsive Home Portal (`/`):
  - **Academic** (`grid-cols-3` on both mobile & desktop):
    - Student: `Routine`, `Exam`, `Bus`, `Portal`, `Department`, `Administration`
    - Teacher: `Routine`, `Exam`, `Bus`, `My Course`, `Department`, `Administration`
  - **Campus Facilities** (`grid-cols-3` on both mobile & desktop):
    - `Blood`, `Club`, `Jobs`, `Hostel`, `Alumni`, `Faculty`
  - **Social Media** (`grid-cols-4` compact 1-row cards on mobile & desktop):
    - `Facebook`, `YouTube`, `Website`, `LinkedIn`
  - **App Card & Install Modal**: Guided popup for Android (Chrome `beforeinstallprompt` + manual steps), iPhone/iOS (Safari Share -> Add to Home Screen), and 1-tap Notice Push Notification opt-in.
  - **Campus Life Card + Developer Contact Card**: Clean card-style button to `/campus-life` directly above a compact Developer Contact Card (portrait, name, department, Founder/Co-Founder links, Bengali CTA, icon-only social links).

PHASE 3 — PROFILE JOBS/HOSTEL, UNIFIED CLUBS & COMMUNITY BOARDS:
- Add a "Jobs & Hostel" tab to Student & Teacher Profile pages to create listings (with 7-day auto-expiry countdown) and delete own posts.
- Build `/jobs` and `/hostel` boards with sticky search header and RBAC delete button.
- Build `/clubs` unified directory showing all departments' clubs together with sticky search and department filter pills.
- Build `/blood`, `/faculty`, `/bus` with sticky search & filter headers.

PHASE 4 — CAMPUS LIFE GALLERY & MAP, ABOUT FOUNDER, ALUMNI & LIVE SEARCH:
- `/campus-life`: Bundled offline-ready campus photo gallery with lightbox modal + embedded Google Map & directions link.
- `/about`: Founder & First Vice-Chancellor biography & portrait, linked from navbar "About" and footer.
- `/alumni`: Alumni network registration announcement page.
- `/search`: Live global search indexing Departments, Faculty, Exam Routines, Jobs, Hostels, Clubs, Notices, and Bus Schedules.

PHASE 5 — OFFLINE-FIRST STORAGE, SERVICE WORKER & PRODUCTION HARDENING:
- Dexie.js (`DailyCampus_OfflineDB`) caching routines, exam routines, attendance, curriculum, and offline attendance queue.
- Auto-sync manager listening to `online`/`offline` events, flushing pending attendance to `/api/attendance/sync-session`, and invalidating RTK Query tags.
- `public/manifest.webmanifest` + `public/sw.js` (network-first caching for offline API & asset support + `push` & `notificationclick` handlers).
- Configure CORS multi-origin support, security headers, and verify zero TypeScript errors (`tsc --noEmit`) and clean production `vite build`.
```
