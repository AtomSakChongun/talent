# Frontend Structure — Feature-based (Bulletproof React)

> **สำหรับ AI / ผู้พัฒนาทุกคน: อ่านไฟล์นี้ให้จบก่อนสร้าง แก้ หรือย้ายไฟล์ใดๆ ใน `src/`**
> ถ้าสิ่งที่จะทำขัดกับกฎในไฟล์นี้ ให้หยุดและถามก่อน อย่าตั้ง convention ใหม่เอง

โปรเจกต์นี้คือ Next.js (App Router) + TypeScript + Tailwind CSS โครงสร้างโค้ดใช้แนวทาง
[Bulletproof React](https://github.com/alan2207/bulletproof-react) โดยแบ่งโค้ดตาม **feature (ฟีเจอร์ทางธุรกิจ)**
ไม่ใช่ตามประเภทไฟล์

---

## 1. โครงสร้างโฟลเดอร์

```
src/
├── app/                # Routing layer ของ Next.js (page, layout, loading, error, route handlers)
├── assets/             # รูป ฟอนต์ ไฟล์ static ที่ import ในโค้ด (ไฟล์ที่เสิร์ฟตรงใส่ /public)
├── components/         # Shared components ที่ใช้ได้ทั้งแอป
│   ├── ui/             #   ชิ้น UI พื้นฐาน: button, input, modal, card ...
│   └── layouts/        #   โครงหน้า: header, sidebar, page-container ...
├── config/             # ค่า config กลาง, env ที่ validate แล้ว, route paths
├── features/           # ⭐ โค้ดเกือบทั้งหมดอยู่ที่นี่ แยกตามฟีเจอร์
│   └── <feature-name>/
│       ├── api/        #   การเรียก API + type ของ request/response ของฟีเจอร์นี้
│       ├── components/ #   components ที่ใช้เฉพาะในฟีเจอร์นี้
│       ├── hooks/      #   hooks ที่ใช้เฉพาะในฟีเจอร์นี้
│       ├── stores/     #   state ของฟีเจอร์นี้
│       ├── types/      #   types ที่ใช้เฉพาะในฟีเจอร์นี้
│       └── utils/      #   ฟังก์ชันช่วยที่ใช้เฉพาะในฟีเจอร์นี้
├── hooks/              # Shared hooks ที่ใช้ได้ทั้งแอป
├── lib/                # ไลบรารีที่ตั้งค่าไว้แล้วเพื่อใช้ทั้งแอป (api client, auth, ...)
├── stores/             # Global state ที่ใช้ได้ทั้งแอป
├── testing/            # test utilities, mocks, fixtures
├── types/              # Shared types ที่ใช้ได้ทั้งแอป
└── utils/              # Shared utility functions
```

- ฟีเจอร์ไม่จำเป็นต้องมีทุกโฟลเดอร์ย่อย **สร้างเฉพาะโฟลเดอร์ที่ใช้จริง**
- โฟลเดอร์ระดับบนที่ยังไม่มีไฟล์ไม่ต้องสร้างไว้ก่อน ให้สร้างตอนมีไฟล์แรก

---

## 2. กฎทิศทางการ import (สำคัญที่สุด)

การ import ต้องไปในทิศทางเดียว:

```
shared (components, hooks, lib, stores, types, utils, config)
        ↓
    features/*
        ↓
      app/
```

| ไฟล์ใน             | import ได้จาก                                    | ห้าม import จาก                 |
| ------------------ | ------------------------------------------------ | ------------------------------- |
| `app/`             | `features/*`, shared ทั้งหมด                     | —                               |
| `features/<a>/`    | ภายใน `features/<a>/` เอง, shared ทั้งหมด        | `app/`, **`features/<b>/` อื่น** |
| shared (`components/`, `lib/`, ...) | shared ด้วยกัน                  | `features/*`, `app/`            |

**ห้ามฟีเจอร์ import ข้ามฟีเจอร์เด็ดขาด** ถ้าสองฟีเจอร์ต้องใช้ร่วมกัน ให้เลือกทางใดทางหนึ่ง:

1. ประกอบทั้งสองฟีเจอร์ในหน้า `app/` (ส่งข้อมูลผ่าน props)
2. ถ้าเป็นของกลางจริงๆ ให้ย้ายไปไว้ใน shared (`components/`, `hooks/`, `types/`, ...)

---

## 3. `app/` = Routing layer เท่านั้น

`src/app/` ใช้สำหรับไฟล์พิเศษของ Next.js (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`,
`not-found.tsx`, `route.ts`) **ไฟล์เหล่านี้ต้องบาง** มีหน้าที่แค่รับ params, ดึงข้อมูลระดับหน้า (ถ้ามี)
และประกอบ components จาก features

```tsx
// ✅ src/app/candidates/[id]/page.tsx
import { getCandidate } from "@/features/candidates/api/get-candidate";
import { CandidateProfile } from "@/features/candidates/components/candidate-profile";

export default async function CandidatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const candidate = await getCandidate(id);
  return <CandidateProfile candidate={candidate} />;
}
```

```tsx
// ❌ อย่าเขียน UI ยาวๆ, logic, หรือ fetch แบบ inline ไว้ใน page.tsx
// ❌ อย่าสร้าง components/, hooks/ ไว้ใต้ app/ — ให้ใส่ใน features/ หรือ shared
```

**ข้อยกเว้นเดียว:** `src/app/provider.tsx` รวม Context Providers ทั้งหมดของแอป (ทั้ง shared stores และ
stores ของ feature) ต้องอยู่ใน `app/` เพราะเป็นชั้นเดียวที่ import จาก features ได้

### Routes ปัจจุบัน

| Route                   | หน้า                    | Feature      |
| ----------------------- | ----------------------- | ------------ |
| `/login`                | Sign in (ไม่มี sidebar) | `auth`       |
| `/`                     | redirect ตาม role       | —            |
| `/dashboard`            | Dashboard               | `dashboard`  |
| `/talent`               | Talent profiles         | `employees`  |
| `/talent/new`           | Add employee (Manager, Team Lead) | `employees`  |
| `/talent/[id]`          | Employee profile        | `employees`  |
| `/talent/[id]/edit`     | Edit profile (Manager: ทุกคน / คนอื่น: ของตัวเอง) | `employees` |
| `/talent/[id]/skills`   | Manage skills           | `employees`  |
| `/talent/[id]/resume`   | Resume (พิมพ์/บันทึกเป็น PDF ด้วย `window.print()`) | `employees`  |
| `/my-profile`           | My profile (Employee)   | `employees`  |
| `/projects`             | Project requirements    | `projects`   |
| `/projects/[id]/edit`   | Edit project (Manager, Team Lead) | `projects`   |
| `/projects/[id]/documents` | Project documents (ทุก role ดู/ดาวน์โหลด, Lead/Manager เพิ่ม/แก้/ลบ) | `projects` |
| `/projects/[id]`        | Project detail + recommendations | `projects` (brief) + `staffing` (coverage, shortlist, recommended) |
| `/matching`             | Smart matching          | `staffing`   |
| `/assignments`          | Team assignments (ใครทำอะไรอยู่) | `staffing` |
| `/my-assignments`       | My assignments (Employee, Team Lead) | `staffing` |

หน้าที่ต้อง login อยู่ใน route group **`src/app/(app)/`** (layout มี sidebar + อ่าน session) ส่วน `/login` อยู่นอก group
การยืนยันตัวตน: `src/proxy.ts` (ตรวจ cookie แบบ optimistic) → `src/lib/session.ts` (อ่าน/สร้าง/ลบ session ฝั่ง server) →
`features/auth/` (Server Action login/logout + ฟอร์ม); โดเมน email บริษัทตั้งที่ `src/config/auth.ts`

path ทั้งหมดอยู่ใน `src/config/paths.ts` — **ห้าม hardcode URL** ใน component

> โปรเจกต์เปิด `cacheComponents` ไว้ใน `next.config.ts` ดังนั้น dynamic route (`[id]`) ต้องมี
> `generateStaticParams` หรือห่อส่วนที่อ่าน params/hook ด้วย `<Suspense>` ไม่เช่นนั้น `npm run build` จะ error

---

## 4. Feature (`src/features/<feature-name>/`)

### ฟีเจอร์คืออะไร
หนึ่งโดเมน/ความสามารถทางธุรกิจ เช่น `auth`, `candidates`, `jobs`, `applications`, `profile`
ตั้งชื่อเป็น **kebab-case พหูพจน์หรือคำนามของโดเมน**

### `api/` — หนึ่งไฟล์ต่อหนึ่ง endpoint
แต่ละไฟล์ประกอบด้วย type ของ input/output และฟังก์ชันที่เรียก API
ใช้ api client กลางจาก `@/lib/` เสมอ (อย่าเรียก `fetch` ดิบกระจายไปทั่ว)

```ts
// src/features/employees/api/get-employee.ts
import { employees } from "@/lib/mock-db";
import type { Employee } from "@/types/models";

export async function getEmployee(id: number): Promise<Employee | undefined> {
  return employees.find((employee) => employee.id === id);
}
```

> ข้อมูลมาจาก backend จริง component/page เรียกผ่านฟังก์ชันใน `features/*/api/` เท่านั้น และแปลง snake_case ในไฟล์ `*-response.ts` ที่เดียว
> ทุกไฟล์ใน `api/` เรียกผ่าน `apiFetch` ใน `src/lib/api-client.ts` (base URL จาก env `API_BASE_URL`, ค่าเริ่มต้น `http://localhost:8000`, แนบ `Authorization: Bearer` จาก cookie ให้อัตโนมัติ)
> ยังไม่ได้ติดตั้งไลบรารี data fetching (เช่น TanStack Query) ถ้าจะเพิ่ม ให้ตกลงกันก่อนแล้วอัปเดตไฟล์นี้

### Types ของ entity หลัก
`Employee`, `Project`, `Assignment`, `UserRole` ใช้หลายฟีเจอร์ จึงอยู่ใน `src/types/models.ts` (shared)
ส่วน type ที่ใช้เฉพาะฟีเจอร์ (เช่น `ManagedSkill`, `Match`, `Invitation`) อยู่ใน `features/<name>/types/`

### State ฝั่ง client
- `src/stores/locale-store.tsx` — ภาษา UI (`en` / `th`) ใช้ `const { t } = useLocale()` แล้ว `t("nav.dashboard")`
  ข้อความทั้งหมดอยู่ใน `src/lib/i18n.ts` (เพิ่ม key ใน `en` แล้วต้องเพิ่มใน `th` ด้วย ไม่งั้น type error);
  ภาษาเก็บใน cookie `tm_locale` อ่านฝั่ง server ด้วย `getLocale()` (`src/lib/locale.ts`) สลับด้วย `LanguageSwitch` (topbar, หน้า login)
  **แปลครบทั้งเว็บแล้ว ห้ามเขียนข้อความ UI ตรงๆ ใน component** — ฝั่ง server (page, `generateMetadata`, server action) ใช้ `const t = await getTranslator()`;
  server action ที่เรียก API ใช้ `runAction(call, "action.xxx")` (`src/utils/run-action.ts`) ซึ่งแปล error ให้เอง;
  วันที่ใช้ `formatDate(date, locale)` (ภาษาไทยเป็นปี พ.ศ.); ข้อมูลจาก backend (ชื่อ skill, ตำแหน่ง, ระดับ Junior/Expert) แสดงตามที่ได้มา ไม่แปล
- `src/stores/role-store.tsx` — role ที่กำลังดู (Manager / Lead / Employee)
- `src/stores/employees-store.tsx` — รายชื่อพนักงาน **แหล่งเดียว** (`employees`, `employeeById`, `createEmployee`, `updateEmployee`)
  ทุกหน้าอ่านคนจาก `useEmployees()` ห้ามรับ `employees` เป็น props จาก server; สิทธิ์แก้ profile ตรวจฝั่ง server ด้วย `features/employees/utils/profile-access.ts`
- `src/stores/skills-store.tsx` — skill ของแต่ละคน (ระดับ, verified, development goal) **แหล่งเดียว**
  หน้า Profile, Manage skills, Talent, Smart Matching และ Project detail อ่านผ่าน `useSkills` / `useSkilledEmployees` (ห้ามสร้างระดับ skill เอง)
- `src/stores/skill-requests-store.tsx` — คำขอเพิ่มระดับ skill ของ Employee ที่รอ Team Lead อนุมัติ (`requestRaise`, `approve`, `decline`, `pendingForReviewer`)
  ใช้ร่วมกันระหว่าง Manage skills, Team Assignments และกระดิ่ง; อนุมัติแล้วอัปเดต `skills-store` ให้เอง
  ข้อมูลเริ่มต้นโหลดใน layout (`getSkillRequests`) และการเรียก API ส่งเข้ามาเป็น prop `actions` จาก `src/app/provider.tsx` (store เป็น shared จึง import server action ของ feature ตรงๆ ไม่ได้)
- `src/stores/projects-store.tsx` — รายการโปรเจกต์ + โปรเจกต์ที่เลือกอยู่ (ใช้ทั้ง `projects` และ `staffing`); สร้าง/แก้/ลบ/End ผ่าน API (prop `actions`) แล้ว `router.refresh()` — สถานะโปรเจกต์มาจาก server ห้ามคำนวณเอง
- `src/stores/assignments-store.tsx` — assignment ที่ Lead ส่งแล้ว (Pending/Accepted/Declined) + การแจ้งเตือนแยกตาม role
  ใช้ร่วมกันระหว่าง Assignment Workflow, My Assignments และกระดิ่งใน topbar (เป็น shared เพราะ layout ใช้ด้วย)
  โปรเจกต์ที่คนหนึ่งทำอยู่ใช้ `activeProjectsOf(id)` และประวัติใช้ `historyOf(id)` จาก store นี้เท่านั้น (ห้ามคำนวณเอง); จบโปรเจกต์ด้วย `endProject(id)` ของ `projects-store`; Employee ได้เฉพาะ assignment ของตัวเอง จำนวนคนในทีมให้ใช้ `project.acceptedCount`
- `src/features/projects/hooks/use-project-documents.ts` — เอกสารแนบของโปรเจกต์ โหลดจาก `GET /projects/{id}/documents` ในหน้า แล้วแก้ผ่าน server actions (`actions/documents.ts`); อัปโหลด 3 ขั้น: ขอ signed URL → browser `PUT` ไฟล์ตรงไป Supabase Storage (`utils/put-file.ts`, ไม่ผ่าน Next) → `POST /documents/{id}/complete`; เปิด/ดาวน์โหลดด้วย signed URL ที่ขอใหม่ทุกครั้ง (หมดอายุ 5 นาที) (โฟลเดอร์ซ้อนกันได้ + อัปโหลด/เปิด/ดาวน์โหลด/แก้ชื่อ-ประเภท/ย้ายโฟลเดอร์/ลบ; logic ต้นไม้โฟลเดอร์อยู่ใน `utils/folder-tree.ts`); เปิดดูไฟล์ด้วย `DocumentViewer` (`<dialog>`) ซึ่ง lazy-load `docx-preview` (Word) และ `xlsx` (SheetJS จาก cdn.sheetjs.com เพราะเวอร์ชันบน npm เก่าและมีช่องโหว่) แสดงในหน้า `/projects/[id]/documents` (ปุ่ม Documents ในหน้า Project detail)
- `src/features/staffing/stores/shortlist-store.tsx` — shortlist แยกตามโปรเจกต์ (สถานะ Shortlisted/Confirmed ยังอยู่ฝั่ง Lead จนกว่าจะกด Finalize)

ทั้งหมดเป็น React Context; projects/assignments/skills/คำขอ โหลดจาก API ใน layout ส่วน shortlist และสถานะอ่านแจ้งเตือนอยู่ใน memory (หายเมื่อ reload) — `AppProvider` มี `key` ต่อการ login จึงเริ่มใหม่ทุกครั้ง

> Next เก็บหน้าที่เคยเปิดไว้ใน DOM: id ในฟอร์มต้องไม่ซ้ำ (ใช้ `useId`) และ reset ฟอร์มหลังบันทึกด้วย `key`

### Test
`npm test` ใช้ test runner ของ Node (ไม่มี library เพิ่ม); ไฟล์ `*.test.ts` อยู่ใน feature และ `src/testing/register.mjs` แก้ alias `@/`

### การ import ภายในฟีเจอร์
- ภายในฟีเจอร์เดียวกัน ใช้ relative path ได้ (`../types`)
- จากนอกฟีเจอร์ ใช้ alias `@/` และ **import ตรงไปที่ไฟล์**
  เช่น `@/features/candidates/components/candidate-profile`
- **ไม่ใช้ barrel file** (`index.ts` ที่ re-export ทุกอย่าง) เพื่อให้ tree-shaking ทำงานได้ดีและแยก server/client code ได้ชัด

---

## 5. Server Components vs Client Components

- ทุก component เป็น **Server Component โดยค่าเริ่มต้น**
- ใส่ `"use client"` เฉพาะ component ที่ต้องใช้ state, effect, event handler หรือ browser API
- ดัน `"use client"` ลงไปที่ component ใบล่างสุดที่ทำได้ อย่าใส่ที่ระดับหน้าหรือ layout ทั้งก้อน
- ห้าม import โค้ดที่ใช้ secret/server-only (เช่น env ฝั่ง server) เข้าไปใน client component

---

## 6. Naming conventions

| สิ่งที่ตั้งชื่อ                 | รูปแบบ               | ตัวอย่าง                           |
| ------------------------------- | -------------------- | ---------------------------------- |
| โฟลเดอร์และไฟล์ทั้งหมด          | `kebab-case`         | `candidate-card.tsx`, `use-debounce.ts` |
| React component                 | `PascalCase`         | `export function CandidateCard()`  |
| hook                            | `camelCase` ขึ้นต้น `use` | `useDebounce`                  |
| ฟังก์ชัน / ตัวแปร               | `camelCase`          | `getCandidate`, `formatDate`       |
| type / interface                | `PascalCase`         | `Candidate`, `CreateJobInput`      |
| ค่าคงที่ระดับ module            | `UPPER_SNAKE_CASE`   | `MAX_UPLOAD_SIZE`                  |

- ใช้ **named export** สำหรับ components/functions ทั่วไป
  (`export default` ใช้เฉพาะไฟล์พิเศษของ Next.js ใน `app/` ที่บังคับไว้)
- หนึ่งไฟล์ หนึ่ง component หลัก

---

## 7. Styling

- UI ปัจจุบันพอร์ตมาจากดีไซน์ Figma Make (TalentMatch) ใช้ **semantic CSS classes** ที่อยู่ใน
  `src/app/globals.css` (เช่น `.card`, `.button.primary`, `.tag`, `.page-header`) พร้อม design tokens
  เป็น CSS variables ใน `:root` (`--ink`, `--neon`, `--green`, `--muted`, `--line`, ...)
- **Palette อิงจาก dime.co.th:** ink `#111` + ขาว + neon `#5df591`
  - `--neon` ใช้เป็น "พื้นหลังไฮไลต์" ใต้ตัวอักษรสีเข้มเท่านั้น (ปุ่มหลัก, เมนูที่เลือก, Best match) **ห้ามใช้เป็นสีตัวอักษรบนพื้นขาว** (contrast 1.4:1)
  - **neon ใช้แค่ 3 ที่:** ปุ่มหลัก 1 ปุ่มต่อหน้าจอ (ปุ่มอื่นใช้ `secondary`), เมนูที่เลือกอยู่ และป้าย Best match
    สถานะอื่น (หน้า pagination, badge, ป้าย You, option ที่เลือก) ใช้สีดำ/สีกลาง
  - **focus ใช้ ring เดียวทั้งแอป** (`:focus-visible` = เส้นดำ 2px, บน sidebar เป็น neon) ห้ามใส่ `outline: 0` โดยไม่มีตัวแทน
    ช่องที่อยู่ใน wrapper ให้ใช้ `:focus-within` ที่ wrapper; ห้ามใช้ `opacity` แสดงสถานะของข้อความ (contrast จะตก)
  - ตัวอักษร/ไอคอนสีเขียวใช้ `--green` (`#007a34`, ผ่าน 4.5:1) และห้ามเพิ่ม hex ใหม่นอก `:root`
- **หน้าหรือ component ใหม่ให้ใช้ class/token ที่มีอยู่ก่อน** เพื่อให้หน้าตาเข้ากับดีไซน์
  ถ้าต้องเพิ่ม style ใหม่ ใช้ Tailwind utility ได้ แต่สีต้องอ้าง token เช่น `text-(--green)` อย่าใส่ hex ใหม่
- ฟอนต์ Noto Sans (+ Noto Sans Thai สำหรับตัวอักษรไทย) โหลดผ่าน `next/font` ใน `src/app/layout.tsx` (อย่าใช้ `@import url(...)`)
- ถ้า markup ซ้ำกันหลายที่ ให้แยกเป็น component ใน `components/ui/` แทนการ copy
- **ขนาดตัวอักษรใช้ token เท่านั้น** ห้ามเขียน px ใหม่ (ยกเว้นหัวข้อใหญ่/ตัวเลข KPI ที่มีอยู่แล้ว)
  `--text-micro` 11 (ป้าย/status) · `--text-caption` 12 · `--text-small` 13 · `--text-body` 14 (ค่าเริ่มต้นของ body) ·
  `--text-emphasis` 15 · `--text-title-sm` 16 · `--text-title` 17 — บนมือถือ input/select เป็น 16px กัน iOS zoom
- **รายการที่ให้เลือก (ตาราง/list) ต้องมี pagination:** ใช้ `usePagination` (`src/hooks/use-pagination.ts`) + `Pagination` (`components/ui/pagination.tsx`)
  ค่าเริ่มต้น 5 ต่อหน้า เลือกได้ 5/10/20; ถ้าแสดงอันดับ ให้ใช้ `pager.offset + index + 1` เพื่อให้เลขอันดับต่อเนื่องข้ามหน้า
- **Dropdown ใช้ `Select` (`components/ui/select.tsx`) เท่านั้น** ห้ามใช้ `<select>` ตรงๆ เพราะ popup ของ OS ตกแต่งไม่ได้
  ส่งชื่อผ่าน `labelledBy` (id ของ label ที่มองเห็น) หรือ `label` (ซ่อนไว้สำหรับ screen reader) และอย่าห่อด้วย `<label>`
  variant: `select-dark` (sidebar), `select-bare` (หัวข้อ), `select-compact` (ในการ์ด)
  ถ้ารายการยาวและควรพิมพ์ค้นหาได้ ใช้ `Combobox` (`components/ui/combobox.tsx`) แทน — พิมพ์เพื่อกรอง แต่เลือกได้เฉพาะค่าในรายการ (เช่น Job position)
  ช่อง skill ในฟอร์มโปรเจกต์ใช้ `SkillNameInput` (`features/projects/components/skill-name-input.tsx`) เพราะพิมพ์ skill ที่ยังไม่มีในรายการได้
- **ห้ามมีปุ่มที่กดแล้วไม่เกิดอะไร** ถ้าฟีเจอร์ยังไม่ได้ทำ ให้ใช้ `SoonButton` (`components/ui/soon-button.tsx`) ซึ่งแสดงป้าย "Soon"
  และตัวเลข/badge ต้องคำนวณจากข้อมูลจริง ห้ามเขียนตัวเลขตายตัว

---

## 8. Checklist ก่อนเขียนโค้ด (AI ต้องทำทุกครั้ง)

1. ✅ อ่านไฟล์นี้แล้ว และอ่าน `AGENTS.md` (Next.js เวอร์ชันนี้มี breaking changes ให้ดู docs ใน `node_modules/next/dist/docs/`)
2. ✅ งานนี้อยู่ฟีเจอร์ไหน? ถ้ามีฟีเจอร์อยู่แล้ว ให้ใส่ในนั้น ถ้ายังไม่มี ให้สร้าง `src/features/<feature-name>/`
3. ✅ โค้ดที่จะเขียนใช้แค่ฟีเจอร์เดียว → ใส่ใน feature / ใช้หลายฟีเจอร์ → ใส่ใน shared
4. ✅ ไม่มีการ import ข้ามฟีเจอร์ และ shared ไม่ import จาก features
5. ✅ `page.tsx` / `layout.tsx` บาง แค่ประกอบ components
6. ✅ ชื่อไฟล์เป็น kebab-case และใช้ named export
7. ✅ ไม่มี `"use client"` ที่ไม่จำเป็น
8. ✅ รัน `npm run lint` และ `npm run build` ผ่าน

---

## 9. ตัวอย่างการวางไฟล์

ฟีเจอร์ที่มีอยู่ตอนนี้: `dashboard`, `employees`, `projects`, `staffing` (matching + assignments + my-assignments)

| ต้องการสร้าง                                  | วางไว้ที่                                                  |
| --------------------------------------------- | ---------------------------------------------------------- |
| UI พื้นฐานใช้ทั้งแอป (Icon, Avatar, Tag ...)   | `src/components/ui/<name>.tsx`                             |
| Sidebar / Topbar / App shell                  | `src/components/layouts/`                                  |
| การ์ดในหน้า profile พนักงาน                     | `src/features/employees/components/`                       |
| ฟังก์ชันดึงข้อมูลโปรเจกต์                         | `src/features/projects/api/get-projects.ts`                |
| อัลกอริทึมคำนวณ match score                      | `src/features/staffing/utils/get-match.ts`                 |
| type `Employee` / `Project`                   | `src/types/models.ts`                                      |
| hook `useDebounce` ใช้หลายที่                   | `src/hooks/use-debounce.ts`                                |
| ฟังก์ชัน `formatDate` ใช้หลายที่               | `src/utils/format-date.ts`                                 |
| ข้อมูล mock                                    | `src/lib/mock-db.ts`                                       |
| route path                                    | `src/config/paths.ts`                                      |
| ฟีเจอร์ใหม่ เช่น auth                           | `src/features/auth/` + หน้าใน `src/app/login/page.tsx`     |

---

## อ้างอิง
- Bulletproof React — Project Structure: https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md
- Next.js docs ที่ตรงกับเวอร์ชันในโปรเจกต์: `node_modules/next/dist/docs/`
