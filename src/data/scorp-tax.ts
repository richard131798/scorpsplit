/**
 * ScorpSplit — Canonical 2026 IRS & 51-Jurisdiction S-Corp Tax Truth Table (SSOT)
 * Every page, interactive simulator, Spanish /es/ route, MCP tool, and llms.txt
 * imports directly from this file so dollar figures stay 100% consistent.
 */

export const DATA_AUDIT_DATE = '2026-Q2';
export const TAX_YEAR = 2026;

/** Official 2026 IRS Federal Payroll & Self-Employment Parameters */
export const IRS_2026 = {
  seNetEarningsFactor: 0.9235,
  ssWageBase: 184500, // 2026 Social Security OASDI taxable wage base
  ssTotalRate: 0.124, // 6.2% employer + 6.2% employee
  medicareTotalRate: 0.029, // 1.45% employer + 1.45% employee
  addlMedicareRate: 0.009, // Additional 0.9% Medicare above threshold
  addlMedicareThresholdSingle: 200000,
  addlMedicareThresholdMfj: 250000,
  futaRate: 0.006, // Effective FUTA rate after state SUTA credit
  futaWageBase: 7000,
  futaAnnualMax: 42,
  qbiRate: 0.20, // Section 199A 20% Qualified Business Income deduction
  qbiThresholdSingle: 197300,
  qbiThresholdMfj: 394600,
  defaultComplianceOverhead: 1800, // Solo payroll (~$600/yr) + Form 1120-S CPA (~$1,200/yr)
  form2553Deadline: 'March 16, 2026 (or within 75 days of LLC formation)',
  quarterlyDates: [
    { quarter: 'Q1', period: 'Jan 1 – Mar 31', dueDate: 'April 15, 2026', esPeriod: '1 ene – 31 mar', esDue: '15 de abril de 2026' },
    { quarter: 'Q2', period: 'Apr 1 – May 31', dueDate: 'June 15, 2026', esPeriod: '1 abr – 31 may', esDue: '15 de junio de 2026' },
    { quarter: 'Q3', period: 'Jun 1 – Aug 31', dueDate: 'September 15, 2026', esPeriod: '1 jun – 31 ago', esDue: '15 de septiembre de 2026' },
    { quarter: 'Q4', period: 'Sep 1 – Dec 31', dueDate: 'January 15, 2027', esPeriod: '1 sep – 31 dic', esDue: '15 de enero de 2027' },
  ],
} as const;

export type FilingStatus = 'single' | 'mfj';
export type VerdictCode = 'SWITCH' | 'BORDERLINE' | 'STAY_LLC';
export type AuditRiskLevel = 'LOW' | 'MODERATE' | 'HIGH';

export interface ScorpStateSpec {
  code: string;
  slug: string;
  name: string;
  esName: string;
  /** Extra state-level S-Corp entity tax rate on net income (e.g., CA 1.5%, IL 1.5%, DC 8.25%, TN 6.5%) */
  scorpEntityTaxRate: number;
  /** Minimum annual state S-Corp franchise/entity tax ($) */
  scorpMinTax: number;
  /** Additional local/city warning note (e.g. NYC 8.85% GCT) */
  localWarning?: string;
  /** Top individual state income tax headline */
  personalIncomeTax: string;
  /** State S-Corp return form */
  scorpForm: string;
  /** Does state require separate state S-Corp election beyond federal Form 2553? */
  separateStateElection: boolean;
  /** Practical break-even net profit threshold in this state for solo S-Corp */
  breakEvenProfit: number;
  /** Tier classification */
  tier: 'friendly' | 'moderate' | 'trap';
  /** Official state revenue agency */
  agency: string;
  /** Official .gov revenue URL */
  officialUrl: string;
  /** Unique analytical intro */
  uniqueIntro: string;
  /** Decisive who should skip / when to walk away verdict */
  whoShouldSkip: string;
}

export interface RoleBenchmark {
  slug: string;
  title: string;
  esTitle: string;
  shortTitle: string;
  category: string;
  isSstb: boolean;
  typicalProfitLow: number;
  typicalProfitHigh: number;
  defaultProfit: number;
  recommendedSalaryPct: number;
  minDefensibleSalary: number;
  blsMedianWage: number;
  blsOccupation: string;
  /** Why IRS scrutinizes or accepts this ratio */
  irsDefensibilityNote: string;
  /** Decisive who should skip verdict */
  whoShouldSkip: string;
  uniqueIntro: string;
  faqs: { q: string; a: string }[];
}

export interface ScorpCalcInput {
  netProfit: number;
  w2Salary: number;
  stateCode: string;
  filingStatus?: FilingStatus;
  annualOverhead?: number;
  includeQbiImpact?: boolean;
  nycResident?: boolean;
  /** Existing W-2 day-job wages (e.g. side-gig 1099 contractors who already paid OASDI Social Security) */
  otherW2Income?: number;
}

export interface ScorpCalcResult {
  netProfit: number;
  w2Salary: number;
  salaryPct: number;
  distributions: number;
  otherW2Income: number;
  remainingSsWageBase: number;
  state: ScorpStateSpec;
  filingStatus: FilingStatus;
  annualOverhead: number;
  // Sole Prop / Single-Member LLC taxes
  solePropSeBase: number;
  solePropSsTax: number;
  solePropMedicareTax: number;
  solePropAddlMedicare: number;
  solePropSeTax: number;
  // S-Corp payroll taxes
  scorpEmployerFica: number;
  scorpEmployeeFica: number;
  scorpAddlMedicare: number;
  scorpFuta: number;
  scorpTotalPayrollTax: number;
  // Deltas & surtaxes
  grossFicaSavings: number;
  stateScorpSurtax: number;
  nycScorpSurtax: number;
  qbiDeductionDiff: number;
  estimatedMarginalRate: number;
  qbiTaxDrag: number;
  netAnnualSavings: number;
  monthlySavings: number;
  fiveYearSavings: number;
  effectiveSeRateSoleProp: number;
  effectivePayrollRateScorp: number;
  verdict: VerdictCode;
  auditRisk: AuditRiskLevel;
  /** Solo 401(k) employer profit-sharing cap: 25% of W-2 salary (S-Corp) vs 20% of net SE earnings (Sole Prop) */
  solo401kEmployerCapScorp: number;
  solo401kEmployerCapSoleProp: number;
  /** Estimated 3-year IRS reclassification back-tax + 20% negligence penalty + interest exposure if salary is below defensible floor */
  reclassificationRisk3Yr: number;
  quarterlyEstimatedTax: number;
  quarterlySchedule: {
    quarter: string;
    period: string;
    dueDate: string;
    esPeriod: string;
    esDue: string;
    solePropEst: number;
    scorpEst: number;
    savingsPerQuarter: number;
  }[];
}

