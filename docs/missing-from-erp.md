# What the HR site still misses from the old ERP

Checked on 31 December 2026, by comparing the code of the ERP's HR pages with this repo, including work that was not committed yet. The pages were not compared in the browser.

**Goal:** when parts A and B are done, HR no longer needs the old HR pages, and they can be removed from the ERP.

## Before you start

- Follow `rule.md` and `AGENTS.md` (read the Next.js guide in `node_modules/next/dist/docs/` before writing code).
- Run `git status` first. Don't undo unfinished work of someone else, and don't commit it with your own changes.
- The ERP code is in `D:\laragon\www\s_cool_crm`. Read it, don't change it. Paths that start with `ERP:` are in that repo.
- All addresses below already exist and start with `/api`, as in `lib/crm-api.ts`. B4 needs a new backend version, see there.
- The ERP pages are only a reference for *what* they do. The look follows `rule.md`.
- Do one item at a time, in this order, and stop after each one so that the user can test it.
- For each new page: add it to `components/layout/navigation.ts` with the permission below, guard it with `PermissionGuard`, and update the counts in `scripts/check-navigation.mjs` if they change.
- Before you say an item is done: `npm run check`, `npm run lint` and `npm run build`.

## Overview

| # | Missing | Size | Why it matters |
|---|---|---|---|
| **A1** (done) | Leave Assignments page | Large | Without an assignment, staff can't request leave and a balance can't be imported |
| **A2** (done) | Branch Employees page | Medium | Branch managers mark technicians and QC people here |
| **A3** (done) | Attendance Dashboard page | Large | Who is present, absent or off today |
| **B1** (done) | Scheduled assessments: list and cancel | Medium | HR can schedule one here, but can't see or stop it afterwards |
| **B2** | Import employees (CSV) | Medium | Adding many employees at once |
| **B3** | Export candidates and assessments | Small | |
| **B4** | Attach a document to warnings, resignations and terminations | Small | The backend is ready, see there |
| **B5** | Print a quiz | Medium | Paper tests |
| **B6** | Send an attendance report by Telegram | Medium | |
| **B7** | Announcement: button and title on the app's home screen | Small | |
| **B8** | Candidate's Telegram link | Small | Telegram invitations fail for candidates who are not linked |
| **B9** | Bell with alerts for HR | Medium | HR sees new requests without opening the home page |
| **C** | Small differences and texts | Small | |
| **D** | Answers of the user | | Decided on 31 December 2026 |

---

## A. Missing pages

### A1. Leave Assignments

**Done on 31 December 2026**: `app/(shell)/leave/assignments/`.

Gives employees a leave policy: "Dara has the Annual Leave policy". The ERP calls it "Leave Allocations".

- **ERP:** `resources/js/src/pages/HR/LeaveAllocation/`, `app/Http/Controllers/HR/EmployeeLeaveAllocationController.php`
- **Menu:** Leave, after Balances. Suggested address: `/leave/assignments`
- **Permission:** `manage_leave_allocations`

| Address | Use |
|---|---|
| `GET /hr/leave-allocations` | The whole list, not in pages. Each row has `employee` (with `line_manager`), `leave_policy` (with `leave_type` name and color), `approver`, `effective_date`, `expiration_date`, `is_active`, `top_management_threshold` |
| `POST /hr/leave-allocations` | One policy for many people: `employee_ids[]`, `leave_policy_id`, `effective_date`, and optional `expiration_date`, `is_active`, `approved_by` (employee id), `top_management_threshold`. Answers `assigned_count` and `skipped_count` |
| `PUT /hr/leave-allocations/{id}` | The same fields without `employee_ids` and `leave_policy_id` |
| `DELETE /hr/leave-allocations/{id}` | |

**List:** employee, policy with its color, start date, approver, status, edit and delete. Search by employee or policy. Without a chosen approver, show the manager's name with "Manager" under it.

**Form for new ones:** choose employees one by one, or add a whole branch, a whole department or everyone; then policy, dates, approver, long leave limit and active.

