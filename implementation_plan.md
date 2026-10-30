# DailyCampus — Unified 6-Domain Symmetric Architecture Plan
**(Mobile-First • Redux Toolkit • Exact 1:1 Folder Mirroring • Lifecycle Data Purge • 0ms Local Cache • Red Card Student Expiry • Dept Academic Curriculum)**

---

## ১. বিভাগীয় অ্যাকাডেমিক কারিকুলাম ও সিলেবাস মডিউল (Department Academic Curriculum)

শিক্ষার্থী, শিক্ষক ও সাধারণ দর্শনার্থীরা যাতে একটি ডিপার্টমেন্টের ৪ বছরের পুরো ডিগ্রি প্ল্যান (কোন বছরে ও কোন সেমিস্টারে কী কী কোর্স পড়ানো হবে, কোন কোর্সের কত ক্রেডিট ও ল্যাব) এক নজরে দেখতে পারে, তার জন্য একটি স্বয়ংসম্পূর্ণ **Academic Curriculum Engine** যুক্ত করা হয়েছে:

### ক. ডিপার্টমেন্ট-লেভেল নিয়ন্ত্রণ (Own Department Control Only)
* **কো-অর্ডিনেটরের নিয়ন্ত্রণ:** যে ডিপার্টমেন্টের কো-অর্ডিনেটর/হেড, তিনি **শুধুমাত্র তার নিজ ডিপার্টমেন্টের** কারিকুলাম তৈরি, এডিট ও আপডেট করতে পারবেন (`req.user.departmentId === curriculum.departmentId`)। অন্য কোনো ডিপার্টমেন্টের কারিকুলামে তিনি হস্তক্ষেপ করতে পারবেন না।
### খ. ডিপার্টমেন্টের সেমিস্টার মোড অনুযায়ী স্বয়ংক্রিয় কাঠামো (Bi-Semester vs Tri-Semester Scaffolding)
কারিকুলাম তৈরির সময় সিস্টেম সংশ্লিষ্ট ডিপার্টমেন্টের `SemesterConfig`-এর ওপর ভিত্তি করে স্বয়ংক্রিয়ভাবে বছর ও সেমিস্টারের কাঠামো সাজিয়ে দেবে:

1. **Bi-Semester সিস্টেম (বছরে ২টি সেমিস্টার • ৪ বছরে মোট ৮টি সেমিস্টার):**
   - **১ম বর্ষ (1st Year):** ১ম সেমিস্টার (Spring) ও ২য় সেমিস্টার (Fall)
   - **২য় বর্ষ (2nd Year):** ৩য় সেমিস্টার (Spring) ও ৪র্থ সেমিস্টার (Fall)
   - **৩য় বর্ষ (3rd Year):** ৫ম সেমিস্টার (Spring) ও ৬ষ্ঠ সেমিস্টার (Fall)
   - **৪র্থ বর্ষ (4th Year):** ৭ম সেমিস্টার (Spring) ও ৮ম সেমিস্টার (Fall)
2. **Tri-Semester সিস্টেম (বছরে ৩টি সেমিস্টার • ৪ বছরে মোট ১২টি সেমিস্টার):**
   - **১ম বর্ষ (1st Year):** ১ম সেমিস্টার (Spring), ২য় সেমিস্টার (Summer) ও ৩য় সেমিস্টার (Fall)
   - **২য় বর্ষ (2nd Year):** ৪র্থ সেমিস্টার (Spring), ৫ম সেমিস্টার (Summer) ও ৬ষ্ঠ সেমিস্টার (Fall)
   - **৩য় বর্ষ (3rd Year):** ৭ম সেমিস্টার (Spring), ৮ম সেমিস্টার (Summer) ও ৯ম সেমিস্টার (Fall)
   - **৪র্থ বর্ষ (4th Year):** ১০ম সেমিস্টার (Spring), ১১তম সেমিস্টার (Summer) ও ১২তম সেমিস্টার (Fall)

