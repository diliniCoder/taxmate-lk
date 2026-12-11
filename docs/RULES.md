# Tax rules used by TaxMate LK (checked 4 December 2026)

Tax law changes often. Every figure in `packages/tax-rules/src/rules.ts` comes from the
sources below. Re-check them before each filing season.

## Year of assessment 2025/2026 (1 April 2025 to 31 March 2026)

| Rule | Value | Source |
|---|---|---|
| Personal relief | Rs 1,800,000 | IRD guide Asmt_IIT_004 (2025/2026) |
| Progressive rates | 6% first Rs 1,000,000; 18% next 500,000; 24% next 500,000; 30% next 500,000; 36% balance | IRD guide, Annexure 7 |
| AIT/WHT on interest | 10% (credit, not final) | IRD guide, Annexure 4 |
| Solar panel relief | up to Rs 600,000 a year (grid-connected; lesser of cost or loan repaid), Schedule 5C | IRD guide |
| Simplified Return | for e-filers whose income is employment and interest only | IRD guide |
| Filing deadline | 30 November 2026 | IRD guide |
| No return needed | employment income taxed through APIT and interest under Rs 5,000 (from 1 April 2025) | Inland Revenue (Amendment) Act No. 11 of 2026 |
| No AIT on deposit interest | resident individuals with no taxable income who give the bank a self-declaration (from 1 April 2025) | Act No. 11 of 2026 |
| Senior citizens | may file on paper or electronically | Act No. 11 of 2026 |
| Return cages used | 10, 30, 50, 90, 100, 120, 809A, 903, 904, 908 (from 7A/710), 180, 190, 200 | IRD guide |
| APIT (monthly, primary employment) | relief Rs 150,000/month; bands = annual bands / 12 (Table 01) | IRD APIT tables 2025/2026 |

## Year of assessment 2026/2027

Same relief and rates as 2025/2026: the Budget 2027 changes start on 1 April 2027. The filing
deadline (30 November 2027) is expected from earlier years and is marked as expected in the app.

## Year of assessment 2027/2028 (proposal only)

Budget 2027 proposals (not yet law when checked): relief Rs 1,950,000; 6% on the first Rs 850,000,
then 12%, 18%, 24%, 30% on successive Rs 600,000 bands, 36% on the balance. Shown only as a
what-if, with a warning.

## Out of scope

Rent, business or professional income, dividends, foreign income, terminal benefits and capital
gains (the capital gains rate rose from 10% to 15% under Act No. 11 of 2026). TaxMate flags these
and sends the user to the Standard Return and the IRD.

## Sources

- IRD, *Guide to fill the Return of Income, Schedules & Statement of Assets and Liabilities, Y/A 2025/2026*: https://www.ird.gov.lk/en/Downloads/IT_Individuals_Doc/Asmt_IIT_004_2025_2026_E.pdf
- KPMG Sri Lanka, *The Inland Revenue Amending Act, June 2026*: https://assets.kpmg.com/content/dam/kpmgsites/lk/pdf/kpmg-tax-news/2026/june/The_Inland_Revenue_Amending_Act_June_2026.pdf
- Daily FT, *Inland Revenue (Amendment) Act No. 11 of 2026: A comprehensive income tax reform*: https://www.ft.lk/columns/Inland-Revenue-Amendment-Act-No-11-of-2026-A-comprehensive-income-tax-reform/4-793095
- LankaBusinessOnline, *Budget 2027: Sri Lanka raises tax-free threshold to Rs 1.95 Mn* (12 Nov 2026): https://www.lankabusinessonline.com/2026/11/12/budget-2027-sri-lanka-raises-tax-free-threshold-to-rs-1-95-mn-widens-income-tax-brackets/
- APIT tables 2025/26 & 2026/27 (summary of IRD Table 01): https://www.dulandias.com/calculators/apit-tax-tables
- Worked example (income Rs 3.5m, tax Rs 198,000): https://erpa.lk/insights/how-to-file-personal-income-tax-sri-lanka-2025-26

## Research that shaped the design

- Saptono et al. (2023), *Quality of E-Tax System and Tax Compliance Intention: The Mediating Role of User Satisfaction*, Informatics: service quality and lower compliance cost raise willingness to comply.
- Shantha et al. (2025), *Individual Taxpayer Perceptions and E-Tax Filing: A Conditional Mediation Analysis*, Sri Lanka Journal of Management Studies: perceived usefulness, ease of use and self-efficacy drive Sri Lankan taxpayers' intention to e-file; low filing compliance is a persistent problem.
- Yusoff et al. (2018), *E-Filing Readability and Taxpayer's Understanding*: complex e-filing language causes confusion and non-compliance, so plain language matters.
- Audia et al. (2026), *Digital Tax Compliance: The Role of Literacy, Ease, and Trust*, Advances in Taxation Research: ease of use and trust had the strongest effects on compliance.

These led to: plain-language questions in Sinhala and English, a decision first ("do I need to
file?"), a filing sheet that maps each number to the cage on the IRD form, visible sources, and
keeping all data on the user's device to build trust.
