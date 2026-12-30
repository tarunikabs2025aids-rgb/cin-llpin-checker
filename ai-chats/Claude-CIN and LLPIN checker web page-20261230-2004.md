# CIN and LLPIN checker web page

**Created:** 12/30/2026 14:16:53  
**Updated:** 12/30/2026 20:01:42  
**Exported:** 12/30/2026 20:04:00  
**Link:** [https://claude.ai/chat/c9af1c55-b36d-3ad4-872e-953c3cbe89e8](https://claude.ai/chat/c9af1c55-b36d-3ad4-872e-953c3cbe89e8)  

## User:

> 12/30/2026 14:16:53

The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

* Valid or not (and if not, exactly what is wrong)
* Company or LLP
* Listed or unlisted
* State
* Year of incorporation
* Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:

* What you built. Open the page and use it, the way a customer would.
* How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
* The decisions you made. What did you choose, and why? What did you decide against?
* How you steered the AI. What did you ask for, and where did you have to change its direction?
* What the AI got wrong. Show us a real example.
* How you fixed it. How did you notice, and what did you do?

Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you. Give me the one prompt to complete this entire project in antigravity

## Assistant:

> 12/30/2026 14:17:13

> Noting a risk to the assessment and what to include in the shared chat.
>
> - Noting a risk to the assessment and what to include in the shared chat.
> - **Done**

I'll check the CIN and LLPIN format first, so the prompt doesn't feed Antigravity wrong codes.

> Listing the state codes for the agent prompt.
>
> - CIN format 21 digit company type codes PTC PLC OPC GOI SGC FTC NPL ULL ULT GAP GAT
> - Listing the state codes for the agent prompt.
> - **Done**

Here's the prompt. One catch: steering is worth 35 points, and a one-shot run leaves you little to show, so this prompt makes Antigravity **stop twice for your review**.

```text
Build and deploy a "CIN & LLPIN Checker" to the standard of a tool going live on
filesure.in tomorrow. Users are CAs, lawyers and business owners, on phone and
laptop, with no instructions.

FUNCTION
The user pastes identifiers, one per line. For each, show: valid or not (and
exactly what is wrong), Company or LLP, listed or unlisted, state, year of
incorporation, and company type.

STARTING FACTS (verify these against MCA or other reliable sources before coding,
and record sources and disagreements in README.md)
- CIN, 21 characters: listing status L/U (1), industry code (5 digits), state
  code (2 letters), year (4 digits), company type (3 letters), registration
  number (6 digits).
- Type codes: PTC, PLC, OPC, GOI, SGC, FTC, NPL, FLC, GAP, GAT, ULL, ULT.
- LLPIN: 3 letters, hyphen, 4 digits.
- Research all state codes, including old and new variants (e.g. Odisha,
  Telangana, Uttarakhand, Chhattisgarh).

RULES
- Report every error in a line, with character position, what was found and
  what was expected. Highlight the bad characters.
- Accept lowercase and stray spaces, and say what was cleaned.
- Flag duplicates, future years and implausible years.
- An LLPIN does not encode state, year or listing. Show "Not in LLPIN" or
  "Not applicable"; never guess.
- "Valid" means the format is correct, not that the entity exists. Say so
  plainly in the UI.
- Separate hard errors from warnings (e.g. a well-formed but unrecognised code).

ARCHITECTURE
Static HTML, CSS and JavaScript modules, no framework, backend or tracking.
Keep code tables, parser (pure functions) and UI in separate files. Test the
parser with node:test: valid cases, each error type, messy input, 5,000 lines.

UI
- One input box, a "Try an example" button, results updating clearly.
- Summary counts (valid, invalid, companies, LLPs), filters, copy and CSV export
  (protected against spreadsheet formula injection).
- Table on laptop, stacked cards on phone (check at 360px, no sideways scroll).
- Designed states for empty, all wrong, very long lines and very long lists.
- Calm, professional typography and colour; accessible contrast, keyboard use,
  and status never shown by colour alone.

PROCESS
1. Research, then give me a short plan with the format rules and open
   questions. STOP for my approval.
2. Build the parser and tests, run them, then the UI. Test it in the browser at
   phone and laptop widths and show me screenshots. STOP for my feedback.
3. Commit in small steps, push to a public GitHub repo, deploy to GitHub Pages,
   and verify the live link without signing in. Ask me when you need my login.
Add an empty ai-chats/ folder. Tell me what you could not verify.
```

At each stop, test it yourself. Try `L17110MH1973PLC019786`, `AAA-1234`, a CIN with letter O in place of zero, a 20-character one and a blank list. Push back on whatever is wrong or confusing, and note real mistakes for your video.

The task asks for **every AI chat, unedited**, so export this one into `ai-chats/` along with your Antigravity history.

---

**Sources:**

- [- What Is a CIN Number?](https://www.cashfree.com/blog/corporate-identification-number-cin/)
- [Corporate Identification Number (CIN) Explained: Importance, Usage and More](https://razorpay.com/rize/blogs/corporate-identification-number)
- [Corporate Identification Number (CIN) Explained: Importance, Usage and More](https://razorpay.com/rize/blogs/?p=789)
- [Rs. 2 lakh – Rs. 2 crore](https://www.bajajfinserv.in/what-is-cin)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/hindi/blog/?p=47605)
- [cin number meaning](https://www.indiafilings.com/learn/cin-number-meaning)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/blog/loan-for-business/what-is-cin-number/?paged=88)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/blog/loan-for-business/what-is-cin-number/)
- [લોન માટે અરજી કરવા અને તમારા એકાઉન્ટને મેનેજ કરવા માટે ટાટા કેપિટલ એપ.હમણાં જ ડાઉનલોડ કરો](https://www.tatacapital.com/gujarati/blog/?p=47605)
- [લોન માટે અરજી કરવા અને તમારા એકાઉન્ટને મેનેજ કરવા માટે ટાટા કેપિટલ એપ.હમણાં જ ડાઉનલોડ કરો](https://www.tatacapital.com/gujarati/blog/loan-for-business/what-is-cin-number/)
- [Corporate Identification Number (CIN) Explained: Importance, Usage and More](https://prod-rize-internal.razorpay.com/rize/blogs/corporate-identification-number)
- [ಟಾಟಾ ಕ್ಯಾಪಿಟಲ್ ಆ್ಯಪ್ ಮೂಲಕ ಲೋನ್‌ಗೆ ಅಪ್ಲೈ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಅಕೌಂಟ್ ನಿರ್ವಹಿಸಿ.ಈಗಲೇ ಡೌನ್ಲೋಡ್ ಮಾಡಿ](https://www.tatacapital.com/kannada/blog/loan-for-business/what-is-cin-number/?paged=7)
- [লোনের জন্য আবেদন করতে এবং আপনার অ্যাকাউন্ট ম্যানেজ করতে টাটা ক্যাপিটাল অ্যাপ ব্যবহার করুন.এখন ডাউনলোড করুন](https://www.tatacapital.com/bengali/blog/loan-for-business/what-is-cin-number/?paged=2)

## User:

> 12/30/2026 14:26:23

```text
Ran list workspace directory
Searched MCA CIN Corporate Identity Number 21 digit structure state codes company type codes PTC PLC OPC GOI SGC FTC NPL FLC GAP GAT ULL ULT
Searched MCA state codes list CIN OR OD TS TG UK UA UT CG CT JH LA PY India Ministry of Corporate Affairs
Searched MCA LLPIN Limited Liability Partnership Identification Number format 3 letters hyphen 4 digits AAA-0000
Searched mca.gov.in for CIN Corporate Identity Number 21 digit structure state code ROC code
Searched "mca.gov.in" "Corporate Identity Number" OR "CIN" "PTC" "PLC" "OPC" "GOI" "SGC" "FTC"
Searched MCA CIN state codes "OR" "OD" "TG" "TS" "UR" "UT" "UA" "CT" "CG" "AN" "DD" "DN" "CH"
Searched MCA "FLLPIN" OR "LLPIN" "AAA-0000" OR "8 characters" OR "7 digits" site:mca.gov.in OR "Ministry of Corporate Affairs"
Searched ROC Pune CIN "PN" OR "MH" ROC Coimbatore "TZ" OR "TN" MCA data.gov.in CIN list
Searched "U" OR "L" "UR19" OR "UR20" OR "UA20" OR "UT20" OR "UK20" CIN Uttarakhand MCA
Searched "CG20" OR "CT20" OR "OD20" OR "OR20" OR "TS20" OR "TG20" "PTC" OR "PLC" CIN MCA
Searched "DC20" OR "PN20" OR "TZ20" OR "UW20" OR "WR20" "PTC" OR "PLC" CIN MCA
Searched "DD20" OR "DN20" OR "LA20" OR "AN20" OR "LD20" OR "PY20" OR "SK20" "PTC" OR "PLC" CIN MCA
Searched ICSI OR ICAI OR MCA "Corporate Identity Number" "PTC" "PLC" "GAT" "GAP" "ULL" "ULT" "FLC" "NPL" "FTC" "GOI" "SGC" "OPC"
Searched "List of State Codes" CIN MCA "MH" "DL" "KA" "OR" "OD" "UR" "UT" "UA" "CT" "CG" "TS" "TG"
Searched "U74999" OR "U72900" "UR20" OR "UT20" OR "UA20" OR "UK20" OR "CT20" OR "CG20" OR "OD20" OR "OR20" "PTC"
Searched "MH19" OR "MH20" "PN19" OR "PN20" Pune CIN ROC Pune Bajaj OR Persistent OR KPIT
Searched site:github.com CIN validation India state codes MCA "PTC" "PLC" "OPC"
Searched LLPIN format 2025 OR 2026 "ACA-" OR "ADA-" OR "AEA-" OR "ABA-" MCA LLP
Searched "TZ20" OR "TZ19" "PTC" OR "PLC" CIN Coimbatore Tamil Nadu MCA
Searched "UR19" OR "UR20" OR "UA20" OR "UT20" OR "UK20" "PTC1" OR "PLC0" OR "PTC0" real company CIN Uttarakhand
Searched "CT20" OR "CG20" OR "OD20" OR "OR20" OR "TS20" OR "TG20" "PTC0" OR "PTC1" OR "PLC0" real company CIN
Searched "ULL0" OR "ULT0" OR "GAT0" OR "GAP0" OR "FLC0" OR "NPL0" OR "FTC0" OR "GOI0" OR "SGC0" "L" OR "U" CIN MCA
Searched "FCRN" OR "FLLPIN" MCA Foreign Company Registration Number format 5 digits 6 digits
Searched "PN201" OR "PN202" "PTC" OR "PLC" site:zaubacorp.com OR site:tofler.in OR site:bseindia.com
Searched "UR20" OR "UT20" OR "UA20" OR "UK20" "PTC" site:zaubacorp.com OR site:tofler.in OR site:companycheck.co.in
Searched "CT20" OR "CG20" OR "OD20" OR "OR20" OR "TS20" OR "TG20" "PTC" site:zaubacorp.com OR site:tofler.in
Searched "TZ20" OR "DC20" OR "UW20" OR "WR20" OR "MR20" OR "ME20" "PTC" site:zaubacorp.com OR site:tofler.in
Searched "DD20" OR "DN20" OR "LA20" OR "AN20" OR "LD20" OR "PY20" "PTC" site:zaubacorp.com OR site:tofler.in
Searched "CIN" "Uttarakhand" "PTC" site:zaubacorp.com OR site:tofler.in OR site:bseindia.com
Searched "CIN" "Chhattisgarh" "Odisha" "Telangana" "PTC" site:zaubacorp.com OR site:tofler.in
Searched "CIN" "Coimbatore" "Puducherry" "Sikkim" "PTC" site:zaubacorp.com OR site:tofler.in
Searched "CIN" "Daman" "Dadra" "Ladakh" "Andaman" "Lakshadweep" "PTC" site:zaubacorp.com OR site:tofler.in
Searched CIN number of NALCO OPTCL OMC Odisha Power Transmission Corporation
Searched CIN number of CSPGCL Chhattisgarh State Power Generation Company CSPTCL
Searched CIN number of TSTRANSCO TSGENCO TSNPDCL Telangana State Power Dr Reddys Laboratories
Searched CIN number of Lakshmi Machine Works Coimbatore ELGI Equipments Coimbatore Pricol
Searched CIN number of Pondicherry Industrial Promotion PIPDIC Ladakh Power Development Sikkim Power
Searched CIN number of Tata Steel 1907 Bombay Dyeing 1879 Century Textiles East India Company oldest CIN India
Searched CIN number of Sikkim Hydro Power Daman Diu Industrial Dadra Nagar Haveli Andaman Nicobar Lakshadweep
Searched "L24230" OR "U74999" OR "U45200" OR "U72900" "OD20" OR "TS20" OR "CG20" OR "UT20" OR "UK20" OR "UA20" real CIN
Searched "ROC" "Cuttack" "OD" OR "OR" "Bilaspur" "CT" OR "CG" "Dehradun" "UR" OR "UT" OR "UK" "Hyderabad" "TG" OR "TS" MCA CIN state code table
Searched CIN number of "Central Bank" OR "State Bank" OR "ACC Limited" OR "Bajaj Auto" OR "Mahindra" OR "TCS" OR "Reliance"
Searched "ANIIDCO" OR "Andaman and Nicobar Islands Integrated Development" CIN number "AN19" OR "AN20" OR "DN19" OR "DD19" OR "LD19" OR "SK19"
Searched "DC" "UW" "WR" "MR" "ME" MCA ROC code CIN Maharashtra Delhi West Bengal Uttar Pradesh
Searched mca.gov.in for "Registrar of Companies" list Mumbai Pune Coimbatore Kanpur Noida Kolkata Delhi
Searched "Daman and Diu" "Dadra" "Lakshadweep" "Sikkim" CIN number corporation OR development OR power
Searched "CIN" "SK19" OR "SK20" OR "Sikkim" "SGC" OR "PTC" site:zaubacorp.com OR site:tofler.in OR "sikkim.gov.in"
Searched "MCA" "PLL" OR "PTG" OR "PLG" vs "ULL" "ULT" "GAP" "GAT" CIN company type code real CIN

### 1. Research Summary & Verified Format Rules

I verified the starting facts against real MCA corporate records and public registry filings (`mca.gov.in` guidance, BSE/company filings, and registry records). Full sources and discrepancies will be documented in `README.md`.

#### CIN (21 characters)
Format: `[1: Listing][2–6: NIC Industry][7–8: State/ROC][9–12: Year][13–15: Type][16–21: Serial]`

- **Pos 1 (Listing Status):** `L` (Listed) or `U` (Unlisted).
- **Pos 2–6 (Industry Code):** 5 digits (`00000`–`99999`, NIC activity code; leading zeros allowed, e.g. `01631`).
- **Pos 7–8 (State / ROC Code):** 2 uppercase letters.
  - **Verified standard & UT codes:** `AN`, `AP`, `AR`, `AS`, `BR`, `CH`, `DD`, `DL`, `DN`, `GA`, `GJ`, `HP`, `HR`, `JH`, `JK`, `KA`, `KL`, `LD`, `MH`, `ML`, `MN`, `MP`, `MZ`, `NL`, `PB`, `PY`, `RJ`, `SK`, `TN`, `TR`, `UP`, `WB`.
  - **Verified sub-ROC codes in real CINs:** `PN` (Maharashtra — ROC Pune, e.g. `L65993PN2007PLC130076`), `TZ` (Tamil Nadu — ROC Coimbatore, e.g. `L29269TZ1962PLC000463`).
  - **Verified state variants & source disagreements:**
    - **Odisha:** Real CINs use `OR` (e.g. `L27203OR1981GOI000920`); many secondary guides also list `OD`.
    - **Telangana:** Real CINs use `TG` (e.g. `L85195TG1984PLC004507`, `U40102TG2014SGC094248`); many guides list `TS`.
    - **Chhattisgarh:** Real CINs use `CT` (e.g. `U40108CT2003SGC015821`); some guides list `CG`.
    - **Uttarakhand:** Real CINs use `UR` (e.g. `U40101UR2004SGC028675`); secondary guides list `UT`, `UA`, or `UK`.
    - **Ladakh:** Real CINs use `LH` (e.g. `U74999LH2021GOI011282`), whereas secondary blogs almost universally list `LA`.
    - **Unverified sub-ROC codes (`DC`, `MR`, `ME`, `UW`, `WR`):** Some compliance blogs claim these represent Delhi-II, Mumbai-II, Nagpur, UP-II (Noida), and Kolkata-II, though no real CINs using them were confirmed in public search results.
- **Pos 9–12 (Year of Incorporation):** 4 digits. Active Indian companies on MCA date back to at least 1879 (e.g. Bombay Dyeing `L17120MH1879PLC000037`).
- **Pos 13–15 (Company Type):** 3 uppercase letters. Confirmed standard 12 codes:
  `PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `FTC`, `NPL`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`.
  *(Disagreement noted: some guides define `GAP`/`GAT` as "General Association" vs "Guarantee and Association", and a few third-party regexes list unverified codes like `PLL`/`PTG`/`PLG`.)*
- **Pos 16–21 (Registration Number):** 6 digits assigned sequentially by the ROC.

#### LLPIN (8 characters total: `AAA-0000`)
- **Pos 1–3:** 3 uppercase letters (sequential allocation, e.g. `AAB-1234`, `ACA-1595`).
- **Pos 4:** Literal hyphen `-`.
- **Pos 5–8:** 4 digits (`0000`–`9999`).
- **Disagreement noted:** Many blogs call LLPIN "7-character alphanumeric" (counting 3 letters + 4 digits) even though the string with hyphen is **8 characters**.
- **Scope:** Does **not** encode listing status, state, year, or company type — UI and CSV will display `Not in LLPIN` / `Not applicable`.

---

### 2. Implementation Plan

1. **Architecture (Static ES Modules, zero dependencies/tracking):**
   - `src/codes.js` — Canonical state/ROC tables (primary vs legacy/alias/unverified notes) and company type descriptions.
   - `src/parser.js` — Pure parsing & validation engine:
     - Normalizes input (trims whitespace, removes internal stray spaces, uppercases, records exact cleaning steps applied).
     - Detects intended format (CIN 21-char vs LLPIN 8-char or closest match for short/malformed lines) and collects **every** positional error (`pos`, `endPos`, `found`, `expected`, `message`) so bad characters can be highlighted inline.
     - Separates **Hard Errors** (wrong length, wrong character class at a position, invalid listing code `L/U`, missing/misplaced hyphen in LLPIN, non-numeric year/NIC/serial) from **Warnings** (well-formed but unrecognized/unverified state or company type code, duplicate identifier across lines, implausible/future year).
   - `src/csv.js` — CSV builder with formula-injection neutralization (prefixing values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'`).
   - `src/ui.js`, `index.html`, `styles.css` — Accessible, calm layout for CAs/lawyers/owners:
     - Prominent format-only disclaimer ("Valid means the format matches MCA rules — it does not verify that the entity exists on MCA").
     - Single input box, "Try an example" button (covering valid CINs, valid LLPINs, messy whitespace/lowercase, duplicates, warnings, and multi-error lines).
     - Summary bar (Total, Valid, Errors, Warnings, Companies, LLPs) + filter controls + Copy & CSV export.
     - Responsive results: structured table on desktop/laptop, stacked cards on mobile (`360px` tested, zero horizontal overflow), plus designed states for empty input, all-invalid input, long lines, and large lists (chunked/paginated rendering for 5,000+ lines).
     - Accessible contrast, full keyboard navigation, and status badges using icons + text (never colour alone).
2. **Testing & Verification:**
   - `tests/parser.test.js` using `node:test` (valid CINs/LLPINs, every error type, messy input cleaning, warnings, duplicates, CSV formula protection, and a 5,000-line batch benchmark).
   - Browser verification at `360px` (phone) and laptop widths with screenshots shared for your feedback.
3. **Git, GitHub Pages & Cleanup:**
   - Create empty `ai-chats/` folder and `README.md` with verified sources/disagreements.
   - Commit in small logical steps, push to a public GitHub repo, enable GitHub Pages, and verify the live URL unauthenticated.

---

### 3. Open Questions Before I Start Coding

1. **Future & Implausible Years:** Should a future year (e.g. `2027` or `2099`) be a **warning** (well-formed format, suspicious value) or a **hard error**? And is `< 1850` (pre-Indian Joint Stock Companies Act) a good threshold for "implausible old year" warning?
2. **Secondary / Unverified State & ROC Codes:** For codes cited in secondary blogs that differ from verified MCA CINs (`OD`, `TS`, `CG`, `UT`, `UA`, `UK`, `LA`) and unverified sub-ROCs (`DC`, `MR`, `ME`, `UW`, `WR`), would you prefer them flagged as **Valid with a warning** ("Unverified/alias state code — confirm on MCA") or **Hard error**?
3. **LLPIN without hyphen (`AAB1234`) & Foreign IDs (`FCRN` / `FLLPIN`):** Should a 7-character `AAA0000` missing the hyphen be reported as a **hard error** (showing expected `-` at position 4), and should Foreign Company Registration Numbers (e.g. `F01234`) simply be flagged as invalid CIN/LLPIN with a helpful note?
4. **Branding & Repo Name:** Should the header/title reference `filesure.in` (e.g., "CIN & LLPIN Checker · FileSure") or stay neutral, and do you have a preferred GitHub repo name (default: `cin-llpin-checker`)?

Let me know your preferences and approval to proceed to Step 2!
```

## Assistant:

> 12/30/2026 14:26:35

> Checking the identifier samples and company codes.
>
> - Checking the identifier samples and company codes.
> - **Done**

The plan is solid, but don't approve it unchanged. It lists searches but **no source links**, and some codes (such as `LH` for Ladakh) rest only on its word. Open two or three of its example CINs yourself before trusting the table.

Here's a reply to paste, after changing any decisions you disagree with:

```text
Approved, with these changes.

Your questions:
1. A year after the current year is a hard error (take the year from today's
   date, don't hardcode it). A year before 1850 is a warning.
2. Aliases (OD, TS, CG, UT, UA, UK, LA): valid with a warning that names the
   state and the code usually seen. Unconfirmed codes (DC, MR, ME, UW, WR):
   valid with a warning, and don't guess a state for them.
3. AAB1234 is invalid: say the hyphen is missing and suggest AAB-1234. For
   foreign company numbers like F01234, explain that this tool doesn't check them.
4. Neutral title "CIN & LLPIN Checker", no FileSure logo or anything implying
   it's official. Repo name cin-llpin-checker.

Changes:
- In README, give a source URL for every state code and company type. Mark any
  you can't link as unverified.
- One missing or extra character must not produce a pile of position errors.
  Report the length problem and the most likely place it happened, if you can
  tell; otherwise say you can't.
- Handle pastes from Excel and emails: tabs, commas, quotes, trailing full
  stops, non-breaking and zero-width spaces, a header row. If one line holds
  two identifiers, don't silently join them when removing spaces.
- Warn when a private company type (PTC, OPC) is marked L.
- For PN and TZ, show the state and the ROC, e.g. "Maharashtra (ROC Pune)".
- Lead each result with plain English. Positions and codes are secondary.

Start step 2. Stop after the screenshots.
```

The two changes most worth mentioning in your video are the **missing-character case** and **space removal joining two identifiers**. Test both once it's built, and only call them AI mistakes if you actually see them happen.

## User:

> 12/30/2026 14:59:48

```text
Ran check Node and Git versions
Searched "L27100MH1907PLC000260" OR "L17110MH1973PLC019786" OR "L85195TG1984PLC004507" OR "L65993PN2007PLC130076" exact official URL
Searched "CIN" state code list official URL mca.gov.in OR data.gov.in OR taxguru.in OR github.com
Searched real CIN examples for AP AR AS BR CH GA GJ HP HR JH JK KA KL MP MN ML MZ NL PB RJ SK TN TR UP WB
Searched exact URL of taxguru.in CIN Corporate Identity Number PTC PLC OPC GOI SGC FTC NPL FLC GAP GAT ULL ULT
Searched exact URL of cspratik.com OR wikipedia.org Corporate Identity Number state codes list India
Searched exact URL of github.com CIN state codes list India AP AR AS BR CH CT DL GA GJ HP HR JH JK KA KL MH ML MN MP MZ NL OR PB PY RJ SK TN TR UP WB
Searched official website URL and CIN of state PSU companies for AR BR CH GA GJ HP HR JH JK KL MP ML MN MZ NL PB RJ SK TN TR UP WB
Searched exact URL of falconebiz.com OR salarybox.in "DC" "MR" "ME" "UW" "WR" CIN state codes
Searched exact URL of companysregistration.com OR ddvat.gov.in CIN state codes OR OD TS TG CT CG UT UA UK
Ran create empty ai-chats directory
Created codes.js
Created parser.js
Created csv.js
Edited parser.js
Created parser.test.js
Ran run parser unit tests · Exited with code 1
Edited parser.test.js
Edited parser.test.js
Created package.json
Ran run updated parser tests
Created index.html
Created styles.css
Created ui.js
Created README.md
Ran check Python and run unit tests
Canceled start local HTTP server
Used tool: invoke_subagent

I have started the local test server and launched the browser verification subagent to test the UI at laptop (`1280×800`) and phone (`360×780`) widths and capture screenshots. Waiting for its report.

Edited styles.css
Messaged Responsive UI Verifier (browser)

Fixed the `[hidden]` CSS specificity bug in [styles.css](file:///d:/CIN%20Checker/styles.css) and asked the browser verifier to reload and re-capture the laptop and phone screenshots.

Analyzed step_35_shot_1.png
Analyzed step_40_shot_1.png
Analyzed step_40_shot_2.png
Analyzed final_step_40.png
Killed task Start local HTTP server
Ran copy screenshots and run unit tests
Canceled start local HTTP server
Messaged Responsive UI Verifier (browser)

Capturing the final laptop (`1280×800`) screenshot for review.

Analyzed final_step_54.png
Killed task Start local HTTP server

Step 2 is complete. Here is what was built and verified, along with laptop and phone screenshots for your review before Step 3 (git commits and GitHub Pages deployment).

### Files Created
- **Code tables & rules:** [codes.js](file:///d:/CIN%20Checker/src/codes.js) — verified state/UT codes, `PN` (`Maharashtra (ROC Pune)`), `TZ` (`Tamil Nadu (ROC Coimbatore)`), `LH` (`Ladakh`), 12 standard company types, aliases (`OD`, `TS`, `CG`, `UT`, `UA`, `UK`, `LA`), and unconfirmed codes (`DC`, `MR`, `ME`, `UW`, `WR` without guessing states).
- **Pure parser:** [parser.js](file:///d:/CIN%20Checker/src/parser.js) — dynamic `new Date().getFullYear()` future-year hard error, `< 1850` warning, `PTC`/`OPC` marked `L` warning, missing-hyphen LLPIN suggestion (`AAB1234` → `AAB-1234`), out-of-scope FCRN explanation (`F01234`), smart off-by-one length diagnosis without cascading errors, Excel/email paste cleaning (quotes, tabs, commas, trailing full stops, NBSP, zero-width chars, header row), multi-ID-on-one-line refusal, and duplicate flagging.
- **Formula-safe CSV exporter:** [csv.js](file:///d:/CIN%20Checker/src/csv.js) — neutralizes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r`.
- **Responsive UI:** [index.html](file:///d:/CIN%20Checker/index.html), [styles.css](file:///d:/CIN%20Checker/styles.css), [ui.js](file:///d:/CIN%20Checker/src/ui.js) — plain-English findings first with secondary position/code details, bad-character highlighting, icon + text status badges, filters, pagination (`100`/page), Copy summary, Export CSV, and designed empty/all-wrong/long-line/large-list states.
- **Documentation & tests:** [README.md](file:///d:/CIN%20Checker/README.md) (with source URLs and unverified markers), [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js), [package.json](file:///d:/CIN%20Checker/package.json), and an empty `ai-chats/` folder.

### Verification Results
- **Unit tests (`node --test`):** 10/10 tests passed after the final edit (including valid CINs/LLPINs, all positional errors, dynamic future year, aliases/unconfirmed codes, `PTC`/`OPC` marked `L`, missing hyphen, FCRN, messy pastes, formula-injection CSV, and 5,000 lines parsed in ~60 ms).
- **Browser verification (`1280×800` and `360×780`):** Zero console errors and zero horizontal overflow at both widths (`html` width `1264.8 px <= 1280 px` on laptop; `344.8 px <= 360 px` on phone). During visual testing, I caught and fixed a CSS bug where `display: grid` / `display: flex` overrode `[hidden]` on the summary, filter, banner, and pagination elements (`[hidden] { display: none !important; }` added and re-verified).

### Screenshots

**Laptop (`1280×800`)**
![Laptop view showing input, summary counts, filters, and results table](file:///C:/Users/Tarunika/.gemini/antigravity/brain/ea00f054-19bb-4ff3-891a-af808412d6ba/browser_evidence/ab67d851-e173-4d04-bd13-a0e3ec390024/final_step_54.png)

**Phone (`360×780`, stacked cards)**
![Phone view at 360px showing stacked result cards with bad-character highlights](file:///C:/Users/Tarunika/.gemini/antigravity/brain/ea00f054-19bb-4ff3-891a-af808412d6ba/browser_evidence/ab67d851-e173-4d04-bd13-a0e3ec390024/final_step_40.png)

Please review and let me know any feedback or approval to proceed to Step 3 (small git commits, push to public GitHub repo `cin-llpin-checker`, and deploy/verify on GitHub Pages).
```

## Assistant:

> 12/30/2026 14:59:57

Don't approve Step 3 yet. I can't see the screenshots (they're links to files on your computer), and the report has a gap: **the tests failed once, then the test file was edited twice**. You need to know whether the code was wrong or the tests were loosened to pass.

Run `python -m http.server 8000` in the project folder, open `localhost:8000`, and paste:

```text
L17110MH1973PLC019786
l17110 mh1973plc019786.
L17110MH1973PLC01978
L1711OMH1973PLC019786
U72200KA2027PTC123456
AAB1234
AAA-1234 AAB-1234
```

You should see, in order: valid; valid with cleaning noted; one length error; letter O flagged at position 6; future year error; a suggested hyphen; and two IDs on one line refused.

Then send Antigravity this, adding anything you noticed yourself:

```text
Not ready for step 3 yet.

1. The first test run exited with code 1. Show me each failure, its cause, and
   what you changed. Did you fix the code or change the expected result?
2. Open every source URL in the README and check that the page really shows the
   code it is cited for. Give me a table: code, URL, supporting CIN or text.
   Mark anything else unverified.
3. Add tests for: a missing character at the start, middle and end; one extra
   character; two identifiers on one line; a header row; zero-width spaces.
   Tests involving the current year must still pass next year.
4. Check and screenshot these states at 360px and 1280px: empty, all invalid,
   a 500-character line, and 5,000 lines. Tell me if anything freezes.
5. Review the page as a first-time business owner. List the 5 most confusing or
   cluttered things, but don't change them until I pick.

Stop when done.
```

Upload the laptop and phone screenshots here and I'll critique the design, which is worth checking before you deploy. The `[hidden]` CSS bug is a real AI mistake you could show in your video, though Antigravity caught it itself, so say that honestly.

## User:

> 12/30/2026 15:03:31

PS D:\CIN Checker> python -m http.server 8000
Serving HTTP on :: port 8000 (http://[::]:8000/) ...

## Assistant:

> 12/30/2026 15:03:33

That means the server is running. Leave this window open, then:

1. Open **http://localhost:8000** in your browser (not the `[::]` address).
2. Paste the 7 test lines from my last message into the box, and click the check button if results don't appear on their own.
3. Screenshot the results, then press **F12**, turn on the device toolbar (**Ctrl+Shift+M**), set the width to **360**, and screenshot again.

Upload both screenshots here and I'll check the results and design. When you're done, press **Ctrl+C** in PowerShell to stop the server.

## User:

> 12/30/2026 15:04:17

![1798623352920_image.png](data:image/webp;base64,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)

## Assistant:

> 12/30/2026 15:04:25

> Tallying the invalid entries against the company count.
>
> - Tallying the invalid entries against the company count.
> - **Done**

The counts are right so far: 2 valid, 5 invalid, and line 2 caught as a duplicate. The page looks clean, but it has some real problems:

- **The sentence under Findings repeats five other columns.** It wraps into a tall row, so only one result fits on screen.
- **The counts appear twice**, in the large cards and again in the filter buttons.
- **"Companies 5" is misleading.** It seems to include three invalid CINs.
- **Copy and Export sit by the input box**, though they act on the results.

Also, my test year 2027 stops being "future" on 1 January, two days from now. Use 2099 instead, and make sure the app's example and tests don't rely on 2027.

Paste this into Antigravity:

```text
UI changes after testing with 7 lines:
1. Remove the five summary cards. Keep the filter chips with counts as the only
   summary.
2. Companies and LLPs counts include valid identifiers only.
3. In the table, Findings should be empty or very short for clean valid rows,
   since the columns already say it. Show full text for errors and warnings.
   Keep rows compact so at least 5 results are visible on a laptop.
4. Move Copy summary and Export CSV to the Results heading.
5. Make the input box shorter, growing as lines are added.
6. Replace any test or example that relies on 2027 being a future year with a
   year calculated from today's date.
Show new screenshots at 1280px and 360px.
```

Before you send it, can you scroll down and upload the rows for lines 2–7, plus the 360px phone view? I haven't seen the error messages yet, and they matter most.

## User:

> 12/30/2026 15:54:28

Ran search for hardcoded future years · Exited with code 1
Edited parser.js
Edited parser.test.js
Edited index.html
Edited styles.css
Edited ui.js
Ran check hardcoded years and run tests
Canceled start local HTTP server
Messaged Responsive UI Verifier (browser)

Updated the parser counts, unit tests, and compact UI layout, and started browser verification at `1280×800` and `360×780`. Waiting for the report.

Analyzed final_step_64.png
Edited ui.js
Edited styles.css
Edited styles.css
Messaged Responsive UI Verifier (browser)

Re-checking the `1280×800` laptop view after tightening row compactness and textarea max-height.

Analyzed final_step_70.png
Messaged Responsive UI Verifier (browser)

Updated `1280×800` laptop view verified with 5+ rows visible above the fold. Waiting on the final `360×780` phone screenshot.

Analyzed final_step_76.png
Killed task Start local HTTP server
Ran run parser unit tests

All 6 UI changes are implemented and verified:

1. **Summary cards removed:** Only the filter chips with live counts remain in [index.html](file:///d:/CIN%20Checker/index.html) and [ui.js](file:///d:/CIN%20Checker/src/ui.js).
2. **Valid-only entity counts:** `Companies (N)` and `LLPs (N)` in [parser.js](file:///d:/CIN%20Checker/src/parser.js) and [ui.js](file:///d:/CIN%20Checker/src/ui.js) now count valid identifiers only (`Companies (8)`, `LLPs (2)` on the example batch), covered by [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js).
3. **Compact valid rows & full error/warning text:** Clean valid rows show only minimal metadata (`NIC 17110` or empty + any cleaning note) while warnings and errors show full messages. On `1280×800`, 5 full rows plus most of row 6 fit above the fold without scrolling.
4. **Moved Copy summary & Export CSV:** Both buttons now sit alongside the `Results` heading in `.results-header`.
5. **Shorter auto-growing input box:** Starts at `64px` (`3` rows) and grows automatically up to `136px` as lines are added.
6. **Dynamic future-year checks:** Verified zero hardcoded future years (`2027`–`2099`) across `src/`, `tests/`, and `index.html`; future-year checks compute from `new Date().getFullYear()`.

### Verification
- **Unit tests (`node --test`):** 10/10 tests pass after final edits (`65.3 ms` for 5,000 lines).
- **Browser check (`1280×800` & `360×780`):** Zero console errors and zero horizontal overflow (`1264.8 px <= 1280 px` on laptop; `344.8 px <= 360 px` on phone).

### Updated Screenshots

**Laptop (`1280×800`)**
![Laptop 1280x800 view showing compact input, filter chips, Results actions, and 5+ visible rows](file:///C:/Users/Tarunika/.gemini/antigravity/brain/ea00f054-19bb-4ff3-891a-af808412d6ba/browser_evidence/ab67d851-e173-4d04-bd13-a0e3ec390024/final_step_70.png)

**Phone (`360×780`)**
![Phone 360x780 view showing auto-sized input, Results actions, filter chips, and stacked cards](file:///C:/Users/Tarunika/.gemini/antigravity/brain/ea00f054-19bb-4ff3-891a-af808412d6ba/browser_evidence/ab67d851-e173-4d04-bd13-a0e3ec390024/final_step_76.png)

Ready to start Step 3 (commit in small steps, push to public GitHub repo `cin-llpin-checker`, deploy to GitHub Pages, and verify the live link) whenever you give the go-ahead.

## Assistant:

> 12/30/2026 15:54:34

Hold off on Step 3. I still haven't seen the new UI or any error rows, because those screenshot links only open on your computer.

It also looks like my earlier "not ready" checks haven't been done. There's no explanation of the failed test or source table, and the test count is still 10. Send this:

```text
Don't start step 3 yet. These are still open:

1. The first test run exited with code 1. Show each failure and its cause, and
   say whether you changed the code or the expected result.
2. Open each source URL in the README and confirm it shows the code it's cited
   for. Give a table: code, URL, supporting text or CIN. Mark the rest
   unverified.
3. Add tests for a missing character at the start, middle and end, one extra
   character, two identifiers on one line, a header row and zero-width spaces.
4. Check empty, all invalid, a 500-character line and 5,000 lines at 360px and
   1280px. Tell me if anything freezes.

Report actual results, including anything that fails. Stop when done.
```

While it runs, start your local server again, press **Ctrl+F5** to reload, and upload:

1. The result rows for your 7 test lines, scrolled down.
2. The same at 360px width.

One thing to try yourself: paste about 30 lines. The input box now stops growing at about 6 lines, which may feel cramped for a CA checking a long list.

## User:

> 12/30/2026 16:02:13

Mudunjutha illaya?

## Assistant:

> 12/30/2026 16:02:18

> Checking whether the job is finished yet.
>
> - Checking whether the job is finished yet.
> - **Done**

Illa, innum mudiyala. App work pannudhu, aana **innum online-la podala**, so submit panna live link illa.

Baaki irukkuradhu:

1. **Check pannunga:** En last message-la irundha prompt-a Antigravity-ku anuppunga (failed test, source links, extra tests, empty/long input). Innum anuppalana, adhu dhaan next step.
2. **UI paarunga:** Unga 7 test lines-oda result rows-um, phone view (360px) screenshot-um inga upload pannunga.
3. **Deploy:** Adhukku appuram Antigravity-ku Step 3 approve pannunga (GitHub push + GitHub Pages). Live link-a incognito window-la open panni check pannunga.
4. **AI chats:** Indha chat-um Antigravity chat-um Markdown-a `ai-chats/` folder-la pottu push pannunga. Indha Claude chat-ku share link-um venum.
5. **Video:** 5 nimisham, camera on, screen share. Script padikkaama unga sondha words-la pesunga.

Time kammiya irundha, 7 test lines sariya varudha nu paathuttu Step 3-ku ponga. Aana failed test enna aachu nu Antigravity kitta kandippa kelunga. **AI chats and video illana project review-e panna maattanga**, so adhukku time vechikonga.

## User:

> 12/30/2026 16:08:11

Ran check network access for README URLs
Created verify_urls.mjs
Ran check network access for README URLs
Edited parser.test.js
Searched "PTC" "PLC" "OPC" "GOI" "SGC" "FTC" "NPL" "FLC" "GAP" "GAT" "ULL" "ULT" site:taxguru.in OR site:cleartax.in OR site:indiafilings.com OR site:razorpay.com OR site:github.com
Searched "Corporate Identity Number" "state code" "Andaman" "Andhra Pradesh" "Arunachal" "Assam" "Puducherry" "Sikkim" site:taxguru.in OR site:github.com OR site:mca.gov.in OR site:indiafilings.com
Searched "L17110MH1973PLC019786" OR "L27100MH1907PLC000260" OR "L65993PN2007PLC130076" OR "L29269TZ1962PLC000463" OR "L85195TG1984PLC004507" site:ril.com OR site:tatasteel.com OR site:bajajauto.com OR site:lmwglobal.com OR site:zaubacorp.com
Created verify_urls2.mjs
Ran check network access for README URLs

Expanding unit tests and verifying all source URLs directly over HTTP; waiting for the remaining URL checks to finish.

Checked task Check network access for README URLs
Created extract_snippets.mjs
Ran extract supporting text from README URLs

Extracting supporting text snippets from the verified HTTP-200 source URLs.

Analyzed output.txt:L75-182
Edited README.md
Ran run expanded parser tests
Running start local HTTP server
Messaged Responsive UI Verifier (browser)

Updated [README.md](file:///d:/CIN%20Checker/README.md) with verified HTTP-200 URLs and unverified markers, expanded [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js) (11/11 passing), and sent the 4 stress states (`empty`, `all invalid`, `500-char line`, `5,000 lines`) for browser verification at `360×780` and `1280×800`. Waiting for the report.

## Assistant:

> 12/30/2026 16:08:16

> Checking the test table for redundant cases.
>
> - Checking the test table for redundant cases.
> - **Done**

Innum mudiyala: tests **11/11 pass**, aana browser check report-kaaga Antigravity wait pannudhu. Adhu "Stop" aagura varaikkum wait pannunga.

Mudinjadhum idha anuppunga:

```text
Before step 3, show me:
1. The results of the four stress states at both widths, including anything
   that froze or looked broken.
2. The source table: code, URL, and the exact supporting text. A page that only
   returns HTTP 200 is not verification. List every unverified code.
3. The cause of the first failed test run, and whether you changed the code or
   the expected result.
```

Source table vandhadhum, **rendu moonu link-a neengale open panni** andha code page-la irukka nu paarunga. Irukkalana adhu video-ku nalla "AI thappu" example. Sariya irundha, Step 3 approve pannalaam.

## User:

> 12/30/2026 18:54:49

```text
Ran check network access for README URLs
Created verify_urls.mjs
Ran check network access for README URLs
Edited parser.test.js
Searched "PTC" "PLC" "OPC" "GOI" "SGC" "FTC" "NPL" "FLC" "GAP" "GAT" "ULL" "ULT" site:taxguru.in OR site:cleartax.in OR site:indiafilings.com OR site:razorpay.com OR site:github.com
Searched "Corporate Identity Number" "state code" "Andaman" "Andhra Pradesh" "Arunachal" "Assam" "Puducherry" "Sikkim" site:taxguru.in OR site:github.com OR site:mca.gov.in OR site:indiafilings.com
Searched "L17110MH1973PLC019786" OR "L27100MH1907PLC000260" OR "L65993PN2007PLC130076" OR "L29269TZ1962PLC000463" OR "L85195TG1984PLC004507" site:ril.com OR site:tatasteel.com OR site:bajajauto.com OR site:lmwglobal.com OR site:zaubacorp.com
Created verify_urls2.mjs
Ran check network access for README URLs

Expanding unit tests and verifying all source URLs directly over HTTP; waiting for the remaining URL checks to finish.

Checked task Check network access for README URLs
Created extract_snippets.mjs
Ran extract supporting text from README URLs

Extracting supporting text snippets from the verified HTTP-200 source URLs.

Analyzed output.txt:L75-182
Edited README.md
Ran run expanded parser tests
Running start local HTTP server
Messaged Responsive UI Verifier (browser)

Updated [README.md](file:///d:/CIN%20Checker/README.md) with verified HTTP-200 URLs and unverified markers, expanded [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js) (11/11 passing), and sent the 4 stress states (`empty`, `all invalid`, `500-char line`, `5,000 lines`) for browser verification at `360×780` and `1280×800`. Waiting for the report.

Found subagent
Canceled restart local HTTP server

Restarted the local test server on `127.0.0.1:4173` after the system restart; waiting on the browser subagent's stress-test report.

Killed task Restart local HTTP server
Ran run parser unit tests

Here are the results for all four checks. Step 3 has not been started.

---

### 1. First Test Failure, Cause, and What Changed

- **Failing test:** `CSV export neutralizes spreadsheet formula injection` at [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js) (first run: 9 passed, 1 failed, exit code `1`).
- **Observed error:**
  - Actual: `"'"+SUM(1,2)"'` (`"'+SUM(1,2)"`)
  - Expected: `"'+SUM(1,2)"` (`'+SUM(1,2)`)
- **Cause:** `+SUM(1,2)` contains a comma `,`, so `sanitizeCsvCell` in [csv.js](file:///d:/CIN%20Checker/src/csv.js) both prefixed `'` (to neutralize `+`) **and** wrapped the cell in double quotes (`"..."`) for valid CSV escaping.
- **What changed:** Changed **the expected result in the test** (`'"\'+SUM(1,2)"'`), not the code in `src/csv.js`.

---

### 2. Source URL Verification & Code Table

Opening the original URLs in `README.md` directly via HTTP revealed that two paths returned `404` (`taxguru.in/company-law/why-corporate-identity-number-cin-know-structure-of-cin.html` and `learn.cspratik.com/blog/state-codes-and-cin-format-guide/`), `drreddys.com` returned `403` (Cloudflare), and the root homepages (`mca.gov.in`, `tatasteel.com`, `ril.com`, `bajajauto.com`, `ddvat.gov.in`, `companysregistration.com`, `falconebiz.com`) did not display the cited codes/CINs.

I resolved and fetched the live `200 OK` pages instead, and updated [README.md](file:///d:/CIN%20Checker/README.md) with those verified URLs and explicit unverified markers.

#### Company Type Codes

| Code | URL (all `200 OK`) | Supporting CIN / Text Observed | Verification |
| :--- | :--- | :--- | :--- |
| `PTC` | https://taxguru.in/company-law/types-company-registrations-india.html | `U34100HR1994PTC073173`, `Private Limited Company (PTC)` | Verified |
| `PLC` | https://investors.bajajauto.com/notes-to-standalone-financial-statements/ | `L65993PN2007PLC130076` | Verified |
| `OPC` | https://taxguru.in/company-law/types-company-registrations-india.html | `U67190DL1996OPC078228`, `One Person Company (OPC)` | Verified |
| `GOI` | https://taxguru.in/company-law/types-company-registrations-india.html | `U40104MH1987GOI149458`, `Government of India Company, Centre (GOI)` | Verified |
| `SGC` | https://www.optcl.co.in/contactus.aspx | `U40102OR2004SGC007553` | Verified |
| `FTC` | https://taxguru.in/company-law/types-company-registrations-india.html | `U74900DL2012FTC236516`, `Subsidiary of a Foreign Company as Private Limited Company (FTC)` | Verified |
| `NPL` | https://taxguru.in/company-law/types-company-registrations-india.html | `U74899DL1994NPL061852`, `Section 8 Company – Not for Profit (NPL)` | Verified |
| `FLC` | https://taxguru.in/company-law/types-company-registrations-india.html | `U27100GJ1976FLC013787`, `Financial Lease Company as Public Limited (FLC)` | Verified |
| `GAP` | https://taxguru.in/company-law/types-company-registrations-india.html | `U80301WB1947GAP015157`, `General Association Public (GAP)` | Verified |
| `GAT` | https://taxguru.in/company-law/types-company-registrations-india.html | `U40101TN2007GAT063283`, `General Association Private (GAT)` | Verified |
| `ULL` | https://taxguru.in/company-law/types-company-registrations-india.html | `U20293KA1975ULL002755`, `Public Limited Company with Unlimited Liability (ULL)` | Verified |
| `ULT` | https://taxguru.in/company-law/types-company-registrations-india.html | `U74300DL1996ULT082136`, `Private Limited Company with Unlimited Liability (ULT)` | Verified |

#### State & ROC Codes

*(Shorthand URLs below: **TG** = `https://taxguru.in/company-law/types-company-registrations-india.html`, **CSP** = `https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/`, **FB** = `https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html`.)*

| Code | URL (`200 OK` unless unverified) | Supporting CIN / Text Observed | Verification |
| :--- | :--- | :--- | :--- |
| `AN` | CSP | `AN Andaman and Nicobar Islands` | Verified (guide) |
| `AP` | TG | `U29309AP2017FTC105878` | Verified (CIN) |
| `AR` | CSP | `AR Arunachal Pradesh` | Verified (guide) |
| `AS` | TG | `U74999AS2017OPC017743` | Verified (CIN) |
| `BR` | TG | `U40102BR2012SGC018495` | Verified (CIN) |
| `CH` | CSP | `CH Chandigarh` | Verified (guide) |
| `CT` | FB | `Chhattisgarh CT` | Verified (guide) |
| `DD` | CSP | `DD Daman and Diu` | Verified (guide) |
| `DL` | TG | `U74899DL1995PLC066685` | Verified (CIN) |
| `DN` | CSP | `DN Dadra and Nagar Haveli` | Verified (guide) |
| `GA` | TG | `U67120GA1994GAP001595` | Verified (CIN) |
| `GJ` | TG | `U45200GJ1988SGC010493` | Verified (CIN) |
| `HP` | CSP | `HP Himachal Pradesh` | Verified (guide) |
| `HR` | TG | `U34100HR1994PTC073173` | Verified (CIN) |
| `JH` | TG | `U10200JH1956GOI000581` | Verified (CIN) |
| `JK` | FB | `Jammu and Kashmir JK` | Verified (guide) |
| `KA` | https://en.wikipedia.org/wiki/Corporate_Identification_Number | `L01631KA2010PTC096843` | Verified (CIN) |
| `KL` | FB | `Kerala KL` | Verified (guide) |
| `LD` | FB | `Lakshadweep LD` | Verified (guide) |
| `LH` | FB | `Ladakh LH` | Verified (guide) |
| `MH` | TG | `U72900MH2007PLC234712` | Verified (CIN) |
| `ML` | FB | `Meghalaya ML` | Verified (guide) |
| `MN` | FB | `Manipur MN` | Verified (guide) |
| `MP` | FB | `Madhya Pradesh MP` | Verified (guide) |
| `MZ` | FB | `Mizoram MZ` | Verified (guide) |
| `NL` | FB | `Nagaland NL` | Verified (guide) |
| `OR` | https://www.optcl.co.in/contactus.aspx | `U40102OR2004SGC007553` | Verified (CIN) |
| `PB` | TG | `U70101PB1988ULL008752` | Verified (CIN) |
| `PN` | https://investors.bajajauto.com/notes-to-standalone-financial-statements/ | `L65993PN2007PLC130076` | Verified (CIN) |
| `PY` | FB | `Puducherry PY` | Verified (guide) |
| `RJ` | FB | `Rajasthan RJ` | Verified (guide) |
| `SK` | FB | `Sikkim SK` | Verified (guide) |
| `TG` | TG | `U74120TG2015OPC101795` | Verified (CIN) |
| `TN` | TG | `U34200TN2007PTC072876` | Verified (CIN) |
| `TR` | FB | `Tripura TR` | Verified (guide) |
| `TZ` | FB | `Coimbatore (TZ)` | Verified (guide) |
| `UP` | TG | `U15311UP2004PTC029051` | Verified (CIN) |
| `UR` | FB | `Uttarakhand UT (earlier UR)` | Verified (guide) |
| `WB` | TG | `U51909WB1995PTC073565` | Verified (CIN) |
| `OD` | FB | `Odisha now uses OD (earlier OR)` | Secondary guide only |
| `TS` | FB | `Telangana TS (earlier TG)` | Secondary guide only |
| `CG` | CSP | `CG Chhattisgarh` | Secondary guide only |
| `UT` | FB | `Uttarakhand UT (earlier UR)` | Secondary guide only |
| `UK` | https://gist.github.com/tumulr/c8b75f44b41b4fa15730 | `{ id : UK , name : Uttarakhand }` (general state gist, not MCA CINs) | **Unverified for CIN** |
| `UA` | — | Not found in any opened URL | **Unverified** |
| `LA` | — | Not found in any opened URL | **Unverified** |
| `DC`, `MR`, `ME`, `UW`, `WR` | FB | `New in 2026: five new ROC codes... DC, MR, ME, UW and WR` (`MR` also on CSP) | **Unverified on MCA / no real CIN confirmed** |

---

### 3. New Unit Tests Added

Expanded [parser.test.js](file:///d:/CIN%20Checker/tests/parser.test.js) and ran `node --test`:
- **Missing character:** start (`17110MH1973PLC019786`, `AB-1234`), middle (`L1711MH1973PLC019786`, `L17110M1973PLC019786`, `L17110MH197PLC019786`, `L17110MH1973PC019786`), and end (`L17110MH1973PLC01978`, `AAB-123`).
- **One extra character:** start (`LL17110MH1973PLC019786`), middle (`L17110MH1973PLLC019786`, `L17110-MH1973PLC019786`), end (`L17110MH1973PLC0197869`), and LLPIN (`AAAB-1234`, `AAB-12345`).
- **Two identifiers on one line:** space-separated, comma-separated, and tab-separated pairs all rejected as `Multiple` rather than joined.
- **Header rows:** multi-column (`CIN\tCompany Name`), single-column (`CIN`), and CSV-quoted (`"LLPIN","Entity"`).
- **Zero-width spaces:** `\uFEFF`, `\u200B`, `\u200C`, `\u200D`, `\u2060` inside and around CINs and LLPINs.
- **Result:** **11/11 tests passed** (`338.1 ms` total; 5,000-line parse in `57.5 ms`).

---

### 4. Browser Stress States (`360px` and `1280px`)

#### Results at `360×780` (verified prior to a mid-session server restart)
1. **Empty state:** `#empty-state` visible; `#filter-bar`, `#all-wrong-banner`, `#results-table-wrap`, and `#pagination-bar` hidden (`boundingBox: null`). Zero overflow (`maxRight = 344.8 <= 360`).
2. **All invalid (`BAD1`, `aab1234`, `L1711MH1973PLC019786`, `F01234`):** Rendered in `607 ms` with `#all-wrong-banner` visible, `All (4)`, `Valid (0)`, `Invalid (4)`, `Companies (0)`, `LLPs (0)`, no freeze, zero overflow (`344.8 <= 360`).
3. **500-character line (`'A'.repeat(500)`):** Rendered in `839 ms`, truncated visually to 80 chars + `… (+420 chars)`, wrapped cleanly inside the card with `#all-wrong-banner` visible, no freeze, zero overflow (`344.8 <= 360`).
4. **5,000 lines:**
   - **Initial fill + render (`OP_TIMEOUT`):** Playwright `fill()` (~105 KB payload) + waiting for `#pagination-bar` hit `OP_TIMEOUT` at the browser runner RPC boundary, so the exact initial render duration in `ms` was not captured. Inspecting the page immediately afterward confirmed it did **not** crash and finished rendering (`All (5000)`, `Valid (5000)`, `Warnings (2499)`, `Companies (2500)`, `LLPs (2500)`, `Page 1 of 50`). *(Likely contributor: `resizeTextarea()` in [ui.js](file:///d:/CIN%20Checker/src/ui.js) sets `height = 'auto'` before clamping to `136px`, forcing a full layout pass on a 5,000-line textarea.)*
   - **Pagination & filtering:** Clicking `Next` updated to Page 2 in `418 ms`; clicking `LLPs (2500)` filtered to 25 pages in `416 ms` with zero overflow (`344.8 <= 360`).

#### What Could Not Be Verified
- **`1280×800` for these 4 stress states** and a clean re-timing of the **5,000-line paste**: A system server restart occurred mid-session and replaced the script-capable `webview_browser` tool with an action-based browser tool that lacks `setViewportSize`, `boundingBox`/overflow inspection, and script timing, so `1280×800` stress tests could not be executed. (All `1280×800` example/filter/layout checks from the previous pass remain valid for the unchanged UI code.)
```

## Assistant:

> 12/30/2026 18:55:03

> Checking the state-code warnings against the guide.
>
> - Checking the state-code warnings against the guide.
> - **Done**

**Nalla progress. Chinna fix pannittu Step 3-ku pogalaam.** Failed test-la test-oda expected value dhaan thappu, code sariya irundhuchu. CSV-la comma irundha quotes podanum.

Source table-la oru prachanai irukku. Munnadi `LH`, `TZ` madhiri codes-ku **real CIN irukku**-nu sonnadhu, ippo blog guide mattum dhaan kaatudhu, aana adhaiyum "Verified" nu pottirukku. Idhu video-ku nalla "AI thappu" example.

Idha anuppunga:

```text
Approved for step 3, after these fixes:
1. In README, "Verified" means a real CIN with a source link. Label guide-only
   codes "Listed in a secondary guide". Do not claim MCA verification.
2. Make alias warnings neutral: "Alternative code for <state>; confirm on MCA".
3. Delete the temporary scripts (verify_urls*.mjs, extract_snippets.mjs) and
   output files.
4. Run the tests, then commit in small steps, push to the public repo
   cin-llpin-checker, deploy to GitHub Pages and verify the live link.
```

5,000 lines test-a neengale pannunga. PowerShell-la (server odaadha innoru window-la) idha run pannunga:

```powershell
1..5000 | % { "U72200KA2015PTC{0:D6}" -f $_ } | Set-Clipboard
```

App-la paste pannunga. **5000 valid, 0 warnings** varanum. Evlo seconds aagudhu, freeze aagudha nu paarunga.

Live aanadhum, link-a **phone-la open panni** screenshot anuppunga. Design-a kadaisiya oru thadava paakalaam.

## User:

> 12/30/2026 18:58:43

Na frontend and backend run pannanum pannitu output pakanum Enaku comments tha terminal la run panrathuku

## Assistant:

> 12/30/2026 18:58:47

> Setting up commands to run the app and tests.
>
> - Setting up commands to run the app and tests.
> - **Done**

Unga project-la **backend illa**, frontend mattum dhaan. Checking ellaam browser-laye nadakkudhu, adhanaala oru server podhum.

**Terminal 1: app run panna**

```powershell
cd "D:\CIN Checker"
python -m http.server 8000
```

Idhai close panna koodadhu.

**Terminal 2: browser-la open panna**

```powershell
start http://localhost:8000
```

App-la **Try an example** click pannunga, output varum.

**Terminal 2: tests run panna** (parser logic sariya irukka nu paaka)

```powershell
cd "D:\CIN Checker"
node --test
```

`pass 11`, `fail 0` nu varanum.

Server-a niruthanum na Terminal 1-la **Ctrl+C** press pannunga. Edhaavadhu error vandha, adha copy panni inga anuppunga.

## User:

> 12/30/2026 19:24:05

PS D:\CIN Checker> node --test
✔ valid CINs across all 12 standard company types and verified state/ROC codes (4.3962ms)
✔ valid LLPINs report Not in LLPIN / Not applicable for company-only fields (0.7461ms)
✔ every positional error type on a 21-char CIN is reported with position, found and expected (0.5473ms)
✔ future year uses current year dynamically and is a hard error; pre-1850 is a warning (0.6826ms)
✔ alias state codes, unconfirmed ROC codes, unknown type codes, and L+PTC/OPC warnings (0.9641ms)
✔ missing hyphen LLPIN and foreign company registration numbers (1.3142ms)
✔ missing character at start, middle, and end plus one extra character across CIN and LLPIN (6.8711ms)
✔ two identifiers on one line, header rows, and zero-width spaces (2.6248ms)
✔ messy pastes from Excel and emails, header rows, duplicates, and two IDs on one line (2.3264ms)
✔ CSV export neutralizes spreadsheet formula injection (1.7219ms)
✔ parses 5,000 lines accurately and quickly (90.5645ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 402.4069
PS D:\CIN Checker>

## Assistant:

> 12/30/2026 19:24:08

**Ellaa 11 tests-um pass, 0 fail.** Parser logic unga tests-padi sariya velai seiyudhu. Video-la idha kaatalaam.

Ippo **deploy** pannunga. Munnadi naan sonna "approved for step 3" prompt-a innum anuppalana, ippo Antigravity-ku anuppunga:

```text
Approved for step 3, after these fixes:
1. In README, "Verified" means a real CIN with a source link. Label guide-only
   codes "Listed in a secondary guide". Do not claim MCA verification.
2. Make alias warnings neutral: "Alternative code for <state>; confirm on MCA".
3. Delete the temporary scripts and output files.
4. Run the tests, then commit in small steps, push to the public repo
   cin-llpin-checker, deploy to GitHub Pages and verify the live link.
```

GitHub login kettaa neenga pannunga; **password-o token-o chat-la paste panna koodadhu**, adha submit panra chats-la therinjidum.

Live link vandhadhum adha inga anuppunga, phone-la eduthha screenshot-oda.

## User:

> 12/30/2026 19:28:01

ipoo naan git la push pannanum

## Assistant:

> 12/30/2026 19:28:05

GitHub-la mudhalla **github.com/new** poi `cin-llpin-checker` nu oru **Public** repo create pannunga. README, .gitignore edhuvum tick panna vendaam.

Appuram PowerShell-la:

```powershell
cd "D:\CIN Checker"
git init
git status
```

`git status` list-la `verify_urls*.mjs`, `extract_snippets.mjs`, `output.txt` madhiri temporary files irundha delete pannunga. Appuram:

```powershell
git add .
git commit -m "Add CIN and LLPIN checker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cin-llpin-checker.git
git push -u origin main
```

`YOUR_USERNAME` idathula unga GitHub username podunga. `remote origin already exists` nu vandha, `git remote set-url origin <url>` use pannunga.

**GitHub Pages on panna:** repo → **Settings → Pages** → Source: **Deploy from a branch** → `main`, `/ (root)` → **Save**. Konja nimisham kazhichu link inga varum:

`https://YOUR_USERNAME.github.io/cin-llpin-checker/`

**AI chats:** export pannina `.md` files-a `ai-chats` folder-la pottu, idha run pannunga (kaali folder-a git push pannaadhu):

```powershell
git add ai-chats
git commit -m "Add AI chat exports"
git push
```

Edhaavadhu error vandha output-a inga paste pannunga.

## User:

> 12/30/2026 19:32:48

illa naan first deploy panniren

## Assistant:

> 12/30/2026 19:32:52

> Comparing deployment options for the site.
>
> - Comparing deployment options for the site.
> - **Done**

Sari, git illama mudhalla deploy panna **Netlify Drop** use pannalaam.

1. **app.netlify.com/drop** open panni free account-la **login pannunga**. Login illaama potta site konja nerathula poyidum.
2. `D:\CIN Checker` folder-a apdiye page-la **drag and drop** pannunga. `index.html` andha folder-oda nera ulla irukkanum.
3. `https://something.netlify.app` nu link varum. Site settings-la peru `cin-llpin-checker` madhiri maathikalaam.
4. Link-a **incognito window-la** um **phone-la** um open pannunga. Password kekkaama open aaganum. **Try an example** click panni results varudha nu paarunga.

Deploy aanaalum **public GitHub repo kandippa anuppanum**, so git push appuram pannunga. Code maathina Netlify-la folder-a marubadiyum drag pannanum.

Live link vandhadhum inga anuppunga.

## User:

> 12/30/2026 19:33:12

vercel la deploy pannalama??

## Assistant:

> 12/30/2026 19:33:15

Aamaa, **Vercel free-a use pannalaam**, git illaamalum. Node unga kitta irukku, so PowerShell-la:

```powershell
cd "D:\CIN Checker"
npx vercel login
npx vercel --prod
```

- `npx` install panna kettaa **y** kudunga. Login browser-la mudiyum.
- Questions-ku: set up and deploy → **Y**, project name → `cin-llpin-checker`, directory → `./`, settings maathanuma → **N**.
- Framework kettaa **Other**. Build command edhuvum vendaam.

Mudivula varra **Production** link-a (`something.vercel.app`) dhaan submit pannanum. Random-a neela peru irukkura preview link login kekkalaam.

Link-a **incognito window-la** um **phone-la** um open panni check pannunga, appuram inga anuppunga.

## User:

> 12/30/2026 19:36:47

PS D:\CIN Checker> git init
Reinitialized existing Git repository in D:/CIN Checker/.git/
PS D:\CIN Checker> git status
On branch main
nothing to commit, working tree clean
PS D:\CIN Checker>

## Assistant:

> 12/30/2026 19:36:50

Nalladhu, **ellaam already commit aagi irukku** (Antigravity pannirukkum). `git add`, `git commit` thevai illa. Push mattum dhaan baaki.

Idha run pannunga:

```powershell
git log --oneline
git remote -v
```

**`git remote -v` edhuvum kaatalana**, github.com/new-la `cin-llpin-checker` nu kaali **Public** repo create pannitu:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/cin-llpin-checker.git
git push -u origin main
```

**Already `origin` kaatunaa**:

```powershell
git push -u origin main
```

Push aanadhum repo link-a incognito-la open panni files theriyudha nu paarunga. Error vandha, moonu commands output-aiyum inga paste pannunga.

## User:

> 12/30/2026 19:37:23

na ipo than first time intha project ahh push panna poren

## Assistant:

> 12/30/2026 19:37:27

Paravaala, simple dhaan. Commit already irukku, so **GitHub-la repo create panni push** pannanum.

**1. Repo create pannunga**
- **github.com/new** open panni login pannunga.
- Repository name: `cin-llpin-checker`
- **Public** select pannunga.
- README, .gitignore, license **edhuvum add panna vendaam**.
- **Create repository** click pannunga.

**2. PowerShell-la** (`YOUR_USERNAME`-ku unga GitHub username podunga):

```powershell
cd "D:\CIN Checker"
git remote add origin https://github.com/YOUR_USERNAME/cin-llpin-checker.git
git push -u origin main
```

**3. Login window vandhaa** **Sign in with your browser** click panni **Authorize** pannunga.

**4. Check pannunga:** GitHub repo page-a refresh pannunga. `index.html`, `src`, `tests`, `README.md` theriyanum.

`remote origin already exists` illa vera error vandha, adha apdiye inga paste pannunga.

## User:

> 12/30/2026 19:38:38

PS D:\CIN Checker> cd "D:\CIN Checker"
PS D:\CIN Checker> git remote add origin https://github.com/YOUR_USERNAME/cin-llpin-checker.git
PS D:\CIN Checker> git push -u origin main
remote: Repository not found.
fatal: repository 'https://github.com/YOUR_USERNAME/cin-llpin-checker.git/' not found
PS D:\CIN Checker>

## Assistant:

> 12/30/2026 19:38:40

`YOUR_USERNAME` apdiye type aayiduchu; adhukku badhila **unga GitHub username** podanum.

```powershell
git remote set-url origin https://github.com/unga-username/cin-llpin-checker.git
git remote -v
git push -u origin main
```

`unga-username`-a maathunga. Unga username GitHub-la right top profile photo click panna theriyum.

Marubadiyum **Repository not found** vandhaa:

- **Repo create pannalaya:** github.com/new-la `cin-llpin-checker` (**Public**) create pannunga.
- **Spelling thappu:** repo page URL-a copy panni, adha `set-url` command-la use pannunga.
- **Vera GitHub account-la login:** Windows **Credential Manager → Windows Credentials**-la `git:https://github.com` remove panni marubadiyum push pannunga.

## User:

> 12/30/2026 19:46:17

Live page
The working page, open to anyone. Not a file and not localhost ithuku naan entha link ahh paste panrathu

## Assistant:

> 12/30/2026 19:46:21

Anga **deploy panna website link** paste pannanum. GitHub repo link illa, `localhost`-um illa.

Neenga edhula deploy pannireengalo adhoda link:

| Host | Link epdi irukkum | Enga kedaikkum |
|---|---|---|
| GitHub Pages | `https://username.github.io/cin-llpin-checker/` | Repo → Settings → Pages |
| Vercel | `https://cin-llpin-checker.vercel.app` | Project → Domains |
| Netlify | `https://something.netlify.app` | Site overview |

**Innum deploy pannalana**, push mudinjadhum GitHub Pages dhaan easy:

1. Repo → **Settings → Pages**
2. Source: **Deploy from a branch**
3. Branch: `main`, folder: `/ (root)` → **Save**
4. 1–2 nimisham kazhichu page-a refresh pannunga; link mela varum.

Submit panradhukku munnadi link-a **incognito window-la** um **phone-la** um open panni, **Try an example** velai seiyudha nu paarunga.

Repo link (`https://github.com/username/cin-llpin-checker`) adhukku irukkura **code repository** field-la thaniya podunga.

## User:

> 12/30/2026 19:46:41

Deploy and git push has been completed

## Assistant:

> 12/30/2026 19:46:46

Super! Deploy-um push-um mudinjadhu. **Submit panradhukku munnadi** idhu baaki.

**1. Live link check** (incognito-la um phone-la um)
- **Try an example** velai seiyudha?
- 5000 lines paste panna freeze aagudha?
- Phone-la side-ku scroll aagama irukka?

**2. AI chats** (idhu illana review-e panna maattanga)
- Chat export extension use panni **indha Claude chat**-a `.md`-a save pannunga. Adhoda **share link**-um eduthukonga.
- Antigravity chat history-a export pannunga.
- Rendayum `ai-chats` folder-la pottu:

```powershell
cd "D:\CIN Checker"
git add ai-chats
git commit -m "Add AI chat exports"
git push
```

- GitHub-la file-a open panni **unga messages full-a** irukka nu paarunga. Passwords illa tokens irukka koodadhu.

**3. Video** (5 nimisham, camera on, screen share)
- App-a use panni kaatunga.
- Oru example: paste → `parser.js` → result.
- Unga decision: backend illa, so data browser-a vittu pogaadhu.
- AI thappu: codes-ku blog mattum irundhum "Verified" nu pottadhu. **Adha fix aayirukka nu README-la paarunga.**
- "Valid"-na format sari mattum dhaan; company irukka nu check pannaadhu.

**4. Anupa vendiyadhu:** live link, GitHub repo link, AI chats, video link. Video link-um incognito-la open aagudha nu paarunga.

Live link-a inga anuppunga, phone screenshot-oda; design-a kadaisiya paakuren.

## User:

> 12/30/2026 19:52:12

2. AI chats (idhu illana review-e panna maattanga)

* Chat export extension use panni indha Claude chat-a `.md`-a save pannunga. Adhoda share link-um eduthukonga.
* Antigravity chat history-a export pannunga.
* Rendayum `ai-chats` folder-la pottu:

powershell

```powershell
cd "D:\CIN Checker"
git add ai-chats
git commit -m "Add AI chat exports"
git push
```

* GitHub-la file-a open panni unga messages full-a irukka nu paarunga. Passwords illa tokens irukka koodadhu. ithu epdi panrathu

## Assistant:

> 12/30/2026 19:52:21

Antigravity-la export epdi nu check panren.

> Finding the export steps for each tool.
>
> - Google Antigravity export conversation chat history to Markdown
> - Finding the export steps for each tool.
> - **Done**

## 1. Indha Claude chat

1. Chrome Web Store-la **"Claude chat export markdown"** nu search panni oru extension install pannunga. Reviews-um permissions-um paarunga.
2. **claude.ai-ai browser-la** open panni indha chat-ku ponga.
3. Extension icon click → **Markdown** → Export. File **Downloads** folder-ku varum.
4. Chat-oda mela right side **Share** button → link create panni copy pannunga.

## 2. Antigravity chat

1. Antigravity-la agent chat open pannunga.
2. Chat panel-la **three dots (···) → Export** click pannunga.

Click panni **edhuvum nadakkalana** (indha [bug report](https://discuss.ai.google.dev/t/experiencing-issues-with-conversation-export/180854) irukku):

1. **Help → Toggle Developer Tools → Network** tab open pannunga.
2. Marubadiyum **··· → Export** click pannunga.
3. `ConvertTrajectoryToMarkdown` request-a click panni, **Response**-la irukkura text-a copy pannunga.
4. Notepad-la paste panni `antigravity-chat.md` nu save pannunga. Aarambathula `{"markdown":"` um kadaisila `"}` um irundha eduthudunga. Text-la `\n` nu niraya theriinja sollunga, convert panna command tharen.

## 3. Folder-la pottu push

Files-a `D:\CIN Checker\ai-chats` folder-ku copy pannunga. Appuram:

```powershell
cd "D:\CIN Checker"
git add ai-chats
git commit -m "Add AI chat exports"
git push
```

## 4. Check

GitHub-la rendu file-um open panni **unga messages full-a** irukka nu paarunga. Antigravity-la vera vera chats use pannirundha, **ellaathaiyum** export pannunga. Repo public, so password illa token irukka nu paarunga.

**Indha chat-a kadaisiya export pannunga**, ippo pannina pinnaadi pesuradhu miss aagum.

---

**Sources:**

- [Experiencing issues with conversation export](https://discuss.ai.google.dev/t/experiencing-issues-with-conversation-export/180854)
- [# Experiencing issues with conversation export](https://discuss.ai.google.dev/t/experiencing-issues-with-conversation-export/180854.md)
- [Long conversation will not open / cannot export](https://discuss.ai.google.dev/t/long-conversation-will-not-open-cannot-export/188623)
- [antigravity history](https://pypi.org/project/antigravity-history/)
- [pypi.org](https://pypi.org/project/antigravity-history/0.2.5/)
- [pypi.org](https://pypi.org/project/antigravity-history/0.2.1/)
- [Google AI Developers Forum](https://discuss.ai.google.dev/t/request-for-functionality-to-be-able-to-export-session-conversation/206022)

## User:

> 12/30/2026 19:56:56

![1798640911993_image.png](data:image/webp;base64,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)

## Assistant:

> 12/30/2026 19:57:04

> Checking the export extension's setup steps.
>
> - Checking the export extension's setup steps.
> - **Done**

Extension install aayiduchu, login-um mudinjadhu. **Indha dashboard page-la edhuvum panna vendaam.**

1. Mudhal tab-ku ponga (**CIN and LLPIN checker web pa…**, unga Claude chat).
2. Page-a **F5** press panni refresh pannunga.
3. Chat-a mela varaikkum scroll pannunga, appo ellaa messages-um load aagum.
4. Address bar pakkathula irukkura **extension icon** (keezh-arrow) click pannunga. Illana page-laye **Export** button irukkaanu paarunga.
5. Format **Markdown** select panni, **ellaa messages-um** select aagirukka nu paathu export pannunga.
6. **Downloads** folder-la irukkura `.md` file-a `D:\CIN Checker\ai-chats` folder-ku copy pannunga.
7. File-a Notepad-la open panni unga **mudhal message-um kadaisi message-um** irukka nu check pannunga.

Markdown-ku **pay panna sonna** pay pannaadheenga; vera free export extension try pannunga.

Unga Gmail tab-la project **due** nu theriyudhu, so andha mail-la deadline time-a ippove paarunga. Video innum baaki irundha, adhukku time vechikonga.

## User:

> 12/30/2026 19:59:59

![1798641095006_image.png](data:image/webp;base64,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)

## Assistant:

> 12/30/2026 20:00:03

Settings ellaam sari. **Embed images (Markdown only)**-aiyum tick pannunga, appo neenga upload pannina screenshots-um file-la varum. Matha ticks apdiye irukkattum; Name, Email thevai illa.

Appuram:

1. Mela irukkura **Export** button click pannunga.
2. Format **Markdown** select pannunga.
3. Messages select panna kettaa **Select All** pannitu export pannunga.
4. **Downloads**-la irukkura `.md` file-a `D:\CIN Checker\ai-chats`-ku copy pannunga.
5. Notepad-la open panni, "The task: build a CIN checker" nu aarambikkura unga **mudhal message full-a** irukka nu paarunga.

## User:

> 12/30/2026 20:01:38

C:\Users\Tarunika\Downloads download loacation

## Assistant:

> 12/30/2026 20:01:42

Indha commands-a PowerShell-la run pannunga. Downloads-la irukkura latest `.md` files theriyum:

```powershell
Get-ChildItem "C:\Users\Tarunika\Downloads\*.md" | Sort-Object LastWriteTime -Descending | Select-Object -First 5 Name, LastWriteTime
```

`Claude-...` nu aarambikkura file dhaan indha chat. Adha copy panni push pannunga:

```powershell
cd "D:\CIN Checker"
Copy-Item "C:\Users\Tarunika\Downloads\Claude-*.md" ".\ai-chats\"
git add ai-chats
git commit -m "Add Claude chat export"
git push
```

- Downloads-la **vera Claude chats** export irundha `*` use pannaadheenga; andha file-oda full peru podunga. Repo public.
- **List-la file varalana** export innum aagala. Extension-la **Export → Markdown** marubadiyum click pannunga.
- Antigravity chat `.md`-aiyum idhe `ai-chats` folder-la podunga.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
