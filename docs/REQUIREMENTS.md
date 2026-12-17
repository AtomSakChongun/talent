# TalentMatch — Requirements

> เอกสาร requirement ของระบบ ใช้คู่กับ [`FRONTEND_STRUCTURE.md`](FRONTEND_STRUCTURE.md)
> AI / ผู้พัฒนา: อ่านไฟล์นี้ก่อนเพิ่มหรือแก้ฟีเจอร์ เพื่อให้พฤติกรรมของระบบตรงกับที่ตกลงไว้

---

## 1. ภาพรวม

**TalentMatch** คือเว็บไซต์ที่รวบรวม **skill ของพนักงานทุกคน** ไว้ที่เดียว
เมื่อมี **โปรเจกต์ใหม่** เข้ามา Team Lead สามารถให้ระบบ **จับคู่พนักงานกับโปรเจกต์โดยอัตโนมัติ** ตาม skill,
ประสบการณ์ และจำนวนโปรเจกต์ที่แต่ละคนทำอยู่ แล้วเลือกคนเข้าโปรเจกต์และส่งคำเชิญให้พนักงานตอบรับ
โปรเจกต์ **ไม่มีวันเริ่ม/วันจบ** จะจบเมื่อ Team Lead กด "End project" เท่านั้น แล้วโปรเจกต์จะเข้าไปอยู่ใน **History** ของสมาชิกทุกคน

### เป้าหมาย
1. รู้ว่าในองค์กรมีใครเก่งอะไร ระดับไหน และ **ตอนนี้ทำโปรเจกต์อะไรอยู่**
2. ลดเวลาในการหาคนเข้าโปรเจกต์ ด้วยการจัดอันดับผู้สมัครอัตโนมัติพร้อมเหตุผล
3. ให้ Team Lead เห็นว่าคนในทีม (รวมตัวเอง) ทำโปรเจกต์อะไรอยู่ ก่อนมอบงานใหม่
5. เก็บประวัติโปรเจกต์ที่แต่ละคนเคยทำ
4. ให้พนักงานเห็นงานที่ได้รับมอบหมายและตอบรับ/ปฏิเสธได้เอง

---

## 2. Roles และสิทธิ์

| ความสามารถ                                   | Employee | Team Lead | Manager |
| -------------------------------------------- | :------: | :-------: | :-----: |
| ดู / แก้ไข profile และ skill ของตัวเอง          |    ✅    |    ✅     |   ✅    |
| ดู profile และ skill ของพนักงานทุกคน            |    ❌    |    ✅     |   ✅    |
| ยืนยัน (verify) skill ของพนักงาน               |    ❌    | ทีมตัวเอง (ไม่รวม skill ตัวเอง) |   ✅    |
| เพิ่มระดับ proficiency ของ skill ตัวเอง          | ส่งคำขอ ให้ Team Lead อนุมัติ | ส่งคำขอ ให้ Manager อนุมัติ | ✅ ตั้งได้เลย |
| อนุมัติ / ปฏิเสธคำขอเพิ่มระดับ skill             |    ❌    | ทีมตัวเอง  |  ทุกคน  |
| เพิ่มพนักงาน                                  |    ❌    | ✅ (Access role Employee เท่านั้น) |   ✅    |
| แก้ไข / ปิดใช้งานพนักงาน                       |    ❌    |    ❌     |   ✅    |
| สร้างโปรเจกต์และกำหนด requirement               |    ❌    |    ✅     |   ✅    |
| รัน Smart Matching / จัด shortlist             |    ❌    |    ✅     |   ✅    |
| ยืนยันและมอบหมายงาน (Finalize assignment)       |    ❌    |    ✅     |   ✅    |
| ตอบรับ / ปฏิเสธคำเชิญเข้าโปรเจกต์                |    ✅    |    ✅     |   ✅    |
| ดู Dashboard ภาพรวมทั้งองค์กร                   |    ❌    | ทีมตัวเอง  |   ✅    |
| ดูว่าใครทำโปรเจกต์อะไรอยู่ (Team Assignments)    |  ของตัวเอง | ทีมตัวเอง (รวมตัวเอง) |   ทุกคน   |
| แก้ไข / ลบโปรเจกต์ (ลบได้เมื่อยังไม่เคยเชิญใคร) |    ❌    |    ✅     |   ✅    |
| สิ้นสุดโปรเจกต์ (End project)                     |    ❌    |    ✅     |   ✅    |