export const SCORP_STATES: Record<string, ScorpStateSpec> = {
  TX: {
    code: 'TX',
    slug: 'texas',
    name: 'Texas',
    esName: 'Texas',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'TX Franchise Tax Public Information Report ($0 under $2.47M)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Texas Comptroller of Public Accounts',
    officialUrl: 'https://comptroller.texas.gov/taxes/franchise/',
    uniqueIntro: 'Texas imposes 0% personal income tax and exempts S-Corps under $2.47M in annualized revenue from Texas Franchise Tax, making Texas one of the highest-ROI states in America for a 1099-to-S-Corp conversion.',
    whoShouldSkip: 'Skip the S-Corp election in Texas if your net Schedule C profit is below $75,000/yr — the ~$1,800 annual payroll and Form 1120-S CPA overhead absorbs most of the FICA reduction.',
  },
  FL: {
    code: 'FL',
    slug: 'florida',
    name: 'Florida',
    esName: 'Florida',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'No FL Form F-1120 required if federal-only S-Corp (Sunbiz Annual Report $138.75)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Florida Department of Revenue',
    officialUrl: 'https://floridarevenue.com/taxes/taxesfees/Pages/corporate.aspx',
    uniqueIntro: 'Florida automatically recognizes federal Form 2553 S-Corp elections with 0% personal income tax and $0 state S-Corp income tax, letting solo consultants keep almost every dollar of federal FICA savings.',
    whoShouldSkip: 'Walk away if your net profit is under $75,000/yr or you plan to miss Florida’s May 1 Sunbiz Annual Report deadline (which triggers a non-negotiable $400 late fee).',
  },
  CA: {
    code: 'CA',
    slug: 'california',
    name: 'California',
    esName: 'California',
    scorpEntityTaxRate: 0.015,
    scorpMinTax: 800,
    personalIncomeTax: 'Up to 13.3%',
    scorpForm: 'CA Form 100S ($800 minimum or 1.5% net income)',
    separateStateElection: false,
    breakEvenProfit: 95000,
    tier: 'moderate',
    agency: 'California Franchise Tax Board (FTB)',
    officialUrl: 'https://www.ftb.ca.gov/file/business/types/corporations/s-corporations.html',
    uniqueIntro: 'California taxes S-Corp net income at 1.5% (minimum $800/yr via Form 100S), unlike most states. Because an LLC already owes California’s $800 minimum franchise tax, the incremental S-Corp drag is 1.5% above ~$53,333 in profit — pushing the true solo break-even point to ~$95,000.',
    whoShouldSkip: 'Skip S-Corp in California if your net profit is under $95,000/yr: the 1.5% FTB entity tax plus ~$1,800–$2,400 in payroll and Form 100S preparation erases your FICA savings.',
  },
  NY: {
    code: 'NY',
    slug: 'new-york',
    name: 'New York',
    esName: 'Nueva York',
    scorpEntityTaxRate: 0,
    scorpMinTax: 25,
    localWarning: 'NYC residents face an 8.85% NYC General Corporation Tax (NYC does NOT recognize S-Corp status) — often making S-Corp a net loss inside NYC.',
    personalIncomeTax: 'Up to 10.9% (+3.876% NYC)',
    scorpForm: 'NY Form CT-3-S + Separate NY Form CT-6 Election',
    separateStateElection: true,
    breakEvenProfit: 85000,
    tier: 'trap',
    agency: 'NY Dept. of Taxation and Finance',
    officialUrl: 'https://www.tax.ny.gov/bus/ct/s_corp.htm',
    uniqueIntro: 'New York requires a separate state S-Corp election (Form CT-6) plus a sliding Fixed Dollar Minimum fee ($25–$4,500). Crucially, New York City does NOT recognize S-Corps and levies an 8.85% General Corporation Tax on S-Corp net income inside the five boroughs.',
    whoShouldSkip: 'Walk away immediately if you operate inside New York City (Manhattan, Brooklyn, Queens, Bronx, Staten Island) with under ~$220,000 profit — NYC’s 8.85% GCT usually destroys the federal FICA savings compared to NYC’s 4% UBT.',
  },
  WY: {
    code: 'WY',
    slug: 'wyoming',
    name: 'Wyoming',
    esName: 'Wyoming',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'No State Income Return ($60 Annual Report)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Wyoming Secretary of State',
    officialUrl: 'https://sos.wyo.gov/Business/Default.aspx',
    uniqueIntro: 'Wyoming levies 0% personal income tax and 0% corporate or S-Corp entity tax, making it ideal for Wyoming-resident solo founders — though out-of-state residents cannot escape their home state’s S-Corp rules by forming in Wyoming.',
    whoShouldSkip: 'Do not form a Wyoming S-Corp if you physically live and work in California, New York, or Illinois — your home state will tax the S-Corp anyway and charge Foreign Qualification fees.',
  },
  WA: {
    code: 'WA',
    slug: 'washington',
    name: 'Washington',
    esName: 'Washington',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0% (B&O Tax 1.5%–1.75% on gross receipts applies equally to LLC & S-Corp)',
    scorpForm: 'WA B&O Tax Return (No State Income Return)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Washington Dept. of Revenue',
    officialUrl: 'https://dor.wa.gov/taxes-rates/business-occupation-tax',
    uniqueIntro: 'Washington has no personal or S-Corp net income tax, and its B&O gross receipts tax applies identically to LLCs and S-Corps — meaning solo founders capture 100% of federal FICA savings net of payroll overhead.',
    whoShouldSkip: 'Skip S-Corp in Washington if net profit is under $75,000 or if you have not factored in WA Paid Family & Medical Leave and ESD SUTA quarterly payroll filings.',
  },
  NV: {
    code: 'NV',
    slug: 'nevada',
    name: 'Nevada',
    esName: 'Nevada',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'No State Income Return ($350/yr State Business License + List)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Nevada Department of Taxation',
    officialUrl: 'https://tax.nv.gov/',
    uniqueIntro: 'Nevada charges 0% personal income tax and 0% S-Corp entity income tax. Because Nevada LLCs already pay $350/yr in state license and list fees, switching an existing Nevada LLC to S-Corp taxation adds zero extra state corporate tax.',
    whoShouldSkip: 'Avoid switching under $78,000 net profit, and never form in Nevada solely as a tax shelter if you live in another state.',
  },
  IL: {
    code: 'IL',
    slug: 'illinois',
    name: 'Illinois',
    esName: 'Illinois',
    scorpEntityTaxRate: 0.015,
    scorpMinTax: 0,
    personalIncomeTax: '4.95% flat',
    scorpForm: 'IL Form IL-1120-ST (1.5% Personal Property Replacement Tax)',
    separateStateElection: false,
    breakEvenProfit: 90000,
    tier: 'moderate',
    agency: 'Illinois Department of Revenue',
    officialUrl: 'https://tax.illinois.gov/businesses/taxinformation/income/replacement.html',
    uniqueIntro: 'Illinois imposes a 1.5% Personal Property Replacement Tax (PPRT) on S-Corp net income via Form IL-1120-ST, whereas a single-member sole proprietorship is exempt from PPRT — raising Illinois’s solo break-even profit to ~$90,000.',
    whoShouldSkip: 'Skip S-Corp in Illinois below $90,000 net profit: paying 1.5% PPRT on distributions plus Form IL-1120-ST accounting fees leaves too little net gain.',
  },
  TN: {
    code: 'TN',
    slug: 'tennessee',
    name: 'Tennessee',
    esName: 'Tennessee',
    scorpEntityTaxRate: 0.065,
    scorpMinTax: 100,
    personalIncomeTax: '0%',
    scorpForm: 'TN Form FAE 170 (6.5% Excise Tax after $50,000 standard deduction)',
    separateStateElection: false,
    breakEvenProfit: 145000,
    tier: 'trap',
    agency: 'Tennessee Department of Revenue',
    officialUrl: 'https://www.tn.gov/revenue/taxes/franchise---excise-tax.html',
    uniqueIntro: 'Tennessee does NOT recognize federal pass-through S-Corp exemption from state corporate excise tax: both LLCs and S-Corps pay 6.5% TN Excise Tax on net earnings above the $50,000 standard deduction (minimum $100 franchise tax), whereas an unincorporated sole proprietor avoids F&E.',
    whoShouldSkip: 'If you are currently an unincorporated Tennessee sole proprietor earning under $145,000, forming an LLC/S-Corp triggers Tennessee’s 6.5% Excise Tax (above $50k) — run the exact state surtax column before switching.',
  },
  DC: {
    code: 'DC',
    slug: 'district-of-columbia',
    name: 'District of Columbia',
    esName: 'Distrito de Columbia',
    scorpEntityTaxRate: 0.0825,
    scorpMinTax: 250,
    personalIncomeTax: 'Up to 10.75%',
    scorpForm: 'DC Form D-20 (8.25% Corporate Franchise Tax; $250 min)',
    separateStateElection: false,
    breakEvenProfit: 185000,
    tier: 'trap',
    agency: 'DC Office of Tax and Revenue',
    officialUrl: 'https://otr.cfo.dc.gov/page/corporate-franchise-tax',
    uniqueIntro: 'Washington, D.C. does NOT recognize S-Corp pass-through status for local entity tax purposes and taxes S-Corp net income at the full 8.25% Corporate Franchise Tax rate ($250 minimum) on Form D-20.',
    whoShouldSkip: 'Most solo D.C. consultants should skip S-Corp completely: paying 8.25% D.C. corporate tax on every dollar of S-Corp distribution wipes out federal FICA savings unless your income and W-2 mix are heavily engineered by a D.C. CPA.',
  },
  NJ: {
    code: 'NJ',
    slug: 'new-jersey',
    name: 'New Jersey',
    esName: 'Nueva Jersey',
    scorpEntityTaxRate: 0,
    scorpMinTax: 500,
    personalIncomeTax: 'Up to 10.75%',
    scorpForm: 'NJ Form CBT-100S ($500 minimum CBT under $100k receipts; $750 at $100k–$250k)',
    separateStateElection: false,
    breakEvenProfit: 88000,
    tier: 'moderate',
    agency: 'NJ Division of Taxation',
    officialUrl: 'https://www.nj.gov/treasury/taxation/corp_over.shtml',
    uniqueIntro: 'New Jersey eliminated its separate state S-Corp election hurdle, but still levies a minimum Corporation Business Tax ($500 under $100k gross receipts, $750 at $100k–$250k) on Form CBT-100S, nudging break-even up to ~$88,000.',
    whoShouldSkip: 'Skip S-Corp in New Jersey if net profit sits under $88,000/yr once the $500–$750 minimum CBT and CBT-100S preparation cost are deducted.',
  },
  MA: {
    code: 'MA',
    slug: 'massachusetts',
    name: 'Massachusetts',
    esName: 'Massachusetts',
    scorpEntityTaxRate: 0,
    scorpMinTax: 456,
    personalIncomeTax: '5.0% (+4% over $1M)',
    scorpForm: 'MA Form 355S ($456 minimum excise tax)',
    separateStateElection: false,
    breakEvenProfit: 85000,
    tier: 'moderate',
    agency: 'Massachusetts Dept. of Revenue',
    officialUrl: 'https://www.mass.gov/info-details/massachusetts-corporate-excise-tax',
    uniqueIntro: 'Massachusetts imposes a flat $456 annual minimum corporate excise tax on every S-Corp via Form 355S (additional entity tax only kicks in above $6M in receipts), making break-even clean at ~$85,000.',
    whoShouldSkip: 'Avoid converting in Massachusetts under $85,000 net profit, as the $456 minimum excise plus $500 MA LLC annual report and payroll overhead leave slim net margin.',
  },
  NH: {
    code: 'NH',
    slug: 'new-hampshire',
    name: 'New Hampshire',
    esName: 'Nuevo Hampshire',
    scorpEntityTaxRate: 0.075,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'NH Business Profits Tax (7.5% BPT over $109k gross receipts)',
    separateStateElection: false,
    breakEvenProfit: 130000,
    tier: 'trap',
    agency: 'NH Dept. of Revenue Administration',
    officialUrl: 'https://www.revenue.nh.gov/taxes-glance/business-profits-tax',
    uniqueIntro: 'New Hampshire taxes business entities — including S-Corps — at 7.5% Business Profits Tax (BPT) once gross receipts exceed ~$109,000, though reasonable W-2 compensation is deductible against BPT.',
    whoShouldSkip: 'Skip S-Corp if your New Hampshire business sits near the $109k gross receipts threshold and your distribution share would attract 7.5% BPT without offsetting federal FICA savings.',
  },
  CO: {
    code: 'CO',
    slug: 'colorado',
    name: 'Colorado',
    esName: 'Colorado',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '4.40% flat',
    scorpForm: 'CO Form DR 0106 ($0 state S-Corp entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Colorado Department of Revenue',
    officialUrl: 'https://tax.colorado.gov/business-income-tax',
    uniqueIntro: 'Colorado charges $0 state entity-level S-Corp tax and only $25/yr for its Secretary of State periodic report, letting Colorado solo founders keep full federal FICA savings above ~$75,000.',
    whoShouldSkip: 'Wait until your consistent net profit crosses $75,000/yr so payroll and Form 1120-S accounting fees stay below 25% of your tax savings.',
  },
  GA: {
    code: 'GA',
    slug: 'georgia',
    name: 'Georgia',
    esName: 'Georgia',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '5.19% flat',
    scorpForm: 'GA Form 600S ($0 entity tax under $100k net worth)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'Georgia Department of Revenue',
    officialUrl: 'https://dor.georgia.gov/taxes/business-taxes/corporate-income-and-net-worth-tax',
    uniqueIntro: 'Georgia honors federal S-Corp status cleanly with $0 net worth tax on companies under $100,000 in net worth and straightforward Form 600S pass-through reporting.',
    whoShouldSkip: 'Skip below $76,000 in net Schedule C profit; your effective savings won’t justify running formal quarterly payroll yet.',
  },
  NC: {
    code: 'NC',
    slug: 'north-carolina',
    name: 'North Carolina',
    esName: 'Carolina del Norte',
    scorpEntityTaxRate: 0,
    scorpMinTax: 200,
    personalIncomeTax: '3.99% flat (2026)',
    scorpForm: 'NC Form CD-401S ($200 minimum franchise tax)',
    separateStateElection: false,
    breakEvenProfit: 80000,
    tier: 'friendly',
    agency: 'NC Department of Revenue',
    officialUrl: 'https://www.ncdor.gov/taxes-forms/corporate-income-franchise-tax',
    uniqueIntro: 'North Carolina applies a modest $200 annual minimum franchise tax on S-Corps via Form CD-401S while dropping personal income tax to 3.99% in 2026 — keeping S-Corp ROI strong from ~$80,000 upward.',
    whoShouldSkip: 'Hold off in North Carolina below $80,000 net profit once the $200 franchise tax, $200 NC annual report, and payroll software are tallied.',
  },
  OH: {
    code: 'OH',
    slug: 'ohio',
    name: 'Ohio',
    esName: 'Ohio',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 2.75% (2026 flat; $250k Business Income Deduction)',
    scorpForm: 'OH Form IT 4708 / IT 1140 ($0 entity tax; $0 CAT under $6M)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'Ohio Department of Taxation',
    officialUrl: 'https://tax.ohio.gov/business',
    uniqueIntro: 'Ohio exempts the first $250,000 of pass-through business income from state income tax (BID) and eliminated Commercial Activity Tax (CAT) under $6M in receipts, making S-Corp distributions doubly tax-efficient in Ohio.',
    whoShouldSkip: 'Skip in Ohio if your profit is under $76,000 — remember W-2 wages do NOT qualify for Ohio’s $250k Business Income Deduction, so keep salary reasonable rather than inflated.',
  },
  PA: {
    code: 'PA',
    slug: 'pennsylvania',
    name: 'Pennsylvania',
    esName: 'Pensilvania',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '3.07% flat',
    scorpForm: 'PA Form PA-20S/PA-65 ($0 state S-Corp entity tax)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'PA Department of Revenue',
    officialUrl: 'https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/pass-through-entities.html',
    uniqueIntro: 'Pennsylvania recognizes federal S-Corp status automatically with $0 state corporate entity tax and a flat 3.07% individual rate (note Philadelphia residents should check local BIRT/NPT rules separately).',
    whoShouldSkip: 'Skip below $76,000 net profit, or verify local Earned Income Tax (EIT) payroll withholding setup if operating in a Pennsylvania municipality with local wage taxes.',
  },
  VA: {
    code: 'VA',
    slug: 'virginia',
    name: 'Virginia',
    esName: 'Virginia',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 5.75%',
    scorpForm: 'VA Form 502 ($0 state S-Corp entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Virginia Department of Taxation',
    officialUrl: 'https://www.tax.virginia.gov/pass-through-entities',
    uniqueIntro: 'Virginia imposes $0 entity-level tax on S-Corps and only $50/yr for LLC registration, allowing solo consultants across Northern Virginia and Richmond to capture full federal FICA savings cleanly.',
    whoShouldSkip: 'Stay as a disregarded LLC in Virginia until annual net profit reliably exceeds $75,000/yr.',
  },
  AZ: {
    code: 'AZ',
    slug: 'arizona',
    name: 'Arizona',
    esName: 'Arizona',
    scorpEntityTaxRate: 0,
    scorpMinTax: 50,
    personalIncomeTax: '2.5% flat',
    scorpForm: 'AZ Form 120S ($50 minimum corporate tax)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'Arizona Department of Revenue',
    officialUrl: 'https://azdor.gov/businesses-arizona/corporate-income-tax',
    uniqueIntro: 'Arizona pairs a low 2.5% flat personal income tax with only a $50 minimum Form 120S fee and $0 annual LLC report, keeping Arizona among the easiest states for solo S-Corps.',
    whoShouldSkip: 'Skip below $76,000 net profit where payroll software and Form 1120-S CPA prep outweigh FICA savings.',
  },
  MI: {
    code: 'MI',
    slug: 'michigan',
    name: 'Michigan',
    esName: 'Míchigan',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '4.25% flat',
    scorpForm: 'No separate MI S-Corp income return required unless electing FTE',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Michigan Department of Treasury',
    officialUrl: 'https://www.michigan.gov/taxes/business-taxes',
    uniqueIntro: 'Michigan charges $0 S-Corp entity tax and does not even require a standalone state S-Corp return for standard pass-throughs, minimizing compliance drag.',
    whoShouldSkip: 'Skip below $75,000/yr net profit; verify city income tax withholding if you live in Detroit or Grand Rapids.',
  },
  MN: {
    code: 'MN',
    slug: 'minnesota',
    name: 'Minnesota',
    esName: 'Minnesota',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 9.85%',
    scorpForm: 'MN Form M8 ($0 minimum fee under $1.22M MN property/payroll/sales)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'Minnesota Department of Revenue',
    officialUrl: 'https://www.revenue.state.mn.us/s-corporations',
    uniqueIntro: 'Minnesota waives its minimum entity fee entirely for S-Corps under ~$1.22M in combined Minnesota sales/payroll/property, letting solo founders capture full FICA savings.',
    whoShouldSkip: 'Skip below $76,000 net profit, and note Minnesota’s Paid Leave payroll setup starting 2026.',
  },
  MD: {
    code: 'MD',
    slug: 'maryland',
    name: 'Maryland',
    esName: 'Maryland',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 5.75% (+local 2.25%–3.2%)',
    scorpForm: 'MD Form 510 ($0 entity tax; $300 SDAT Annual Report)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Comptroller of Maryland',
    officialUrl: 'https://www.marylandtaxes.gov/business/income/pass-through-entities.php',
    uniqueIntro: 'Maryland imposes $0 entity-level S-Corp tax on Form 510 (existing Maryland LLCs already pay the $300 annual SDAT report), keeping incremental S-Corp state cost at $0.',
    whoShouldSkip: 'Skip below $78,000 net profit so federal FICA savings stay comfortably above payroll and Form 510/1120-S CPA fees.',
  },
  OR: {
    code: 'OR',
    slug: 'oregon',
    name: 'Oregon',
    esName: 'Oregón',
    scorpEntityTaxRate: 0,
    scorpMinTax: 150,
    personalIncomeTax: 'Up to 9.9%',
    scorpForm: 'OR Form OR-20-S ($150 minimum excise tax)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Oregon Department of Revenue',
    officialUrl: 'https://www.oregon.gov/dor/programs/businesses/pages/corporate-excise-and-income-tax.aspx',
    uniqueIntro: 'Oregon charges a flat $150 annual minimum excise tax on Form OR-20-S regardless of revenue for solo S-Corps (Oregon CAT only starts above $1M).',
    whoShouldSkip: 'Hold off below $78,000 net profit, and Portland/Multnomah County residents should factor in local Metro/PFA business filings.',
  },
  UT: {
    code: 'UT',
    slug: 'utah',
    name: 'Utah',
    esName: 'Utah',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '4.55% flat',
    scorpForm: 'UT Form TC-20S ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Utah State Tax Commission',
    officialUrl: 'https://tax.utah.gov/forms/current/tc-20sinst.pdf',
    uniqueIntro: 'Utah levies $0 S-Corp entity tax and just $18/yr for LLC renewal, making Utah one of the cleanest states for solo consultants crossing $75,000.',
    whoShouldSkip: 'Stay on Schedule C until your reliable net profit exceeds $75,000/yr.',
  },
  IN: {
    code: 'IN',
    slug: 'indiana',
    name: 'Indiana',
    esName: 'Indiana',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '2.95% flat (2026)',
    scorpForm: 'IN Form IT-20S ($0 state entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Indiana Department of Revenue',
    officialUrl: 'https://www.in.gov/dor/business-tax/',
    uniqueIntro: 'Indiana pairs a 2.95% flat income tax in 2026 with $0 S-Corp entity tax on Form IT-20S, leaving federal FICA savings completely intact.',
    whoShouldSkip: 'Skip under $75,000 net profit; configure Indiana county income tax withholding cleanly in payroll.',
  },
  WI: {
    code: 'WI',
    slug: 'wisconsin',
    name: 'Wisconsin',
    esName: 'Wisconsin',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 7.65%',
    scorpForm: 'WI Form 5S ($0 entity tax under $4M receipts)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Wisconsin Department of Revenue',
    officialUrl: 'https://www.revenue.wi.gov/Pages/Businesses/Home.aspx',
    uniqueIntro: 'Wisconsin exempts S-Corps under $4M in gross receipts from its Economic Development Surcharge, resulting in $0 state S-Corp surtax for solo businesses.',
    whoShouldSkip: 'Skip below $75,000 net profit where payroll and CPA fees absorb the FICA advantage.',
  },
  MO: {
    code: 'MO',
    slug: 'missouri',
    name: 'Missouri',
    esName: 'Misuri',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '4.7% top',
    scorpForm: 'MO Form MO-1120S ($0 franchise tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Missouri Department of Revenue',
    officialUrl: 'https://dor.mo.gov/taxation/business/tax-types/corporation-income/',
    uniqueIntro: 'Missouri charges $0 annual LLC report fees and $0 S-Corp franchise tax, giving solo S-Corps one of the lowest total compliance footprints in the Midwest.',
    whoShouldSkip: 'Skip below $75,000 net profit; Kansas City and St. Louis residents should configure 1% local earnings tax withholding.',
  },
  SC: {
    code: 'SC',
    slug: 'south-carolina',
    name: 'South Carolina',
    esName: 'Carolina del Sur',
    scorpEntityTaxRate: 0,
    scorpMinTax: 25,
    personalIncomeTax: 'Up to 6.2% (3% active trade/business rate on pass-through!)',
    scorpForm: 'SC Form SC1120S ($25 minimum corporate license fee)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'SC Department of Revenue',
    officialUrl: 'https://dor.sc.gov/tax/corporate-income',
    uniqueIntro: 'South Carolina taxes active pass-through S-Corp distributions at a flat 3% Active Trade or Business rate (vs up to 6.2% on W-2 wages) with only a $25 minimum license fee.',
    whoShouldSkip: 'Skip under $76,000 net profit — and do not over-inflate your W-2 salary in SC since distributions get the preferential 3% state rate.',
  },
  AL: {
    code: 'AL',
    slug: 'alabama',
    name: 'Alabama',
    esName: 'Alabama',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 5.0%',
    scorpForm: 'AL Form 20S (Business Privilege Tax repealed under $100 cap)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Alabama Department of Revenue',
    officialUrl: 'https://www.revenue.alabama.gov/business-license/business-privilege-tax/',
    uniqueIntro: 'Alabama eliminated its $100 minimum Business Privilege Tax for small businesses starting 2024+, leaving solo S-Corps with $0 extra state entity tax.',
    whoShouldSkip: 'Skip under $75,000 net profit until FICA savings exceed payroll and 1120-S compliance costs.',
  },
  LA: {
    code: 'LA',
    slug: 'louisiana',
    name: 'Louisiana',
    esName: 'Luisiana',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '3.0% flat (2025/2026 reform)',
    scorpForm: 'LA Form CIFT-620 (S-Corp exclusion; Franchise Tax repealed 2026)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'Louisiana Department of Revenue',
    officialUrl: 'https://revenue.louisiana.gov/Businesses',
    uniqueIntro: 'Louisiana repealed its corporate franchise tax effective 2026 and enacted a flat 3.0% personal rate, sharply improving solo S-Corp economics in the state.',
    whoShouldSkip: 'Skip under $76,000 net profit; ensure your CPA claims the Louisiana S-Corp shareholder exclusion on Form CIFT-620.',
  },
  KY: {
    code: 'KY',
    slug: 'kentucky',
    name: 'Kentucky',
    esName: 'Kentucky',
    scorpEntityTaxRate: 0,
    scorpMinTax: 175,
    personalIncomeTax: '3.5% flat (2026)',
    scorpForm: 'KY Form PTE ($175 minimum Limited Liability Entity Tax)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Kentucky Department of Revenue',
    officialUrl: 'https://revenue.ky.gov/Business/Pages/Limited-Liability-Entity-Tax.aspx',
    uniqueIntro: 'Kentucky imposes a $175 annual minimum LLET on both LLCs and S-Corps, so converting an existing Kentucky LLC to S-Corp adds $0 extra state entity tax while benefiting from Kentucky’s 3.5% flat rate.',
    whoShouldSkip: 'Skip if you are an unincorporated sole proprietor below $80,000 net profit, since forming an LLC/S-Corp introduces the $175/yr LLET.',
  },
  OK: {
    code: 'OK',
    slug: 'oklahoma',
    name: 'Oklahoma',
    esName: 'Oklahoma',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 4.75%',
    scorpForm: 'OK Form 512-S ($0 franchise tax — repealed)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Oklahoma Tax Commission',
    officialUrl: 'https://oklahoma.gov/tax/businesses.html',
    uniqueIntro: 'Oklahoma repealed its corporate franchise tax permanently, leaving S-Corps with $0 state entity tax and a $25 LLC annual certificate.',
    whoShouldSkip: 'Stay as a disregarded LLC in Oklahoma until net profit crosses $75,000/yr.',
  },
  CT: {
    code: 'CT',
    slug: 'connecticut',
    name: 'Connecticut',
    esName: 'Connecticut',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 6.99%',
    scorpForm: 'CT Form CT-1065/CT-1120SI (Optional PTET credit)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'CT Dept. of Revenue Services',
    officialUrl: 'https://portal.ct.gov/drs/businesses/pass-through-entity-tax',
    uniqueIntro: 'Connecticut made its Pass-Through Entity Tax optional (no forced $250 Business Entity Tax anymore), allowing solo S-Corps to avoid extra entity surtaxes while optionally electing PTET for SALT deduction benefits.',
    whoShouldSkip: 'Skip below $78,000 net profit; high earners should evaluate Connecticut’s optional PTET with a CPA for SALT cap relief.',
  },
  IA: {
    code: 'IA',
    slug: 'iowa',
    name: 'Iowa',
    esName: 'Iowa',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '3.8% flat (2026)',
    scorpForm: 'IA Form IA 1120S ($0 state S-Corp entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Iowa Department of Revenue',
    officialUrl: 'https://revenue.iowa.gov/taxes/tax-guidance/business-income-tax',
    uniqueIntro: 'Iowa moved to a 3.8% flat individual income tax with $0 S-Corp entity tax on Form IA 1120S, delivering clean federal FICA savings above $75,000.',
    whoShouldSkip: 'Skip under $75,000 net profit where compliance overhead erodes FICA gains.',
  },
  KS: {
    code: 'KS',
    slug: 'kansas',
    name: 'Kansas',
    esName: 'Kansas',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 5.58%',
    scorpForm: 'KS Form K-120S ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Kansas Department of Revenue',
    officialUrl: 'https://www.ksrevenue.gov/bustaxtypes.html',
    uniqueIntro: 'Kansas charges $0 entity-level S-Corp tax via Form K-120S and switches LLC filings to biennial reports, keeping solo S-Corp maintenance lightweight.',
    whoShouldSkip: 'Wait until your net business profit exceeds $75,000/yr consistently.',
  },
  AR: {
    code: 'AR',
    slug: 'arkansas',
    name: 'Arkansas',
    esName: 'Arkansas',
    scorpEntityTaxRate: 0,
    scorpMinTax: 150,
    personalIncomeTax: 'Up to 3.9%',
    scorpForm: 'AR Form AR1100S ($150 annual franchise tax)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Arkansas Dept. of Finance and Administration',
    officialUrl: 'https://www.dfa.arkansas.gov/income-tax/corporation/',
    uniqueIntro: 'Arkansas levies a flat $150 annual franchise tax on LLCs and S-Corps alike — so an existing Arkansas LLC faces $0 incremental state entity tax when electing S-Corp status.',
    whoShouldSkip: 'Skip below $78,000 net profit if you do not yet have an LLC and want to avoid the $150 annual franchise fee.',
  },
  MS: {
    code: 'MS',
    slug: 'mississippi',
    name: 'Mississippi',
    esName: 'Misisipi',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '4.0% flat (2026)',
    scorpForm: 'MS Form 84-105 ($0 franchise tax — phasing to $0 by 2028; $25 min if corporate)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Mississippi Department of Revenue',
    officialUrl: 'https://www.dor.ms.gov/business/corporate-income-and-franchise-tax',
    uniqueIntro: 'Mississippi’s 4.0% flat rate in 2026 and $0 LLC annual report fee make it a clean, low-friction jurisdiction for solo S-Corps above $75,000.',
    whoShouldSkip: 'Skip below $75,000 net profit where payroll software and Form 1120-S prep outweigh FICA savings.',
  },
  NM: {
    code: 'NM',
    slug: 'new-mexico',
    name: 'New Mexico',
    esName: 'Nuevo México',
    scorpEntityTaxRate: 0,
    scorpMinTax: 50,
    personalIncomeTax: 'Up to 5.9%',
    scorpForm: 'NM Form S-Corp ($50 corporate franchise tax)',
    separateStateElection: false,
    breakEvenProfit: 76000,
    tier: 'friendly',
    agency: 'NM Taxation & Revenue Department',
    officialUrl: 'https://www.tax.newmexico.gov/businesses/corporate-income-and-franchise-tax/',
    uniqueIntro: 'While a standard New Mexico LLC has $0 annual reports, electing S-Corp status introduces New Mexico’s modest $50/yr corporate franchise tax on Form S-Corp — still tiny relative to federal FICA savings above $76,000.',
    whoShouldSkip: 'Skip below $76,000 net profit, and remember non-US founders are legally prohibited by the IRS from electing S-Corp status (all S-Corp shareholders must be US citizens or resident aliens).',
  },
  NE: {
    code: 'NE',
    slug: 'nebraska',
    name: 'Nebraska',
    esName: 'Nebraska',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 4.55% (2026)',
    scorpForm: 'NE Form 1120-SN ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Nebraska Department of Revenue',
    officialUrl: 'https://revenue.nebraska.gov/businesses/corporation-income-tax',
    uniqueIntro: 'Nebraska charges $0 state entity-level S-Corp tax on Form 1120-SN while steadily lowering personal income tax rates through 2027.',
    whoShouldSkip: 'Stay as a disregarded LLC in Nebraska until net profit clears $75,000/yr.',
  },
  ID: {
    code: 'ID',
    slug: 'idaho',
    name: 'Idaho',
    esName: 'Idaho',
    scorpEntityTaxRate: 0,
    scorpMinTax: 20,
    personalIncomeTax: '5.695% flat',
    scorpForm: 'ID Form 41S ($20 minimum tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Idaho State Tax Commission',
    officialUrl: 'https://tax.idaho.gov/taxes/income-tax/business-income/',
    uniqueIntro: 'Idaho charges only a $20 minimum tax on Form 41S and $0 annual LLC report fee, making solo S-Corp math straightforward from $75,000 upward.',
    whoShouldSkip: 'Skip under $75,000 net profit where payroll and CPA compliance outpace FICA savings.',
  },
  WV: {
    code: 'WV',
    slug: 'west-virginia',
    name: 'West Virginia',
    esName: 'Virginia Occidental',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 4.82%',
    scorpForm: 'WV Form PTE-100 ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'West Virginia Tax Division',
    officialUrl: 'https://tax.wv.gov/Business/Pages/Business.aspx',
    uniqueIntro: 'West Virginia imposes $0 S-Corp entity tax on Form PTE-100 and keeps state annual report fees at just $25/yr.',
    whoShouldSkip: 'Stay on Schedule C until your net business profit exceeds $75,000/yr.',
  },
  HI: {
    code: 'HI',
    slug: 'hawaii',
    name: 'Hawaii',
    esName: 'Hawái',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 11.0% (+4%–4.5% GET on gross receipts)',
    scorpForm: 'HI Form N-35 ($0 entity income tax)',
    separateStateElection: false,
    breakEvenProfit: 78000,
    tier: 'friendly',
    agency: 'Hawaii Department of Taxation',
    officialUrl: 'https://tax.hawaii.gov/geninfo/get/',
    uniqueIntro: 'Hawaii charges $0 S-Corp entity income tax on Form N-35; Hawaii’s General Excise Tax (GET) applies equally to sole props and S-Corps, so federal FICA savings remain net positive above ~$78,000.',
    whoShouldSkip: 'Skip under $78,000 net profit, and remember Hawaii requires Temporary Disability Insurance (TDI) / Prepaid Health Care review when paying yourself W-2 wages.',
  },
  ME: {
    code: 'ME',
    slug: 'maine',
    name: 'Maine',
    esName: 'Maine',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 7.15%',
    scorpForm: 'ME Form 1120S-ME ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Maine Revenue Services',
    officialUrl: 'https://www.maine.gov/revenue/taxes/income-estate-tax',
    uniqueIntro: 'Maine imposes $0 entity-level tax on S-Corps via Form 1120S-ME, letting solo founders retain full federal self-employment tax savings.',
    whoShouldSkip: 'Skip below $75,000 net profit; factor in Maine’s Paid Family and Medical Leave payroll contributions starting 2025/2026.',
  },
  MT: {
    code: 'MT',
    slug: 'montana',
    name: 'Montana',
    esName: 'Montana',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 5.9%',
    scorpForm: 'MT Form PTE ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Montana Department of Revenue',
    officialUrl: 'https://mtrevenue.gov/taxes/business-taxes/',
    uniqueIntro: 'Montana charges $0 S-Corp entity tax on Form PTE and just $20/yr for LLC annual reports, keeping S-Corp overhead near the national floor.',
    whoShouldSkip: 'Stay as a single-member LLC until annual net profit crosses $75,000.',
  },
  RI: {
    code: 'RI',
    slug: 'rhode-island',
    name: 'Rhode Island',
    esName: 'Rhode Island',
    scorpEntityTaxRate: 0,
    scorpMinTax: 400,
    personalIncomeTax: 'Up to 5.99%',
    scorpForm: 'RI Form RI-1120S ($400 minimum corporate tax)',
    separateStateElection: false,
    breakEvenProfit: 84000,
    tier: 'moderate',
    agency: 'RI Division of Taxation',
    officialUrl: 'https://tax.ri.gov/tax-sections/corporate-tax',
    uniqueIntro: 'Rhode Island levies a mandatory $400 annual minimum tax on LLCs and S-Corps alike (Form RI-1120S), so existing RI LLCs pay $0 incremental entity tax while unincorporated sole props face the $400 jump.',
    whoShouldSkip: 'Skip converting from an unincorporated sole prop in Rhode Island under $84,000 net profit once the $400 annual minimum tax is included.',
  },
  DE: {
    code: 'DE',
    slug: 'delaware',
    name: 'Delaware',
    esName: 'Delaware',
    scorpEntityTaxRate: 0,
    scorpMinTax: 400,
    personalIncomeTax: 'Up to 6.6%',
    scorpForm: 'DE Form SCT-RTN ($400/yr LLC tax under HB 400)',
    separateStateElection: false,
    breakEvenProfit: 82000,
    tier: 'moderate',
    agency: 'Delaware Division of Revenue',
    officialUrl: 'https://revenue.delaware.gov/business-tax-forms/',
    uniqueIntro: 'Delaware has $0 S-Corp entity income tax for resident shareholders, though Delaware HB 400 raised the flat annual LLC tax to $400/yr (due June 1).',
    whoShouldSkip: 'Do not form a Delaware S-Corp if you live outside Delaware — you will pay $400/yr to Delaware PLUS your home state’s Foreign Qualification and taxes for zero benefit.',
  },
  SD: {
    code: 'SD',
    slug: 'south-dakota',
    name: 'South Dakota',
    esName: 'Dakota del Sur',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'No State Income Tax Return ($55 Annual Report)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'SD Department of Revenue',
    officialUrl: 'https://dor.sd.gov/businesses/',
    uniqueIntro: 'South Dakota levies 0% personal income tax and 0% S-Corp entity tax with no state income return to file, giving resident solo founders maximum federal FICA leverage.',
    whoShouldSkip: 'Skip under $75,000 net profit where payroll software and federal Form 1120-S CPA fees absorb the gain.',
  },
  ND: {
    code: 'ND',
    slug: 'north-dakota',
    name: 'North Dakota',
    esName: 'Dakota del Norte',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: 'Up to 2.5%',
    scorpForm: 'ND Form 60 ($0 entity tax)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'ND Office of State Tax Commissioner',
    officialUrl: 'https://www.tax.nd.gov/business',
    uniqueIntro: 'North Dakota pairs a ultra-low 2.5% top individual rate with $0 S-Corp entity tax on Form 60.',
    whoShouldSkip: 'Stay as a disregarded LLC until net profit consistently clears $75,000/yr.',
  },
  AK: {
    code: 'AK',
    slug: 'alaska',
    name: 'Alaska',
    esName: 'Alaska',
    scorpEntityTaxRate: 0,
    scorpMinTax: 0,
    personalIncomeTax: '0%',
    scorpForm: 'No State Income Return ($100 biennial report)',
    separateStateElection: false,
    breakEvenProfit: 75000,
    tier: 'friendly',
    agency: 'Alaska Department of Revenue',
    officialUrl: 'https://tax.alaska.gov/',
    uniqueIntro: 'Alaska imposes 0% personal income tax and 0% S-Corp entity income tax, keeping solo S-Corp compliance strictly federal.',
    whoShouldSkip: 'Skip below $75,000 net profit so payroll and Form 1120-S accounting fees do not eat your FICA savings.',
  },
  VT: {
    code: 'VT',
    slug: 'vermont',
    name: 'Vermont',
    esName: 'Vermont',
    scorpEntityTaxRate: 0,
    scorpMinTax: 250,
    personalIncomeTax: 'Up to 8.75%',
    scorpForm: 'VT Form BI-471 ($250 minimum entity tax)',
    separateStateElection: false,
    breakEvenProfit: 82000,
    tier: 'moderate',
    agency: 'Vermont Department of Taxes',
    officialUrl: 'https://tax.vermont.gov/business/business-income-tax',
    uniqueIntro: 'Vermont charges a $250 annual minimum entity tax on Form BI-471 for S-Corps and LLCs alike, pushing the clean break-even point for solo converters to ~$82,000.',
    whoShouldSkip: 'Skip below $82,000 net profit, and remember Vermont’s 0.44% Child Care Contribution payroll tax applies to W-2 wages.',
  },
};