**Rules to know:**
- The person and the policy can't be changed later, so the edit form shows them as text.
- Someone who already has the same active policy is skipped. Show both counts after saving.
- **Assigning a policy also creates a balance for the current year** with the full days of the policy, if the person has none for that leave type. HR has decided that all leave starts at zero on 1 January 2027 and that HR sets the balances. Say this clearly in the form, so nobody gets days by accident.
- Only "active" decides whether someone can request leave. The CRM saves the start and end date but does not check them, so don't write that leave stops on the end date.
- Approver: the chosen person, otherwise the employee's manager. Leave longer than the limit goes to the manager of that approver. The limit is the one here, otherwise the one of the policy.

**Done when:** HR can give a policy to a whole branch, see how many were assigned and skipped, change the approver of one person, and make an assignment inactive.

### A2. Branch Employees

**Done on 31 December 2026**: `app/(shell)/employees/branch/`.

A short list with switches, for people who may manage a branch team but may not edit employees.

- **ERP:** `resources/js/src/pages/HR/BranchEmployees/`, `app/Http/Controllers/HR/BranchEmployeeController.php`
- **Menu:** Employee Records, after Employee List. Suggested address: `/employees/branch`
- **Permission:** open with `manage_branch_employees` or `view_employees`. The switches need `manage_branch_employees`; without it, show Yes or No as text.

| Address | Use |
|---|---|
| `GET /hr/branch-employees?branch_id=` | The whole list, not in pages. Without `branch_id`: every branch the user may see. Rows: `ulid`, `full_name`, `employee_id`, `designation`, `department`, `is_technician`, `is_qc_person`, `is_active`, `updated_at`, photo |
| `PUT /hr/branch-employees/{ulid}` | Send only the switch that changed: `is_technician`, `is_qc_person` or `is_active` |

**List:** employee, designation, Technician, QC person, Active, last change. Filters: branch, and role (everyone, technicians, QC people). Search by name, ID or designation. The ERP also shows the number of technicians and QC people above the list.

**Rules to know:**
- Explain the switches: a technician can be chosen on job cards, a QC person can check finished jobs. The workshop uses both.
- Ask before turning **Active** off: that person can no longer use the employee app or clock in.
- `updateBranchEmployeeAction` in `app/actions/employee-actions.ts` calls this address, also for "Deactivate" in Resignations and Terminations.

### A3. Attendance Dashboard

**Done on 31 December 2026**: `app/(shell)/attendance-dashboard/`. All five parts are built. The four numbers and their lists are always for one day; parts 4 and 5 have their own dates, 3 months at most, because the CRM needs about 20 seconds for a year.

- **ERP:** `resources/js/src/pages/Dashboard/Attendance.tsx` and `Dashboard/Attendance/components/`, `app/Http/Controllers/Attendance/AttendanceDashboardController.php`
- **Menu:** Time & Attendance, first. Suggested address: `/attendance-dashboard`. An address below `/attendance` or `/dashboard` would mark two pages in the menu (`isCurrent`), and `check-navigation.mjs` refuses that.
- **Permission:** `view_attendance`. This is not the same as `view_hr_dashboard`.

| Address | Use |
|---|---|
| `GET /attendance/dashboard-stats?start_date=&end_date=&branch_id=` | All numbers. Without dates: today |
| `GET /attendance/dashboard-stat-drilldown?type=&date=&branch_id=` | The people behind one number, for **one day**. `type`: `present`, `absent`, `day_off`, `holiday`. Present people also have `check_in_time` and `attendance_duration` |
| `POST /attendance/dashboard-send-notification` | `type`, `date`, `branch_id`. Sends that list of names to the main Telegram group. Needs `manage_attendance_policies` |

**What it shows:**
1. Present, absent, day off (with leave) and holiday. Each number opens the list of people, with CSV export and "Send to Telegram".
2. Clock-ins per day, always the last 14 days (`trend`).
3. People present per department (`departments`).
4. Best five lists (`leaderboards`): performance, overtime, early arrival, stayed late, late arrival, left early.
5. When people clock in and out, per weekday and hour (`heatmap_checkin`, `heatmap_checkout`), and statuses per weekday (`status_heatmap`).

