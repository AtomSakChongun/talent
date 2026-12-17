# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Team Lead**: staffs incoming projects for their team. Defines requirements, reviews ranked candidates, confirms people and sends assignment requests.
- **Manager**: sees the whole organization, manages employee records, and is notified when their reports are invited to projects.
- **Employee**: keeps their own profile and skills current, and accepts or declines project invitations.

## Product Purpose

TalentMatch is an internal skills directory and staffing tool. When a new project arrives, it ranks every employee against the project's required skills, how many projects they are already on, and experience, so a lead can staff the team in minutes instead of asking around. Success means the right people are on each project, leads can see at a glance who is working on what, and every person keeps a record of the projects they have completed.

## Positioning

Matching is evidence-based, not a black box: every recommendation shows its reasons (which required skills match, which projects the person is already on) next to the score.

## Operating Context

- Flow: project created → Smart Matching ranks candidates → lead shortlists → confirms → finalizes → employee accepts or declines → project becomes Staffed when enough people accept → a lead ends the project, which moves it into every member's history (`docs/REQUIREMENTS.md` §4).
- Projects have no planned start or end date; they run until a Team Lead or Manager ends them.
- Match score: required-skill coverage ×60, up to 20 for being on few projects (20 − 8 per current project), experience up to 10, +10 for a matching primary role, capped at 98 (`src/features/staffing/utils/get-match.ts`).
- Workload is shown as the list of projects someone is on right now, never as a percentage.
- A Team Lead is also a member of their own team and can be assigned to projects.

## Capabilities and Constraints

- Next.js App Router, feature-based structure (`docs/FRONTEND_STRUCTURE.md`); no backend yet, all data from `src/lib/mock-db.ts` and in-memory client stores that reset on reload.
- Sign-in is mocked: work email on the company domain (`src/config/auth.ts`) plus a shared demo password, with a signed httpOnly session cookie. The role comes from the account; a "Demo · view as" switcher can preview other roles.
- Open decisions (`docs/REQUIREMENTS.md` §9): whether a Manager must approve before an invitation reaches the employee; whether employees can always decline; whether leads staff only within their own team; whether leads can adjust matching weights; who verifies skills.

## Brand Commitments

- TalentMatch is Sirisoft Public Company Limited's internal tool. The Sirisoft logo (`src/assets/brand/sirisoft-logo.png`, white wordmark) appears only on dark surfaces; the S mark is the favicon (`src/app/icon.png`).
- Sign-in is limited to @sirisoft.co.th work emails (`src/config/auth.ts`).

## Evidence on Hand

- All people, projects and invitations are mock data. Never present them as real customers or real results.
- Completed projects and their members in the mock data are illustrative history; skill proficiency scores on profiles are also illustrative.

## Product Principles

1. Show the reason behind every recommendation, never a bare score.
2. Show who is working on what before every new commitment.
3. A control that looks usable must work; unbuilt actions are labelled as coming soon.
4. Every role sees the same facts. A change made on one screen shows up on every other screen.