export const ALL_SCORP_STATES: ScorpStateSpec[] = Object.values(SCORP_STATES).sort((a, b) =>
  a.name.localeCompare(b.name)
);

export const TOP_STATE_CODES = ['TX', 'FL', 'CA', 'NY', 'WA', 'IL', 'CO', 'TN', 'DC', 'NJ', 'WY', 'GA'] as const;

export const ROLE_BENCHMARKS: RoleBenchmark[] = [
  {
    slug: 'software-engineer',
    title: 'Independent Software Engineer & Dev Consultant',
    esTitle: 'Ingeniero de Software y Consultor Tech Independiente',
    shortTitle: 'Software Engineer',
    category: 'Technology',
    isSstb: false,
    typicalProfitLow: 110000,
    typicalProfitHigh: 320000,
    defaultProfit: 180000,
    recommendedSalaryPct: 45,
    minDefensibleSalary: 72000,
    blsMedianWage: 132270,
    blsOccupation: 'Software Developers (BLS 15-1252)',
    irsDefensibilityNote: 'Software engineering is NOT a Specified Service Trade or Business (SSTB) under IRS Reg. §1.199A-5, preserving full 20% QBI above high income thresholds when backed by W-2 wages. Aim for 40%–50% salary (or $75k–$110k floor) with documented part-time admin/sales hours.',
    whoShouldSkip: 'Skip S-Corp if your 1099 engineering income is a side gig alongside a W-2 tech job paying $184,500+ — you ALREADY maxed out Social Security OASDI (12.4%) at your day job, so an S-Corp only saves 2.9% Medicare!',
    uniqueIntro: 'Independent software engineers billing $120k–$300k/yr see some of the cleanest S-Corp ROI in the US because software development is non-SSTB and carries low overhead. However, side-hustle engineers with a high W-2 day job often fall into the Social Security wage-base trap.',
    faqs: [
      { q: 'What is a defensible W-2 salary for a solo software engineer earning $180,000?', a: 'At $180,000 net profit, a $75,000–$85,000 W-2 salary (42%–47%) reflects a blended role splitting coding, client acquisition, billing, and admin rather than 100% senior staff engineering hours. Setting salary at $30,000 triggers high IRS audit scrutiny.' },
      { q: 'Does a W-2 day job ruin S-Corp savings for 1099 side income?', a: 'Often yes. The 12.4% Social Security tax caps at $184,500 combined W-2 + SE income in 2026. If your day job already pays $184,500+, your 1099 income only pays 2.9%–3.8% Medicare tax — meaning an S-Corp saves far less and rarely justifies payroll overhead unless side profit exceeds $120,000.' },
      { q: 'Is software consulting considered an SSTB for the 20% QBI deduction?', a: 'No. Unlike law, accounting, or health, software engineering and custom programming are generally non-SSTB. Paying yourself a defensible W-2 salary actually helps unlock the W-2 wage limitation for high earners above $197,300 (Single) / $394,600 (MFJ).' },
    ],
  },
  {
    slug: 'management-consultant',
    title: 'Solo Management & Strategy Consultant',
    esTitle: 'Consultor de Estrategia y Gestión Independiente',
    shortTitle: 'Consultant',
    category: 'Consulting',
    isSstb: true,
    typicalProfitLow: 100000,
    typicalProfitHigh: 350000,
    defaultProfit: 160000,
    recommendedSalaryPct: 45,
    minDefensibleSalary: 68000,
    blsMedianWage: 99410,
    blsOccupation: 'Management Analysts (BLS 13-1111)',
    irsDefensibilityNote: 'Management consulting IS an SSTB under §199A (QBI phases out above $197,300 Single / $394,600 MFJ). Document time spent on research, proposals, travel, and bookkeeping to substantiate a 42%–50% W-2 salary.',
    whoShouldSkip: 'Skip S-Corp if you live in NYC (8.85% GCT) or Washington, D.C. (8.25% corporate tax) with under $200k profit, or if your net consulting profit is under $80,000/yr.',
    uniqueIntro: 'Solo management and strategy consultants routinely convert 1099 retainers into $7,000–$12,000/yr in federal FICA savings, provided they account for SSTB QBI phase-outs and local city taxes in hubs like NYC and D.C.',
    faqs: [
      { q: 'How does the SSTB rule affect a consultant’s S-Corp savings?', a: 'If your taxable income stays below $197,300 (Single) or $394,600 (MFJ), you still claim the 20% QBI deduction on your S-Corp distribution profit (though not on W-2 wages). Above the phase-out cap, QBI drops to $0 for BOTH Sole Prop and S-Corp — meaning there is zero QBI drag on your S-Corp FICA savings!' },
      { q: 'What reasonable salary ratio do CPAs use for solo consultants?', a: 'Most CPAs target 40%–50% of net profit (typically $65,000–$95,000 on $150k–$200k profit), anchored to BLS Management Analyst regional medians adjusted for non-billable admin time.' },
      { q: 'Can I deduct home office expenses as an S-Corp consultant?', a: 'Yes, but NOT via Schedule C Form 8829. Your S-Corp must reimburse you tax-free under an IRS Accountable Plan (monthly board resolution + expense sheet), keeping the deduction clean on Form 1120-S.' },
    ],
  },
  {
    slug: 'marketing-agency',
    title: 'Freelance Digital Marketer & Solo Agency Owner',
    esTitle: 'Especialista en Marketing Digital y Agencia Solo',
    shortTitle: 'Marketing Agency',
    category: 'Marketing',
    isSstb: false,
    typicalProfitLow: 85000,
    typicalProfitHigh: 260000,
    defaultProfit: 140000,
    recommendedSalaryPct: 42,
    minDefensibleSalary: 56000,
    blsMedianWage: 76950,
    blsOccupation: 'Market Research Analysts & Marketing Specialists (BLS 13-1161)',
    irsDefensibilityNote: 'Digital marketing, SEO, paid media, and agency operations are generally non-SSTB (unlike pure strategic consulting). If subcontractors or software deliver part of client revenue, a 38%–45% W-2 ratio is well-supported.',
    whoShouldSkip: 'Skip S-Corp if your agency profit swings wildly between $35k and $90k year-to-year — fixed W-2 payroll obligations create cashflow stress during slow retainer quarters.',
    uniqueIntro: 'Solo SEO, PPC, and performance marketing operators benefit from clear BLS marketing specialist wage benchmarks (~$77k median) and non-SSTB QBI eligibility, making $100k–$220k the sweet spot for S-Corp savings.',
    faqs: [
      { q: 'Is a solo digital marketing agency an SSTB?', a: 'No. IRS final §199A regulations clarify that providing marketing, advertising, SEO, and paid media execution is NOT "consulting" SSTB, preserving QBI eligibility even at higher income.' },
      { q: 'How do subcontractors affect reasonable salary for an agency owner?', a: 'When contractors generate part of your agency’s gross margin, a larger share of net profit legitimately represents business return rather than your personal labor — supporting a lower (e.g. 38%–42%) reasonable salary.' },
      { q: 'When is the deadline to elect S-Corp for 2026?', a: 'Existing LLCs must file IRS Form 2553 by March 16, 2026 for calendar year 2026 (or request Late Election Relief under Rev. Proc. 2013-30 if you operated as an S-Corp with reasonable cause).' },
    ],
  },
  {
    slug: 'real-estate-agent',
    title: 'Independent Real Estate Agent & Broker',
    esTitle: 'Agente de Bienes Raíces Independiente (1099)',
    shortTitle: 'Real Estate Agent',
    category: 'Real Estate',
    isSstb: false,
    typicalProfitLow: 80000,
    typicalProfitHigh: 280000,
    defaultProfit: 150000,
    recommendedSalaryPct: 40,
    minDefensibleSalary: 56000,
    blsMedianWage: 56620,
    blsOccupation: 'Real Estate Sales Agents (BLS 41-9022)',
    irsDefensibilityNote: 'Real estate brokerage is explicitly EXCLUDED from SSTB under §199A! Confirm your state real estate commission permits brokerages to pay commissions directly to a PA/LLC/S-Corp before filing Form 2553.',
    whoShouldSkip: 'Skip S-Corp if your state licensing board forbids paying commissions to an LLC/S-Corp entity OR if your net commission profit after brokerage splits, MLS, and marketing is below $80,000.',
    uniqueIntro: 'Real estate agents are explicitly excluded from SSTB restrictions and have a comparatively modest BLS median wage (~$56.6k), creating substantial S-Corp FICA leverage once net commission income clears $100k+.',
    faqs: [
      { q: 'Can my brokerage pay 1099 commissions directly to my S-Corp?', a: 'It depends on state licensing law. States like Florida (PA/LLC), Texas, and California (with proper DRE licensing) allow it, while others require a specific professional entity or restrict entity payouts. Always check with your managing broker before filing Form 2553.' },
      { q: 'Can I pay myself quarterly W-2 bonuses when closings hit?', a: 'Yes. Many real estate S-Corps run modest base monthly payroll and adjust W-2 wages via quarterly or Q4 payroll runs once annual commission volume is locked in.' },
      { q: 'Is real estate brokerage an SSTB under QBI?', a: 'No. IRS final regulations explicitly excluded real estate agents and brokers from the SSTB list.' },
    ],
  },
  {
    slug: 'design-studio',
    title: 'Freelance Product, Brand & UX Designer',
    esTitle: 'Diseñador de Producto, Marca y UX Independiente',
    shortTitle: 'Product / UX Designer',
    category: 'Design',
    isSstb: false,
    typicalProfitLow: 85000,
    typicalProfitHigh: 240000,
    defaultProfit: 135000,
    recommendedSalaryPct: 43,
    minDefensibleSalary: 56000,
    blsMedianWage: 83240,
    blsOccupation: 'Web & Digital Interface Designers (BLS 15-1255)',
    irsDefensibilityNote: 'UX/UI, product design, and brand studios are non-SSTB. Document your mix of design production, client discovery, Figma templates/assets, and admin to back a 40%–45% W-2 salary.',
    whoShouldSkip: 'Skip if your design income is primarily royalties/digital templates rather than active client retainers below $80k, or if you have not separated personal and studio bank accounts.',
    uniqueIntro: 'Independent UX, product, and brand designers billing $110k–$220k typically unlock $5,500–$9,500/yr in net FICA savings while preserving 20% QBI eligibility.',
    faqs: [
      { q: 'What W-2 salary works for a solo product designer earning $135,000?', a: 'A $58,000–$62,000 W-2 salary (43%–46%) balances BLS digital designer benchmarks with the reality that solo studio owners spend 25%–35% of hours on proposals, billing, and business development.' },
      { q: 'Can I sell Figma templates and run client retainers under the same S-Corp?', a: 'Yes. Productized template/digital product revenue is strong evidence that profit comes from IP and capital — not 100% personal labor — strengthening your reasonable salary defense.' },
      { q: 'Do I need payroll software if I am the only employee?', a: 'Yes. Solo S-Corp payroll services like Gusto (~$49–$55/mo) automate Form 941, Form 940, W-2 generation, and state unemployment filings so you never trigger missed-deposit IRS penalties.' },
    ],
  },
  {
    slug: 'therapist-clinician',
    title: 'Private Practice Therapist & Counselor',
    esTitle: 'Terapeuta y Psicólogo en Práctica Privada',
    shortTitle: 'Therapist',
    category: 'Healthcare',
    isSstb: true,
    typicalProfitLow: 80000,
    typicalProfitHigh: 220000,
    defaultProfit: 130000,
    recommendedSalaryPct: 45,
    minDefensibleSalary: 56000,
    blsMedianWage: 63650,
    blsOccupation: 'Mental Health Counselors / Marriage & Family Therapists (BLS 21-1018)',
    irsDefensibilityNote: 'Health & therapy practices are SSTBs under §199A, and many states require a PLLC or Professional Corporation (PC) rather than a standard LLC before electing S-Corp status.',
    whoShouldSkip: 'Skip S-Corp if your state licensing board restricts PLLC/PC S-Corp structures without an attorney setup you aren’t ready for, or if net practice profit after EHR, office rent, and malpractice insurance is under $80,000.',
    uniqueIntro: 'Solo private-practice therapists and psychologists clearing $110k–$200k net profit can save $5,000–$8,500/yr in FICA taxes, provided they form the right state-compliant PLLC/PC first.',
    faqs: [
      { q: 'Can a therapist elect S-Corp status with a regular LLC?', a: 'In states like California (which prohibits LLCs for licensed therapists — requiring a Professional Corporation) and New York (requiring a PLLC), you MUST use the state-approved professional entity before filing Form 2553.' },
      { q: 'What is a reasonable W-2 salary for a solo therapist netting $130,000?', a: 'Most healthcare CPAs set W-2 salary around $58,000–$65,000 (45%–50%), aligned with BLS mental health clinician wages adjusted for billing, insurance paneling, and practice management hours.' },
      { q: 'Does adding associate clinicians (1099/W-2) improve S-Corp savings?', a: 'Yes — profit generated from group-practice associates clearly represents business ownership rather than your own clinical hours, lowering the required percentage of total profit paid as your W-2 wage.' },
    ],
  },
  {
    slug: 'content-creator',
    title: 'YouTuber, Newsletter & Full-Time Content Creator',
    esTitle: 'Creador de Contenido, YouTuber y Newsletter',
    shortTitle: 'Content Creator',
    category: 'Creator Economy',
    isSstb: false,
    typicalProfitLow: 85000,
    typicalProfitHigh: 450000,
    defaultProfit: 165000,
    recommendedSalaryPct: 38,
    minDefensibleSalary: 58000,
    blsMedianWage: 70200,
    blsOccupation: 'Media & Communication Workers / Producers (BLS 27-3099)',
    irsDefensibilityNote: 'Creators who monetize evergreen back-catalog AdSense, sponsorships, software, or digital courses have strong capital/IP arguments supporting a 35%–42% reasonable salary (avoid performing-arts SSTB traps if purely acting/appearance fees).',
    whoShouldSkip: 'Skip S-Corp during your first viral year if you cannot sustain $80,000+ net profit in year two — dissolving an S-Corp carries CPA shutdown fees.',
    uniqueIntro: 'Full-time creators earning $120k–$400k across AdSense, brand sponsorships, and digital products often overpay $8,000–$14,000/yr in Schedule SE tax before switching to an S-Corp.',
    faqs: [
      { q: 'Why can creators justify a slightly lower W-2 ratio (35%–40%)?', a: 'Because evergreen YouTube back-catalog views, affiliate links, newsletter archives, and digital courses generate recurring revenue from media IP and brand equity rather than purely active billable hours.' },
      { q: 'How do creators handle uneven brand sponsorship cashflow with W-2 payroll?', a: 'Run a lean base salary monthly (e.g. $4,000/mo) and issue a Q4 true-up W-2 bonus in December once full-year AdSense and sponsorship profit is finalized.' },
      { q: 'Can my S-Corp pay for camera gear, editing contractors, and studio space?', a: 'Yes — ordinary and necessary business gear and contractor payments are paid directly from your S-Corp business checking account (like Mercury) before calculating net profit.' },
    ],
  },
  {
    slug: 'ecommerce-seller',
    title: 'Solo Amazon, Shopify & eBay Brand Owner',
    esTitle: 'Vendedor Ecommerce Solo (Amazon, Shopify, eBay)',
    shortTitle: 'Ecommerce Seller',
    category: 'Ecommerce',
    isSstb: false,
    typicalProfitLow: 90000,
    typicalProfitHigh: 400000,
    defaultProfit: 175000,
    recommendedSalaryPct: 35,
    minDefensibleSalary: 58000,
    blsMedianWage: 67800,
    blsOccupation: 'Purchasing / Operations & E-Commerce Managers (BLS 11-1021)',
    irsDefensibilityNote: 'Inventory, working capital, brand IP, and 3PL logistics drive a substantial share of ecommerce profit — making 32%–40% W-2 salary one of the most IRS-defensible ratios of any solo business.',
    whoShouldSkip: 'Skip S-Corp if you are reinvesting 90% of cash into inventory AND plan to raise outside venture capital (VCs require a Delaware C-Corp, not an S-Corp).',
    uniqueIntro: 'Because ecommerce brands rely heavily on inventory capital, supplier relationships, and marketplace IP rather than pure personal labor, solo sellers clearing $120k+ profit capture some of the highest defensible S-Corp FICA savings.',
    faqs: [
      { q: 'Why do ecommerce sellers often qualify for a 35% W-2 salary ratio?', a: 'Under IRS reasonable compensation case law, businesses where capital and inventory generate material revenue do not need to attribute all net profit to personal labor — unlike a pure solo lawyer or doctor.' },
      { q: 'Can I keep retained cash in the S-Corp for next quarter’s inventory?', a: 'Yes, though remember S-Corp profit is taxed on your personal return whether distributed or left in the business checking account to buy Q4 inventory.' },
      { q: 'Does S-Corp save me from Amazon or Shopify sales tax?', a: 'No. S-Corp is strictly a federal/state income and self-employment tax election — it does not change marketplace sales tax nexus or collection rules.' },
    ],
  },
  {
    slug: 'cpa-bookkeeper',
    title: 'Solo CPA, Fractional CFO & Bookkeeper',
    esTitle: 'Contador (CPA), CFO Fraccional y Bookkeeper Solo',
    shortTitle: 'CPA / Bookkeeper',
    category: 'Finance',
    isSstb: true,
    typicalProfitLow: 90000,
    typicalProfitHigh: 280000,
    defaultProfit: 155000,
    recommendedSalaryPct: 46,
    minDefensibleSalary: 68000,
    blsMedianWage: 81680,
    blsOccupation: 'Accountants and Auditors (BLS 13-2011)',
    irsDefensibilityNote: 'Accounting is an explicit SSTB under §199A. Ironically, tax pros are also held to high reasonable-salary standards by IRS examiners — keep W-2 salary cleanly anchored at 45%–52%.',
    whoShouldSkip: 'Skip below $80,000 net profit, and check state Board of Accountancy ownership rules if forming a CPA firm.',
    uniqueIntro: 'Solo bookkeepers and fractional CFOs face minimal incremental accounting cost (often preparing their own Form 1120-S), lowering their real-world break-even point to ~$65k–$75k in zero-surtax states.',
    faqs: [
      { q: 'Does preparing my own Form 1120-S lower my S-Corp break-even point?', a: 'Yes! Cutting $1,200/yr in outside CPA filing fees lowers solo break-even overhead from ~$1,800 to ~$600/yr (payroll software only), making S-Corp profitable as low as ~$55k–$65k in zero-surtax states.' },
      { q: 'Is bookkeeping considered an accounting SSTB?', a: 'Yes, accounting and bookkeeping services fall under §199A SSTB rules, phasing out QBI above $197,300 (Single) / $394,600 (MFJ).' },
      { q: 'What W-2 ratio keeps an accounting S-Corp audit-safe?', a: 'Keep W-2 salary at 45%–52% of net profit (typically $68,000–$90,000 at $155k profit) and document hourly billing vs. software/admin leverage.' },
    ],
  },
  {
    slug: 'physician-locum',
    title: 'Locum Tenens Physician, Dentist & CRNA',
    esTitle: 'Médico Locum Tenens, Dentista y CRNA (1099)',
    shortTitle: 'Locum Physician',
    category: 'Medical',
    isSstb: true,
    typicalProfitLow: 220000,
    typicalProfitHigh: 550000,
    defaultProfit: 340000,
    recommendedSalaryPct: 50,
    minDefensibleSalary: 150000,
    blsMedianWage: 239200,
    blsOccupation: 'Physicians & Surgeons (BLS 29-1229)',
    irsDefensibilityNote: 'CRITICAL 2026 MATH: At $340k profit, a defensible physician W-2 salary ($170k–$185k) is near or AT the $184,500 Social Security cap — so the primary S-Corp savings shifts from 12.4% Social Security to 2.9% Medicare + 0.9% Additional Medicare (3.8% total) on distributions!',
    whoShouldSkip: 'Walk away if an aggressive promoter tells a $350k physician to take a $60,000 W-2 salary — that is the #1 IRS Tax Court audit loser (see Watson v. Commissioner). Above $184.5k salary, verify that 3.8% Medicare savings minus payroll/state surtax is still worth it.',
    uniqueIntro: 'High-earning 1099 physicians, dentists, and CRNAs hit a completely different math regime: because a defensible clinical W-2 salary approaches the $184,500 Social Security cap, savings come mainly from the 3.8% uncapped Medicare + Additional Medicare spread on distributions.',
    faqs: [
      { q: 'Why do high-earning physicians save less percentage-wise than a $140k consultant?', a: 'Because Social Security tax (12.4%) stops at $184,500 in 2026 regardless of entity type, and a full-time physician cannot defensibly pay themselves $60,000. Once W-2 salary is ~$170k–$185k, the S-Corp mainly saves 3.8% (2.9% Medicare + 0.9% Additional Medicare) on the remaining $150k+ in distributions (~$5,700–$8,500/yr).' },
      { q: 'How does an S-Corp impact Solo 401(k) contributions for a physician?', a: 'Watch carefully: S-Corp employer Solo 401(k) contributions are capped at 25% of W-2 salary (not total net profit). Setting W-2 salary too low shrinks your Solo 401(k) employer match capacity!' },
      { q: 'Can a locum tenens physician use an S-Corp in California?', a: 'Yes, via a California Medical Corporation (not an LLC), paying the 1.5% FTB S-Corp tax — run the CA state toggle in ScorpSplit to verify that 3.8% federal Medicare savings still beats California’s 1.5% entity tax.' },
    ],
  },
  {
    slug: 'attorney-solo',
    title: 'Solo Attorney & Independent Legal Counsel',
    esTitle: 'Abogado Independiente y Consultor Legal Solo',
    shortTitle: 'Solo Attorney',
    category: 'Legal',
    isSstb: true,
    typicalProfitLow: 110000,
    typicalProfitHigh: 350000,
    defaultProfit: 190000,
    recommendedSalaryPct: 48,
    minDefensibleSalary: 85000,
    blsMedianWage: 145760,
    blsOccupation: 'Lawyers (BLS 23-1011)',
    irsDefensibilityNote: 'Law is a classic SSTB and requires a state-bar-approved PC/PLLC/PA. Keep W-2 salary conservatively defensible (45%–55% or regional associate attorney median) to avoid IRS reclassification.',
    whoShouldSkip: 'Skip in NYC (8.85% GCT) or D.C. (8.25% corporate tax) unless a local CPA models PTET + distribution ratios carefully, or if net practice income is below $95,000.',
    uniqueIntro: 'Solo practitioners and fractional general counsels netting $150k–$320k capture $6,000–$11,000/yr in FICA reductions when structured under a bar-compliant PC/PLLC with conservative W-2 salary documentation.',
    faqs: [
      { q: 'What W-2 salary keeps a solo law firm S-Corp audit-safe?', a: 'Anchor salary to 45%–52% of net profit (e.g. $85,000–$98,000 on $190k profit), documenting non-billable hours spent on bar CLE, trust accounting, marketing, and office administration.' },
      { q: 'Do I need a PLLC or PC before electing S-Corp as a lawyer?', a: 'Yes in almost every state. Check your state bar association rules — California, for instance, requires a Law Corporation (PC) rather than an LLC.' },
      { q: 'Does S-Corp protect me from legal malpractice liability?', a: 'No. No corporate or LLC structure shields an attorney from personal malpractice — maintain professional liability insurance alongside your S-Corp.' },
    ],
  },
  {
    slug: 'sales-rep-1099',
    title: '1099 Medical, SaaS & Solar Sales Rep',
    esTitle: 'Representante de Ventas 1099 (Médico, SaaS, Solar)',
    shortTitle: '1099 Sales Rep',
    category: 'Sales',
    isSstb: false,
    typicalProfitLow: 90000,
    typicalProfitHigh: 350000,
    defaultProfit: 170000,
    recommendedSalaryPct: 40,
    minDefensibleSalary: 64000,
    blsMedianWage: 74520,
    blsOccupation: 'Wholesale & Manufacturing Sales Representatives (BLS 41-4012)',
    irsDefensibilityNote: 'Independent 1099 sales reps are non-SSTB and have clean BLS base-salary benchmarks (~$65k–$75k), making commission upside above base pay a strong candidate for S-Corp distributions.',
    whoShouldSkip: 'Skip if your principal/vendor refuses to issue Form 1099-NEC to your LLC/S-Corp EIN or if your commission income is highly erratic below $80,000.',
    uniqueIntro: 'High-performing 1099 medical device, solar, and B2B sales reps netting $120k–$300k in commissions are textbook S-Corp winners: non-SSTB, clean BLS base wage comps, and immediate 15.3% FICA relief on commission upside.',
    faqs: [
      { q: 'Can my sales company pay 1099 commissions to my S-Corp?', a: 'Yes — submit a fresh Form W-9 showing your S-Corp name, LLC/Corp S-Corp tax classification, and EIN. Note that corporations (including S-Corps) are generally exempt from receiving 1099-NEC, though you still report 100% of gross commissions on Form 1120-S.' },
      { q: 'How should I set W-2 salary when commissions fluctuate every quarter?', a: 'Set a steady modest monthly W-2 base (e.g. $5,000/mo = $60k/yr) matching BLS base sales rep pay, then add a Q4 bonus only if annual net profit climbs significantly higher.' },
      { q: 'Are vehicle mileage and client travel still deductible in an S-Corp?', a: 'Yes — reimburse business mileage at the IRS standard rate via an S-Corp Accountable Plan so the reimbursement is tax-free to you and deductible to the S-Corp.' },
    ],
  },
];

