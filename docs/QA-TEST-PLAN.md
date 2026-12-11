# TaxMate LK: QA test plan and results

Branch: `redesign-ui`. Tested on 12 December 2026 (Colombo time).

## 1. Scope

| Area | How it's tested |
| --- | --- |
| Tax rules and calculation (`packages/tax-rules`) | Unit tests with hand-worked figures (QA-01 to QA-21) |
| Turning typed answers into numbers (`apps/web/src/lib`) | Unit tests (QA-22 to QA-32) |
| Full flow in a browser, both languages, desktop and mobile | Playwright tests (`npm run test:e2e`) plus the manual checklist in section 5 |
| Feedback form and Google Sheet | Unit test of what is sent, Playwright test of the form, manual check (section 6) |

## 2. Sources for the expected figures

- **IRD, Guide to fill the Return of Income, Y/A 2025/2026 (Asmt_IIT_004):**
  https://www.ird.gov.lk/en/Downloads/IT_Individuals_Doc/Asmt_IIT_004_2025_2026_E.pdf
  - Annexure 1(a): personal relief Rs 1,800,000, up to the assessable income.
  - Annexure 7: 6% on the first Rs 1,000,000, then 18%, 24% and 30% on the next three Rs 500,000, and 36% on the balance.
  - Annexure 1(c): solar panel relief up to Rs 600,000 a year.
  - Annexure 4: AIT on interest 10%.
  - Item 7: file on or before 30 November 2026.
  - Cages 10, 30, 50, 90, 100, 120, 180, 190, 200, 809A, 903, 904 and 908 exist as the app uses them.
- **Inland Revenue (Amendment) Act No. 11 of 2026, KPMG summary (June 2026):** no return needed for employment income taxed through APIT plus interest under Rs 5,000, from 1 April 2025.
  https://assets.kpmg.com/content/dam/kpmgsites/lk/pdf/kpmg-tax-news/2026/june/The_Inland_Revenue_Amending_Act_June_2026.pdf
- **IRD APIT Table 01 (from 1 April 2025):** monthly relief Rs 150,000, formulas as in `calculate.test.ts`.

**Result:** the app's rates, relief, solar cap, AIT rate, filing deadline and Rs 5,000 rule match these sources.
The 2027/2028 figures come from Budget 2027 proposals and are not law yet; the app labels them as a proposal.

## 3. Test data and expected results (automated)

All amounts in rupees. Year 2025/2026 unless stated.

