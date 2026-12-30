# CIN & LLPIN Checker

A static, zero-dependency browser utility to check Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** against standard format rules.

> **Disclaimer:** Format validation checks structure only. It does **not** verify that a company or LLP exists or is active on [mca.gov.in](https://www.mca.gov.in).

## Features

- Pure client-side ES modules (`src/codes.js`, `src/parser.js`, `src/csv.js`, `src/ui.js`) — no backend, framework, or tracking.
- Cleans Excel and email pastes (lowercase, stray spaces, non-breaking & zero-width spaces, tabs, quotes, trailing full stops, single-ID multi-column rows, and header rows) and reports every cleaning step.
- Refuses to silently join multiple identifiers found on the same line.
- Smart off-by-one length diagnosis for 20/22-char CINs and 7/9-char LLPINs without cascading positional noise.
- Separates hard errors (wrong length, invalid character class, future incorporation year, missing LLPIN hyphen) from warnings (alternative/unconfirmed/unrecognised codes, pre-1850 year, `PTC`/`OPC` marked `L`, duplicates).
- Accessible responsive UI (compact table on laptop, stacked cards on mobile) with CSV export protected against spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).

## Format Rules & Sources

In the tables below:
- **Verified (real CIN):** A real CIN using this code was observed directly on the linked `200 OK` page. (This confirms public use in an observed CIN, not official MCA certification.)
- **Listed in a secondary guide:** Appears in a secondary guide table without an observed real CIN on the linked page.
- **Unverified:** No opened URL confirmed the code for CIN use.

### 1. CIN (21 characters)

Structure: `[Listing (1)][NIC Industry (5)][State/ROC (2)][Year (4)][Type (3)][Registration Serial (6)]`

- **General references:**
  - Official MCA portal (lookups require interactive search): https://www.mca.gov.in
  - Wikipedia CIN article (shows `L01631KA2010PTC096843`): https://en.wikipedia.org/wiki/Corporate_Identification_Number
  - TaxGuru CIN company types & example CINs: https://taxguru.in/company-law/types-company-registrations-india.html
  - CS Pratik CIN format & state code guide: https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/
  - FalconeBiz CIN & state code guide: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html

### 2. LLPIN (8 characters: `AAA-0000`)

Structure: 3 uppercase letters, literal hyphen `-`, 4 digits (e.g. `AAB-1234`, `ACA-1595`).

- **Disagreement across sources:** Several compliance blogs describe LLPIN as "7-character alphanumeric" (counting only the 3 letters + 4 digits), whereas the formatted string including the mandatory hyphen is **8 characters**.
- **Scope note:** An LLPIN does **not** encode state, incorporation year, industry, or listing status. Foreign Company Registration Numbers (e.g. `F01234`) are out of scope and flagged as unsupported.

### 3. Company Type Codes (Positions 13–15)

| Code | Meaning | Status | Supporting CIN & Source |
| :--- | :--- | :--- | :--- |
| `PTC` | Private Limited Company | Verified (real CIN) | `U34100HR1994PTC073173` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `PLC` | Public Limited Company | Verified (real CIN) | `L65993PN2007PLC130076` — https://investors.bajajauto.com/notes-to-standalone-financial-statements/ |
| `OPC` | One Person Company | Verified (real CIN) | `U67190DL1996OPC078228` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `GOI` | Government of India Company | Verified (real CIN) | `U40104MH1987GOI149458` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `SGC` | State Government Company | Verified (real CIN) | `U40102OR2004SGC007553` — https://www.optcl.co.in/contactus.aspx |
| `FTC` | Subsidiary of a Foreign Company | Verified (real CIN) | `U74900DL2012FTC236516` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `NPL` | Not-for-Profit (Section 8) Company | Verified (real CIN) | `U74899DL1994NPL061852` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `FLC` | Financial Leasing Company (Public) | Verified (real CIN) | `U27100GJ1976FLC013787` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `GAP` | Guarantee & Association Company (Public) | Verified (real CIN) | `U80301WB1947GAP015157` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `GAT` | Guarantee & Association Company (Private) | Verified (real CIN) | `U40101TN2007GAT063283` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `ULL` | Unlimited Liability Company (Public) | Verified (real CIN) | `U20293KA1975ULL002755` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `ULT` | Unlimited Liability Company (Private) | Verified (real CIN) | `U74300DL1996ULT082136` — https://taxguru.in/company-law/types-company-registrations-india.html |

- **Disagreement across sources:** TaxGuru expands `GAP`/`GAT` as "General Association Public/Private", whereas CS Pratik and FalconeBiz expand them as "limited by guarantee". A few third-party regexes list `PLL`, `PTG`, or `PLG`, which were not found in any opened source and are flagged as unrecognised (warning).

### 4. State & ROC Codes (Positions 7–8)