The user decided to build 4 and 5 as well.

**Rules to know:**
- Over several days each person counts once: someone who came on one day of the month is "present". In the ERP the list then shows only the first day, so it doesn't match the number. Here, let the user choose the day in the list, or open lists only for one day.
- The Telegram message goes to a real group. Ask for a confirmation first, and don't send it while testing.
- There is no chart package in this repo. Plain bars are enough for parts 2 and 3; ask before you add a package.

---

## B. Functions missing on pages that exist

### B1. Scheduled assessments

**Done on 31 December 2026**: `app/(shell)/talent/assessments/components/scheduled-tab.tsx`.

`invite-dialog.tsx` can already schedule an assessment for later. After that, HR can't find it, see who gets it, or cancel it.

- **ERP:** `resources/js/src/pages/HR/Assessment/components/ScheduledAssessmentTable.tsx` and `ScheduledAssessmentDetailDialog.tsx`
- **Where:** a second tab on `/talent/assessments`

| Address | Use |
|---|---|
| `GET /hr/scheduled-assessments` | In pages. Filters: `search` (quiz title), `status` (`pending`, `processed`, `cancelled`), `quiz_id`, `assessment_type_id`, `employee_id`, `page`, `per_page` (at most 100) |
| `GET /hr/scheduled-assessments/{id}` | The same, with `assigned_employees` |
| `DELETE /hr/scheduled-assessments/{id}` | Cancels it. Only while pending, and only with `manage_assessments` |

Use the number as `{id}`, not the ulid: with a ulid the CRM can find the schedule with number 1 instead.
Without `manage_assessments` the CRM only shows schedules that the person made, or that are for them.

**List:** quiz, type, who gets it (a number of employees, a branch or a department), date and time, status, view people, cancel.

### B2. Import employees

- **ERP:** `resources/js/src/pages/HR/Employee/Index.tsx`, from `handleImportFile`; `app/Services/HR/EmployeeImportService.php`
- **Where:** an Import button on the employee list, for `manage_employees`
- **Address:** `POST /hr/employees/import-chunk` with `rows`: at most 500 at a time. The ERP sends 20 at a time, to show the progress. Answers `imported`, `failed` and `errors` (`row`, `employee_id`, `message`)
- **Columns:** `FullName`, `EmployeeID`, `Email` are required. `Phone`, `Gender`, `Branch`, `Department`, `Designation` are optional
- `leave-balance-import-dialog.tsx` and `lib/parse-csv.ts` already do nearly the same. Reuse them.
- `row` counts within the rows of one request: add the rows that were sent before.
- Say in the window: people who already exist are updated; empty columns, passwords and the active status stay as they are; new people sign in with their login QR code or Telegram until HR sets a password.

### B3. Exports

| What | Address | Where |
|---|---|---|
| Candidates | `GET /hr/candidates/export`, with the filters of the list | Candidates page |
| Assessments | `GET /hr/assessments/export`, with the filters of the list | Assessments page |
| Quiz result of one candidate | `GET /hr/candidate-tests/{id}/export` | Next to each finished quiz in the quiz results window |

All answer with a CSV file. Use the same way as `exportEmployeesAction`. The first two take `columns` (names with commas between them); without it they send the usual ones. For candidates, ask for all columns: the usual ones leave out experience, salary and source. The names are in `export()` of `ERP: app/Http/Controllers/HR/CandidateController.php`.

The candidates list in the ERP can also be filtered by the date of applying (`start_date` and `end_date`, both needed). It is missing here, and useful for the export.

### B4. Document for warnings, resignations and terminations

These forms can only show a file that was added in the ERP (`type: "link"` in `records.ts`). Once the ERP pages are gone, nobody can attach one.