কো-অর্ডিনেটর যখন `CurriculumBuilderPage`-এ ঢুকবেন, সিস্টেম স্বয়ংক্রিয়ভাবে তার ডিপার্টমেন্ট অনুযায়ী ৮টি বা ১২টি সেমিস্টারের খালি স্লট রেডি রাখবে, তিনি শুধু কোর্সগুলো ড্রপডাউন থেকে সিলেক্ট করে সেভ করবেন।

```javascript
// Sample Curriculum Data Model (models/infrastructure/Curriculum.js)
Curriculum = {
  departmentId: ObjectId("CSE_DEPT_ID"),
  curriculumTitle: "B.Sc. in Computer Science & Engineering (UGC Approved)",
  systemType: "TRI_SEMESTER", // 'BI_SEMESTER' (8 terms) অথবা 'TRI_SEMESTER' (12 terms)
  totalCredits: 148,
  structure: [
    {
      year: "1st Year",
      semesterNumber: 1,
      semesterTerm: "Spring",
      semesterTitle: "1st Year 1st Semester",
      courses: [
        { code: "CSE-1101", title: "Structured Programming Language", credit: 3.0, type: "THEORY" },
        { code: "CSE-1102", title: "Programming Language Lab", credit: 1.5, type: "LAB" },
        { code: "MATH-1101", title: "Differential and Integral Calculus", credit: 3.0, type: "THEORY" }
      ]
    },
    // ... Bi-Semester হলে মোট ৮টি সেমিস্টার, Tri-Semester হলে মোট ১২টি সেমিস্টার থাকবে
  ]
}
```

---

## ২. ফিক্সড ডাটা, গ্র্যাজুয়েট রেড-কার্ড ও সেমিস্টার রিসেট পলিসি (Data Lifecycle Matrix)

সিস্টেমটি আজীবন হালকা, সুপারফাস্ট এবং MongoDB Free Tier (512 MB)-এ পরিচালনার জন্য ডাটাকে সুস্পষ্ট ক্যাটাগরিতে ভাগ করা হয়েছে:

### ক. চিরস্থায়ী / ফিক্সড ডাটা (Permanent / Fixed Data — Never Deleted)
এগুলো একবার তৈরি হয় এবং সেমিস্টার পরিবর্তন হলেও সিস্টেম থেকে **কখনোই মুছে যাবে না**:
1. **User & Auth Credentials:** অ্যাডমিন, কো-অর্ডিনেটর, শিক্ষক ও শিক্ষার্থীর অ্যাকাউন্ট ও লগইন ডাটা।
2. **Student & Teacher Profiles:** 
   - শিক্ষার্থীর রোল (`studentId`), ভর্তির বছর, নাম, ফোন নম্বর অপরিবর্তিত থাকবে। শুধু নতুন সেমিস্টার শুরুর সময় তার `currentSemester` ১ বাড়বে।
   - শিক্ষকের প্রোফাইল, পদবি, ইমেইল ও রুম নম্বর অপরিবর্তিত থাকবে।
3. **Infrastructure (অবকাঠামো):**
   - **Department:** বিভাগ (CSE, EEE ইত্যাদি)।
   - **Curriculum:** ডিপার্টমেন্টের অফিসিয়াল ৪ বছরের সিলেবাস কাঠামো।
   - **SemesterConfig:** ডিপার্টমেন্টের সেমিস্টার ধরন (Bi-Semester: ৮ সেমিস্টার / Tri-Semester: ১২ সেমিস্টার)।
   - **Room:** ক্যাম্পাসের ফ্লোর, ক্লাসরুম ও ল্যাব (রুম ৪০২, সিট ক্যাপাসিটি ৬০ ইত্যাদি)।
   - **Course Syllabus:** অফারকৃত কোর্সের কোড ও ক্রেডিট (CSE-101, CSE-201 ইত্যাদি)।
   - **Batch:** ব্যাচের নাম ও কোড (যেমন: ২১তম ব্যাচ)।