- **Employee** — พนักงานทั่วไป เห็นเฉพาะ workspace ของตัวเอง (My Profile, My Assignments)
- **Team Lead** — หัวหน้าทีม ดูแลการหาคนเข้าโปรเจกต์ ยืนยัน skill และมอบหมายงาน ภายในทีมที่ตัวเองดูแล
- **Manager** — สิทธิ์เต็มทั้งองค์กร จัดการข้อมูลพนักงาน เห็นภาพรวมทุกทีม และได้รับแจ้งเมื่อลูกทีมถูกมอบงาน

---

## 3. ข้อมูลหลัก (Entities)

### Employee
`id, firstName, lastName, email (@sirisoft.co.th, ไม่ซ้ำ), role (ตำแหน่ง), level (Junior/Mid-level/Senior/Lead), experience (ปี), accessRole (Employee/Lead/Manager — สิทธิ์ตามข้อ 2), teamLeadId (Lead ชี้หาตัวเอง, Manager ไม่มี), managerId, employeeCode (Employee ID), employmentType (Full-time/Part-time/Contract/Intern), developmentGoal`

ชื่อเก็บแยกเป็น `firstName` / `lastName` — ชื่อเต็ม (`name`) และตัวย่อ (initials) คำนวณจากสองช่องนี้เสมอ (`src/utils/person-name.ts`)

ไม่มี availability เป็น % — ความว่างดูจาก **โปรเจกต์ที่ทำอยู่** (assignment ที่ Accepted และโปรเจกต์ยังไม่ Completed)

### Skill (ของพนักงานแต่ละคน)
`name, category (Engineering / Design / Cloud / Leadership / Data), level (Beginner / Intermediate / Advanced / Expert), verified (ยืนยันโดย Lead แล้วหรือยัง), isDevelopmentGoal`

### Project
`id, name, client, description, requiredSkills[], primaryRole, teamSize, priority (High/Medium/Low), status, endedAt, ownerLeadId`

**ไม่มี startDate / endDate** — `endedAt` ถูกบันทึกเมื่อ Lead กด End project

### Assignment
`id, projectId, employeeId, matchScore, status, message, requestedBy, requestedAt, respondedAt, completedAt`

---

## 4. Flow หลัก: จากโปรเจกต์ใหม่ → มอบหมายงาน

```
[Team Lead]                                  [ระบบ]                       [Employee / Manager]
1. สร้างโปรเจกต์ + กำหนด required skills ──▶ Project = Matching
2. เปิด Smart Matching                   ──▶ คำนวณ match score ทุกคน
                                             จัดอันดับ + แสดงเหตุผล
3. Add to shortlist (เลือกหลายคนได้)
4. หน้า Project detail: ดูโปรเจกต์ที่แต่ละคนทำอยู่
   แล้ว Confirm ทีละคน
5. Finalize assignments                  ──▶ Assignment = Pending      ──▶ Employee ได้คำเชิญ
                                                                          Manager ได้แจ้งเตือน
                                                                     6. Employee Accept / Decline
                                         ◀── Assignment = Accepted/Declined
7. Lead เห็นผล ถ้าคนครบ teamSize         ──▶ Project = Staffed
   ถ้ามีคนปฏิเสธ → กลับไปข้อ 2 หาคนแทน
8. งานเสร็จ: Lead กด End project + ยืนยัน ──▶ Project = Completed (endedAt = วันนี้)
                                             Accepted → Completed (เข้า History ของสมาชิก)
                                             Pending  → Cancelled   ──▶ สมาชิกได้แจ้งเตือน
```

