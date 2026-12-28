# TaxMate LK: Business Analysis Case Study (Simulation)

> **This is a simulated case study.** There was no client and no paid engagement. The stakeholders
> below are personas based on public information and on a problem I saw at home. No user research
> or user testing was carried out. I wrote it to practise business analysis on a product I built.

**Live app:** https://taxmate-lk-lake.vercel.app · **Code:** this repository · **Written:** December 2026

---

## 1. Problem statement

Many people in Sri Lanka do not know whether they must file an income tax return, how much tax
they owe, or where each number goes on the IRD form. The forms and guides use terms such as
*assessable income*, *APIT*, *AIT/WHT*, *qualifying payments* and *cage 903*. People who do not speak English or know accounting depend on someone else every year,
and a missed deadline can bring penalties.

**Problem statement (one line):** *Salaried people and small business owners in Sri Lanka cannot
tell, in their own language, whether they must file a return and what to write in it, so they
either pay for help, file late or do not file at all.*

## 2. Problem discovery

| Source | What it showed |
|---|---|
| **Observation at home** | A family member who runs a small business does not read English and has no accounting or tax training. After Sri Lanka's recent tax changes, she had to submit an annual income and expense declaration and then a statement of assets and liabilities, and each form meant finding someone to help. |
| **Document analysis** | I read the IRD *Guide to fill the Return of Income, Schedules & Statement of Assets and Liabilities, Y/A 2025/2026* and listed every term a first-time filer would not know. |
| **Law changes** | The Inland Revenue (Amendment) Act No. 11 of 2026 (certified 3 June 2026) changed who must file and made wilful failure to file a criminal offence after a written notice [2], [3]. |
| **Literature** | Research links ease of use, plain language and trust to tax compliance (see section 11). |

**Not confirmed:** I have not yet confirmed which exact rule first required my family member to
file both declarations. The IRD guide for 2025/2026 covers the Return of Income together with the
Statement of Assets and Liabilities [1]. I will cite the exact rule once I find it in an official
source.

**Scope decision from discovery:** the problem is biggest for sole traders, but their rules
(business income, expenses, assets) are much harder to model correctly. I started with **salaried
people**, whose rules are simpler and well documented, and kept sole traders as the next phase.

## 3. Stakeholders

| Stakeholder | Interest | Influence | What they need from TaxMate |
|---|---|---|---|
| Salaried employee (primary user) | High | Low | A clear "file / don't file" answer and the numbers to enter |
| Family member who helps a parent file | High | Low | A tool they can sit and use together, in Sinhala |
| Small business owner, sole trader (future user) | High | Low | The same help for business income (next phase) |
| Inland Revenue Department (IRD) | Medium | High | Correct returns, filed on time; its rules decide the app's logic |
| Employers (payroll) | Low | Medium | APIT certificates (T-10) that employees can read correctly |
| Banks | Low | Medium | Interest and AIT/WHT certificates |
| Tax advisers | Medium | Medium | Clients who arrive better prepared; out-of-scope cases sent to them |
| Product owner (me) | High | High | A correct, private, low-cost tool that is easy to update each year |

```mermaid
quadrantChart
    title Stakeholder map (power and interest)
    x-axis Low interest --> High interest
    y-axis Low power --> High power
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    IRD: [0.55, 0.92]
    Employers: [0.25, 0.6]
    Banks: [0.2, 0.55]
    Tax advisers: [0.5, 0.5]
    Salaried employee: [0.9, 0.2]
    Family helper: [0.8, 0.15]
    Future sole trader: [0.85, 0.1]
    Product owner: [0.9, 0.85]
```

## 4. As-is process (before TaxMate)

```mermaid
flowchart LR
    subgraph Taxpayer
        A([Year of assessment ends<br/>31 March]) --> B[Collect APIT T-10<br/>and bank interest certificates]
        B --> C{Do I need to file?}
        C -- "Not sure" --> D[Ask a relative or<br/>pay an adviser]
        D --> E[Read the English IRD guide<br/>with help]
        E --> F[Work out tax by hand]
        F --> G[Enter numbers on the<br/>e-filing portal]
        C -- "Think not" --> H([Does not file])
    end
    subgraph IRD
        G --> I[Return received]
        H --> J{Deadline passed?}
        J -- Yes --> K[Notice, possible penalty<br/>or prosecution]
    end
```