| Code | State / ROC | Status | Supporting CIN / Text & Source |
| :--- | :--- | :--- | :--- |
| `AN` | Andaman and Nicobar Islands | Listed in a secondary guide | `AN Andaman and Nicobar Islands` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `AP` | Andhra Pradesh | Verified (real CIN) | `U29309AP2017FTC105878` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `AR` | Arunachal Pradesh | Listed in a secondary guide | `AR Arunachal Pradesh` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `AS` | Assam | Verified (real CIN) | `U74999AS2017OPC017743` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `BR` | Bihar | Verified (real CIN) | `U40102BR2012SGC018495` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `CH` | Chandigarh | Listed in a secondary guide | `CH Chandigarh` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `CT` | Chhattisgarh | Listed in a secondary guide | `Chhattisgarh CT` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `DD` | Daman and Diu (DNH & DD) | Listed in a secondary guide | `DD Daman and Diu` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `DL` | Delhi | Verified (real CIN) | `U74899DL1995PLC066685` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `DN` | Dadra and Nagar Haveli (DNH & DD) | Listed in a secondary guide | `DN Dadra and Nagar Haveli` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `GA` | Goa | Verified (real CIN) | `U67120GA1994GAP001595` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `GJ` | Gujarat | Verified (real CIN) | `U45200GJ1988SGC010493` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `HP` | Himachal Pradesh | Listed in a secondary guide | `HP Himachal Pradesh` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `HR` | Haryana | Verified (real CIN) | `U34100HR1994PTC073173` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `JH` | Jharkhand | Verified (real CIN) | `U10200JH1956GOI000581` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `JK` | Jammu and Kashmir | Listed in a secondary guide | `Jammu and Kashmir JK` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `KA` | Karnataka | Verified (real CIN) | `L01631KA2010PTC096843` — https://en.wikipedia.org/wiki/Corporate_Identification_Number |
| `KL` | Kerala | Listed in a secondary guide | `Kerala KL` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `LD` | Lakshadweep | Listed in a secondary guide | `Lakshadweep LD` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `LH` | Ladakh | Listed in a secondary guide | `Ladakh LH` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `MH` | Maharashtra | Verified (real CIN) | `U72900MH2007PLC234712` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `ML` | Meghalaya | Listed in a secondary guide | `Meghalaya ML` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `MN` | Manipur | Listed in a secondary guide | `Manipur MN` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `MP` | Madhya Pradesh | Listed in a secondary guide | `Madhya Pradesh MP` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `MZ` | Mizoram | Listed in a secondary guide | `Mizoram MZ` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `NL` | Nagaland | Listed in a secondary guide | `Nagaland NL` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `OR` | Odisha | Verified (real CIN) | `U40102OR2004SGC007553` — https://www.optcl.co.in/contactus.aspx |
| `PB` | Punjab | Verified (real CIN) | `U70101PB1988ULL008752` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `PN` | Maharashtra (ROC Pune) | Verified (real CIN) | `L65993PN2007PLC130076` — https://investors.bajajauto.com/notes-to-standalone-financial-statements/ |
| `PY` | Puducherry | Listed in a secondary guide | `Puducherry PY` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `RJ` | Rajasthan | Listed in a secondary guide | `Rajasthan RJ` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `SK` | Sikkim | Listed in a secondary guide | `Sikkim SK` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `TG` | Telangana | Verified (real CIN) | `U74120TG2015OPC101795` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `TN` | Tamil Nadu | Verified (real CIN) | `U34200TN2007PTC072876` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `TR` | Tripura | Listed in a secondary guide | `Tripura TR` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `TZ` | Tamil Nadu (ROC Coimbatore) | Listed in a secondary guide | `Coimbatore (TZ)` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `UP` | Uttar Pradesh | Verified (real CIN) | `U15311UP2004PTC029051` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `UR` | Uttarakhand | Listed in a secondary guide | `Uttarakhand UT (earlier UR)` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `WB` | West Bengal | Verified (real CIN) | `U51909WB1995PTC073565` — https://taxguru.in/company-law/types-company-registrations-india.html |
| `OD` | Odisha (alternative code) | Listed in a secondary guide | `Odisha now uses OD (earlier OR)` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `TS` | Telangana (alternative code) | Listed in a secondary guide | `Telangana TS (earlier TG)` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `CG` | Chhattisgarh (alternative code) | Listed in a secondary guide | `CG Chhattisgarh` — https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/ |
| `UT` | Uttarakhand (alternative code) | Listed in a secondary guide | `Uttarakhand UT (earlier UR)` — https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html |
| `UK` | Uttarakhand (alternative code) | **Unverified** | Appears only in general Indian state list (`{ id: UK, name: Uttarakhand }`) at https://gist.github.com/tumulr/c8b75f44b41b4fa15730; not in an opened CIN table |
| `UA` | Uttarakhand (alternative code) | **Unverified** | Not found in any opened URL |
| `LA` | Ladakh (alternative code) | **Unverified** | Not found in any opened URL |
| `DC`, `MR`, `ME`, `UW`, `WR` | Unconfirmed split-ROC codes | Listed in a secondary guide (**unverified**) | Mentioned in blog (`New in 2026: five new ROC codes... DC, MR, ME, UW and WR`) at https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html (`MR` also on CS Pratik); no real CIN confirmed |

### Source Disagreements Noted

1. **Odisha (`OR` vs `OD`):** OPTCL's contact page shows `U40102OR2004SGC007553` (`OR`), while FalconeBiz states newer companies use `OD`.
2. **Telangana (`TG` vs `TS`):** Real CINs on TaxGuru (`U74120TG2015OPC101795`, `U15209TG1974ULL001686`) use `TG`, while FalconeBiz and the GitHub gist list `TS`.
3. **Chhattisgarh (`CT` vs `CG`):** FalconeBiz and the GitHub gist list `CT`, while CS Pratik lists `CG`.
4. **Uttarakhand (`UR` vs `UT` / `UA` / `UK`):** FalconeBiz lists `UR` (earlier) and `UT` (newer), while `UA` and `UK` were not confirmed in any opened CIN table.
5. **Ladakh (`LH` vs `LA`):** FalconeBiz lists `LH`; `LA` was not found in any opened URL.
6. **Split-ROC sub-codes (`DC`, `MR`, `ME`, `UW`, `WR`):** Secondary guides cite these as 2026 split-ROC codes, but no real CIN was confirmed; the checker flags them with a warning and does not guess a state.

## Running Tests

Requires Node.js 20+:

```bash
node --test
```