### สถานะ
- **Project:** `Draft` → `Matching` → `Staffed` → `Completed`
- **Assignment:** `Shortlisted` → `Confirmed` (โดย Lead ยังไม่ส่ง) → `Pending` (ส่งแล้ว รอพนักงานตอบ) → `Accepted` / `Declined` → `Completed` (เมื่อ Lead จบโปรเจกต์) หรือ `Cancelled` (ยังไม่ตอบตอนโปรเจกต์จบ)
- โปรเจกต์ที่ Completed แล้ว: แก้ทีมไม่ได้, ไม่อยู่ใน Smart Matching, หน้า Project detail แสดง "Final team" แบบอ่านอย่างเดียว

### คำขอเพิ่มระดับ skill (Skill level request)
- Employee **ลด** ระดับ skill ของตัวเองได้ทันที แต่ **เพิ่ม** ระดับต้องส่งคำขอให้ Team Lead ของตัวเอง (`teamLeadId`) อนุมัติ
- ในหน้า Manage skills: meter บนการ์ดของ Employee ลดระดับได้อย่างเดียว การเพิ่มระดับใช้ปุ่ม **"Request a higher level"** บน toolbar → เปิด panel เลือกได้หลาย skill (ติ๊ก + เลือกระดับเป้าหมาย) แล้วกด Send → ระดับคงเดิมจนกว่าจะอนุมัติ การ์ดแสดงป้าย "Expert requested" + meter ลายขีด และยกเลิกคำขอได้ใน panel เดียวกัน
- Team Lead เห็นคำขอของทีมตัวเอง (Manager เห็นทุกคน) ได้ 3 ที่: กระดิ่ง, หน้า Manage skills ของคนนั้น (panel ด้านบนรายการ ติ๊กหลายอันแล้ว Approve / Decline พร้อมกันได้) และ "Skill level requests" ในหน้า Team Assignments
- อนุมัติ → ระดับเปลี่ยนทันทีทุกหน้า (รวม match score) และ Employee ได้แจ้งเตือน; ปฏิเสธ → ระดับคงเดิม และ Employee ได้แจ้งเตือน
- มีคำขอที่รออยู่ได้ 1 อันต่อ skill (ส่งใหม่จะแทนอันเดิม)
- สถานะ: `Pending` → `Approved` / `Declined` (ยกเลิกโดยผู้ขอ = ลบคำขอ)

### Auto-matching (การจับคู่อัตโนมัติ)
คะแนนเต็ม 100 (ปัดสูงสุดที่ 98) คำนวณใน `src/features/staffing/utils/get-match.ts`:

| ปัจจัย              | น้ำหนัก                                                         |
| ------------------- | -------------------------------------------------------------- |
| Skill ตรง           | `จำนวน skill ที่ตรง / required skills × 60`                      |
| ความว่าง            | `max(0, 20 − 8 × จำนวนโปรเจกต์ที่ทำอยู่)` → 0 โปรเจกต์ = 20, 1 = 12, 2 = 4, 3+ = 0 |
| ประสบการณ์          | `min(ปี, 10)` (สูงสุด 10)                                      |
| ตำแหน่งตรง          | +10 ถ้าตำแหน่งพนักงานตรงกับ primary role ของโปรเจกต์              |

แต่ละผู้สมัครต้องแสดง **เหตุผล** ประกอบคะแนน: skill ที่ตรง (x จาก y), จำนวนโปรเจกต์ที่ทำอยู่ ("Free for new work" / "On 2 projects"), และไฮไลต์ "Best match" ที่อันดับ 1

