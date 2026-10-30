# Product Requirements Document (PRD)

**Project Name:** DailyCampus  
**Document Version:** 2.0.0 (Production-Ready Architecture)  
**Target Platform:** MERN Stack (MongoDB, Express.js, React + Vite, Node.js) with Offline-First PWA (IndexedDB / Dexie.js)  
**Status:** Approved for Implementation  
**Author:** DailyCampus Core Architecture Team  

---

## ১. ভূমিকা ও কার্যনির্বাহী সারসংক্ষেপ (Executive Summary & Vision)

### ১.১ প্রজেক্ট পরিচিতি (Product Vision)
**DailyCampus** হলো একটি আধুনিক, স্বয়ংসম্পূর্ণ, ক্লাউড-অপ্টিমাইজড এবং অফলাইন-ফার্স্ট বিশ্ববিদ্যালয় ও ক্যাম্পাস ম্যানেজমেন্ট ওয়েব অ্যাপ্লিকেশন। এর মূল লক্ষ্য অ্যাকাডেমিক কার্যক্রমকে ডিজিটাল, স্বয়ংক্রিয় এবং ক্লাসরুম নেটওয়ার্ক ড্রপের প্রভাবমুক্ত রাখা। 

### ১.২ মূল সমস্যা ও আর্কিটেকচারাল সমাধান (Problem Statement & Enhanced Solutions)
1. **ক্লাসরুমে ইন্টারনেট ড্রপ ও কনফ্লিক্ট-ফ্রি অফলাইন সিঙ্ক:**
   - **সমাধান:** **Offline-First (IndexedDB / Dexie.js) + Idempotency Engine**। প্রতিটি অফলাইন অ্যাকশনে `offlineSyncId (UUID)` এবং `clientTimestamp` থাকবে। নেটওয়ার্ক ফিরে এলে স্বয়ংক্রিয় সিঙ্ক হবে। কোনো ত্রুটি হলে ডাটা ড্রপ হবে না; **Sync Failure Queue**-তে থাকবে এবং শিক্ষককে রিয়েলটাইম `⚠️ 1 item failed to sync. Click to retry` অ্যালার্ট দেওয়া হবে।
2. **ডাটাবেজ ফ্রি টিয়ার (MongoDB Free Tier 512 MB) ও সেমিস্টার ভিত্তিক ডাটা লাইফসাইকেল:**
   - **সমাধান:** **Active Semester Live Engine + Absent-Only Compression**। সিস্টেমে ৪ বছরের পূর্ণাঙ্গ ডাটা লাইভ লোড রাখা হবে না। কো-অর্ডিনেটর ডিপার্টমেন্ট অনুযায়ী সেমিস্টার কাঠামো ফিক্সড করবেন (Bi-semester: ২ সেমিস্টার/বছর অথবা Tri-semester: ৩ সেমিস্টার/বছর)। শুধুমাত্র **বর্তমান চলমান সেমিস্টারের** দৈনিক হাজিরা লাইভ থাকবে। হাজিরার ক্ষেত্রে শত শত ছাত্রের উপস্থিতির বদলে শুধুমাত্র **অনুপস্থিত স্টুডেন্টদের আইডি (`absentStudentIds`)** সংরক্ষিত হবে (যা ডাটাবেজ সাইজ ৯০% কমিয়ে দেয়)। সেমিস্টার শেষে বিগত সেমিস্টারের ডাটা সামারাইজড ও আর্কাইভ হয়ে যাবে।
3. **রুটিন তৈরি ও এক্সেল হ্যান্ডলিং:**
   - **সমাধান:** **In-App Interactive Spreadsheet Planner + Strict Excel Validator**। রুটিন বানাতে বারবার এক্সেল আপলোড করতে হবে না; অ্যাপের ভেতরেই একটি ওপেন স্প্রেডশিট গ্রিডে সরাসরি ক্লিক করে রুটিন প্ল্যান ও এডিট করা যাবে। আর যদি বাহিরের এক্সেল ফাইল আপলোড করা হয়, তবে সিস্টেম সেল ও হেডারের সঠিক ফরম্যাট ও নাম পুঙ্খানুপুঙ্খ যাচাই (Strict Cell/Format Match) করেই কেবল গ্রহণ করবে।