export const ROLE_BY_SLUG: Record<string, RoleBenchmark> = Object.fromEntries(
  ROLE_BENCHMARKS.map((r) => [r.slug, r])
);

export interface TaxGuideSpec {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  category: string;
  readTime: string;
  updatedAt: string;
  proofSummary: string;
  whoShouldSkip: string;
  sections: { heading: string; body: string[] }[];
  faqs: { q: string; a: string }[];
}

export const TAX_GUIDES: TaxGuideSpec[] = [
  {
    slug: 'when-is-scorp-worth-it-2026',
    title: 'When Is an S-Corp Actually Worth It in 2026? (Exact Break-Even Math)',
    metaTitle: 'When Is an S-Corp Worth It in 2026? Break-Even | ScorpSplit',
    description: 'Exact 2026 LLC vs S-Corp break-even numbers by state: $75k in TX/FL, $95k in CA, $145k in TN, and why NYC/DC can turn S-Corps negative.',
    category: 'Break-Even Math',
    readTime: '6 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Audited against 2026 IRS Schedule SE ($184,500 SS wage base), $1,800 solo compliance overhead, and 51-state S-Corp entity tax schedules.',
    whoShouldSkip: 'Skip S-Corp altogether if your net profit is under $75,000/yr, you already max out the $184,500 Social Security cap at a W-2 day job, or you live in NYC/D.C. without high-earner CPA structuring.',
    sections: [
      {
        heading: 'The Real 2026 Break-Even Number Is Not "$40,000"',
        body: [
          'Generic formation blogs love claiming you should switch to an S-Corp at $40,000 or $50,000 in profit. In 2026, that advice loses money. Running a compliant solo S-Corp requires W-2 payroll software (~$540–$600/yr), a separate Form 1120-S corporate tax return (~$1,000–$1,500/yr), and federal/state unemployment filings.',
          'At $60,000 net profit with a defensible $36,000 W-2 salary (60%), your gross FICA savings is only $2,944 before compliance costs and QBI interaction — leaving barely $800–$1,000 in net savings for substantial administrative hassle. In zero-surtax states (Texas, Florida, Colorado, Washington), the clean, unmistakable break-even point is $75,000–$80,000 in net profit.',
        ],
      },
      {
        heading: 'State Surtaxes Shift Break-Even by Up to $110,000',
        body: [
          'Federal calculators hide state-level S-Corp penalties. California taxes S-Corp net income at 1.5% (minimum $800), pushing break-even to ~$95,000. Illinois levies a 1.5% PPRT replacement tax (~$90,000 break-even).',
          'Worse, New York City (8.85% General Corporation Tax) and Washington, D.C. (8.25% Corporate Franchise Tax) refuse to recognize S-Corp pass-through status at all — turning a textbook federal tax saver into a net annual tax increase for most solo consultants under $185,000–$220,000.',
        ],
      },
      {
        heading: 'The 2026 Social Security Cap ($184,500) Changes High-Earner Math',
        body: [
          'The biggest S-Corp savings rate — 12.4% Social Security tax — only applies up to $184,500 of combined W-2 and self-employment wages in 2026. Above $184,500, distributions only avoid 2.9% Medicare plus 0.9% Additional Medicare (3.8% combined).',
          'That means a solo consultant earning $140,000 with a $60,000 W-2 salary saves 15.3% on the entire $80,000 spread, whereas a 1099 side hustler who already makes $190,000 at a W-2 tech job saves zero Social Security tax and should usually stay a simple LLC.',
        ],
      },
    ],
    faqs: [
      { q: 'What is the minimum profit to justify an S-Corp in 2026?', a: 'Plan on at least $75,000–$80,000 net profit in zero-surtax states (TX, FL, WA, CO), $90,000–$95,000 in CA/IL/NJ, and $145,000+ in TN/DC/NYC.' },
      { q: 'Does an S-Corp reduce federal income tax brackets?', a: 'No. Your combined W-2 salary plus S-Corp pass-through profit hits the exact same federal ordinary income tax brackets. The tax reduction comes specifically from avoiding 15.3% self-employment (FICA) tax on the distribution portion.' },
    ],
  },
  {
    slug: 'irs-reasonable-salary-rules-2026',
    title: 'IRS Reasonable Salary Rules (2026): How to Avoid a Form 1120-S Audit',
    metaTitle: 'IRS Reasonable Salary Rules 2026: Audit Guide | ScorpSplit',
    description: 'How the IRS evaluates S-Corp officer compensation in 2026: BLS cost/market approach, why 60/40 myths fail in Tax Court, and documentation steps.',
    category: 'Audit Defense',
    readTime: '6 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Grounded in IRS Fact Sheet FS-2008-25, Watson v. Commissioner (8th Cir.), and 2026 BLS occupational wage medians.',
    whoShouldSkip: 'Do not rely on an arbitrary "$30,000 flat salary" or unverified "30% rule" if 100% of your S-Corp revenue comes from your personal licensed services (medicine, law, accounting).',
    sections: [
      {
        heading: 'Why the "60/40 Rule" Is an Urban Myth',
        body: [
          'No IRS statute or regulation approves a fixed 60/40 or 50/50 salary-to-distribution split. IRS auditors apply a "replacement cost" test: what would you have to pay an unrelated third party to perform your exact duties in your metro area?',
          'In practice, a 40%–50% ratio often lands inside the defensible zone for $120k–$200k consultants only because it happens to match blended BLS wages for delivery + sales + admin hours — NOT because 40% is a safe harbor.',
        ],
      },
      {
        heading: 'The 3-Part Reasonable Compensation Defense File',
        body: [
          '1. Multi-Hat Time Allocation: Log your annual hours split across high-skill delivery (e.g. 55% coding/consulting), sales/marketing (20%), bookkeeping/admin (15%), and executive management (10%).',
          '2. BLS Wage Anchoring: Pull current Bureau of Labor Statistics (BLS) median wages for each role in your metro area and compute the weighted annual figure. Save a dated PDF in your corporate minutes folder every January.',
          '3. Capital & Team Leverage: Document revenue generated by software IP, inventory, or subcontractors — profit attributable to capital or other people’s labor does not require W-2 officer salary.',
        ],
      },
    ],
    faqs: [
      { q: 'What happens if the IRS reclassifies my S-Corp distributions as W-2 wages?', a: 'The IRS assesses retroactive 15.3% payroll taxes plus up to 100% Trust Fund Recovery / failure-to-deposit penalties and compounding interest across 3 open tax years.' },
      { q: 'Can my W-2 salary ever be $0 in a profitable year?', a: 'Only if you took $0 in shareholder distributions as well. Taking any distributions while paying $0 W-2 officer salary on Form 1120-S Line 7 is an automatic IRS red flag.' },
    ],
  },
  {
    slug: 'qbi-20-percent-deduction-scorp-interaction',
    title: 'How the 20% QBI Deduction Interacts With Your S-Corp W-2 Salary',
    metaTitle: 'S-Corp W-2 Salary vs 20% QBI Deduction (2026) | ScorpSplit',
    description: 'Why raising S-Corp W-2 wages reduces your 20% Section 199A QBI deduction under $197k, and why W-2 wages actually UNLOCK QBI for high earners.',
    category: 'Tax Strategy',
    readTime: '5 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Exact Section 199A math comparing Sole Prop (QBI on 100% net profit minus ½ SE tax) vs S-Corp (QBI only on pass-through profit after W-2 wages).',
    whoShouldSkip: 'Ignore QBI drag completely if you are an SSTB (doctor, lawyer, CPA, consultant) with taxable income above $247,300 (Single) / $494,600 (MFJ) — your QBI is already $0 either way.',
    sections: [
      {
        heading: 'The Hidden QBI Drag Under $197,300 (Single) / $394,600 (MFJ)',
        body: [
          'As a Sole Proprietor or disregarded LLC, almost 100% of your net business profit (minus ½ of SE tax) qualifies for the 20% Section 199A QBI deduction. Inside an S-Corp, W-2 wages paid to yourself do NOT qualify for QBI — only the remaining pass-through K-1 profit does.',
          'Example: At $150,000 net profit and a $60,000 W-2 salary, you lose 20% QBI on ~$54,000 of wages (~$10,800 smaller deduction). In the 24% federal bracket, that QBI drag costs ~$2,592 — which is why ScorpSplit subtracts QBI drag automatically when computing your true net savings.',
        ],
      },
      {
        heading: 'The High-Earner Reversal: When W-2 Salary Unlocks QBI',
        body: [
          'For non-SSTB businesses (software engineers, ecommerce brands, agencies, real estate brokers) above the $197,300/$394,600 threshold, QBI becomes capped at 50% of W-2 wages paid by the business. A solo LLC pays $0 W-2 wages — getting $0 QBI!',
          'Converting to an S-Corp and paying yourself an $80,000–$120,000 W-2 salary suddenly unlocks up to $40,000–$60,000 in QBI deductions worth $13,000–$20,000+ in extra federal income tax savings!',
        ],
      },
    ],
    faqs: [
      { q: 'Does ScorpSplit include the QBI deduction drag in net savings?', a: 'Yes. Toggle "Include 20% QBI Interaction" in the calculator to compare pure FICA savings against net after-QBI cash savings.' },
      { q: 'What is the optimal W-2 salary for maximizing QBI above the high-income cap?', a: 'For non-SSTB solo S-Corps above the threshold, the mathematical QBI sweet spot is 28.57% of net profit (where 50% of W-2 wages equals 20% of remaining K-1 profit), subject to IRS reasonable compensation floors.' },
    ],
  },
  {
    slug: 'form-2553-deadlines-and-late-election-relief',
    title: 'IRS Form 2553 Deadlines & Rev. Proc. 2013-30 Late Election Relief (2026)',
    metaTitle: 'Form 2553 Deadlines and Late Relief (2026) | ScorpSplit',
    description: 'Exact 2026 Form 2553 filing windows, fax numbers, and how to use IRS Rev. Proc. 2013-30 to elect S-Corp retroactively up to 3 years and 75 days.',
    category: 'Setup & Filing',
    readTime: '5 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Based on IRS Form 2553 instructions and Revenue Procedure 2013-30 retroactive relief criteria.',
    whoShouldSkip: 'Do not file Form 2553 if any LLC member is a non-resident alien (non-US citizen without green card/substantial presence) or another LLC/corporation — the election will be legally invalid.',
    sections: [
      {
        heading: 'Standard 2026 Filing Windows',
        body: [
          'For an existing calendar-year LLC to be taxed as an S-Corp for all of 2026, Form 2553 must be postmarked or faxed by March 16, 2026 (2 months and 15 days into the tax year).',
          'For a newly formed LLC created in 2026, you have 75 calendar days from your formation date (or first day of business activity/assets) to submit Form 2553.',
        ],
      },
      {
        heading: 'Missed March 16? How Rev. Proc. 2013-30 Late Relief Works',
        body: [
          'IRS Revenue Procedure 2013-30 allows eligible LLCs to request retroactive S-Corp status up to 3 years and 75 days late by writing "FILED PURSUANT TO REV. PROC. 2013-30" across the top of Form 2553 and stating reasonable cause in Line I.',
          'Catch: If you elect retroactively mid-year, you must still run a catch-up W-2 payroll run before December 31 so your annual Form W-2 matches reasonable compensation for the entire elected year.',
        ],
      },
    ],
    faqs: [
      { q: 'How long does the IRS take to approve Form 2553?', a: 'Expect 60–90 days to receive your official CP261 acceptance letter by mail. Always fax Form 2553 with a saved transmission confirmation receipt (or send via Certified Mail).' },
      { q: 'Does electing S-Corp require a new EIN?', a: 'No. An existing single-member LLC electing S-Corp status via Form 2553 keeps its existing EIN, bank account, and state LLC registration.' },
    ],
  },
  {
    slug: 'california-new-york-scorp-surtax-traps',
    title: 'California (1.5%), NYC (8.85%) & D.C. (8.25%): The 2026 S-Corp Surtax Traps',
    metaTitle: 'CA, NYC, DC S-Corp Surtax Traps (2026) | ScorpSplit',
    description: 'Side-by-side 2026 numbers showing how California 1.5% FTB tax, NYC 8.85% GCT, and DC 8.25% franchise tax erase S-Corp savings if you switch too early.',
    category: 'State Tax Rules',
    readTime: '6 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Exact state corporate return formulas for CA Form 100S, NYC Form NYC-3L, DC Form D-20, and TN Form FAE 170.',
    whoShouldSkip: 'If you live in TX, FL, WA, WY, CO, or VA, you face $0 state S-Corp surtax — skip straight to our main calculator to optimize your W-2 split.',
    sections: [
      {
        heading: 'New York City: The 8.85% S-Corp Killer',
        body: [
          'New York State recognizes S-Corps (provided you file separate Form CT-6), but New York City does NOT. An S-Corp operating inside the five boroughs owes 8.85% NYC General Corporation Tax on net income after officer wages — compared to NYC’s 4% Unincorporated Business Tax (UBT, with a credit phase-in up to $135k) on a regular LLC.',
          'On $150,000 net profit ($65,000 W-2 salary, $85,000 net S-Corp profit), NYC’s 8.85% GCT costs ~$7,522/yr — wiping out almost the entire federal FICA savings.',
        ],
      },
      {
        heading: 'California 1.5% FTB Tax: Higher Floor, Still Profitable Above $95k',
        body: [
          'Unlike NYC, California’s 1.5% S-Corp net income tax (minimum $800) only shrinks — not eliminates — S-Corp ROI. On $150,000 profit ($65,000 W-2, $85,000 K-1), California charges $1,275 (just $475 above the $800 LLC floor you already owe), still leaving ~$5,500+ in net annual savings.',
        ],
      },
    ],
    faqs: [
      { q: 'Can a NYC resident avoid the 8.85% tax by forming a Wyoming S-Corp?', a: 'No! Nexus follows where you physically work. Running a Wyoming S-Corp from Brooklyn still owes 8.85% NYC General Corporation Tax plus NY Foreign Qualification penalties.' },
      { q: 'Why does Tennessee hurt unincorporated sole props switching to S-Corp?', a: 'Because Tennessee imposes a 6.5% Excise Tax on LLC and S-Corp net income above $50,000, whereas an unincorporated sole proprietorship is exempt from TN Franchise & Excise Tax.' },
    ],
  },
  {
    slug: 'solo-scorp-payroll-and-quarterly-tax-checklist',
    title: 'Solo S-Corp Payroll & 2026 Quarterly Estimated Tax Checklist (Q1–Q4)',
    metaTitle: 'Solo S-Corp Payroll and Quarterly Checklist | ScorpSplit',
    description: 'Exact 2026 IRS Form 1040-ES dates, W-2 withholding shortcuts, Accountable Plan reimbursements, and Gusto vs Collective vs DIY setup.',
    category: 'Operations',
    readTime: '5 min read',
    updatedAt: '2026-Q2',
    proofSummary: 'Exact 2026 quarterly filing dates (Apr 15, Jun 15, Sep 15, Jan 15 2027) and IRS safe-harbor withholding mechanics.',
    whoShouldSkip: 'Do not attempt manual paper Form 941 payroll calculations to save $50/mo — one late EFTPS tax deposit triggers an automatic 2%–15% IRS penalty.',
    sections: [
      {
        heading: 'The W-2 Withholding Trick That Eliminates Quarterly 1040-ES Headaches',
        body: [
          'Unlike quarterly estimated payments (which must match exact Q1–Q4 income timing to avoid underpayment penalties), IRS law treats W-2 federal income tax withholding as paid evenly across all four quarters — even if withheld in December!',
          'Many solo S-Corp owners pay standard quarterly Form 1040-ES estimates on April 15, June 15, September 15, and January 15, OR increase federal income tax withholding on their Q4 W-2 payroll run to hit the 100%/110% IRS safe harbor cleanly.',
        ],
      },
      {
        heading: '3 Non-Negotiable Annual S-Corp Hygiene Habits',
        body: [
          '1. Separate Banking (Zero Commingling): Route 100% of client revenue into a dedicated business account (like Mercury), pay W-2 payroll from it, and transfer clean owner distributions to personal checking.',
          '2. S-Corp Health Insurance on W-2 Box 1: >2% S-Corp shareholders must have company-paid health insurance premiums reported in W-2 Box 1 (exempt from FICA!) to claim the self-employed health insurance deduction.',
          '3. Accountable Plan Reimbursement: Reimburse business mileage, cell phone, and home office square-footage share quarterly with receipts.',
        ],
      },
    ],
    faqs: [
      { q: 'How often must a solo S-Corp run W-2 payroll?', a: 'Monthly or quarterly payroll is standard for solo owners (subject to state payday frequency rules — some states like NY/CA require at least monthly for exempt executives).' },
      { q: 'What are the 2026 federal quarterly estimated tax due dates?', a: 'Q1: April 15, 2026; Q2: June 15, 2026; Q3: September 15, 2026; Q4: January 15, 2027.' },
    ],
  },
];