### งานที่ทำอยู่ (แทน workload %)
- ไม่ใช้ % — แสดงเป็น **รายชื่อโปรเจกต์ที่คนนั้นรับอยู่ตอนนี้** ทุกที่ (การ์ดผู้สมัคร, Talent, Profile, Team Assignments)
- คนที่ไม่มีโปรเจกต์แสดง "Free for new work"
- โปรเจกต์ที่ Completed แล้วย้ายไปอยู่ใน **Project history** ของ profile พร้อมวันที่เข้าร่วมและวันที่จบ

---

## 5. เมื่อ Team Lead มอบงาน — แต่ละหน้าจอแสดงอะไร

### 5.1 Team Lead (ผู้มอบงาน)
| หน้าจอ                    | สิ่งที่แสดง                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| **Project detail**        | การ์ดผู้สมัครเปลี่ยนเป็น *Awaiting response* • Decision summary แสดง `Accepted x of teamSize` และรูปทีม • ปุ่ม **End project** |
| **Team Assignments**      | คนในทีม (รวมตัวเอง) แต่ละคนทำโปรเจกต์อะไรอยู่ และมีคำเชิญรอตอบกี่อัน |
| **Project Requirements**  | สถานะโปรเจกต์ในรายการ (`Matching` → `Staffed` เมื่อทุกคนตอบรับครบ)                              |
| **Dashboard**             | "Pending assignments" เพิ่มขึ้น • โปรเจกต์ที่ยังไม่ครบคนอยู่ใน "Projects needing attention"        |
| **แจ้งเตือน (กระดิ่ง)**     | เมื่อพนักงาน Accept / Decline                                                                 |

### 5.2 Employee (ผู้ได้รับงาน)
| หน้าจอ               | สิ่งที่แสดง                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| **แจ้งเตือน (กระดิ่ง)** | จุดแดงบนกระดิ่ง + ข้อความ "คุณได้รับคำเชิญเข้าโปรเจกต์ X"                                              |
| **My Assignments**   | โปรเจกต์ที่รับอยู่ตอนนี้ + การ์ดคำเชิญใหม่ (ป้าย *New invitation*): ชื่อโปรเจกต์/ลูกค้า/ตำแหน่ง • ข้อความจาก Lead • ขนาดทีม • skills ที่ต้องการ • **"You’re currently on"** (โปรเจกต์ที่ทำอยู่) • ปุ่ม **Accept assignment / Decline** |
|                      | การ์ดสรุปด้านบน: "Awaiting response" เพิ่มขึ้น                                                        |
| **หลัง Accept**        | การ์ดเปลี่ยนเป็น *Accepted* • โปรเจกต์ขึ้นใน "Current projects" ทันที (ทั้ง My Assignments, My Profile, Team Assignments) |
| **เมื่อ Lead จบโปรเจกต์** | แจ้งเตือน "X has ended and was added to your history" • โปรเจกต์ย้ายไป Project history ใน My Profile |
| **หลัง Decline**       | การ์ดเปลี่ยนเป็น *Declined* • เปลี่ยนคำตอบได้ ("Change response") จนกว่าโปรเจกต์จะจบ        |

### 5.3 Manager (หัวหน้าสายงานของพนักงาน)
| หน้าจอ                 | สิ่งที่แสดง                                                                |
| ---------------------- | ------------------------------------------------------------------------- |
| **แจ้งเตือน (กระดิ่ง)**  | "ลูกทีม X ถูกเชิญเข้าโปรเจกต์ Y" และเมื่อตอบรับ/ปฏิเสธ                         |
| **Dashboard**          | Pending assignments, Free for new work, Recently completed                  |
| **Talent / Employee profile** | Current projects และ Project history ของพนักงานคนนั้นอัปเดต          |

---

## 6. หน้าจอทั้งหมด