4. **তাৎক্ষণিক ক্লাস ও শিক্ষক বদলি অ্যালার্ট:**
   - **সমাধান:** **Targeted Batch Web Push Notifications**। কোনো ক্লাসে প্রক্সি শিক্ষক বসলে বা রুম পরিবর্তন হলে শুধুমাত্র সংশ্লিষ্ট ব্যাচ ও সেকশনের শিক্ষার্থীদের ডিভাইসে তাৎক্ষণিক পুশ নোটিফিকেশন যাবে।
5. **পরীক্ষার প্রবেশপত্র ও প্রিন্ট রিপোর্ট:**
   - **সমাধান:** **One-Click Admit Card Generator & Final Attendance Sheet**। ৮০% এর কম উপস্থিতি থাকলে স্বয়ংক্রিয়ভাবে অ্যাডমিট কার্ড ব্লক হয়ে যাবে (কো-অর্ডিনেটরের স্পেশাল অ্যাপ্রুভাল ওভাররাইড অপশনসহ)।

---

## ২. ব্যবহারকারী ও রোলের সংজ্ঞা (User Personas & RBAC)

| রোল (Role) | ভূমিকা ও এক্সেস পরিধি |
| :--- | :--- |
| **১. Central Controller (Super Admin)** | বিশ্ববিদ্যালয়ব্যাপী অবকাঠামো (ডিপার্টমেন্ট, ক্লাসরুম, বাস রুট, সেন্ট্রাল নোটিস) নিয়ন্ত্রণ। |
| **২. Department Head & Co-ordinator** | সেমিস্টার মোড নির্ধারণ (Bi-semester / Tri-semester), ইন-অ্যাপ স্প্রেডশিট রুটিন প্ল্যানার, শিক্ষক/স্টুডেন্ট কোর্স অ্যাসাইনমেন্ট, প্রক্সি শিক্ষক অ্যাসাইন, অ্যাডমিট কার্ড জেনারেশন ও আর্কাইভ ম্যানেজমেন্ট। |
| **৩. Teacher** | দৈনিক রুটিন দেখা, অফলাইন/অনলাইনে ১-ক্লিক হাজিরা ও কন্টিনিউয়াস অ্যাসেসমেন্ট নম্বর এন্ট্রি, প্রক্সি ক্লাসের দায়িত্ব গ্রহণ। |
| **৪. Student** | ব্যক্তিগত আজকের রুটিন, রিয়েলটাইম উপস্থিতি %, গ্রেডশিট, পুশ নোটিফিকেশন ও ডিজিটাল অ্যাডমিট কার্ড প্রদর্শন। |

---

## ৩. কোর ফাংশনাল স্পেসিফিকেশন (Core Functional Specifications)

### FR-1: স্মার্ট অথেন্টিকেশন ও নিরাপদ অনবোর্ডিং
* **FR-1.1:** সেন্ট্রাল কন্ট্রোলার, কো-অর্ডিনেটর ও শিক্ষক: অফিসিয়াল ইমেইল ও পাসওয়ার্ড।
* **FR-1.2 (Safe Student 1st Login):** অন্যের আইডি দিয়ে একাউন্ট হাইজ্যাকিং রোধ করতে শিক্ষার্থীকে ১ম বার লগইন করার সময় `Student ID` এর সাথে তার নিবন্ধিত `Phone Number-এর শেষ ৪ ডিজিট` বা `DOB` প্রদান করে ভেরিফাই করতে হবে। ভেরিফাইড হলে বাধ্যতামূলক পাসওয়ার্ড সেট ও মোবাইল নম্বর আপডেট মোডাল আসবে।
* **FR-1.3 (Secure Persistent Session):** ১০ বছরের অনিরাপদ JWT-র পরিবর্তে **Refresh Token Rotation (HttpOnly Cookie) + Short-lived Access Token** এবং `tokenVersion` ভিত্তিক গ্লোবাল লগআউট সুরক্ষা।
* **FR-1.4 (Coordinator Password Reset):** শিক্ষার্থী পাসওয়ার্ড ভুলে গেলে কো-অর্ডিনেটর ১-ক্লিকে পাসওয়ার্ড রিসেট বা First Login রি-ট্রিগার করতে পারবেন।