**Pain points:** the answer to "do I need to file?" is buried in the guide; help costs money or
depends on a relative's time; tax is worked out by hand; numbers can go in the wrong cage; people
who did not need to file but had AIT taken from interest never claim their refund; and people who
miss the deadline do not know what to do next.

## 5. To-be process (with TaxMate)

```mermaid
flowchart LR
    subgraph Taxpayer
        A([Opens TaxMate,<br/>chooses Sinhala or English]) --> B[Answers questions:<br/>residence, age, income types]
        B --> C[Enters salary, APIT,<br/>interest, solar]
        C --> R[Reads result and<br/>prints filing sheet]
        R --> S[Files on the IRD portal<br/>using the sheet]
    end
    subgraph TaxMate["TaxMate (runs in the browser)"]
        B --> X{Income TaxMate<br/>does not handle?}
        X -- Yes --> Y[Flag it and point to<br/>Standard Return and IRD]
        X -- No --> Z[Apply the year's rule set]
        C --> Z
        Z --> D{Must file?}
        D --> E[Required / not required /<br/>recommended for refund, with reason]
        Z --> T[Tax by band, minus APIT and AIT<br/>= balance or refund]
        Z --> L{Deadline passed?}
        L -- Yes --> M[Calm late-filing note:<br/>you can still file, do it soon]
        E --> R
        T --> R
        M --> R
    end
```

## 6. Requirements

### Functional requirements

| ID | Requirement | Status |
|---|---|---|
| FR1 | The user chooses the year of assessment; a budget proposal year is shown only as a what-if, with a warning. | Built |
| FR2 | The user answers whether they were resident and whether they are 60 or older. | Built |
| FR3 | The user ticks the income types they had; income TaxMate does not handle is flagged, not guessed. | Built |
| FR4 | The user enters salary and APIT for a main and a second job, or a monthly salary. | Built |
| FR5 | The user enters interest and AIT; if AIT is not known, 10% is assumed and shown. | Built |
| FR6 | The system decides whether the user must file, need not file, or should file for a refund, and shows the reason and rule. | Built |
| FR7 | The system shows tax by band, credits for APIT and AIT, and the balance to pay or the refund. | Built |
| FR8 | The system produces a printable filing sheet with IRD cage and schedule numbers. | Built |
| FR9 | The system shows the filing deadline, and when it has passed, says the user can still file and should do it soon. | Built |
| FR10 | The system warns when APIT or AIT looks unusual, and suggests the bank self-declaration when it applies. | Built |
| FR11 | The user can send a rating and comment without any tax answers. | Built |
| FR12 | The system explains the late-filing penalty and late-payment interest in plain words, with sources. | Not yet built |
| FR13 | Sole traders can enter business income and expenses and prepare a statement of assets and liabilities. | Not yet built (next phase) |

### Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR1 | Privacy | All calculation runs in the browser; no server or database; the Content Security Policy blocks other network requests. |
| NFR2 | Language | Every screen is available in Sinhala and English. |
| NFR3 | Correctness | Rules are versioned per year with sources; tests cover band edges and a published worked example. |
| NFR4 | Maintainability | Rules are data (`rules.ts`), separate from the calculation (`calculate.ts`). |
| NFR5 | Usability | Plain language, one question at a time, about 3 minutes to finish, works on a phone. |
| NFR6 | Honesty | The app says it gives guidance and an estimate, not tax advice. |
| NFR7 | Cost | Free to use and free to host (static site). |

## 7. User stories (MoSCoW)