| หน้า                 | Route                 | Role ที่เข้าได้       | หน้าที่                                                  |
| -------------------- | --------------------- | ------------------- | ------------------------------------------------------- |
| Dashboard            | `/dashboard`          | Manager, Team Lead  | ภาพรวม: จำนวนคน, คนว่าง, skill coverage, โปรเจกต์ที่ต้องดูแล, โปรเจกต์ที่จบล่าสุด |
| Talent Profiles      | `/talent`             | Manager, Team Lead  | ค้นหาพนักงานตามชื่อ/ตำแหน่ง/skill ดูสรุปแบบ side panel       |
| Add Employee         | `/talent/new`         | Manager, Team Lead (เพิ่มได้แค่ Employee) | สร้าง profile (ชื่อ, นามสกุล, อีเมล @sirisoft.co.th, Employee ID, Employment, ตำแหน่ง, Access role, ระดับ, ประสบการณ์, Team Lead, development goal) แล้วไปหน้า Manage skills ต่อ |
| Employee Profile     | `/talent/[id]`        | Manager, Team Lead  | skill + ระดับ, โปรเจกต์ที่ทำอยู่, Project history, development goal |
| Edit Profile         | `/talent/[id]/edit`   | Manager (ทุกคน, ทุกช่อง) / ทุก role (ของตัวเอง: ชื่อ, ประสบการณ์, goal — ตำแหน่ง/Access role/ระดับ/Team Lead/อีเมล Manager เป็นคนตั้ง) | แก้ profile, ยืนยันก่อนทิ้งการแก้ไข |
| Manage Skills        | `/talent/[id]/skills` | ทุก role (ของตัวเอง) / Lead, Manager (ของคนอื่น) | เพิ่ม/ลบ skill, ตั้งระดับ, ตั้งเป็น development goal |
| Resume               | `/talent/[id]/resume` | เหมือน Employee Profile | เรซูเม่จาก `GET /users/{id}/resume` ดาวน์โหลดเป็น PDF ผ่านหน้าต่างพิมพ์ของเบราว์เซอร์ (A4) |
| Project Requirements | `/projects`           | Manager, Team Lead  | สร้างโปรเจกต์ (2 ขั้น: details, skills & team — ไม่มีวันที่) และดูรายการ |
| Edit Project         | `/projects/[id]/edit` | Manager, Team Lead  | แก้รายละเอียดและ skill (ไม่ได้เมื่อ Completed) |
| Project Detail       | `/projects/[id]`      | ทุก role (Employee ไม่เห็นคนแนะนำ) | รายละเอียดโปรเจกต์, skill ที่ทีมครอบคลุม/ยังขาด, คนแนะนำ, Shortlist → Confirm → Finalize, **End project** (Lead/Manager) |
| Project Documents    | `/projects/[id]/documents` | ทุก role (Lead, Manager เพิ่ม/แก้/ลบ) | เอกสารแนบของโปรเจกต์: โฟลเดอร์ (สร้าง/เปลี่ยนชื่อ/ลบพร้อมของข้างใน, ซ้อนได้, breadcrumb), ค้นหาทุกโฟลเดอร์, กรองประเภท, อัปโหลด (ลากวางได้), เปิด, ดาวน์โหลด, แก้ชื่อ/ประเภท/ย้ายโฟลเดอร์, ลบ |
| Smart Matching       | `/matching`           | Manager, Team Lead  | จัดอันดับผู้สมัครพร้อมเหตุผล, เพิ่มเข้า shortlist             |
| Team Assignments     | `/assignments`        | Manager (ทุกคน), Team Lead (ทีมตัวเองรวมตัวเอง) | ใครทำโปรเจกต์อะไรอยู่ตอนนี้, ใครว่าง, คำเชิญที่รอตอบ |
| My Profile           | `/my-profile`         | Employee            | profile ของตัวเอง + Project history                      |
| My Assignments       | `/my-assignments`     | Employee, Team Lead | โปรเจกต์ที่รับอยู่, คำเชิญ, Accept/Decline                  |

---

