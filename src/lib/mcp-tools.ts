import type { McpToolDef } from '@mf/core/mcp';
import { SITE } from '../config/site';
import {
  ALL_SCORP_STATES,
  DATA_AUDIT_DATE,
  IRS_2026,
  ROLE_BENCHMARKS,
  ROLE_BY_SLUG,
  SCORP_STATES,
  TAX_YEAR,
  calculateScorpSplit,
  fmtUsd,
  type FilingStatus,
  type ScorpStateSpec,
} from '../data/scorp-tax';

/**
 * Per-site read-only MCP tools exposed via:
 *   - POST /mcp (Streamable HTTP JSON-RPC 2.0)
 *   - GET  /mcp/server-card (SEP-2127 Server Card)
 *   - GET  /.well-known/ai-catalog.json (ARD 1.0)
 *   - Browser WebMCP (document.modelContext / navigator.modelContext)
 *
 * All calculations and reference tables import directly from src/data/scorp-tax.ts (SSOT).
 * Zero D1 writes, strictly read-only.
 */
export const SITE_MCP_QUERIES: string[] = [
  'Calculate 2026 LLC vs S-Corp self-employment tax savings for $150,000 profit in Texas or California',
  'Look up 2026 state S-Corp entity surtaxes, break-even profit, and NYC 8.85% GCT rules',
  'Check IRS reasonable W-2 salary benchmarks and SSTB status by profession (software engineer, consultant, physician)',
  'Compare 2026 S-Corp savings in Spanish for US Hispanic 1099 contractors and solo LLC owners',
];

function findStateSpec(query: string): ScorpStateSpec | undefined {
  const raw = String(query || '').trim();
  if (!raw) return undefined;
  const upper = raw.toUpperCase();
  if (SCORP_STATES[upper]) return SCORP_STATES[upper];
  const norm = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ALL_SCORP_STATES.find((s) => {
    const enNorm = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const esNorm = s.esName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    return s.slug === norm || enNorm === norm || esNorm === norm;
  });
}