4. **Campus Services:** ক্যাম্পাসের বাস রুট, স্টপেজ ও ড্রাইভারের তথ্য।
5. **Cumulative Transcript Record (`SemesterArchive`):** প্রতিটি সেমিস্টার শেষে শিক্ষার্থীদের অর্জিত গ্রেড ও CGPA সামারি আজীবন পার্মানেন্ট থাকবে।

---

### খ. অ্যাকাডেমিক জীবন সম্পন্ন হওয়া শিক্ষার্থীদের রেড-কার্ড অ্যালার্ট (Auto Red Card for Graduated Students)
* **স্বয়ংক্রিয় লাল কার্ড শনাক্তকরণ:**
  - যখন কোনো শিক্ষার্থীর অ্যাকাডেমিক জীবন শেষ হয়ে যাবে (অর্থাৎ তার `currentSemester > totalSemesters` বা বর্তমান বছর তার `passingYear` অতিক্রম করবে):
  - কো-অর্ডিনেটর ও ডিপার্টমেন্ট হেড ড্যাশবোর্ডে উক্ত শিক্ষার্থীর প্রোফাইল কার্ডটি স্বয়ংক্রিয়ভাবে **লাল বর্ডার এবং লাল সতর্কবার্তা ব্যাজ (Red Card Alert: `⚠️ Academic Life Completed / Tenure Expired`)** প্রদর্শন করবে।
* **ডিপার্টমেন্ট হেড ও কো-অর্ডিনেটরের ওয়ান-ক্লিক নিয়ন্ত্রণ:**
  - কো-অর্ডিনেটর ও ডিপার্টমেন্ট হেড এই লাল কার্ড চিহ্নিত গ্র্যাজুয়েট শিক্ষার্থীদের তালিকা ফিল্টার করে দেখতে পারবেন।
  - পাশে একটি **"Delete / Archive Student"** বাটন থাকবে—যার মাধ্যমে ১-ক্লিকেই পাস করা শিক্ষার্থীদের একটিভ ডাটাবেজ থেকে মুছে দিয়ে সিস্টেম সবসময় পরিচ্ছন্ন ও অ্যাক্টিভ রাখা যাবে।

---

### গ. সেমিস্টার-ভিত্তিক সাময়িক ডাটা (Semester-Wise Lifecycle — Purged / Reset for New Semester)
প্রতিটি সেমিস্টার শেষ হলে কো-অর্ডিনেটর যখন **"Close Semester & Start New"** বাটনে চাপ দেবেন, তখন সিস্টেম স্বয়ংক্রিয়ভাবে ফাইনাল রেজাল্ট সামারি করে নিচের দৈনিক ট্রানজিশনাল ডাটাগুলো **সম্পূর্ণ মুছে ফেলবে (Purge/Clear)** এবং নতুন সেমিস্টারের জন্য ফ্রেশ ও শূন্য হয়ে যাবে:

| কালেকশন / মডেল | সেমিস্টার শেষে কী ঘটবে? | নতুন সেমিস্টারে কীভাবে আসবে? |
| :--- | :--- | :--- |
| **`ClassRoutine`** | পূর্ববর্তী সেমিস্টারের সমস্ত রুটিন স্লট **সম্পূর্ণ ডিলিট (Wiped Out)** হবে। | নতুন সেমিস্টারের জন্য ইন-অ্যাপ স্প্রেডশিটে সম্পূর্ণ ফ্রেশ ও খালি গ্রিডে নতুন রুটিন এন্ট্রি হবে। |
| **`CourseAssignment`** | বিগত সেমিস্টারের শিক্ষক-কোর্স লিংক মুছে যাবে। | নতুন সেমিস্টারে শিক্ষকরা কোন কোন কোর্স ও ব্যাচ নেবেন তা ফ্রেশভাবে লিংক হবে। |
| **`CourseRegistration`** | বিগত সেমিস্টারের স্টুডেন্ট এনরোলমেন্ট ডাটা মুছে যাবে। | নতুন সেমিস্টারের কোর্সে ছাত্ররা স্বয়ংক্রিয়ভাবে ফ্রেশ এনরোল হবে। |
| **`AttendanceSession`** | বিগত সেমিস্টারের শত শত দিনের ক্লাসের দৈনিক হাজিরার বিশদ রেকর্ড **সম্পূর্ণ ডিলিট** হবে। | শুধু মোট সংখ্যা (`totalClasses: 30, attended: 27`) সামারিতে পাঠিয়ে দিয়ে প্রতিদিনের হাজিরা খাতা নতুন করে শূন্য থেকে শুরু হবে। |
| **`Assessment` & `Marks`** | CT, কুইজ ও মিডটার্মের বিস্তারিত র মার্কস ডাটাবেজ থেকে ক্লিন হয়ে যাবে। | শুধু ফাইনাল লেটার গ্রেড (A+, A) সেভ রেখে নতুন সেমিস্টারের কন্টিনিউয়াস পরীক্ষার জন্য ফ্রেশ শীট আসবে। |
| **`AdmitCard`** | বিগত পরীক্ষার প্রবেশপত্রগুলো স্বয়ংক্রিয়ভাবে মুছে যাবে। | নতুন সেমিস্টারের ফাইনাল পরীক্ষার আগে ৮০% উপস্থিতি সাপেক্ষে আবার ফ্রেশ কার্ড তৈরি হবে। |
| **`PushSubscription` Alerts** | প্রক্সি শিক্ষক ও রুম পরিবর্তনের সাময়িক নোটিশগুলো ক্লিয়ার হয়ে যাবে। | নতুন সেমিস্টারের ক্লাসের জন্য ফ্রেশ অ্যালার্ট পাইপলাইন শুরু হবে। |

---

## ৩. সুপারফাস্ট ০ মিলি-সেকেন্ড লোকাল ক্যাশ ও ব্যাকগ্রাউন্ড অটো-সিঙ্ক (Ultra-Fast 0ms Local Cache Engine)

অ্যাপটির স্পিড ও পারফরম্যান্স বিদ্যুৎগতির (Blazing Fast) করার জন্য **Stale-While-Revalidate (SWR) + Dexie.js (IndexedDB)** ইঞ্জিন ব্যবহার করা হবে:

1. **১ম বার রান হলে লোকাল ক্যাশে সম্পূর্ণ ডাটা লোড:**
   - ইউজার (স্টুডেন্ট বা টিচার) অ্যাপটি ১ম বার ওপেন করলে বা লগইন করলে তার প্রয়োজনীয় সমস্ত ডাটা (রুটিন, কারিকুলাম, প্রোফাইল, আজকের ক্লাস, কোর্সের স্টুডেন্ট লিস্ট) সরাসরি ব্রাউজারের লোকাল **`IndexedDB`** ক্যাশে সেভ হয়ে যাবে।
2. **পরবর্তী সকল সময়ে ইনস্ট্যান্ট ০ মিলি-সেকেন্ডে অ্যাপ ওপেন (Zero Loading Screen):**
   - পরবর্তীতে অ্যাপ ওপেন করলেই কোনো লোডিং স্পিনার বা সার্ভারের উত্তরের অপেক্ষা ছাড়া **০ থেকে ১০ মিলি-সেকেন্ডে সরাসরি লোকাল ক্যাশ থেকে স্ক্রিন ভেসে উঠবে**। কোনো ইন্টারনেট না থাকলেও অ্যাপ মুহূর্তের মধ্যে খুলে যাবে।
3. **ইন্টারনেট পেলে ব্যাকগ্রাউন্ডে স্বয়ংক্রিয় আপডেট (Silent Auto-Sync):**
   - অ্যাপ ওপেন থাকা অবস্থায় যখনই ইন্টারনেট সংযোগ পাবে, ব্যাকগ্রাউন্ডে সার্ভিস ওয়ার্কার ও আরটিকে কোয়েরি চেক করবে সার্ভারে কোনো ডাটা আপডেট হয়েছে কিনা। পরিবর্তন থাকলে ইউজারকে ডিস্টার্ব না করে **সাইলেন্টলি ব্যাকগ্রাউন্ডে লোকাল ক্যাশ আপডেট করে নেবে** এবং স্ক্রিন স্মুথলি রিফ্রেশ হয়ে যাবে।