## 7. Non-functional requirements
- รองรับ desktop, tablet และมือถือ (ดีไซน์มี breakpoint 1100 / 800 / 600px)
- ต้อง login ก่อนใช้งาน และแต่ละ role เห็นเฉพาะเมนู/ข้อมูลตามสิทธิ์ในข้อ 2 (ต้องบังคับที่ฝั่ง server ด้วย ไม่ใช่แค่ซ่อนเมนู)
- ข้อมูล profile, skill, โปรเจกต์ และ assignment ต้องเก็บถาวรใน database
- ทุกการเปลี่ยนสถานะ assignment ต้องบันทึกว่าใครทำ เมื่อไร (audit log)

---

## 8. สถานะปัจจุบันของโค้ด (Gap)

| หัวข้อ                                   | สถานะ                                                        |
| ---------------------------------------- | ------------------------------------------------------------ |
| UI ทุกหน้าในข้อ 6                          | ✅ ทำแล้ว (ตามดีไซน์ Figma)                                     |
| Auto-matching + เหตุผล                    | ✅ ทำแล้ว (`get-match.ts`)                                     |
| Shortlist / Confirm ใน Project detail | ✅ ทำแล้ว (เก็บใน memory จนกว่าจะ Finalize) |
| Team Assignments (ใครทำอะไรอยู่)             | ✅ ทำแล้ว                                                     |
| End project + Project history | ✅ `POST /projects/{id}/end` (`projects-store`), `historyOf` ใน assignments-store |
| Accept / Decline ใน My Assignments | ✅ `PUT /assignments/{id}` เปลี่ยนคำตอบได้จนกว่าโปรเจกต์จะจบ |
| ปุ่ม Finalize ส่งคำเชิญถึงพนักงานจริง | ✅ `POST /projects/{id}/assignments` ส่งทุกคนใน request เดียว |
| ระบบแจ้งเตือน (กระดิ่ง) | ✅ สร้างจาก assignments ย้อนหลัง 14 วัน แยกตาม role (สถานะอ่านอยู่ใน memory, ยังไม่มี push/email) |
| คำขอเพิ่มระดับ skill (Employee → Team Lead) | ✅ เรียก API จริง `/skill-requests` (GET/POST/PUT/DELETE) ผ่าน `features/employees/actions/skill-requests.ts` → `src/stores/skill-requests-store.tsx` — อนุมัติแล้ว backend อัปเดต proficiency ใน skill matrix ให้ |
| Skill: แก้ระดับ/เพิ่ม/ลบ/verify แล้วบันทึกจริง   | ✅ ดึง skill ของแต่ละคนจาก `GET /skillmatrix/user/{id}` (`get-skill-profiles.ts`) และเพิ่ม skill ผ่าน `POST /skillmatrix` (`actions/add-skill.ts`) — แก้ระดับ/verify/development goal/ลบ ยังอยู่ใน memory (`skills-store`) |
| เพิ่ม / แก้ไข profile พนักงาน                | ✅ เพิ่มพนักงานเรียก API จริง `POST /users/` (`features/employees/actions/create-user.ts`, Manager ตั้ง temporary password) แล้วเก็บใน `employees-store` ต่อ; dropdown ในฟอร์มดึงจาก `/dropdowns/*`; รายชื่อพนักงานดึงจาก `GET /users/` (`get-employees.ts`); แก้ไข profile เรียก `PUT /users/{id}` (`actions/update-user.ts`, คนที่แก้ของตัวเองเปลี่ยนได้เฉพาะช่องที่อนุญาต) — ปิดใช้งานพนักงานยังไม่ทำ |
| แยกเมนู/สิทธิ์ตาม role                     | ✅ role มาจาก `role_id` ของ account ที่ login (1 Employee, 2 Team Leader, 3 Manager → `ROLE_BY_ID`) — ไม่มีตัวสลับ role (Demo) แล้ว |
| Login / Authentication                   | ✅ เรียก API จริง `POST {API_BASE_URL}/users/login` (`features/auth/api/authenticate.ts`) → เก็บ access token ใน cookie httpOnly `tm_access_token` + session cookie ที่เซ็น HMAC (หมดอายุตาม `expires_in`), `src/proxy.ts` กันทุกหน้า, Log out ลบทั้งสอง cookie — role map จาก `role_id` ที่ `ROLE_BY_ID` (`src/config/auth.ts`) |
| Backend + Database | ✅ Projects และ Assignments ใช้ API จริงแล้ว (`/projects`, `/assignments`) รวมแก้ไข/ลบโปรเจกต์; shortlist และสถานะอ่านแจ้งเตือนยังอยู่ใน memory |
| เอกสารแนบของโปรเจกต์ (เพิ่ม/ดู/แก้/ลบ) | ✅ API จริง (`/projects/{id}/documents`, `/documents/{id}`, `/folders/{id}`) ไฟล์อยู่ใน Supabase Storage — UI ในหน้า `/projects/[id]/documents` (Lead/Manager จัดการได้, ทุกคนเปิดดูได้, ไฟล์ ≤ 50 MB ตรงกับ bucket, เปิดดูในหน้าได้: PDF/รูป/วิดีโอ/เสียง/ข้อความ ด้วยเบราว์เซอร์, Word .docx ด้วย `docx-preview`, Excel/CSV ด้วย SheetJS `xlsx`) |
| Current projects หลัง Accept               | ✅ ทำแล้ว คำนวณจาก assignment ที่ Accepted (`activeProjectsOf`)    |
| Project status เปลี่ยนเป็น Staffed อัตโนมัติ | ✅ server เป็นคนคำนวณ |