| ID | Test data | Expected | Result |
| --- | --- | --- | --- |
| QA-01 | Salary 0 | Taxable 0, tax 0, no return needed | Pass |
| QA-02 | Salary 1,800,000 (exactly the relief) | Taxable 0, tax 0, no return needed | Pass |
| QA-03 | Salary 1,800,001 | Taxable 1, tax 0.06 | Pass |
| QA-04 | Salary 2,800,000 | Taxable 1,000,000, tax 60,000 | Pass |
| QA-04b | Salary 2,800,000, APIT 60,000 | Balance 0, no APIT warning, no return needed | Pass |
| QA-05 | Salary 3,300,000 | Taxable 1,500,000, tax 150,000 | Pass |
| QA-06 | Salary 3,800,000 | Taxable 2,000,000, tax 270,000 | Pass |
| QA-07 | Salary 4,300,000 | Taxable 2,500,000, tax 420,000 | Pass |
| QA-08 | Salary 10,000,000 | Taxable 8,200,000, tax 2,472,000 | Pass |
| QA-09 | Salary 2,000,000.55 | Taxable 200,000.55, tax 12,000.03 | Pass |
| QA-10 | APIT on 150,000 a month | 0 | Pass |
| QA-11 | APIT on 250,000 a month | 8,000 | Pass |
| QA-12 | APIT on 1,000,000 a month | 266,000 | Pass |
| QA-13 | Salary 3,000,000, APIT 96,000, interest 4,999 | No return needed | Pass |
| QA-14 | Same, interest 5,000 | Must file; taxable 1,205,000; tax 96,900; AIT 500; balance 400 | Pass |
| QA-15 | Interest 100,000 with AIT 5,000 typed in | AIT credit 5,000, warning that it isn't 10% | Pass |
| QA-16 | 2026/2027, salary 4,300,000 | Tax 420,000 (same rules as 2025/2026) | Pass |
| QA-17 | 2027/2028 proposal, salary 1,950,000 / 2,800,000 / 3,400,000 / 4,000,000 / 4,600,000 / 5,200,000 | Tax 0 / 51,000 / 123,000 / 231,000 / 375,000 / 555,000, proposal warning | Pass |
| QA-18 | Senior citizen vs not, same income | Same tax | Pass |
| QA-19 | Salary 3,000,000, APIT 90,000 | Cage 180 = 90,000, cage 190 = 6,000 | Pass |
| QA-20 | Salary 3,000,000, APIT 120,000 | Cage 200 = 24,000, no negative lines | Pass |
| QA-21 | Salary 3,000,000, solar 400,000 | Cage 100 = 400,000, standard return, tax 48,000 | Pass |
| QA-22 | Monthly salary "250,000", APIT "96,000" | Annual 3,000,000 | Pass |
| QA-23 | Interest typed, then "Interest" unticked | Interest ignored | Pass |
| QA-24 | Salary "." or solar "1.234" | Calculation blocked | Pass |
| QA-25 | Typing "1234567", "Rs 2,50,000", "007" | 1,234,567 / 250,000 / 7 | Pass |
| QA-26 | Typing "1,500." (about to add cents) | Read as 1,500, not an error | Fail, then fixed (D1) |
| QA-27 | Typing "-50000" | Stays "-50000", red error, Next disabled | Fail, then fixed (D3) |
| QA-28 | Typing "1e6" | Stays "1e6", red error, Next disabled | Fail, then fixed (D3) |
| QA-29 | Typing "1.2.3" | Stays "1.2.3", red error, Next disabled | Fail, then fixed (D3) |
| QA-30 | Typing "100.555" | Stays "100.555", red error, Next disabled | Fail, then fixed (D3) |
| QA-31 | Typing "12abc34" | Stays "12abc34", red error, Next disabled | Fail, then fixed (D3) |
| QA-32 | Typing "abc" | Stays "abc", red error, Next disabled | Fail, then fixed (D3) |

QA-27 to QA-32 are checked twice: as unit tests, and as browser tests on desktop and mobile (with "-50000" also in Sinhala).

The earlier tests (19 rules tests: refunds, two jobs, out-of-scope income, solar cap, bad input) also pass.

## 4. Defects and observations

| ID | Severity | What | Status |
| --- | --- | --- | --- |
| D1 | Medium | Typing a decimal point (for example "1500.") turned the field red and disabled Next until the cents were typed. | Fixed: a trailing "." is accepted. |
| D2 | Low | The browser test for an invalid amount typed "1.2.3", which the field tidies to "1.23", so the test failed in CI. | Fixed: the test types "." instead. CI passes. |
| D3 | High | Found in the laptop QA run. The amount box quietly rewrote bad input as you typed ("-50000" became 50,000, "1e6" became 16, "12abc34" became 1,234), so the red error could never appear and a wrong amount gave a confident result. | Fixed: anything that is not a plain amount is left as typed, turns the field red and blocks Next. |
| D4 | Low | Found in the laptop QA run. The feedback browser test only passed when no feedback URL was set. | Fixed: the test checks Send when a URL is set (with the request stopped before it reaches Google) and Copy when it isn't. |
| D5 | Low | Found in the laptop QA run. At exactly Rs 1,800,000 the result said income was "below" the relief. | Fixed: it now says "not more than", in English and Sinhala. |
| O1 | Medium (product decision) | The default year is 2025/2026, whose deadline (30 Nov 2026) has passed, so every visitor now sees the red "deadline passed" message unless they change the year. | Decided: keep 2025/2026, because 2026/2027 runs until 31 March 2027 and can't be filed yet. The red message is now a calm note that the deadline was 30 November 2026 and the return can still be filed. Browser tests check it before and after the deadline. |
| O2 | Low | The filing sheet shows the tax in cage 809A (Schedule 8) but not cage 170 (total tax payable, Return Part C). | Open: consider adding cage 170. |
| O3 | Low | For a non-resident, the numbers still include the personal relief. The app does warn that this case is out of scope. | Open. |
| O4 | Low | The feedback form can't confirm that a row arrived, because Google Apps Script hides its reply from web pages. | Known limit, documented in docs/FEEDBACK.md. |