export const GUIDE_BY_SLUG: Record<string, TaxGuideSpec> = Object.fromEntries(
  TAX_GUIDES.map((g) => [g.slug, g])
);

export interface ScorpPartner {
  slug: string;
  name: string;
  badge: string;
  bestFor: string;
  priceHint: string;
  desc: string;
  esDesc: string;
  ctaLabel: string;
  esCtaLabel: string;
  officialUrl: string;
}

export const SCORP_PARTNERS: ScorpPartner[] = [
  {
    slug: 'gusto',
    name: 'Gusto',
    badge: 'Top Solo Payroll',
    bestFor: 'Best DIY Solo S-Corp W-2 Payroll',
    priceHint: '$49/mo + $6/person',
    desc: 'Automated solo S-Corp W-2 payroll, Form 941/940 filings, W-2 Box 1 health insurance setup, and state unemployment compliance.',
    esDesc: 'Nómina W-2 automatizada para S-Corp de un solo dueño, formularios 941/940, seguro médico en W-2 y retenciones estatales.',
    ctaLabel: 'Check Gusto Payroll →',
    esCtaLabel: 'Ver Nómina Gusto →',
    officialUrl: 'https://gusto.com/product/payroll',
  },
  {
    slug: 'collective',
    name: 'Collective',
    badge: 'All-in-One S-Corp',
    bestFor: 'Turnkey Formation + Payroll + 1120-S',
    priceHint: 'From $349/mo',
    desc: 'Back-office platform built exclusively for US solo S-Corps: handles LLC/Form 2553 setup, Gusto payroll, monthly bookkeeping, and Form 1120-S filing.',
    esDesc: 'Plataforma integral para S-Corps de un solo dueño: constitución, Formulario 2553, nómina, contabilidad mensual y Form 1120-S.',
    ctaLabel: 'Explore Collective →',
    esCtaLabel: 'Explorar Collective →',
    officialUrl: 'https://www.collective.com/',
  },
  {
    slug: 'mercury',
    name: 'Mercury',
    badge: '$0/mo Tax Vaults',
    bestFor: 'Clean S-Corp Banking & Tax Reserves',
    priceHint: '$0/mo business checking',
    desc: 'Dedicated business checking with automated sub-accounts to quarantine quarterly IRS tax reserves and separate S-Corp distributions cleanly.',
    esDesc: 'Cuenta bancaria empresarial en EE. UU. ($0/mes) con subcuentas para separar reservas trimestrales del IRS y distribuciones.',
    ctaLabel: 'Visit Mercury →',
    esCtaLabel: 'Ver Mercury →',
    officialUrl: 'https://mercury.com/',
  },
  {
    slug: 'northwest',
    name: 'Northwest Registered Agent',
    badge: 'Clean LLC Setup',
    bestFor: 'Form LLC Before Filing Form 2553',
    priceHint: '$39 + state fee',
    desc: 'Transparent LLC formation with free Year-1 Registered Agent privacy and zero aggressive upsells before you file IRS Form 2553.',
    esDesc: 'Constitución transparente de LLC en EE. UU. con privacidad y Agente Registrado primer año incluido antes de elegir S-Corp.',
    ctaLabel: 'Visit Northwest →',
    esCtaLabel: 'Ver Northwest →',
    officialUrl: 'https://www.northwestregisteredagent.com/',
  },
  {
    slug: 'turbotax-business',
    name: 'TurboTax Business',
    badge: 'DIY Form 1120-S',
    bestFor: 'Self-Filing Clean Solo Form 1120-S',
    priceHint: 'Desktop 1120-S + K-1',
    desc: 'Guided Form 1120-S and Schedule K-1 preparation for simple single-shareholder S-Corps who prefer filing without a $1,500+ CPA bill.',
    esDesc: 'Preparación guiada del Formulario 1120-S y Schedule K-1 para S-Corps sencillas de un solo accionista.',
    ctaLabel: 'Check TurboTax Business →',
    esCtaLabel: 'Ver TurboTax Business →',
    officialUrl: 'https://turbotax.intuit.com/small-business-taxes/',
  },
];