---

## 9. คำถามที่ยังต้องตัดสินใจ
1. Manager ต้อง **อนุมัติ** ก่อนคำเชิญถึงพนักงานหรือไม่ หรือแค่รับแจ้งเตือน (ตอนนี้เขียนไว้ว่า *แค่รับแจ้ง*)
2. พนักงาน **ปฏิเสธได้เสมอ** หรือบางงานเป็นการมอบหมายบังคับ
3. Team Lead จัดคนได้ **เฉพาะในทีมตัวเอง** หรือทั้งองค์กร (ตอนนี้ Smart Matching แนะนำทุกคน แต่ Team Assignments แสดงเฉพาะทีม)
4. น้ำหนักของ auto-matching ให้ Lead ปรับเองได้หรือไม่ (ดีไซน์มีปุ่ม "Adjust weighting")
5. ใครเป็นผู้ verify skill — Team Lead อย่างเดียว หรือ Manager ด้วย

### ตัดสินแล้ว
- ไม่ใช้ % (availability / allocation / คำเตือน 85%) — ใช้จำนวนและรายชื่อโปรเจกต์ที่ทำอยู่แทน
- โปรเจกต์ไม่มี Start/End date จบเมื่อ Team Lead หรือ Manager กด End project (ต้องยืนยัน, ย้อนกลับไม่ได้)
- Team Lead เป็นสมาชิกในทีมของตัวเอง (Daniel Kim, `LEAD_ID = 7`) และรับโปรเจกต์ได้เหมือนพนักงาน
- Mock มี Team Lead 2 คน: Daniel Kim (`LEAD_ID = 7`, ทีม Engineering) และ Sophia Bennett (`SOPHIA_ID = 8`, ทีม Product & Mobile: Sofia Patel, Ethan Brooks) และ Manager 1 คน: Olivia Hart (`MANAGER_ID = 9`)
- Manager ไม่รับโปรเจกต์: ไม่อยู่ใน Smart Matching / คนแนะนำ / "Free for new work" (`src/utils/staffable.ts`)
- Employee ได้จาก API เฉพาะ assignment ของตัวเอง จึงเห็นจำนวนคนในทีมแต่ไม่เห็นรายชื่อ
- Employee ใช้หน้า My Assignments หน้าเดียว (คำเชิญ + โปรเจกต์ที่ทำอยู่)