| # | Priority | User story | Acceptance criteria |
|---|---|---|---|
| US1 | Must | As a salaried employee, I want to know whether I must file a return, so that I don't file for nothing or miss a duty. | Given my income and APIT, when I reach the result, then I see one of three decisions with the reason and the rule behind it. |
| US2 | Must | As a taxpayer, I want my tax worked out by band, so that I can check my balance or refund. | Given my taxable income, then I see the tax in each band, the APIT and AIT credits and the balance, and the totals match the IRD worked example in the tests. |
| US3 | Must | As a first-time filer, I want to know which cage each number goes in, so that I can fill in the form correctly. | Given a result, when I open the filing sheet, then each amount has its cage or schedule and I can print it. |
| US4 | Must | As a Sinhala speaker, I want the whole app in Sinhala, so that I don't need someone to translate. | When I switch language, then every label, help text and result is in Sinhala. |
| US5 | Must | As a privacy-conscious user, I want my numbers to stay on my phone, so that nobody else sees my salary. | When I use the app, then no network request carries my answers (checked by a browser test). |
| US6 | Should | As a taxpayer who missed the deadline, I want to be told what to do now, so that I file instead of giving up. | Given the deadline has passed, then I see the date it was due and that I can still file now and should do it soon. |
| US7 | Should | As a taxpayer who missed the deadline, I want to know what penalty or interest may apply, so that I understand the cost of waiting. | Given the deadline has passed, then I see a plain note on the late-filing penalty and late-payment interest with a source link. *(Not built yet.)* |
| US8 | Should | As a user with rent or business income, I want TaxMate to tell me it can't cover it, so that I don't trust a wrong number. | Given I tick an unsupported income type, then the result names it and points me to the Standard Return and the IRD. |
| US9 | Could | As a user, I want to send feedback without sharing my tax answers, so that the app gets better safely. | When I send feedback, then only the rating, the comment and the language are sent. |
| US10 | Won't (this release) | As a sole trader, I want to enter business income and expenses and my assets and liabilities, so that I can prepare both declarations. | Planned for the next phase. |

## 8. Late submission (late filing)

Late filing is a real risk for the users TaxMate is for, so I treated it as its own topic.

* **Deadline in 2026:** returns for Y/A 2025/2026 were due on 30 November 2026, and the IRD
  extended filing to 14 December 2026. The extension covered filing only, not payment, so interest
  on unpaid tax kept running [4].
* **Penalty (as reported, not yet checked against the Act):** the Sunday Times reports a
  late-filing penalty of the higher of 5% of the tax owed (plus 1% a month) or Rs 50,000 (plus
  Rs 10,000 a month), capped at Rs 400,000. The article does not cite a section, so I have not
  used these figures in the app [4].
* **Prosecution:** since 3 June 2026, wilful failure to file can be prosecuted after a written
  notice giving 30 days to comply. On conviction the fine can be up to Rs 400,000, up to six
  months' imprisonment, or both [3], [5].
* **What TaxMate does today:** shows the deadline (marked "expected" when it is not yet
  published) and, once it has passed, a calm note: "You can still file your return now, and it's
  best to do it soon."
* **What it should do next (FR12, US7):** add a short, sourced note on penalties and interest,
  written to encourage filing rather than to frighten.

## 9. Document analysis: IRD terms and how TaxMate says them

| IRD term | What confuses people | How TaxMate puts it |
|---|---|---|
| Year of assessment (Y/A) | Not the calendar year | "A year of assessment runs from 1 April to 31 March." |
| Resident | A legal test | "Did you live in Sri Lanka for the whole year?" |
| APIT | An acronym on the payslip | "APIT deducted by the employer during the year", with where to find it on the T-10 |
| AIT / WHT | Two names for tax taken from interest | "AIT deducted from interest", with 10% assumed if unknown |
| Assessable income | Sounds like taxable income | "Total income" |
| Personal relief | Not obvious it is tax-free | "Tax-free personal relief" |
| Qualifying payments | Unclear what counts | "Amount spent on solar panels (or loan repaid)" |
| Cage / schedule | Form jargon | "A cage is a numbered box on the IRD return form. A schedule is a section of the form." |
| Simplified vs Standard Return | Which one to use | Named in the result, based on the user's income |
| TIN | Needed to file | Listed under "Keep these ready" |