/** Estimate federal marginal income tax rate from net profit & filing status for QBI drag modeling */
export function estimateMarginalFederalRate(netProfit: number, status: FilingStatus): number {
  const stdDed = status === 'mfj' ? 30000 : 15000;
  const taxable = Math.max(0, netProfit - stdDed);
  if (status === 'mfj') {
    if (taxable <= 23850) return 0.10;
    if (taxable <= 96950) return 0.12;
    if (taxable <= 206700) return 0.22;
    if (taxable <= 394600) return 0.24;
    if (taxable <= 501050) return 0.32;
    if (taxable <= 751600) return 0.35;
    return 0.37;
  }
  if (taxable <= 11925) return 0.10;
  if (taxable <= 48475) return 0.12;
  if (taxable <= 103350) return 0.22;
  if (taxable <= 197300) return 0.24;
  if (taxable <= 250525) return 0.32;
  if (taxable <= 626350) return 0.35;
  return 0.37;
}

/**
 * Canonical 2026 LLC / Sole Prop vs S-Corp Tax Split Calculation Engine
 */
export function calculateScorpSplit(input: ScorpCalcInput): ScorpCalcResult {
  const netProfit = Math.max(10000, Math.round(Number(input.netProfit) || 140000));
  const rawSalary = Math.max(0, Math.min(netProfit, Math.round(Number(input.w2Salary) || Math.round(netProfit * 0.42))));
  const state = SCORP_STATES[String(input.stateCode || 'TX').toUpperCase()] || SCORP_STATES.TX;
  const filingStatus: FilingStatus = input.filingStatus === 'mfj' ? 'mfj' : 'single';
  const annualOverhead = Math.max(0, Math.round(input.annualOverhead ?? IRS_2026.defaultComplianceOverhead));
  const includeQbiImpact = input.includeQbiImpact !== false;
  const nycResident = Boolean(input.nycResident && state.code === 'NY');
  const otherW2Income = Math.max(0, Math.round(Number(input.otherW2Income) || 0));
  const remainingSsWageBase = Math.max(0, IRS_2026.ssWageBase - otherW2Income);

  const addlThresh = filingStatus === 'mfj'
    ? IRS_2026.addlMedicareThresholdMfj
    : IRS_2026.addlMedicareThresholdSingle;

  // 1. Sole Proprietor / Disregarded Single-Member LLC Schedule SE Tax (accounting for existing W-2 OASDI & Addl Medicare)
  const solePropSeBase = netProfit * IRS_2026.seNetEarningsFactor;
  const solePropSsTax = Math.min(solePropSeBase, remainingSsWageBase) * IRS_2026.ssTotalRate;
  const solePropMedicareTax = solePropSeBase * IRS_2026.medicareTotalRate;
  const solePropAddlPrev = Math.max(0, otherW2Income - addlThresh);
  const solePropAddlTotal = Math.max(0, otherW2Income + solePropSeBase - addlThresh);
  const solePropAddlMedicare = Math.max(0, solePropAddlTotal - solePropAddlPrev) * IRS_2026.addlMedicareRate;
  const solePropSeTax = Math.round(solePropSsTax + solePropMedicareTax + solePropAddlMedicare);

  // 2. S-Corp Payroll Taxes (W-2 Officer Salary — note employer OASDI resets per EIN, employee OASDI refunds via 1040 Schedule 3)
  const w2Salary = rawSalary;
  const scorpEmpSsTax = Math.min(w2Salary, remainingSsWageBase) * (IRS_2026.ssTotalRate / 2);
  const scorpErSsTax = Math.min(w2Salary, IRS_2026.ssWageBase) * (IRS_2026.ssTotalRate / 2);
  const scorpSsTax = scorpEmpSsTax + scorpErSsTax;
  const scorpMedicareTax = w2Salary * IRS_2026.medicareTotalRate;
  const scorpAddlTotal = Math.max(0, otherW2Income + w2Salary - addlThresh);
  const scorpAddlMedicare = Math.max(0, scorpAddlTotal - solePropAddlPrev) * IRS_2026.addlMedicareRate;
  const scorpEmployerFica = Math.round(scorpErSsTax + scorpMedicareTax / 2);
  const scorpEmployeeFica = Math.round(scorpEmpSsTax + scorpMedicareTax / 2);
  const scorpFuta = w2Salary > 0 ? Math.min(IRS_2026.futaAnnualMax, Math.round(w2Salary * IRS_2026.futaRate)) : 0;
  const scorpTotalPayrollTax = Math.round(scorpSsTax + scorpMedicareTax + scorpAddlMedicare + scorpFuta);

  // Net pass-through K-1 distributions after W-2 salary and employer FICA/FUTA
  const distributions = Math.max(0, Math.round(netProfit - w2Salary - scorpEmployerFica - scorpFuta));
  const salaryPct = Math.round((w2Salary / netProfit) * 100);

  // 3. Gross FICA / SE Tax Savings
  const grossFicaSavings = solePropSeTax - scorpTotalPayrollTax;

  // 4. State S-Corp Entity Surtax (incremental or statutory entity tax)
  let stateScorpSurtax = 0;
  if (state.code === 'CA') {
    // CA LLC already pays $800 min franchise tax; S-Corp pays max($800, 1.5% of net K-1 income)
    const caScorpTax = Math.max(800, Math.round(distributions * 0.015));
    stateScorpSurtax = Math.max(0, caScorpTax - 800);
  } else if (state.code === 'TN') {
    // TN 6.5% Excise Tax applies above $50,000 standard deduction
    stateScorpSurtax = Math.max(100, Math.round(Math.max(0, distributions - 50000) * 0.065));
  } else if (state.code === 'NH') {
    stateScorpSurtax = netProfit > 109000 ? Math.round(distributions * 0.075) : 0;
  } else if (state.code === 'DC') {
    stateScorpSurtax = Math.max(250, Math.round(distributions * 0.0825));
  } else if (state.scorpEntityTaxRate > 0 || state.scorpMinTax > 0) {
    stateScorpSurtax = Math.max(state.scorpMinTax, Math.round(distributions * state.scorpEntityTaxRate));
  }

  // NYC 8.85% General Corporation Tax (vs ~4% UBT on LLC above $100k)
  const nycScorpSurtax = nycResident ? Math.round(distributions * 0.0885) : 0;

  // 5. Section 199A 20% QBI Deduction Interaction
  const qbiThresh = filingStatus === 'mfj' ? IRS_2026.qbiThresholdMfj : IRS_2026.qbiThresholdSingle;
  const estimatedMarginalRate = estimateMarginalFederalRate(netProfit, filingStatus);
  let qbiDeductionDiff = 0;
  let qbiTaxDrag = 0;
  if (includeQbiImpact) {
    const solePropQbiBase = Math.max(0, netProfit - solePropSeTax * 0.5);
    const scorpQbiBase = distributions;
    if (netProfit <= qbiThresh) {
      // Below threshold: S-Corp reduces QBI base by W-2 wages (modest drag)
      qbiDeductionDiff = Math.max(0, Math.round((solePropQbiBase - scorpQbiBase) * IRS_2026.qbiRate));
      qbiTaxDrag = Math.round(qbiDeductionDiff * estimatedMarginalRate);
    } else {
      // Above threshold for non-SSTB: W-2 wages help unlock QBI; model conservative 0 drag
      qbiDeductionDiff = 0;
      qbiTaxDrag = 0;
    }
  }

  // 6. Net Annual & 5-Year Savings
  const netAnnualSavings = Math.round(
    grossFicaSavings - annualOverhead - stateScorpSurtax - nycScorpSurtax - qbiTaxDrag
  );
  const monthlySavings = Math.round(netAnnualSavings / 12);
  const fiveYearSavings = netAnnualSavings * 5;

  const verdict: VerdictCode =
    netAnnualSavings >= 2500 ? 'SWITCH' : netAnnualSavings > 0 ? 'BORDERLINE' : 'STAY_LLC';

  const auditRisk: AuditRiskLevel =
    salaryPct < 28 || (netProfit >= 100000 && w2Salary < 38000)
      ? 'HIGH'
      : salaryPct < 36
        ? 'MODERATE'
        : 'LOW';

  // Solo 401(k) employer profit-sharing limits (2026 combined cap $72,000, employee elective deferral $24,500 -> max employer ~$47,500)
  const solo401kEmployerCapScorp = Math.min(47500, Math.round(w2Salary * 0.25));
  const solo401kEmployerCapSoleProp = Math.min(47500, Math.round(Math.max(0, netProfit - solePropSeTax * 0.5) * 0.20));

  // 3-year IRS reclassification back-tax + 20% negligence penalty + ~12% compounded interest exposure (Watson v. Commissioner benchmark)
  const defensibleFloor = Math.min(netProfit, Math.max(42000, Math.round(netProfit * 0.40)));
  const underpaidSalary = Math.max(0, defensibleFloor - w2Salary);
  const annualReclassTax = Math.round(
    Math.min(underpaidSalary, Math.max(0, IRS_2026.ssWageBase - w2Salary)) * IRS_2026.ssTotalRate +
    underpaidSalary * IRS_2026.medicareTotalRate
  );
  const reclassificationRisk3Yr = auditRisk === 'LOW' ? 0 : Math.round(annualReclassTax * 3 * 1.32);

  // Estimated federal income + payroll quarterly installments (simplified safe-harbor estimate)
  const approxFedIncomeTax = Math.round(Math.max(0, netProfit - (filingStatus === 'mfj' ? 30000 : 15000)) * (estimatedMarginalRate * 0.72));
  const solePropTotalEst = solePropSeTax + approxFedIncomeTax;
  const scorpTotalEst = Math.max(0, solePropTotalEst - Math.max(0, netAnnualSavings));
  const quarterlyEstimatedTax = Math.round(scorpTotalEst / 4);

  const quarterlySchedule = IRS_2026.quarterlyDates.map((q) => ({
    ...q,
    solePropEst: Math.round(solePropTotalEst / 4),
    scorpEst: Math.round(scorpTotalEst / 4),
    savingsPerQuarter: Math.round((solePropTotalEst - scorpTotalEst) / 4),
  }));

  return {
    netProfit,
    w2Salary,
    salaryPct,
    distributions,
    otherW2Income,
    remainingSsWageBase,
    state,
    filingStatus,
    annualOverhead,
    solePropSeBase: Math.round(solePropSeBase),
    solePropSsTax: Math.round(solePropSsTax),
    solePropMedicareTax: Math.round(solePropMedicareTax),
    solePropAddlMedicare: Math.round(solePropAddlMedicare),
    solePropSeTax,
    scorpEmployerFica,
    scorpEmployeeFica,
    scorpAddlMedicare: Math.round(scorpAddlMedicare),
    scorpFuta,
    scorpTotalPayrollTax,
    grossFicaSavings,
    stateScorpSurtax,
    nycScorpSurtax,
    qbiDeductionDiff,
    estimatedMarginalRate,
    qbiTaxDrag,
    netAnnualSavings,
    monthlySavings,
    fiveYearSavings,
    effectiveSeRateSoleProp: Number(((solePropSeTax / netProfit) * 100).toFixed(1)),
    effectivePayrollRateScorp: Number(((scorpTotalPayrollTax / netProfit) * 100).toFixed(1)),
    verdict,
    auditRisk,
    solo401kEmployerCapScorp,
    solo401kEmployerCapSoleProp,
    reclassificationRisk3Yr,
    quarterlyEstimatedTax,
    quarterlySchedule,
  };
}