---

## ৪. ব্যাকএন্ড ডিরেক্টরি স্ট্রাকচার (Symmetric 6-Domain MERN Backend)

```
backend/src/
├── config/
│   ├── db.js                         # MongoDB Connection
│   ├── webPush.js                    # Web Push Notification Setup
│   └── jwt.js                        # JWT Utilities (Access & Refresh Tokens)
│
├── models/                           # 📌 ডাটাবেজ মডেল (৬টি গ্রুপ)
│   ├── identity/                     # [FIXED & RED CARD ALERT]
│   │   ├── User.js                   # Auth credentials, role, tokenVersion, isFirstLogin
│   │   ├── StudentProfile.js         # studentId, phoneLast4, admissionBatch, currentBatch, tenureStatus
│   │   └── TeacherProfile.js         # designation, officialEmail, phone, roomNumber
│   ├── infrastructure/               # [FIXED]
│   │   ├── Department.js             # shortCode, name, head
│   │   ├── Curriculum.js             # [NEW] 4-Year Academic Syllabus Structure by Semester
│   │   ├── SemesterConfig.js         # systemType (BI_SEMESTER / TRI_SEMESTER), activeSemester
│   │   ├── Batch.js                  # batchName, batchCode, sections ['A', 'B']
│   │   ├── Course.js                 # code, title, credits
│   │   └── Room.js                   # roomNumber, floor, capacity, roomType (THEORY/LAB)
│   ├── academics/                    # [SEMESTER RESET]
│   │   ├── CourseAssignment.js       # teacherId + courseId + batchId + section
│   │   └── CourseRegistration.js     # studentId + courseAssignmentId + type (REGULAR/RETAKE)
│   ├── routine/                      # [SEMESTER RESET]
│   │   ├── ClassRoutine.js           # day, timeSlot, roomId, courseAssignmentId, proxyTeacherId
│   │   ├── PushSubscription.js      # userId, batchId, section, endpoint, keys
│   │   ├── Notice.js                 # title, content, category
│   │   └── BusSchedule.js            # [FIXED] routeTitle, departureTime, stops, driverPhone
│   ├── attendance/                   # [SEMESTER PURGED]
│   │   ├── AttendanceSession.js      # sessionUUID (PK), date, slot, absentStudentIds, syncStatus
│   │   ├── Assessment.js             # title, type (CT/Mid/Final), totalMarks, weightage
│   │   └── AssessmentMark.js         # studentId, marks, auditHistory
│   └── examination/
│       ├── AdmitCard.js              # [SEMESTER RESET] studentId, isEligible, coordinatorOverride
│       └── SemesterArchive.js        # [FIXED PERMANENT] pastSemesterSummaries (Rollup data)
│
├── services/                         # 📌 বিজনেস ও ইউটিলিটি সার্ভিস (৬টি গ্রুপ)
│   ├── identity/
│   │   ├── authService.js            # Password hashing, token generation, 1st login validation
│   │   └── profileService.js         # Red Card detector (passingYear expired), 1-click delete/archive
│   ├── infrastructure/
│   │   ├── curriculumService.js      # [NEW] Dept-scoped Curriculum manager & syllabus validator
│   │   ├── semesterService.js        # Bi/Tri semester lifecycle manager
│   │   └── roomAllocationService.js  # Room capacity & facility checker
│   ├── academics/
│   │   ├── assignmentService.js      # Linking teacher, course and batch
│   │   └── enrollmentService.js      # Auto-enrollment & Retake student insertion
│   ├── routine/
│   │   ├── spreadsheetRoutineService.js # In-app spreadsheet live cell update engine
│   │   ├── excelValidatorService.js  # Strict Cell & Header matching for external .xlsx
│   │   ├── roomConflictService.js    # Overlap prevention algorithm
│   │   └── pushDispatchService.js    # Batch-targeted Web Push alert sender
│   ├── attendance/
│   │   ├── offlineSyncService.js     # UUIDv4 Idempotent sync & dead-letter queue handler
│   │   └── gradeCalculatorService.js # UGC 4.00 CGPA conversion logic
│   └── examination/
│       ├── admitCardService.js       # 80% attendance rule evaluator & barcode generator
│       └── archivalService.js        # End-of-Semester Purge Engine & Summary Rollup
│
├── controllers/                      # 📌 রিকোয়েস্ট ও রেসপন্স কন্ট্রোলার (৬টি গ্রুপ)
│   ├── identity/
│   │   ├── authController.js         # login, safeFirstLogin, refreshToken, logout
│   │   └── profileController.js      # updateProfile, deleteExpiredStudent, resetPassword
│   ├── infrastructure/
│   │   ├── departmentController.js   # Department CRUD
│   │   ├── curriculumController.js   # [NEW] Add/Update Department Syllabus & Public get
│   │   ├── semesterController.js     # Configure Bi/Tri semester
│   │   ├── batchCourseController.js  # Batch & Course management
│   │   └── roomController.js         # Room setup & live status
│   ├── academics/
│   │   ├── assignmentController.js   # Create/Update CourseAssignment
│   │   └── registrationController.js # Manage CourseRegistration & Retake addition
│   ├── routine/
│   │   ├── routineController.js      # Spreadsheet update, Excel import, Public view
│   │   ├── emptyRoomController.js    # Realtime empty classroom matrix
│   │   └── campusNoticeController.js # Bus schedules & Central notices
│   ├── attendance/
│   │   ├── attendanceController.js   # Session ingestion (Absent-Only) & history review
│   │   └── assessmentController.js   # CT, Mid, Final marks entry & audit history
│   └── examination/
│       ├── admitCardController.js    # Generate admit card & Coordinator override
│       └── archiveController.js      # Trigger semester closing & Purge Old Data
│
├── routes/                           # 📌 এপিআই এন্ডপয়েন্ট রাউটার (৬টি গ্রুপ)
│   ├── identity/
│   │   └── identityRoutes.js         # /api/identity/auth/*, /api/identity/profile/*
│   ├── infrastructure/
│   │   └── infrastructureRoutes.js   # /api/infrastructure/dept/*, /api/infrastructure/curriculum/*, /api/infrastructure/room/*
│   ├── academics/
│   │   └── academicsRoutes.js        # /api/academics/assign/*, /api/academics/enroll/*
│   ├── routine/
│   │   └── routineRoutes.js          # /api/routine/spreadsheet/*, /api/routine/empty-rooms/*
│   ├── attendance/
│   │   └── attendanceRoutes.js       # /api/attendance/session/*, /api/attendance/assessment/*
│   ├── examination/
│   │   └── examinationRoutes.js      # /api/examination/admit-card/*, /api/examination/archive/*
│   └── index.js                      # Root router aggregating all 6 domain endpoints
│
└── middlewares/
    ├── authMiddleware.js             # JWT & tokenVersion security check
    ├── roleCheck.js                  # RBAC (Super Admin, Coordinator, Teacher, Student)
    └── errorMiddleware.js            # Standardized API error responses
```