- **The backend is ready** in the ERP branch `feat/hr-moved-notice`. It needs `php artisan migrate`. Release it before this change: the live CRM still refuses a file here.
- `POST` and `PUT` on `/hr/warnings`, `/hr/resignations` and `/hr/terminations` now take `document` as a file, the same way as promotions: PDF, JPG, PNG or WebP, at most 10 MB. A `PUT` with a file must be a `POST` with `_method=PUT`, which `saveRecordAction` already does.
- **Here:** change the three fields (one is in `exitFields`, shared by two forms) to `type: "file"` with the same `accept` as promotions. No other change should be needed: `toPayload` sends the current address back, and that keeps the file.
- An empty `document` removes the file. A new file replaces the old one, and deleting the record deletes its uploaded file. Add that to `deleteNote`, as for awards. Files from the ERP's media library are never deleted.

### B5. Print a quiz

- **ERP:** `resources/js/src/pages/HR/Quiz/PrintPreview.tsx`, opened from the quiz list and the questions page
- **Address:** `GET /hr/quizzes/{ulid}` (already used here)
- A4 pages with the questions, room for written answers, and a switch for the answer key. The answer key must be off at first.
- See `app/(shell)/settings/branch-qr/` for how this repo prints now.

### B6. Send an attendance report by Telegram

- **ERP:** `resources/js/src/pages/Report/Attendance/components/AttendanceTimelineView.tsx`, `handleShare`
- That page is being removed from the ERP, so this function is gone there until it is built here. Read the old file with `git show 56062e21:resources/js/src/pages/Report/Attendance/components/AttendanceTimelineView.tsx` in the ERP repo.
- **Where:** the page of one employee, `/reports/attendance/[employee]`
- **Address:** `POST /attendance/report/share` with `employee_ulid`, `start_date`, `end_date` and `image` (a picture of the report, as a `data:image/png;base64,` text). Permission: `view_attendance_report`
- The CRM sends the picture and a CSV file **to the employee and to their manager**. Say who gets it, and ask for a confirmation. Don't send it to real people while testing.
- The picture is required. The ERP takes it from the page with the `html-to-image` package. Drawing it on a canvas, as `login-sheet.ts` and `poster.ts` do, needs no new package.

### B7. Announcements on the app's home screen

The form can choose the place, but not what the app shows there. The CRM takes these fields already:

| Field | Meaning | Without it |
|---|---|---|
| `pwa_title` | Another, shorter title for the home screen | The normal title |
| `pwa_show_title` | Show the title | Yes |
| `pwa_show_once` | Show it to each person only once | Yes |
| `has_pwa_action`, `pwa_action_label`, `pwa_action_url` | A button with a text (at most 50 letters) and an address (at most 500) | No button of its own: a tap opens the announcement |

- **ERP:** `resources/js/src/pages/HR/Announcement/components/DeliverySection.tsx`
- Ask the user before you change the announcement files.

### B8. Candidate's Telegram link

A Telegram invitation only works when the candidate has started the bot. The ERP shows "Linked" or "Unlinked" in the candidate's profile, and copies the link to send them.

- **ERP:** `resources/js/src/pages/HR/Candidate/components/CandidateProfileDialog.tsx`, near "Unlinked"
- `GET /hr/candidates/{ulid}` already answers with `bot_username` and `candidate.telegram_chat_id`
- The link: `https://t.me/{bot_username}?start=cand_{candidate.ulid}`

### B9. Bell with alerts for HR

The CRM already writes an alert for each new leave request and day off request, for users with the role `super-admin` or `hr-manager` or the permission `view_hr`. The ERP shows them under a bell in the header.

- **ERP:** `resources/js/src/hooks/useNotificationData.ts`, `components/Layouts/NotificationDropdown.tsx`, `app/Http/Controllers/EmployeeApp/NotificationController.php`
- **Where:** the header, on every page

| Address | Use |
|---|---|
| `GET /employee-app/notifications/summary?category=system` | `unread` and `latest` for each group. The number on the bell is `leave.unread + day_off.unread` |
| `GET /employee-app/notifications?category=system&group=leave&limit=20` | The newest ones of one group. The other group is `day_off`. Each has `id`, `type`, `data`, `read_at`, `created_at` |
| `POST /employee-app/notifications/{id}/read` | Mark one as read |