/**
 * Compute exact personal break-even net profit (rounded to nearest $2,000) where S-Corp reaches a clean SWITCH verdict (>= $2,500/yr net savings at a defensible W-2 salary floor)
 */
export function calculatePersonalBreakEven(opts: {
  salaryPct: number;
  stateCode: string;
  filingStatus?: FilingStatus;
  annualOverhead?: number;
  includeQbiImpact?: boolean;
  nycResident?: boolean;
  otherW2Income?: number;
}): number | null {
  const pct = Math.max(20, Math.min(80, opts.salaryPct || 42)) / 100;
  for (let p = 40000; p <= 600000; p += 2000) {
    const w2 = Math.min(p, Math.max(36000, Math.round(p * pct)));
    const res = calculateScorpSplit({
      netProfit: p,
      w2Salary: w2,
      stateCode: opts.stateCode,
      filingStatus: opts.filingStatus,
      annualOverhead: opts.annualOverhead,
      includeQbiImpact: opts.includeQbiImpact,
      nycResident: opts.nycResident,
      otherW2Income: opts.otherW2Income,
    });
    if (res.netAnnualSavings >= 2500) return p;
  }
  return null;
}

export interface ComparisonPageSpec {
  slug: string;
  metaTitle: string;
  metaDesc: string;
  h1: string;
  subtitle: string;
  category: string;
  leftName: string;
  rightName: string;
  overallWinnerName: string;
  overallWinnerSummary: string;
  recommendedPartnerSlug: 'gusto' | 'collective' | 'mercury' | 'northwest' | 'turbotax-business';
  recommendedPartnerPitch: string;
  secondaryPartnerSlug: 'gusto' | 'collective' | 'mercury' | 'northwest' | 'turbotax-business';
  whoShouldSkip: string;
  /** Matrix rows rendered as crisp tabular comparison */
  matrix: { metric: string; left: string; right: string; edge: 'left' | 'right' | 'tie' }[];
  /** Scenario breakdown */
  scenarios: { label: string; profit: number; stateCode: string; nyc?: boolean; winner: string; deltaNote: string }[];
  deepDive: { heading: string; body: string[] }[];
  faqs: { q: string; a: string }[];
}