---

## ৫. ফ্রন্টএন্ড মোবাইল-ফার্স্ট ডিরেক্টরি স্ট্রাকচার (Symmetric Frontend)

```
frontend/src/
├── app/
│   └── store.js                      # Redux Root Store
│
├── features/                         # 📌 Redux RTK Query API Endpoints (৬টি গ্রুপ)
│   ├── api/
│   │   └── apiSlice.js               # Base RTK Query with tagTypes: ['Identity', 'Infrastructure', 'Academics', 'Routine', 'Attendance', 'Examination']
│   ├── identity/
│   │   ├── identityApi.js            # login, studentFirstLogin, deleteExpiredStudent
│   │   └── authSlice.js              # token, user, role state
│   ├── infrastructure/
│   │   └── infrastructureApi.js      # department, curriculum, room, batch, course queries
│   ├── academics/
│   │   └── academicsApi.js           # courseAssignment, registration queries
│   ├── routine/
│   │   └── routineApi.js             # spreadsheet sync, upload excel, empty rooms
│   ├── attendance/
│   │   ├── attendanceApi.js          # submit attendance session, assessment marks
│   │   └── offlineSyncSlice.js       # Dexie.js offline queue count & error banner state
│   └── examination/
│       └── examinationApi.js         # admitCard eligibility, coordinator override, archive & purge trigger
│
├── components/                       # 📌 অ্যাপ ফ্রেমওয়ার্ক ও রিইউজেবল কম্পোনেন্ট
│   ├── layout/                       # মোবাইল অ্যাপের মূল কাঠামো
│   │   ├── MobileAppShell.jsx        # Top Bar + Scroll View Container + Bottom Navbar
│   │   ├── BottomNavbar.jsx          # রোল-ভিত্তিক ফিক্সড মোবাইল বটম নেভিগেশন বার
│   │   ├── HeaderAppBar.jsx          # Back Button, Profile Icon, Network Status Pill
│   │   └── SyncFailureBanner.jsx     # ⚠️ 1 item failed to sync. Click to retry ফ্লোটিং ব্যানার
│   │
│   └── reusable/                     # 📌 রিইউজেবল কোর কম্পোনেন্ট (১ কম্পোনেন্ট = বহু পেজ)
│       ├── RoutineViewGrid.jsx       # স্টুডেন্ট, টিচার ও পাবলিক রুটিনের একক গ্রিড!
│       ├── CurriculumAccordion.jsx   # [NEW] সেমিস্টার ও বছর অনুযায়ী কারিকুলাম প্রদর্শক অ্যাকর্ডিয়ন
│       ├── AttendanceSheet.jsx       # অনুপস্থিতদের ট্যাপ শিট (টিচার ও কো-অর্ডিনেটর)
│       ├── StatMetricCard.jsx        # পারফরম্যান্স মেট্রিক কার্ড (উপস্থিতি %, জিপিএ)
│       ├── AdmitCardCard.jsx         # বারকোডসহ অ্যাডমিট কার্ড ডিসপ্লে ও প্রিন্টার
│       ├── SpreadsheetGrid.jsx       # ইন-অ্যাপ স্প্রেডশিট এডিটর (রুটিন ও স্টুডেন্ট পেস্ট)
│       └── RedCardStudentItem.jsx    # মেয়াদোত্তীর্ণ ছাত্রদের লাল বর্ডার কার্ড ও ওয়ান-ক্লিক ডিলিট বাটন
│
└── pages/                            # 📌 মোবাইল পেজসমূহ (৬টি গ্রুপ ভিত্তিক)
    ├── identity/
    │   ├── LoginPage.jsx             # রোল অনুযায়ী লগইন ও স্টুডেন্ট ১ম লগইন ভ্যালিডেশন
    │   └── ProfilePage.jsx           # প্রোফাইল আপডেট, পাসওয়ার্ড চেঞ্জ
    ├── infrastructure/
    │   ├── DepartmentManagementPage.jsx # বিভাগ ও সেমিস্টার মোড কনফিগ
    │   ├── CurriculumBuilderPage.jsx # [NEW] কো-অর্ডিনেটরের সেমিস্টার সিলেবাস বিল্ডার পেজ
    │   ├── CurriculumViewerPage.jsx  # [NEW] স্টুডেন্ট ও পাবলিক কারিকুলাম ভিউয়ার পেজ
    │   ├── RoomFacilitiesPage.jsx    # ক্লাসরুম/ল্যাব লিস্ট ও ক্যাপাসিটি
    │   └── BatchCoursePage.jsx       # ব্যাচ ও কোর্সের তালিকা
    ├── academics/
    │   ├── CourseAssignPage.jsx      # শিক্ষক + কোর্স + ব্যাচ অ্যাসাইনমেন্ট
    │   └── StudentRosterPage.jsx     # ছাত্র তালিকা, রিটেক অ্যাড, এবং রেড কার্ড ডিলিট কন্ট্রোল
    ├── routine/
    │   ├── SpreadsheetPlannerPage.jsx# কো-অর্ডিনেটরের ইন-অ্যাপ লাইভ স্প্রেডশিট রুটিন প্ল্যানার
    │   ├── RoutineViewerPage.jsx     # স্টুডেন্ট/টিচার/পাবলিক রুটিন পেজ (RoutineViewGrid দিয়ে চালিত)
    │   ├── EmptyRoomsPage.jsx        # লাইভ ফাঁকা ক্লাসরুম ফাইন্ডার
    │   └── CampusServicesPage.jsx    # বাস শিডিউল ও সেন্ট্রাল নোটিস
    ├── attendance/
    │   ├── ClassroomAttendancePage.jsx # শিক্ষকের ক্লাসরুমে ১-ট্যাপ অফলাইন হাজিরা (Absent-Only)
    │   └── AssessmentMarksPage.jsx   # CT, মিড ও ফাইনালের নম্বর এন্ট্রি
    └── examination/
        ├── AdmitCardPage.jsx         # স্টুডেন্ট অ্যাডমিট কার্ড ও কো-অর্ডিনেটরের ওভাররাইড
        └── SemesterReportPage.jsx    # ফাইনাল রিপোর্ট, সেমিস্টার ক্লোজিং ও Purge Engine ট্রিগার
```