export const SITE_MCP_TOOLS: McpToolDef[] = [
  {
    name: 'calculate_scorp_savings',
    title: 'Calculate 2026 LLC vs S-Corp Tax Savings',
    description:
      'Compute exact 2026 federal FICA/SE savings ($184,500 Social Security cap), 51-state S-Corp entity surtaxes (including NYC 8.85% GCT), 20% Section 199A QBI drag, IRS audit risk, and net annual savings. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        netProfit: {
          type: 'number',
          description: 'Annual Schedule C / LLC net business profit in USD (e.g., 140000).',
        },
        w2Salary: {
          type: 'number',
          description:
            'Proposed annual S-Corp officer W-2 reasonable salary in USD. Defaults to 42% of netProfit if omitted.',
        },
        stateCode: {
          type: 'string',
          description: '2-letter US state or DC code (e.g., TX, FL, CA, NY, IL, WA, DC). Defaults to TX.',
        },
        filingStatus: {
          type: 'string',
          enum: ['single', 'mfj'],
          description: 'Federal tax filing status: "single" or "mfj" (married filing jointly). Defaults to "single".',
        },
        nycResident: {
          type: 'boolean',
          description: 'Set true if operating inside New York City (applies 8.85% NYC General Corporation Tax).',
        },
        includeQbiImpact: {
          type: 'boolean',
          description: 'Include Section 199A 20% QBI deduction interaction below income threshold (default true).',
        },
        annualOverhead: {
          type: 'number',
          description: 'Estimated annual solo S-Corp payroll + Form 1120-S CPA overhead in USD (default 1800).',
        },
      },
      required: ['netProfit'],
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const netProfit = Math.max(10000, Math.round(Number(args?.netProfit) || 140000));
      const w2Salary =
        args?.w2Salary !== undefined && args?.w2Salary !== null && args?.w2Salary !== ''
          ? Math.max(0, Math.min(netProfit, Math.round(Number(args.w2Salary))))
          : Math.round(netProfit * 0.42);
      const stateInput = String(args?.stateCode || 'TX').trim();
      const matchedState = findStateSpec(stateInput) || SCORP_STATES.TX;
      const filingStatus: FilingStatus = String(args?.filingStatus || 'single').toLowerCase() === 'mfj' ? 'mfj' : 'single';
      const nycResident = Boolean(args?.nycResident && matchedState.code === 'NY');
      const includeQbiImpact = args?.includeQbiImpact !== false;
      const annualOverhead =
        args?.annualOverhead !== undefined && args?.annualOverhead !== null
          ? Math.max(0, Math.round(Number(args.annualOverhead)))
          : IRS_2026.defaultComplianceOverhead;

      const r = calculateScorpSplit({
        netProfit,
        w2Salary,
        stateCode: matchedState.code,
        filingStatus,
        nycResident,
        includeQbiImpact,
        annualOverhead,
      });

      return {
        taxYear: TAX_YEAR,
        dataAuditDate: DATA_AUDIT_DATE,
        inputs: {
          netProfit: r.netProfit,
          w2Salary: r.w2Salary,
          salaryPct: r.salaryPct,
          distributions: r.distributions,
          stateCode: r.state.code,
          stateName: r.state.name,
          filingStatus: r.filingStatus,
          nycResident,
          includeQbiImpact,
          annualOverhead: r.annualOverhead,
        },
        irs2026Parameters: {
          socialSecurityWageBase: IRS_2026.ssWageBase,
          seTaxRate: '15.3% (12.4% SS up to $184,500 + 2.9% Medicare + 0.9% Addl Medicare)',
        },
        results: {
          solePropSeTax: r.solePropSeTax,
          scorpTotalPayrollTax: r.scorpTotalPayrollTax,
          grossFicaSavings: r.grossFicaSavings,
          stateScorpSurtax: r.stateScorpSurtax,
          nycScorpSurtax: r.nycScorpSurtax,
          qbiTaxDrag: r.qbiTaxDrag,
          netAnnualSavings: r.netAnnualSavings,
          netAnnualSavingsFormatted: fmtUsd(r.netAnnualSavings),
          monthlySavings: r.monthlySavings,
          fiveYearSavings: r.fiveYearSavings,
          verdict: r.verdict,
          auditRisk: r.auditRisk,
          stateBreakEvenProfit: r.state.breakEvenProfit,
        },
        links: {
          calculatorUrl: `${SITE.url}/`,
          stateGuideUrl: `${SITE.url}/states/${r.state.slug}/`,
          spanishCalculatorUrl: `${SITE.url}/es/`,
        },
      };
    },
  },
  {
    name: 'get_state_scorp_rules',
    title: 'Get 2026 State S-Corp Tax Rules & Break-Even',
    description:
      'Return exact 2026 S-Corp entity tax rate, minimum franchise/excise tax, filing form, separate state election requirement, practical break-even profit, and canonical ScorpSplit state guide URL for any US state or DC. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        stateCodeOrSlug: {
          type: 'string',
          description: '2-letter state code, English/Spanish name, or slug (e.g., "CA", "texas", "new-york", "DC").',
        },
      },
      required: ['stateCodeOrSlug'],
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const query = String(args?.stateCodeOrSlug || '').trim();
      const state = findStateSpec(query);
      if (!state) {
        return {
          found: false,
          error: `State not found for "${query}". Supply a 2-letter US state/DC code (e.g., TX, CA, NY, DC) or slug (e.g., new-york).`,
          availableCodes: ALL_SCORP_STATES.map((s) => s.code),
          directoryUrl: `${SITE.url}/states/`,
        };
      }

      const sample140k = calculateScorpSplit({
        netProfit: 140000,
        w2Salary: 58800,
        stateCode: state.code,
        filingStatus: 'single',
        annualOverhead: IRS_2026.defaultComplianceOverhead,
        includeQbiImpact: true,
        nycResident: false,
      });

      return {
        found: true,
        taxYear: TAX_YEAR,
        dataAuditDate: DATA_AUDIT_DATE,
        stateCode: state.code,
        slug: state.slug,
        name: state.name,
        esName: state.esName,
        tier: state.tier,
        scorpEntityTaxRate: state.scorpEntityTaxRate,
        scorpEntityTaxPct: `${(state.scorpEntityTaxRate * 100).toFixed(2).replace(/\.00$/, '')}%`,
        scorpMinTax: state.scorpMinTax,
        personalIncomeTax: state.personalIncomeTax,
        scorpForm: state.scorpForm,
        separateStateElection: state.separateStateElection,
        breakEvenProfit: state.breakEvenProfit,
        localWarning: state.localWarning || null,
        agency: state.agency,
        officialUrl: state.officialUrl,
        summary: state.uniqueIntro,
        whoShouldSkip: state.whoShouldSkip,
        sampleAt140kProfit: {
          w2Salary: sample140k.w2Salary,
          stateScorpSurtax: sample140k.stateScorpSurtax,
          netAnnualSavings: sample140k.netAnnualSavings,
          verdict: sample140k.verdict,
        },
        links: {
          canonicalUrl: `${SITE.url}/states/${state.slug}/`,
          spanishUrl: `${SITE.url}/es/estados/${state.slug}/`,
          allStatesUrl: `${SITE.url}/states/`,
        },
      };
    },
  },
  {
    name: 'get_role_salary_benchmark',
    title: 'Get 2026 IRS Reasonable W-2 Salary Benchmark by Role',
    description:
      'Look up BLS median wage, recommended solo S-Corp W-2 salary percentage, minimum defensible salary floor, Section 199A SSTB status, and IRS audit defensibility guidance for 12 independent professions. Read-only.',
    inputSchema: {
      type: 'object',
      properties: {
        roleSlug: {
          type: 'string',
          description:
            'Profession slug or keyword (e.g., "software-engineer", "management-consultant", "marketing-agency", "real-estate-agent", "design-studio", "therapist-clinician", "content-creator", "ecommerce-seller", "cpa-bookkeeper", "physician-locum", "attorney-solo", "sales-rep-1099").',
        },
      },
      required: ['roleSlug'],
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    handler: (args) => {
      const raw = String(args?.roleSlug || '').trim().toLowerCase();
      let role = ROLE_BY_SLUG[raw];
      if (!role && raw) {
        role = ROLE_BENCHMARKS.find(
          (r) =>
            r.slug.includes(raw) ||
            r.title.toLowerCase().includes(raw) ||
            r.shortTitle.toLowerCase().includes(raw) ||
            r.category.toLowerCase().includes(raw)
        );
      }

      if (!role) {
        return {
          found: false,
          error: `Role benchmark not found for "${raw}".`,
          availableRoles: ROLE_BENCHMARKS.map((r) => ({
            slug: r.slug,
            title: r.shortTitle,
            url: `${SITE.url}/salary/${r.slug}/`,
          })),
          salaryDirectoryUrl: `${SITE.url}/salary/`,
        };
      }

      const defaultSalary = Math.round((role.defaultProfit * (role.recommendedSalaryPct / 100)) / 500) * 500;
      const sampleTx = calculateScorpSplit({
        netProfit: role.defaultProfit,
        w2Salary: Math.max(role.minDefensibleSalary, defaultSalary),
        stateCode: 'TX',
        filingStatus: 'single',
        annualOverhead: IRS_2026.defaultComplianceOverhead,
        includeQbiImpact: true,
      });

      return {
        found: true,
        taxYear: TAX_YEAR,
        dataAuditDate: DATA_AUDIT_DATE,
        slug: role.slug,
        title: role.title,
        esTitle: role.esTitle,
        category: role.category,
        isSstb: role.isSstb,
        blsOccupation: role.blsOccupation,
        blsMedianWage: role.blsMedianWage,
        recommendedSalaryPct: role.recommendedSalaryPct,
        minDefensibleSalary: role.minDefensibleSalary,
        typicalProfitRange: { low: role.typicalProfitLow, high: role.typicalProfitHigh },
        defaultProfit: role.defaultProfit,
        sampleTxSavingsAtDefaultProfit: {
          netProfit: sampleTx.netProfit,
          w2Salary: sampleTx.w2Salary,
          netAnnualSavings: sampleTx.netAnnualSavings,
          auditRisk: sampleTx.auditRisk,
        },
        irsDefensibilityNote: role.irsDefensibilityNote,
        whoShouldSkip: role.whoShouldSkip,
        links: {
          canonicalUrl: `${SITE.url}/salary/${role.slug}/`,
          salaryDirectoryUrl: `${SITE.url}/salary/`,
          calculatorUrl: `${SITE.url}/`,
        },
      };
    },
  },
];