export const COMPARISON_PAGES: ComparisonPageSpec[] = [
  {
    slug: 'llc-vs-scorp-2026',
    metaTitle: 'LLC vs S-Corp (2026): Exact Tax Break-Even Math | ScorpSplit',
    metaDesc: 'Side-by-side 2026 Single-Member LLC vs S-Corp math: $184,500 SS cap, QBI 20% drag, $1,800 payroll/CPA overhead, and state break-even thresholds.',
    h1: 'Single-Member LLC vs. S-Corp (2026): Exact Break-Even Math',
    subtitle: 'An S-Corp is not a separate legal entity. It is an IRS tax election (Form 2553) layered onto your LLC that pays off only once FICA savings outrun payroll, 1120-S CPA fees, QBI drag, and state surtaxes.',
    category: 'Entity Structure',
    leftName: 'Single-Member LLC (Schedule C)',
    rightName: 'LLC Taxed as S-Corp (Form 1120-S)',
    overallWinnerName: 'S-Corp above $80k (LLC below $75k)',
    overallWinnerSummary: 'Stay a standard Single-Member LLC below $75,000 net profit ($95k in CA, $145k+ in TN/DC/NYC). Switch to S-Corp once reliable net profit exceeds $80k–$100k to capture $4,000–$12,000+/yr in net FICA savings.',
    recommendedPartnerSlug: 'gusto',
    recommendedPartnerPitch: 'Run compliant solo S-Corp W-2 payroll automatically for ~$660/yr instead of paying $4,188/yr for bundled services.',
    secondaryPartnerSlug: 'northwest',
    secondaryPartnerPitch: 'Need the underlying LLC first? Form cleanly with Northwest before filing IRS Form 2553.',
    whoShouldSkip: 'Skip the S-Corp election if your net Schedule C profit is under $75,000, if you already max out the $184,500 Social Security cap at a W-2 day job, or if any LLC owner is a nonresident alien.',
    matrix: [
      { metric: 'Self-Employment / FICA Tax Base', left: '92.35% of ALL net profit (15.3% up to $184.5k)', right: '15.3% ONLY on reasonable W-2 salary; 0% FICA on K-1 distributions', edge: 'right' },
      { metric: 'Annual Compliance Overhead', left: '$0 extra (Schedule C on personal 1040)', right: '~$1,800/yr ($600 payroll + $1,200 Form 1120-S CPA)', edge: 'left' },
      { metric: '20% QBI Deduction (Under $197.3k)', left: 'Applies to ~93% of net profit', right: 'Applies only to K-1 profit after W-2 wages (~$1k–$2.5k drag)', edge: 'left' },
      { metric: 'Solo 401(k) Employer Match Cap', left: '20% of net adjusted SE earnings', right: '25% of W-2 salary only (low salary shrinks cap)', edge: 'left' },
      { metric: 'Net Cash Kept at $140k (TX, 42% W-2)', left: '$0 tax savings ($19,781 SE tax)', right: '+$6,377/yr net saved ($31,885 over 5 yrs)', edge: 'right' },
      { metric: 'Non-US Resident Eligibility', left: '100% allowed for foreign founders', right: 'Legally prohibited by IRS rules', edge: 'left' },
    ],
    scenarios: [
      { label: '$60k Net Profit (TX)', profit: 60000, stateCode: 'TX', winner: 'Stay Single-Member LLC', deltaNote: 'Payroll + CPA fees consume nearly all gross FICA savings.' },
      { label: '$140k Net Profit (TX)', profit: 140000, stateCode: 'TX', winner: 'Switch to S-Corp', deltaNote: '+$6,377/yr net after $1,800 overhead and QBI drag.' },
      { label: '$140k Net Profit (CA)', profit: 140000, stateCode: 'CA', winner: 'Switch to S-Corp', deltaNote: '+$6,027/yr net even after California’s 1.5% FTB S-Corp tax.' },
      { label: '$140k Net Profit (NYC)', profit: 140000, stateCode: 'NY', nyc: true, winner: 'Stay Single-Member LLC', deltaNote: 'NYC’s 8.85% General Corporation Tax turns S-Corp negative (-$432/yr).' },
    ],
    deepDive: [
      {
        heading: 'Why Generic "$40k S-Corp" Advice Costs Solo Founders Money',
        body: [
          'Every S-Corp formation ad compares gross 15.3% FICA savings against zero overhead. In reality, running compliant W-2 payroll (~$600/yr), filing Form 1120-S (~$1,200/yr), and absorbing the modest 20% QBI reduction on W-2 wages creates a ~$2,600–$3,200 annual hurdle before your first dollar of net profit.',
          'Once reliable profit crosses $80,000 in zero-surtax states (TX, FL, WA, CO, VA) or $95,000 in California and Illinois, the math flips decisively in favor of S-Corp and compounds to $25,000–$60,000+ over five years.',
        ],
      },
    ],
    faqs: [
      { q: 'Does switching an LLC to an S-Corp change my legal liability protection?', a: 'No. Your state LLC remains your legal entity with the exact same EIN and liability shield. Filing Form 2553 only changes how the IRS taxes your profits.' },
      { q: 'Can I switch back to a regular LLC if my profit drops?', a: 'You can revoke S-Corp status, but the IRS enforces a 5-year waiting period before you can re-elect S-Corp status again without special IRS consent.' },
      { q: 'What is the 2026 deadline to elect S-Corp status?', a: 'March 16, 2026 for existing calendar-year LLCs, or within 75 days of forming a new LLC (with retroactive Rev. Proc. 2013-30 relief available for reasonable cause).' },
    ],
  },
  {
    slug: 'gusto-vs-collective-scorp',
    metaTitle: 'Gusto DIY vs Collective for Solo S-Corps (2026 Cost Audit)',
    metaDesc: 'Exact 2026 solo S-Corp cost comparison: Gusto ($660/yr) + CPA ($1,200/yr) = $1,860/yr vs Collective ($4,188/yr). Save $2,328/yr or buy back time.',
    h1: 'Gusto DIY vs. Collective (2026): Which Solo S-Corp Stack Wins?',
    subtitle: 'Collective bundles S-Corp formation, bookkeeping, Gusto payroll, and Form 1120-S for $349/mo ($4,188/yr). Running Gusto directly plus an independent CPA averages ~$1,860/yr — a $2,328/yr spread.',
    category: 'Payroll & Back-Office',
    leftName: 'Gusto Payroll + Local CPA (DIY Stack)',
    rightName: 'Collective (All-in-One S-Corp)',
    overallWinnerName: 'Gusto DIY under $180k · Collective at $200k+',
    overallWinnerSummary: 'If your solo S-Corp nets $75k–$165k, Gusto ($55/mo) + an independent CPA ($1,200/yr) keeps $2,328/yr more of your tax savings in your pocket. Above $180k–$200k where your billable hour exceeds $150+, Collective’s turnkey bookkeeping and 1120-S management buys back 25+ hours/year.',
    recommendedPartnerSlug: 'gusto',
    recommendedPartnerPitch: 'Best ROI for $75k–$165k solo S-Corps: $49/mo + $6/person handles W-2s, Form 941, Form 940, and state payroll automatically.',
    secondaryPartnerSlug: 'collective',
    secondaryPartnerPitch: 'Prefer zero bookkeeping or CPA coordination? Collective includes Gusto + monthly books + Form 1120-S in one dashboard.',
    whoShouldSkip: 'Skip Collective if your S-Corp net savings is under $5,000/yr — paying $4,188/yr for Collective when your gross FICA savings is $4,800 leaves you with almost zero net gain.',
    matrix: [
      { metric: 'Annual Total Cost (2026)', left: '~$1,860/yr ($660 Gusto + ~$1,200 Form 1120-S CPA)', right: '$4,188/yr ($349/mo base plan)', edge: 'left' },
      { metric: '5-Year Total Cash Outlay', left: '~$9,300', right: '$20,940 (+$11,640 higher)', edge: 'left' },
      { metric: 'W-2 Payroll & Form 941/940', left: 'Automated inside Gusto directly', right: 'Included (Collective resells Gusto under the hood)', edge: 'tie' },
      { metric: 'Monthly Bookkeeping & P&L', left: 'Self-managed (Mercury + spreadsheet/Wave)', right: 'Done-for-you monthly categorization & close', edge: 'right' },
      { metric: 'Form 2553 & Form 1120-S Filing', left: 'Handled via your local CPA or TurboTax Business', right: 'Included inside monthly subscription', edge: 'right' },
      { metric: 'Best Net Profit Tier', left: '$75,000 – $175,000/yr', right: '$180,000 – $400,000+/yr (high hourly rate)', edge: 'tie' },
    ],
    scenarios: [
      { label: '$100k Net Profit (TX)', profit: 100000, stateCode: 'TX', winner: 'Gusto DIY (+$2,328/yr richer)', deltaNote: 'At $100k profit, Collective’s $4,188 fee eats ~68% of your FICA savings.' },
      { label: '$140k Net Profit (TX)', profit: 140000, stateCode: 'TX', winner: 'Gusto DIY (+$2,328/yr richer)', deltaNote: 'Gusto + CPA nets +$6,317/yr vs ~$3,989/yr with Collective.' },
      { label: '$240k Net Profit (TX)', profit: 240000, stateCode: 'TX', winner: 'Collective (Time ROI) or Gusto', deltaNote: 'Gross FICA savings exceeds $14k, making $349/mo turnkey support easy to justify.' },
    ],
    deepDive: [
      {
        heading: 'The Unspoken Secret: Collective Uses Gusto Under the Hood',
        body: [
          'Collective is essentially a concierge wrapper around Gusto payroll, automated bank-feed bookkeeping, and a standardized Form 1120-S tax team. For time-strapped $220k+ consultants who dread bookkeeping, paying $349/mo is completely rational.',
          'For solo freelancers earning $85k–$150k with 10–15 clean monthly transactions in a Mercury checking account, paying $4,188/yr wipes out half the reason you elected S-Corp in the first place. Pairing Gusto ($55/mo) with a clean annual CPA ($1,000–$1,400) keeps thousands more in your pocket every year.',
        ],
      },
    ],
    faqs: [
      { q: 'Does Collective include my personal Form 1040 return?', a: 'Check your tier carefully: base Collective plans cover your business Form 1120-S and Schedule K-1, while personal Form 1040 filing may be separate or an add-on.' },
      { q: 'Can I start on Gusto DIY and switch to Collective later?', a: 'Yes — because Collective uses Gusto for payroll, migrating an existing Gusto S-Corp account into Collective is straightforward once your profit crosses $180k+.' },
      { q: 'What is the cheapest compliant solo S-Corp stack in 2026?', a: 'Mercury ($0/mo business checking) + Gusto Simple ($55/mo = $660/yr) + TurboTax Business (~$200/yr) totals ~$860/yr for clean single-owner S-Corps comfortable filing their own 1120-S.' },
    ],
  },
  {
    slug: 'sole-proprietor-vs-scorp',
    metaTitle: 'Sole Proprietor vs S-Corp (2026): Real FICA & Risk Math',
    metaDesc: 'Compare unincorporated Sole Proprietor (Schedule C) vs S-Corp in 2026: exact 15.3% SE tax savings, liability shield, and state traps like TN 6.5%.',
    h1: 'Sole Proprietor vs. S-Corp (2026): Tax Savings & State Traps',
    subtitle: 'Jumping straight from an unincorporated 1099 Sole Proprietorship to an LLC taxed as an S-Corp saves 15.3% FICA on distributions — except in states like California ($800 min) and Tennessee (6.5% excise) where incorporation triggers new entity taxes.',
    category: 'Entity Structure',
    leftName: 'Sole Proprietor (1099 Schedule C)',
    rightName: 'LLC + S-Corp Election (Form 1120-S)',
    overallWinnerName: 'S-Corp above $80k (Sole Prop under $70k)',
    overallWinnerSummary: 'Stay a Sole Proprietor below $70k net profit (zero state franchise fees, zero payroll). Above $80k–$100k, forming an LLC + S-Corp saves $5,000–$12,000/yr while adding corporate liability separation.',
    recommendedPartnerSlug: 'northwest',
    recommendedPartnerPitch: 'Form your underlying LLC cleanly with Northwest ($39 + state fee) before submitting IRS Form 2553.',
    secondaryPartnerSlug: 'gusto',
    secondaryPartnerPitch: 'Once your LLC and EIN are active, set up automated solo W-2 payroll in Gusto.',
    whoShouldSkip: 'Skip switching from a Sole Proprietorship in Tennessee under $145,000 profit (forming an LLC/S-Corp exposes you to Tennessee’s 6.5% Excise Tax above $50k, which unincorporated sole proprietors completely avoid!).',
    matrix: [
      { metric: 'State Annual Entity Fees', left: '$0 in every state', right: '$0–$800/yr LLC fee (CA $800, DE $400, TN 6.5% >$50k)', edge: 'left' },
      { metric: 'Personal Liability Shield', left: 'None (personal assets exposed)', right: 'State LLC statutory liability protection', edge: 'right' },
      { metric: '15.3% Self-Employment Tax', left: 'Paid on 92.35% of all profit up to $184.5k', right: 'Paid only on reasonable W-2 salary', edge: 'right' },
      { metric: 'Tax Filing Simplicity', left: 'Single Form 1040 + Schedule C', right: 'Form 1120-S + K-1 + W-2 + quarterly Form 941', edge: 'left' },
      { metric: 'Audit Visibility', left: 'Higher IRS Schedule C audit rate above $150k', right: 'Lower overall audit rate (if W-2 salary is defensible)', edge: 'right' },
    ],
    scenarios: [
      { label: '$65k Freelancer (CA)', profit: 65000, stateCode: 'CA', winner: 'Stay Sole Proprietor', deltaNote: 'Avoids California’s $800 annual FTB tax + $1,800 S-Corp overhead.' },
      { label: '$120k Freelancer (FL)', profit: 120000, stateCode: 'FL', winner: 'Form LLC + S-Corp', deltaNote: 'Saves ~$5,000+/yr net with 0% state income tax.' },
      { label: '$110k Consultant (TN)', profit: 110000, stateCode: 'TN', winner: 'Stay Sole Proprietor (or check CPA)', deltaNote: 'Incorporating triggers TN 6.5% Excise Tax above $50k.' },
    ],
    deepDive: [
      {
        heading: 'The 2-Step Sequence to Convert Cleanly Without Double Filing',
        body: [
          'First, form a single-member LLC in the state where you physically live and work (never an out-of-state Wyoming/Delaware shell) and obtain a free IRS EIN online.',
          'Second, within 75 days of LLC formation, fax IRS Form 2553 to elect S-Corp taxation effective Day 1, open a dedicated business checking account (like Mercury), and activate solo W-2 payroll before taking owner distributions.',
        ],
      },
    ],
    faqs: [
      { q: 'Can a Sole Proprietor elect S-Corp status without forming an LLC or Corporation?', a: 'No. You must first form a domestic US LLC or state corporation before filing Form 2553 with the IRS.' },
      { q: 'Does forming an S-Corp lower my IRS audit odds compared to Schedule C?', a: 'Historically, Form 1120-S returns have lower audit rates than high-income ($200k+) Schedule C filings — provided you pay a defensible W-2 officer salary on Line 7.' },
      { q: 'What happens to my 1099-NEC forms after switching to an S-Corp?', a: 'Send clients an updated Form W-9 checking the S-Corp box with your new EIN. Clients generally do not issue 1099-NECs to corporations, though you still report 100% of gross income on Form 1120-S.' },
    ],
  },
  {
    slug: 'scorp-vs-ccorp-solo-founder',
    metaTitle: 'S-Corp vs C-Corp for Solo Founders (2026 Tax Math)',
    metaDesc: '2026 S-Corp vs Delaware C-Corp comparison for solo founders: double taxation vs pass-through FICA savings, QSBS Section 1202, and VC fundraising rules.',
    h1: 'S-Corp vs. C-Corp for Solo Founders (2026): Cashflow vs. Venture Exit',
    subtitle: 'Choose an S-Corp if you take home annual profits as cash. Choose a Delaware C-Corp ONLY if you are raising institutional venture capital, issuing employee stock options, or targeting a $10M+ QSBS Section 1202 tax-free exit.',
    category: 'Startup & Growth',
    leftName: 'S-Corp (Pass-Through Cashflow)',
    rightName: 'C-Corp (21% Flat + Venture Ready)',
    overallWinnerName: 'S-Corp for bootstrapped cashflow · C-Corp for VC',
    overallWinnerSummary: '95% of bootstrapped solo consultants, agencies, and profitable micro-SaaS founders lose money in a C-Corp due to 21% corporate tax + 15%–23.8% dividend double taxation. Only pick a C-Corp when raising outside VC or qualifying for QSBS.',
    recommendedPartnerSlug: 'gusto',
    recommendedPartnerPitch: 'Bootstrapped and profitable? Keep pass-through tax efficiency and automate solo S-Corp W-2 payroll with Gusto.',
    secondaryPartnerSlug: 'mercury',
    secondaryPartnerPitch: 'Open $0/mo business banking and tax vaults cleanly for either S-Corp or C-Corp treasury.',
    whoShouldSkip: 'Skip S-Corp immediately if you plan to raise institutional venture capital, issue preferred stock, add foreign co-founders, or qualify for Section 1202 QSBS capital gains exclusion.',
    matrix: [
      { metric: 'Double Taxation on Distributed Profits', left: 'None (single layer on personal Form 1040)', right: 'Yes: 21% corporate tax + 15%–23.8% dividend tax (~33%–40% effective)', edge: 'left' },
      { metric: 'Institutional VC / Preferred Stock', left: 'Prohibited (1 class of stock, max 100 US individuals)', right: 'Gold standard (Delaware C-Corp preferred shares)', edge: 'right' },
      { metric: 'Section 1202 QSBS Tax-Free Exit', left: 'Not eligible', right: 'Up to $10M+ federal capital gains excluded after 5 yrs', edge: 'right' },
      { metric: '20% Section 199A QBI Deduction', left: 'Eligible on K-1 pass-through profit', right: 'Not eligible', edge: 'left' },
      { metric: 'Non-US Co-Founders Allowed', left: 'Prohibited', right: '100% allowed worldwide', edge: 'right' },
    ],
    scenarios: [
      { label: '$200k Bootstrapped Agency (TX)', profit: 200000, stateCode: 'TX', winner: 'S-Corp', deltaNote: 'Saves ~$10k+ in FICA with zero dividend double taxation.' },
      { label: '$150k Solo SaaS Raising Pre-Seed VC', profit: 150000, stateCode: 'DE', winner: 'Delaware C-Corp', deltaNote: 'VCs legally cannot invest in S-Corps; convert early for QSBS clock.' },
    ],
    deepDive: [
      {
        heading: 'Why Retaining Cash in a C-Corp Rarely Beats an S-Corp for Solo Owners',
        body: [
          'Some founders see the 21% flat federal C-Corp rate and assume it beats a 24%–32% personal bracket. The trap hits when you actually want to spend the money: pulling retained C-Corp earnings out as dividends triggers a second 15%–23.8% tax layer, pushing combined tax above 35%–39%.',
          'For solo businesses distributing most of their annual profit to live on, S-Corp pass-through taxation wins decisively every single year.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I start as an S-Corp and convert to a Delaware C-Corp later if I raise VC?', a: 'Yes, via a statutory conversion or revocation of S-Corp status — though your 5-year QSBS Section 1202 holding period only starts once the business becomes a C-Corp.' },
      { q: 'Why can’t a non-US resident own an S-Corp?', a: 'IRC §1361 restricts S-Corp shareholders strictly to US citizens, US resident aliens, and certain domestic trusts. Foreign founders must use a disregarded LLC or a US C-Corp.' },
      { q: 'Does a C-Corp still require paying myself a W-2 salary?', a: 'Yes — active C-Corp founder-officers must also take reasonable W-2 compensation (paying 15.3% FICA) rather than disguising salary as dividends.' },
    ],
  },
  {
    slug: 'texas-vs-california-scorp',
    metaTitle: 'Texas vs California S-Corp (2026): Real 5-Year Tax Gap',
    metaDesc: 'Exact 2026 Texas vs California S-Corp numbers: $0 TX franchise tax vs CA 1.5% FTB entity tax ($800 min) + up to 13.3% state income tax.',
    h1: 'Texas vs. California S-Corp (2026): Exact State Tax & Break-Even Gap',
    subtitle: 'Texas charges 0% personal income tax and $0 S-Corp franchise tax under $2.47M. California levies 1.5% FTB S-Corp entity tax ($800 min) plus up to 13.3% personal income tax — pushing CA break-even $20,000 higher.',
    category: 'State Showdown',
    leftName: 'Texas S-Corp',
    rightName: 'California S-Corp',
    overallWinnerName: 'Texas ($0 entity tax & 0% state income tax)',
    overallWinnerSummary: 'For a solo S-Corp netting $160,000/yr, Texas saves $350–$1,200/yr in S-Corp entity tax AND ~$10,000+/yr in personal state income tax vs California. Note: you must physically relocate to Texas to get Texas tax rules — forming a TX entity while living in CA does not work.',
    recommendedPartnerSlug: 'gusto',
    recommendedPartnerPitch: 'Gusto handles both Texas TWC and California EDD payroll registrations and quarterly SUTA filings automatically.',
    secondaryPartnerSlug: 'collective',
    secondaryPartnerPitch: 'In California? Collective manages Form 100S FTB filings alongside federal Form 1120-S.',
    whoShouldSkip: 'Never form a Texas S-Corp while physically living and working in California — California FTB will assess Foreign Qualification fees, the $800/1.5% Form 100S tax, and full CA personal income tax anyway.',
    matrix: [
      { metric: 'State S-Corp Entity Tax', left: '$0 under $2.47M revenue', right: '1.5% of net S-Corp income ($800 annual minimum)', edge: 'left' },
      { metric: 'Personal State Income Tax', left: '0%', right: 'Up to 13.3% (9.3% kicks in around $70k Single)', edge: 'left' },
      { metric: 'Solo S-Corp Break-Even Profit', left: '~$75,000/yr', right: '~$95,000/yr', edge: 'left' },
      { metric: 'Net Federal+State S-Corp Savings at $140k', left: '+$6,377/yr ($31,885 / 5 yrs)', right: '+$6,027/yr ($30,135 / 5 yrs)', edge: 'left' },
      { metric: 'State S-Corp Tax Return', left: 'TX Public Information Report ($0)', right: 'California Form 100S', edge: 'left' },
    ],
    scenarios: [
      { label: '$90k Solo Consultant', profit: 90000, stateCode: 'TX', winner: 'Texas S-Corp works; CA borderline', deltaNote: 'TX nets +$3,200+; CA is still near break-even after Form 100S prep.' },
      { label: '$180k Software Engineer', profit: 180000, stateCode: 'CA', winner: 'S-Corp still worth it in BOTH states', deltaNote: 'Even in California, federal FICA savings easily beat the 1.5% FTB tax.' },
    ],
    deepDive: [
      {
        heading: 'California S-Corps Still Win Big Above $100k — Don’t Let the 1.5% Tax Fool You',
        body: [
          'Many California freelancers hear "1.5% S-Corp tax" and assume S-Corps don’t work in California. Remember: a California LLC ALREADY owes the $800 minimum franchise tax every year!',
          'On $160,000 profit ($67,200 W-2 salary, ~$87,600 K-1 profit), California’s 1.5% S-Corp tax is $1,314 — only $514 MORE than the $800 you already pay as an LLC, while saving over $7,500 in federal FICA taxes.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I live in Los Angeles and form a Texas S-Corp to skip CA taxes?', a: 'No. California taxes based on where you physically reside and perform services. You would owe California Form 100S + Foreign Qualification fees on top of Texas filings.' },
      { q: 'Does California allow licensed professionals (therapists, lawyers, doctors) to use an LLC S-Corp?', a: 'No — California prohibits LLCs for most licensed professions. You must form a California Professional Corporation (PC) and then elect S-Corp status via Form 2553.' },
      { q: 'What is Texas’s 2026 No-Tax-Due threshold?', a: 'Texas exempts entities under $2.47M in annualized total revenue from Texas Franchise Tax — you only file a free Public Information Report (PIR).' },
    ],
  },
  {
    slug: 'nyc-llc-vs-scorp-885-trap',
    metaTitle: 'NYC LLC vs S-Corp (2026): The 8.85% GCT Tax Trap',
    metaDesc: 'Why New York City’s 8.85% General Corporation Tax turns an S-Corp into a net loss under ~$220k profit vs NYC’s 4% UBT on an LLC.',
    h1: 'NYC LLC vs. S-Corp (2026): How the 8.85% GCT Trap Destroys Savings',
    subtitle: 'New York State recognizes S-Corps (via Form CT-6), but New York City does NOT. Operating an S-Corp inside Manhattan, Brooklyn, Queens, the Bronx, or Staten Island triggers an 8.85% NYC corporate tax on K-1 profit.',
    category: 'City Surtax Trap',
    leftName: 'NYC Single-Member LLC (4% UBT w/ Credit)',
    rightName: 'NYC S-Corp (8.85% NYC GCT)',
    overallWinnerName: 'Stay NYC LLC under ~$220,000 net profit',
    overallWinnerSummary: 'Inside the five boroughs of NYC, a $140,000 solo LLC pays far less local tax under NYC’s 4% UBT (which gives a full credit up to $100k and phase-in up to $135k) than an S-Corp paying 8.85% NYC General Corporation Tax from dollar one — turning S-Corp into a -$432/yr net LOSS!',
    recommendedPartnerSlug: 'mercury',
    recommendedPartnerPitch: 'Staying a NYC LLC? Use Mercury’s $0/mo Tax Vaults to set aside quarterly IRS + NYS + NYC estimated taxes cleanly.',
    secondaryPartnerSlug: 'collective',
    secondaryPartnerPitch: 'Living outside NYC (Westchester, Long Island, Upstate NY, or NJ)? You escape the 8.85% NYC GCT completely.',
    whoShouldSkip: 'Walk away from S-Corp if you live and work inside New York City with net profit under ~$220,000 — do NOT let a national S-Corp promoter sell you Form 2553 without modeling NYC Form NYC-3L.',
    matrix: [
      { metric: 'NYC Local Business Tax Rate', left: '4% UBT (exempt under $100k; partial credit to $135k)', right: '8.85% NYC General Corporation Tax on ALL net S-Corp profit', edge: 'left' },
      { metric: 'NYC Local Tax on $140k Profit ($58.8k W-2)', left: '~$1,000–$1,600 (after UBT credit)', right: '$6,784 NYC GCT (8.85% of $76,660 K-1 profit)', edge: 'left' },
      { metric: 'Net Annual S-Corp Savings at $140k (NYC)', left: 'Baseline (Stay LLC)', right: '-$432/yr NET LOSS', edge: 'left' },
      { metric: 'NY State Separate Election', left: 'Not required', right: 'Mandatory NY Form CT-6 + Fixed Dollar Minimum ($25–$4,500)', edge: 'left' },
      { metric: 'Upstate NY / Long Island / Westchester', left: 'Standard LLC', right: '+$6,353/yr NET SAVED (zero NYC GCT!)', edge: 'right' },
    ],
    scenarios: [
      { label: '$140k Brooklyn Consultant (NYC)', profit: 140000, stateCode: 'NY', nyc: true, winner: 'Stay Single-Member LLC', deltaNote: 'NYC 8.85% GCT ($6,784) erases federal FICA savings (-$432/yr net).' },
      { label: '$140k Westchester Consultant (Outside NYC)', profit: 140000, stateCode: 'NY', nyc: false, winner: 'Switch to S-Corp', deltaNote: '+$6,353/yr net saved because NYC GCT does not apply outside the 5 boroughs.' },
    ],
    deepDive: [
      {
        heading: 'The One Exception: High-Income NYC Consultants With NY PTET',
        body: [
          'Above ~$250,000–$350,000 in profit, a specialized New York CPA can sometimes combine a higher W-2 salary (which is deductible against NYC’s 8.85% GCT!) with New York State & City Pass-Through Entity Tax (PTET) to bypass the $10,000 federal SALT cap.',
          'Never wing that math manually: below $220,000 in NYC, staying a clean Single-Member LLC wins almost every time.',
        ],
      },
    ],
    faqs: [
      { q: 'Does moving across the river to Hoboken / Jersey City eliminate the 8.85% NYC GCT?', a: 'Yes — if you live and work from New Jersey (not an NYC office), you fall under New Jersey’s $500–$750 minimum CBT instead of NYC’s 8.85% GCT.' },
      { q: 'What if I forget to file NY Form CT-6 after filing federal Form 2553?', a: 'New York State will treat your LLC as a C-Corporation for state tax purposes even though the IRS treats you as an S-Corp! Always file Form CT-6 separately with NY DTF.' },
      { q: 'Can I deduct my W-2 officer salary from NYC’s 8.85% General Corporation Tax?', a: 'Yes, W-2 wages reduce NYC GCT taxable income — which creates a tug-of-war in NYC: raising W-2 salary cuts 8.85% NYC tax but increases 15.3% federal FICA.' },
    ],
  },
];

export const COMPARISON_BY_SLUG: Record<string, ComparisonPageSpec> = Object.fromEntries(
  COMPARISON_PAGES.map((c) => [c.slug, c])
);

export function fmtUsd(n: number): string {
  const neg = n < 0;
  const abs = Math.abs(Math.round(n));
  return `${neg ? '-' : ''}$${abs.toLocaleString('en-US')}`;
}