---

## ৬. বাস্তবায়ন পর্যায় (Execution Roadmap)

- [ ] **Phase 1: Foundation & Symmetric Backend Architecture**
  - Backend এক্সপ্রেস সেটআপ এবং ৬টি গ্রুপে `models/`, `services/`, `controllers/`, ও `routes/` তৈরি।
  - ডিপার্টমেন্ট-লেভেল `Curriculum.js` মডেল এবং সিলেবাস এপিআই এন্ডপয়েন্ট।
  - JWT Access/Refresh Token + `tokenVersion` এবং নিরাপদ Student 1st Login API।
- [ ] **Phase 2: Mobile-First Frontend, Redux & 0ms Dexie Cache**
  - React + Vite + Tailwind + Redux Toolkit সেটআপ।
  - Dexie.js ক্যাশ ইন্টিগ্রেশন (০ মিলি-সেকেন্ড ইনস্ট্যান্ট লঞ্চ ও ব্যাকগ্রাউন্ড অটো-সিঙ্ক)।
  - ৬টি গ্রুপে RTK Query `apiSlice` এবং এন্ডপয়েন্ট তৈরি।
  - `MobileAppShell.jsx` ও রোল-ভিত্তিক `BottomNavbar.jsx` ইমপ্লিমেন্টেশন।