**Rules to know:**
- Always send `category=system`. The same list also has the stock, sales and export alerts of the ERP, which don't belong here.
- **Don't use `mark-all-read` or `DELETE /employee-app/notifications` without a category:** they also change the ERP alerts of the same user. With `category=system`, `mark-all-read` is safe, but it also marks the birthday alerts.
- `title` and `message` are translation keys, such as `notif_leave_request_title`, not texts. Write the text here from `type` and `data.placeholders` (`employee`, `leave_type`), for example "Dara asked for Annual Leave". `leave_type` can already end with "Leave".
- Don't open `data.action_url`: that is an ERP address. Choose the page by type: `leave_request` opens `/leave/requests`, `day_off_request` opens `/leave/day-off-requests`. Leave out other types.
- An alert stays unread after someone else has answered the request. "Waiting for you" on the home page stays the correct list of open requests.
- The ERP asks again every 60 seconds. Do the same, only while the window is visible.
- Show the bell only to people who may open one of these two pages.

**Done when:** a new leave request from the employee app shows a number on the bell within a minute, and choosing the alert opens the requests page and lowers the number.

---

## C. Small differences and texts

1. **Leave type filter** on Leave Balances. `GET /hr/leave-balances` takes `leave_type_id`, and the action already has it.
2. **Schedule an interview from the Interviews page.** Now it is only possible from the profile of a candidate. The list of people: `GET /hr/candidates?compact=true`.
3. **Copy a working shift:** `POST /attendance/working-shifts/{id}/clone`. The copy is called "… (Copy)" and is inactive.
4. **Say "Absent" in the attendance report.** `getDayStatus` in `reports/attendance/report.ts` says "No record", because the CRM used to miss company holidays, personal days off and long leave. That is fixed in the CRM (branch `feat/hr-moved-notice`), so a day of type `absent` can say "Absent" for people with a shift. Do this **only after that branch is live**. Keep "Not yet" for today, and keep ending the period today: days to come still count as absent.
5. **The 31-day limit in "By time"** (`isTooLong`) is no longer needed once that same branch is live: the CRM now loads only the page that is shown.
6. **Texts that send people to the ERP.** They will be wrong when the ERP pages are gone:
   - `records/records.ts`: "do that in the CRM" (promotion), "Set the base salary on the employee there first", "The employee may have no base salary in the CRM yet"
   - `records/components/records-page.tsx`: "You can undo this in the CRM"
   - `settings/document-types/DocumentTypesPage.tsx`: "can't be saved in the CRM"

   Name the page here instead, with a link: the employee form has the job title, the salary and the active status.
7. **Old comments** about the CRM: that saving an employee without the documents deletes them (`record-actions.ts`), and that people who may only view balances can change them (`LeaveBalancesPage.tsx`). Both are fixed in the same branch.

## D. Decided by the user on 31 December 2026

1. **Khmer:** not needed. The HR pages stay in English only.
2. **Org chart picture:** not needed. The list of teams stays as it is.
3. **Alerts for HR:** yes, see B9.
4. **Delete an employee, and choose the bot for a Telegram invitation:** leave both out.

## Don't build

- **Delete for branches, departments, designations, shifts, policies and other setup.** Left out on purpose (see `components/shared/settings-page.tsx`): the CRM would also delete or empty what uses them.
- **Products, services and packages of a branch.** They belong to stock and sales, and stay in the ERP.
- **Users, roles, permissions, Telegram settings and the media library.** They stay in the ERP.
- **The employee app** (`/employee`). It stays where it is.
- **Automatic yearly leave, leave carried over, automatic salary changes, a phone check at each clock-in.** HR decided against these.

## Already here, nothing to do

Attendance records, activity logs, attendance report (it replaces three ERP reports), leave requests, leave balances with import, days off, holidays, leave types and policies, employee list, export and form, all employee records, staff notices, job postings, question bank and quizzes with import, interviews with Telegram and email, training resources, feedbacks, branches to business units, employee setup with login QR codes, shifts, attendance policies and reasons, branch QR codes, document and award types, recruitment types, and the HR dashboard.