### FR-2: সেমিস্টার লাইফসাইকেল ও ডাটাবেজ অপ্টিমাইজেশন
* **FR-2.1 (Semester Type Configuration):** কো-অর্ডিনেটর ডিপার্টমেন্টের জন্য সেমিস্টার টাইপ ফিক্স করবেন:
  - **Bi-Semester System:** বছরে ২টি সেমিস্টার (Spring, Fall) - মোট ৮টি সেমিস্টার।
  - **Tri-Semester System:** বছরে ৩টি সেমিস্টার (Spring, Summer, Fall) - মোট ১২টি সেমিস্টার।
* **FR-2.2 (Active Semester Scope):** ডাটাবেজের অ্যাক্টিভ মেমোরিতে কেবল বর্তমান সেমিস্টারের কোর্স, ক্লাস ও দৈনিক হাজিরা থাকবে।
* **FR-2.3 (Absent-Only Compression):** প্রতিদিনের হাজিরায় উপস্থিত ছাত্র সেভ না করে শুধু অনুপস্থিতদের রোল/আইডি অ্যারে হিসেবে `absentStudentIds` এ রাখা হবে।
* **FR-2.4 (End-of-Semester Archival):** সেমিস্টার শেষ হলে ১-ক্লিকে দৈনিক হাজিরা সামারাইজ হয়ে স্টুডেন্টের স্থায়ী প্রোফাইল রেজাল্ট রেকর্ডে (`totalHeld: 32, attended: 29, percentage: 90.6%`) জমা হবে এবং ডিটেইল ক্লাসের রেকর্ড কোল্ড স্টোরেজ / এক্সেল এক্সপোর্টে চলে যাবে।

### FR-3: ইন-অ্যাপ স্প্রেডশিট রুটিন প্ল্যানার ও স্ট্রিক্ট এক্সেল ভ্যালিডেটর
* **FR-3.1 (Interactive Web Spreadsheet Page):** কো-অর্ডিনেটর সরাসরি ড্যাশবোর্ডের "Interactive Routine Planner" পেজ ওপেন করবেন। এখানে এক্সেল-এর মতো গ্রিড ইন্টারফেসে সরাসরি সেল এডিট, ড্র্যাগ, কপি ও স্লট বরাদ্দ করা যাবে। "Save / Update Routine" বাটনে চাপ দিলেই সম্পূর্ণ ডিপার্টমেন্টের রুটিন রিয়েলটাইম আপডেট হয়ে যাবে।
* **FR-3.2 (Strict External Excel Import):** বাহির থেকে `classRoutine.xlsx` ফাইল আপলোড করা হলে সিস্টেম নিম্নোক্ত বিষয়গুলো স্ট্রিক্টলি ম্যাচ করবে:
  - কলাম ও সেল হেডারের নাম হুবহু মিলতে হবে (`Day`, `TimeSlot`, `Room`, `CourseCode`, `BatchSection`, `TeacherInitials`)।
  - কোনো অসংগতি বা মিসিং রুম থাকলে ফাইল সরাসরি রিজেক্ট করবে এবং স্পেসিফিক রো নম্বরসহ ত্রুটি প্রদর্শন করবে।
* **FR-3.3 (Conflict Prevention Algorithm):** একই সময়ে একই রুম বা একই শিক্ষকের একাধিক ক্লাস হলে লাল বর্ডার দিয়ে সেভ করা ব্লক করবে।

### FR-4: অফলাইন সিঙ্ক ইঞ্জিন ও কনফ্লিক্ট রেজোলিউশন
* **FR-4.1 (Idempotent Offline Transactions):** প্রতিটি অফলাইন হাজিরা ও মার্কস এন্ট্রিতে `offlineSyncId (UUIDv4)` ও `clientTimestamp` জেনারেট হবে।
* **FR-4.2 (Two-Tier Sync Queue):**
  - ব্রাউজার অনলাইন হলে সার্ভিস ওয়ার্কার ও ব্যাকগ্রাউন্ড সিঙ্ক চালু হবে।
  - যদি সার্ভারে সফলভাবে পুশ হয় ➔ লোকাল `IndexedDB` থেকে সিঙ্কড স্ট্যাটাসে যাবে।
  - যদি সার্ভার কোনো এরর দেয় ➔ এটি **Sync Failure Queue**-তে জমা থাকবে এবং শিক্ষকের ড্যাশবোর্ডে `⚠️ 1 item failed to sync. Click to retry` ব্যানার থাকবে। শিক্ষক ম্যানুয়ালি ক্লিক করে ডাটা রিভিউ ও রি-সাবমিট করতে পারবেন।