- [ ] **Phase 3: Reusable Core Components, Curriculum & Red Card Alerts**
  - `CurriculumAccordion.jsx` (মোবাইল-ফ্রেন্ডলি ৪ বছরের সিলেবাস ভিউয়ার)।
  - `RoutineViewGrid.jsx` (৩টি পেজে একাই ব্যবহার হবে)।
  - `AttendanceSheet.jsx` (টিচার ও কো-অর্ডিনেটর)।
  - `SpreadsheetGrid.jsx` (লাইভ রুটিন এডিটর ও বাল্ক এক্সেল পেস্ট)।
  - `RedCardStudentItem.jsx` (মেয়াদোত্তীর্ণ ছাত্রদের লাল বর্ডার কার্ড ও ওয়ান-ক্লিক ডিলিট)।
- [ ] **Phase 4: Offline Engine, Targeted Push & Purge Archival**
  - Dexie.js অফলাইন ইঞ্জিন, UUID Idempotency, এবং `SyncFailureBanner.jsx`।
  - ব্যাচ-টার্গেটেড Web Push নোটিফিকেশন।
  - ৮০% উপস্থিতি ভ্যালিডেশন সহ ডিজিটাল অ্যাডমিট কার্ড জেনারেটর।
  - **End-of-Semester Purge & Archival Engine** (দৈনিক রুটিন ও হাজিরার ডাটা ডিলিট করে নতুন সেমিস্টারে স্বয়ংক্রিয় প্রমোশন)।