## 5. Manual browser checklist

Run `npm run dev`, open http://localhost:5174, and test on a desktop window and a phone-width window (about 390px).

| ID | Steps | Expected |
| --- | --- | --- |
| M-01 | Open the app | Welcome screen: headline, gold Start button, "How it works", trust points. No horizontal scrolling on a phone. |
| M-02 | Switch to සිංහල on the welcome screen | All text in Sinhala, no English left over, nothing cut off. Switch back. |
| M-03 | Start, keep defaults, Next, Next, salary 3,000,000, APIT 96,000, Next | Result: no return needed, balance Rs 0. Salary step done, Interest step "Skipped". |
| M-04 | Back to Income, tick Interest, Next, Next, interest 120,000, Next | Must file; balance shown; cage 190 in the filing sheet. |
| M-05 | Salary field: type "-50000", "1e6", "1.2.3", "100.555", "12abc34", "abc" (clear between each) | Each stays as typed, turns red, and Next is disabled. Same in Sinhala. |
| M-05b | Salary field: type "1500." | Shows 1,500. with no red error. |
| M-06 | Salary field: type "." only | Red message, Next disabled, "Fix the amount marked in red" shown. |
| M-07 | Monthly mode, 250,000 a month | Line under it shows Rs 3,000,000 a year. |
| M-08 | Year 2027/2028 | Proposal note on the year; result has the proposal warning. |
| M-09 | Tick "Rent" under other income | Result says some income is not covered and to use the standard return. |
| M-10 | Senior: Yes, only interest 900,000 | Refund Rs 90,000; Sinhala result says "මුදල් ආපසු". |
| M-11 | On the result, click a finished step in the progress bar | Goes back to that step with answers kept. |
| M-12 | Start over, then Cancel; Start over, then "Yes, start over" | First keeps the result; second returns to the welcome screen with answers cleared. |
| M-13 | Print (Ctrl+P) on the result | White background, readable text, no buttons or dark bands. |
| M-14 | Keyboard only: Tab through every step | Every control reachable, visible focus ring, Yes/No choosable with arrow keys. |
| M-15 | Browser dev tools, Network tab, run M-04 | No requests except the app's own files. |

## 6. Feedback form checklist

| ID | Steps | Expected |
| --- | --- | --- |
| F-01 | No `.env`: open Send feedback | Rating and comment; "Copy my feedback" disabled until something is entered. |
| F-02 | No `.env`: rate and type, press Copy | Button changes to "Copied"; pasting shows the rating and comment. |
| F-03 | With `VITE_FEEDBACK_URL` set: rate "Very useful", comment "QA test - delete me", Send | "Sending…", then "Thank you". A new row in the Sheet with time, Very useful, the comment, en. |
| F-04 | Same in Sinhala | Row shows the rating in English and Language "si". |
| F-05 | Comment starting with "=1+1" | The Sheet shows the text, not 2. |
| F-06 | Turn off Wi-Fi, Send | Red "couldn't be sent" message and a Copy button. |
| F-07 | Close and reopen after sending | Empty form again. |

Delete the test rows from the Sheet afterwards.

## 7. Not tested here

- The browser tests and manual checklist: this workspace has no browser. The Playwright tests pass in GitHub CI on this branch.
- Sending a real row to the Google Sheet: this workspace can't reach script.google.com. Run F-03.
- Screen readers and real phones.