### FR-5: রিয়েলটাইম ব্যাচ-টার্গেটেড পুশ নোটিফিকেশন (Web Push API)
* **FR-5.1 (Targeted Dispatch):** যখন কোনো ক্লাসের শিক্ষক পরিবর্তন হয়ে প্রক্সি শিক্ষক নিযুক্ত করা হবে অথবা ক্লাসের রুম পরিবর্তন হবে:
  - সম্পূর্ণ ডিপার্টমেন্টে মেসেজ না পাঠিয়ে **শুধুমাত্র সংশ্লিষ্ট ব্যাচ ও সেকশনের (e.g. CSE Batch 21, Section A)** শিক্ষার্থীদের ডিভাইসে তাৎক্ষণিক পুশ নোটিফিকেশন পাঠানো হবে।
* **FR-5.2 (PWA Background Notifications):** ছাত্রের ব্রাউজার বা PWA ব্যাকগ্রাউন্ডে থাকলেও নোটিফিকেশন বারে মেসেজ আসবে: *"Class Notice: CSE-2101 room changed to 402 for today."*

### FR-6: প্রিন্ট-ফ্রেন্ডলি এক্সপোর্ট ও অ্যাডমিট কার্ড জেনারেটর
* **FR-6.1 (1-Click Semester Final Attendance Sheet):** কো-অর্ডিনেটর একটি ক্লিকে পুরো সেমিস্টারের কোর্সভিত্তিক ও ব্যাচভিত্তিক প্রিন্ট-রেডি অফিসিয়াল অ্যাটেনডেন্স শিট (PDF / Excel) ডাউনলোড করতে পারবেন।
* **FR-6.2 (Auto Admit Card Generator with 80% Rule):**
  - পরীক্ষার আগে সিস্টেম স্বয়ংক্রিয়ভাবে শিক্ষার্থীদের মোট উপস্থিতি যাচাই করবে।
  - **উপস্থিতি ≥ ৮০%:** স্টুডেন্ট তার পোর্টালে ডিজিটাল অ্যাডমিট কার্ড দেখতে ও প্রিন্ট করতে পারবে (বারকোড/কিউআর কোড সহ)।
  - **উপস্থিতি < ৮০%:** কার্ডটি স্বয়ংক্রিয়ভাবে ব্লক (`⚠️ Disqualified due to Short Attendance`) থাকবে।
  - **কো-অর্ডিনেটর ওভাররাইড:** মানবিক বা মেডিকেল কারণে কো-অর্ডিনেটর বিশেষ অনুমতি (Special Clearance) দিলে তবেই অ্যাডমিট কার্ড আনলক হবে।

---

## ৪. সিস্টেম আর্কিটেকচার ও স্কিমা স্পেসিফিকেশন

```mermaid
erDiagram
    Department ||--o{ Batch : contains
    Department ||--o{ Course : offers
    Department ||--o{ Room : uses
    
    CourseAssignment ||--o{ CourseRegistration : enrolls
    CourseAssignment ||--o{ AttendanceSession : conducts
    CourseAssignment ||--o{ Assessment : holds
    CourseAssignment ||--o{ ClassRoutine : schedules
    
    AttendanceSession {
        string sessionUUID PK
        ObjectId courseAssignmentId
        date date
        string slot
        string[] absentStudentIds "Compact Storage"
        ObjectId takenByTeacherId
        string syncStatus
    }
    
    AdmitCard {
        ObjectId studentId
        ObjectId courseAssignmentId
        number attendancePercentage
        boolean isEligible "True if >= 80%"
        boolean coordinatorOverride
        string barcode
    }
```

---

## ৫. বাস্তবায়ন ও সাইন-অফ (Sign-Off)
এই পরিমার্জিত PRD-টি সিস্টেমের বাস্তবমুখী অফলাইন রেজোলিউশন, মেমোরি লাইফসাইকেল, ইন-অ্যাপ স্প্রেডশিট রুটিন প্ল্যানিং, ব্যাচ-টার্গেটেড নোটিফিকেশন এবং অ্যাডমিট কার্ড পলিসি নিশ্চিত করে।