## 10. Scope

**In scope:** resident salaried individuals; main and second job; bank interest; solar relief;
Y/A 2025/2026 and 2026/2027, plus the Budget 2027 proposal as a what-if; Sinhala and English;
printable filing sheet; feedback.

**Out of scope (flagged in the app):** rent, business or professional income, dividends, foreign
income, terminal benefits, capital gains, non-residents. **Next phase:** sole traders, including the
statement of assets and liabilities. **Not planned:** filing on the user's behalf, storing returns,
accounts or log-in.

## 11. Decision log

| # | Decision | Why | Trade-off |
|---|---|---|---|
| D1 | Run everything in the browser with no server or database | Tax data is sensitive; trust drives compliance | No saved history across devices |
| D2 | Keep tax rules as dated data, one rule set per year, with sources | Rules change every year; easy to review and update | Each year needs a manual check of sources |
| D3 | Flag unsupported income instead of estimating it | A wrong number is worse than "ask the IRD" | Some users get a partial answer |
| D4 | Show the Budget 2027 proposal only as a what-if with a warning | Proposals are not law yet | One more option to explain |
| D5 | No log-in for now; feedback only | Lowest barrier to first use | No reminders or saved progress yet |

## 12. Competitor analysis (public sources, as of December 2026)

| Product | What it offers | What TaxMate adds |
|---|---|---|
| IRD e-filing portal (RAMIS) | The official place to file; returns for 2025/26 are filed electronically, seniors may file on paper [4] | A plain-language answer before filing and a sheet of numbers to enter |
| NearJobs.lk income tax calculator | Free, no log-in; monthly APIT and annual tax with effective rate; FAQ on who must file [6] | A personal "must file?" decision, AIT credits, refund, filing cages, Sinhala |
| payetax.netlify.app | APIT calculator comparing 2025/2026 rates with Budget 2027 proposals (from its page description; the tool did not load for me) [7] | Annual return view, filing decision and filing sheet |

These are facts from each product's public page on the date checked. Features may have changed.

## 13. Limits and future work

* Not tested with real users; a usability test with five to eight first-time filers is the next step.
* The exact rule behind my family member's two declarations is still to be confirmed.
* Penalty figures need checking against the Inland Revenue Act before they go in the app.
* Next phase: sole traders, the statement of assets and liabilities, and a penalty and interest note.

## References

1. IRD, *Guide to fill the Return of Income, Schedules & Statement of Assets and Liabilities, Y/A 2025/2026*. https://www.ird.gov.lk/en/Downloads/IT_Individuals_Doc/Asmt_IIT_004_2025_2026_E.pdf
2. KPMG Sri Lanka, *The Inland Revenue Amending Act*, June 2026. https://assets.kpmg.com/content/dam/kpmgsites/lk/pdf/kpmg-tax-news/2026/june/The_Inland_Revenue_Amending_Act_June_2026.pdf
3. Daily Mirror, *Inland Revenue Amendment Act: Key changes explained*, 25 June 2026. https://www.dailymirror.lk/breaking-news/Inland-Revenue-Amendment-Act-Key-changes-explained/108-343849
4. Sunday Times, *December 14 deadline: finer points every taxpayer should know before filing*, 6 December 2026. https://www.sundaytimes.lk/261206/business-times/december-14-deadline-finer-points-every-taxpayer-should-know-before-filing-665617.html
5. Daily Mirror, *Will Inland Revenue prosecute you for tax mistakes?*, 19 July 2026. https://www.dailymirror.lk/breaking-news/Will-Inland-Revenue-prosecute-you-for-tax-mistakes-Things-every-Sri-Lankan-needs-to-know/108-346025
6. NearJobs.lk, *Individual Income Tax (APIT) Calculator Sri Lanka 2025/26* (checked December 2026). https://nearjobs.lk/tools/income-tax-calculator/
7. *Sri Lanka Income Tax Calculator 2025/2026* (checked December 2026). https://payetax.netlify.app
8. Research that shaped the design: see the "Research that shaped the design" section of [RULES.md](RULES.md).
