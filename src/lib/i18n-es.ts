import { SITE } from '../config/site';
import {
  IRS_2026,
  calculateScorpSplit,
  fmtUsd,
  type AuditRiskLevel,
  type ScorpCalcResult,
  type ScorpStateSpec,
  type VerdictCode,
} from '../data/scorp-tax';

export interface HreflangLink {
  lang: string;
  href: string;
}

export interface EsTierMeta {
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  border: string;
}

export interface EsFaq {
  q: string;
  a: string;
}

function normalizePath(p: string): string {
  const cleaned = '/' + String(p || '').replace(/^\/+|\/+$/g, '');
  return cleaned === '/' ? '/' : `${cleaned}/`;
}

/**
 * Exact bidirectional hreflang builder matching EN & ES clusters.
 * Always emits canonical HTTPS trailing-slash URLs for en, es, and x-default (EN).
 */
export function buildHreflang(enPath: string, esPath: string): HreflangLink[] {
  const base = SITE.url.replace(/\/+$/, '');
  const enHref = `${base}${normalizePath(enPath)}`;
  const esHref = `${base}${normalizePath(esPath)}`;
  return [
    { lang: 'en', href: enHref },
    { lang: 'es', href: esHref },
    { lang: 'x-default', href: enHref },
  ];
}

export function getEsTierMeta(tier: ScorpStateSpec['tier']): EsTierMeta {
  if (tier === 'trap') {
    return {
      label: 'Trampa Fiscal Estatal',
      shortLabel: 'Trampa Fiscal',
      color: '#B91C1C',
      bg: 'rgba(185, 28, 28, 0.10)',
      border: 'rgba(185, 28, 28, 0.28)',
    };
  }
  if (tier === 'moderate') {
    return {
      label: 'Sobretasa Moderada',
      shortLabel: 'Sobretasa Moderada',
      color: '#B45309',
      bg: 'rgba(180, 83, 9, 0.10)',
      border: 'rgba(180, 83, 9, 0.28)',
    };
  }
  return {
    label: 'Amigable con S-Corp',
    shortLabel: 'Amigable',
    color: '#15803D',
    bg: 'rgba(21, 128, 61, 0.10)',
    border: 'rgba(21, 128, 61, 0.26)',
  };
}

export function getEsVerdictCopy(verdict: VerdictCode): {
  badge: string;
  headline: string;
  color: string;
  bg: string;
} {
  if (verdict === 'SWITCH') {
    return {
      badge: 'Conviene cambiar a S-Corp',
      headline: 'La elección S-Corp genera ahorro neto real después de gastos y sobretasas.',
      color: '#15803D',
      bg: 'rgba(21, 128, 61, 0.10)',
    };
  }
  if (verdict === 'BORDERLINE') {
    return {
      badge: 'Zona límite — evalúa bien',
      headline: 'El ahorro neto es positivo pero ajustado frente al trabajo de nómina y Form 1120-S.',
      color: '#B45309',
      bg: 'rgba(180, 83, 9, 0.10)',
    };
  }
  return {
    badge: 'Quédate como LLC simple',
    headline: 'Hoy perderías dinero o empatarías al pagar nómina W-2, contador y sobretasas.',
    color: '#B91C1C',
    bg: 'rgba(185, 28, 28, 0.10)',
  };
}

export function getEsAuditRiskCopy(risk: AuditRiskLevel): {
  label: string;
  detail: string;
  color: string;
  bg: string;
} {
  if (risk === 'HIGH') {
    return {
      label: 'Riesgo de auditoría IRS: ALTO',
      detail: 'Tu salario W-2 está por debajo del umbral defendible (<28% o <$38,000 en ganancias ≥$100k).',
      color: '#B91C1C',
      bg: 'rgba(185, 28, 28, 0.10)',
    };
  }
  if (risk === 'MODERATE') {
    return {
      label: 'Riesgo de auditoría IRS: MODERADO',
      detail: 'Rango intermedio (28%–35%). Documenta tus horas y salarios BLS locales en tus minutas.',
      color: '#B45309',
      bg: 'rgba(180, 83, 9, 0.10)',
    };
  }
  return {
    label: 'Riesgo de auditoría IRS: BAJO',
    detail: 'Salario W-2 sólido (≥36%) y consistente con el estándar de compensación razonable.',
    color: '#15803D',
    bg: 'rgba(21, 128, 61, 0.10)',
  };
}

/** Localizes personalIncomeTax string from SCORP_STATES into crisp Spanish */
export function localizePersonalTaxEs(raw: string): string {
  return raw
    .replace(/\bUp to\b/g, 'Hasta')
    .replace(/\bflat\b/gi, 'tasa fija')
    .replace(/\btop\b/gi, 'máx.')
    .replace(/B&O Tax 1\.5%–1\.75% on gross receipts applies equally to LLC & S-Corp/g, 'Impuesto B&O 1.5%–1.75% sobre ingresos brutos aplica igual a LLC y S-Corp')
    .replace(/\$250k Business Income Deduction/g, 'deducción estatal de $250k en ingresos empresariales')
    .replace(/active trade\/business rate on pass-through!/g, 'tasa preferencial en ingresos pass-through')
    .replace(/2025\/2026 reform/g, 'reforma 2025/2026')
    .replace(/\+local/g, '+ local')
    .replace(/\+4% over \$1M/g, '+4% sobre $1M')
    .replace(/\+4%–4\.5% GET on gross receipts/g, '+ 4%–4.5% GET sobre ingresos brutos');
}

/** Localizes scorpForm description from SCORP_STATES into natural Spanish */
export function localizeScorpFormEs(state: ScorpStateSpec): string {
  return state.scorpForm
    .replace(/No State Income Return/gi, 'Sin declaración estatal de renta')
    .replace(/No State Income Tax Return/gi, 'Sin declaración estatal de renta')
    .replace(/No FL Form F-1120 required if federal-only S-Corp/gi, 'No exige Form F-1120 si es S-Corp federal')
    .replace(/No separate MI S-Corp income return required unless electing FTE/gi, 'Sin declaración estatal S-Corp separada salvo elección FTE')
    .replace(/Public Information Report/gi, 'Reporte de Información Pública')
    .replace(/Annual Report/gi, 'Reporte Anual')
    .replace(/biennial report/gi, 'reporte bienal')
    .replace(/State Business License \+ List/gi, 'Licencia Comercial Estatal y Lista')
    .replace(/minimum or 1\.5% net income/gi, 'mínimo o 1.5% sobre utilidad neta')
    .replace(/Separate NY Form CT-6 Election/gi, 'Elección estatal separada Form CT-6')
    .replace(/Personal Property Replacement Tax/gi, 'Impuesto de Reemplazo PPRT')
    .replace(/Excise Tax after \$50,000 standard deduction/gi, 'Impuesto Excise sobre utilidad >$50,000')
    .replace(/Corporate Franchise Tax; \$250 min/gi, 'Impuesto Corporativo de Franquicia; mín. $250')
    .replace(/minimum CBT under \$100k receipts; \$750 at \$100k–\$250k/gi, 'CBT mínimo bajo $100k ingresos; $750 entre $100k y $250k')
    .replace(/minimum excise tax/gi, 'impuesto mínimo excise')
    .replace(/Business Profits Tax \(7\.5% BPT over \$109k gross receipts\)/gi, 'Impuesto a Ganancias Empresariales (7.5% BPT sobre >$109k ingresos brutos)')
    .replace(/state S-Corp entity tax/gi, 'impuesto estatal S-Corp')
    .replace(/state entity tax/gi, 'impuesto estatal a entidades')
    .replace(/entity income tax/gi, 'impuesto estatal a entidades')
    .replace(/entity tax under \$100k net worth/gi, 'impuesto de patrimonio bajo $100k')
    .replace(/entity tax under \$4M receipts/gi, 'impuesto estatal bajo $4M de ingresos')
    .replace(/entity tax; \$0 CAT under \$6M/gi, 'impuesto estatal; $0 CAT bajo $6M')
    .replace(/entity tax; \$300 SDAT Annual Report/gi, 'impuesto estatal; $300 Reporte Anual SDAT')
    .replace(/entity tax/gi, 'impuesto estatal')
    .replace(/minimum franchise tax/gi, 'impuesto mínimo de franquicia')
    .replace(/minimum corporate tax/gi, 'impuesto corporativo mínimo')
    .replace(/minimum corporate license fee/gi, 'tarifa corporativa mínima')
    .replace(/minimum fee under \$1\.22M MN property\/payroll\/sales/gi, 'tarifa mínima bajo $1.22M en MN')
    .replace(/minimum Limited Liability Entity Tax/gi, 'impuesto mínimo LLET')
    .replace(/minimum entity tax/gi, 'impuesto mínimo estatal')
    .replace(/minimum tax/gi, 'impuesto mínimo')
    .replace(/corporate franchise tax/gi, 'impuesto de franquicia corporativa')
    .replace(/annual franchise tax/gi, 'impuesto anual de franquicia')
    .replace(/franchise tax — repealed/gi, 'impuesto de franquicia derogado')
    .replace(/franchise tax — phasing to \$0 by 2028; \$25 min if corporate/gi, 'franquicia en eliminación a $0; mín. $25 corporativo')
    .replace(/franchise tax/gi, 'impuesto de franquicia')
    .replace(/Business Privilege Tax repealed under \$100 cap/gi, 'Impuesto BPT derogado bajo tope de $100')
    .replace(/S-Corp exclusion; Franchise Tax repealed 2026/gi, 'Exclusión S-Corp; Franquicia derogada en 2026')
    .replace(/Optional PTET credit/gi, 'Crédito opcional PTET')
    .replace(/LLC tax under HB 400/gi, 'impuesto anual LLC bajo HB 400')
    .replace(/under \$2\.47M/gi, 'bajo $2.47M')
    .replace(/\bForm\b/g, 'Formulario');
}

const CUSTOM_ES_STATE_INTROS: Record<string, string> = {
  TX: 'Texas cobra 0% de impuesto estatal sobre la renta personal y exenta de Texas Franchise Tax a las S-Corps con ingresos anuales por debajo de $2.47 millones. Para dueños de LLC y contratistas 1099 en Houston, Dallas, Austin o San Antonio, esto convierte a Texas en uno de los estados con mayor retorno neto al cambiar a S-Corp en 2026.',
  FL: 'Florida reconoce automáticamente la elección federal del Formulario 2553 con 0% de impuesto estatal sobre la renta personal y $0 de impuesto estatal corporativo para S-Corps. Para profesionales independientes y dueños de pequeños negocios en Miami, Orlando o Tampa, casi el 100% del ahorro federal de FICA (15.3%) se queda en tu bolsillo tras cubrir la nómina W-2 y el reporte anual de Sunbiz ($138.75).',
  CA: 'California aplica un impuesto estatal S-Corp del 1.5% sobre la utilidad neta (mínimo $800 al año vía Formulario 100S). Como una LLC en California ya paga los $800 mínimos de franquicia, el costo incremental real de ser S-Corp es el 1.5% sobre las utilidades que exceden ~$53,333, lo que eleva el punto de equilibrio en 2026 a ~$95,000 de ganancia neta.',
  NY: 'El estado de Nueva York exige una elección estatal separada (Formulario CT-6) además del Formulario 2553 federal y cobra una tarifa mínima fija escalonada ($25–$4,500). Lo más crítico: la Ciudad de Nueva York (NYC) NO reconoce el estatus S-Corp y cobra un 8.85% de General Corporation Tax (GCT) sobre la utilidad neta, lo cual destruye el ahorro federal para la mayoría de los emprendedores en los cinco condados.',
  IL: 'Illinois cobra un 1.5% de Personal Property Replacement Tax (PPRT) a las S-Corps mediante el Formulario IL-1120-ST, mientras que un trabajador independiente (sole proprietor) está exento de este impuesto. Esa sobretasa del 1.5% sube el punto de equilibrio rentable en Illinois a ~$90,000 anuales en 2026.',
  WA: 'Washington no tiene impuesto estatal sobre la renta personal ni impuesto estatal a las utilidades S-Corp. Su impuesto B&O sobre ingresos brutos aplica igual a una LLC simple que a una S-Corp, permitiendo capturar el ahorro completo de FICA federal a partir de ~$75,000 de ganancia neta.',
  CO: 'Colorado cobra $0 de impuesto estatal a nivel de entidad S-Corp y solo $25 al año por el reporte periódico estatal. Con una tasa fija personal del 4.40%, los profesionales 1099 en Denver, Colorado Springs o Boulder alcanzan el punto de equilibrio limpio en ~$75,000 anuales.',
  NJ: 'Nueva Jersey eliminó el trámite separado de elección estatal S-Corp, pero mantiene un impuesto mínimo Corporation Business Tax (CBT) de $500 bajo $100,000 de ingresos brutos ($750 entre $100k y $250k) en el Formulario CBT-100S, situando el punto de equilibrio práctico en ~$88,000.',
  TN: 'Tennessee NO otorga exención estatal a las S-Corps frente a su impuesto corporativo: tanto las LLC como las S-Corps pagan un 6.5% de Excise Tax sobre utilidades netas por encima de la deducción estándar de $50,000 (mínimo $100). Por eso el punto de equilibrio en Tennessee sube hasta ~$145,000 para quienes aún operan sin entidad.',
  DC: 'Washington, D.C. NO reconoce la transparencia fiscal de las S-Corps y grava toda la utilidad neta distribuible con un 8.25% de Corporate Franchise Tax (mínimo $250 en el Formulario D-20). En la mayoría de los casos bajo $185,000 de utilidad, ese 8.25% local anula el ahorro federal del 15.3%.',
  NH: 'Nuevo Hampshire no tiene impuesto personal sobre salarios, pero grava las utilidades empresariales con un 7.5% de Business Profits Tax (BPT) al superar ~$109,000 en ingresos brutos. Aunque el salario W-2 razonable es deducible del BPT, las distribuciones S-Corp pagan 7.5%, empujando el punto de equilibrio a ~$130,000.',
  NV: 'Nevada cobra 0% de impuesto estatal sobre la renta personal y 0% de impuesto a utilidades S-Corp. Como las LLC de Nevada ya pagan ~$350/año en licencias y lista anual, elegir tributación S-Corp agrega $0 en impuestos estatales corporativos y rinde fuerte desde ~$78,000 de utilidad neta.',
  AZ: 'Arizona combina un impuesto estatal personal plano de solo 2.5% con una tarifa mínima de apenas $50 en el Formulario 120S y $0 de reporte anual para LLC. Es uno de los estados más eficientes y sencillos del país para pasar de 1099 a S-Corp desde ~$76,000.',
  GA: 'Georgia reconoce la elección federal S-Corp sin trámites adicionales, cobra $0 de impuesto de patrimonio por debajo de $100,000 de capital neto y simplifica el reporte mediante el Formulario 600S, fijando un punto de equilibrio limpio en ~$76,000.',
  NC: 'Carolina del Norte cobra un impuesto mínimo de franquicia de $200 en el Formulario CD-401S y redujo su impuesto personal plano al 3.99% en 2026. El ahorro federal de FICA supera con holgura estos costos a partir de ~$80,000 de utilidad neta.',
  WY: 'Wyoming cobra 0% de impuesto estatal personal y 0% de impuesto S-Corp con un reporte anual de $60. Es excelente si vives físicamente en Wyoming, pero abrir una S-Corp en Wyoming viviendo en California o Nueva York NO te libra de los impuestos de tu estado de residencia.',
  MA: 'Massachusetts aplica un impuesto mínimo corporativo de $456 al año en el Formulario 355S (sin sobretasa porcentual adicional hasta $6M de ingresos), lo que fija un punto de equilibrio claro en ~$85,000 de ganancia neta.',
  OH: 'Ohio ofrece una ventaja doble: cobra $0 de impuesto estatal a entidades S-Corp y exenta los primeros $250,000 de ingresos empresariales pass-through del impuesto estatal personal (BID). Las distribuciones S-Corp aprovechan esa exención, mientras que el salario W-2 no.',
  PA: 'Pensilvania reconoce la S-Corp federal con $0 de impuesto estatal corporativo y una tasa personal plana del 3.07%. El punto de equilibrio ronda los ~$76,000, aunque quienes operan dentro de Filadelfia deben revisar los impuestos locales BIRT/NPT.',
  VA: 'Virginia cobra $0 de impuesto estatal a entidades S-Corp y solo $50 anuales de registro para LLC, permitiendo a contratistas y consultores en el norte de Virginia o Richmond conservar íntegro el ahorro federal desde ~$75,000.',
};

export function getEsStateIntro(state: ScorpStateSpec, sample140k: ScorpCalcResult): string {
  if (CUSTOM_ES_STATE_INTROS[state.code]) {
    return CUSTOM_ES_STATE_INTROS[state.code];
  }
  const extraTaxDesc =
    state.scorpEntityTaxRate > 0
      ? `una sobretasa estatal del ${(state.scorpEntityTaxRate * 100).toFixed(2).replace(/\.00$/, '')}% sobre la utilidad S-Corp`
      : state.scorpMinTax > 0
        ? `una tarifa mínima estatal de ${fmtUsd(state.scorpMinTax)}/año sin porcentaje extra sobre utilidades`
        : `$0 de impuesto estatal a nivel de entidad S-Corp`;

  return `En ${state.esName}, una S-Corp en 2026 enfrenta ${extraTaxDesc} (${localizeScorpFormEs(state)}). Con $140,000 de ganancia neta y un salario W-2 razonable de $58,800 (42%), el ahorro neto anual estimado frente a una LLC simple es de ${fmtUsd(sample140k.netAnnualSavings)} después de descontar $1,800 en nómina y preparación del Formulario 1120-S.`;
}

const CUSTOM_ES_WHO_SHOULD_SKIP: Record<string, string> = {
  TX: 'No elijas S-Corp en Texas si tu utilidad neta anual está por debajo de $75,000 — los ~$1,800 anuales de software de nómina W-2 y declaración Formulario 1120-S se comerán casi todo el ahorro de FICA. Tampoco puedes elegir S-Corp si no eres ciudadano o residente fiscal de EE. UU.',
  FL: 'Evita cambiar a S-Corp en Florida si ganas menos de $75,000 netos al año, si tus ingresos fluctúan demasiado como para sostener nómina W-2 periódica o si sueles atrasarte con el Reporte Anual de Sunbiz del 1 de mayo (que impone $400 de multa no negociable).',
  CA: 'Descarta la S-Corp en California si tu utilidad neta está debajo de $95,000 anuales: el 1.5% de impuesto FTB (mínimo $800) más el costo de nómina y preparación del Formulario 100S anulan el beneficio real. También evita S-Corp si ya superas $184,500 de salario W-2 en otro empleo.',
  NY: 'Camina en dirección contraria si operas dentro de la Ciudad de Nueva York (Manhattan, Brooklyn, Queens, Bronx o Staten Island) con menos de ~$220,000 de utilidad: el impuesto municipal NYC GCT del 8.85% suele convertir la S-Corp en una pérdida neta frente a una LLC. Fuera de NYC, evita S-Corp bajo $85,000 y nunca olvides presentar el Formulario estatal CT-6.',
  IL: 'No elijas S-Corp en Illinois si tu utilidad neta es menor a $90,000 anuales: el 1.5% del impuesto PPRT sobre distribuciones más el costo contable del Formulario IL-1120-ST deja demasiado poco margen neto.',
  TN: 'Si hoy operas como trabajador independiente sin LLC en Tennessee con menos de $145,000 de utilidad, evita dar el salto a S-Corp sin calcular primero el 6.5% de Excise Tax estatal (sobre utilidades >$50,000), ya que puede borrar el ahorro federal.',
  DC: 'La mayoría de los consultores independientes en Washington, D.C. deben evitar la S-Corp: pagar 8.25% de impuesto corporativo local (Form D-20) sobre cada dólar de distribución destruye el ahorro federal de FICA salvo estructuras avanzadas validadas por un CPA local por encima de $185,000.',
  NH: 'Evita la S-Corp en Nuevo Hampshire si tus ingresos brutos rondan el umbral de $109,000 y tu utilidad neta no supera ~$130,000: el 7.5% de Business Profits Tax sobre distribuciones puede neutralizar la reducción de Self-Employment Tax.',
  WY: 'Nunca abras una S-Corp en Wyoming si vives y trabajas físicamente en otro estado como California, Nueva York o Illinois: pagarás impuestos estatales en tu estado de residencia más registro extranjero (Foreign Qualification) sin ahorrar un centavo. Si vives en Wyoming, espera a superar $75,000 netos.',
  DE: 'No formes una S-Corp en Delaware si resides fuera de Delaware: pagarás los $400/año de impuesto anual de Delaware (HB 400) MÁS los impuestos y registros de tu estado real. Para residentes de Delaware, evita la S-Corp por debajo de $82,000 netos.',
  NJ: 'Evita la elección S-Corp en Nueva Jersey por debajo de $88,000 de ganancia neta: el impuesto mínimo CBT ($500–$750) y los honorarios del Formulario CBT-100S reducen demasiado el beneficio neto.',
};

export function getEsStateWhoShouldSkip(state: ScorpStateSpec): string {
  if (CUSTOM_ES_WHO_SHOULD_SKIP[state.code]) {
    return CUSTOM_ES_WHO_SHOULD_SKIP[state.code];
  }
  const minNote =
    state.scorpMinTax > 0
      ? ` una vez sumados los ${fmtUsd(state.scorpMinTax)} mínimos estatales y los ~$1,800 de nómina y declaración 1120-S`
      : ` ya que los ~$1,800 anuales de software de nómina W-2 y preparación del Formulario 1120-S absorben gran parte del ahorro federal`;
  return `No elijas S-Corp en ${state.esName} si tu ganancia neta anual está por debajo de ${fmtUsd(state.breakEvenProfit)}${minNote}. También omite la S-Corp si ya alcanzas el tope de Seguro Social ($184,500) en un empleo W-2 o si algún socio es extranjero no residente fiscal en EE. UU. (prohibido por ley del IRS).`;
}

export function getEsStateFaqs(state: ScorpStateSpec, sample140k: ScorpCalcResult): EsFaq[] {
  const surtaxText =
    state.scorpEntityTaxRate > 0
      ? `un ${(state.scorpEntityTaxRate * 100).toFixed(2).replace(/\.00$/, '')}% sobre la utilidad S-Corp (mínimo ${fmtUsd(state.scorpMinTax)})`
      : state.scorpMinTax > 0
        ? `una cuota mínima estatal de ${fmtUsd(state.scorpMinTax)} al año sin porcentaje adicional sobre ganancias`
        : `$0 de impuesto estatal adicional a nivel de entidad S-Corp`;

  const nycExtra =
    state.code === 'NY'
      ? ' Ten especial cuidado si vives en Nueva York Ciudad (NYC): la ciudad no reconoce el estatus S-Corp y cobra 8.85% de GCT sobre las distribuciones.'
      : '';

  return [
    {
      q: `¿Cuánto impuesto estatal paga una S-Corp en ${state.esName} en 2026?`,
      a: `En 2026, ${state.esName} aplica ${surtaxText} mediante ${localizeScorpFormEs(state)}. El impuesto estatal sobre la renta personal es: ${localizePersonalTaxEs(state.personalIncomeTax)}.${nycExtra}`,
    },
    {
      q: `¿A partir de cuánta ganancia conviene pasar de LLC a S-Corp en ${state.esName}?`,
      a: `El punto de equilibrio realista en ${state.esName} es aproximadamente ${fmtUsd(state.breakEvenProfit)} de utilidad neta anual. Como referencia, con $140,000 de ganancia neta y un salario W-2 razonable de $58,800 (42%), el ahorro neto estimado en ${state.esName} es de ${fmtUsd(sample140k.netAnnualSavings)}/año (${fmtUsd(sample140k.fiveYearSavings)} en 5 años) ya descontando $1,800 de gastos de nómina y CPA.`,
    },
    {
      q: `¿Necesito una elección estatal aparte del Formulario 2553 en ${state.esName}?`,
      a: state.separateStateElection
        ? `Sí. ${state.esName} exige presentar una elección estatal independiente (${localizeScorpFormEs(state)}) además del Formulario 2553 federal ante el IRS (plazo general: 16 de marzo de 2026 para el año calendario 2026).`
        : `No. ${state.esName} reconoce automáticamente tu elección federal del Formulario 2553 del IRS (plazo: 16 de marzo de 2026 para LLC existentes, o dentro de los 75 días posteriores a crear una nueva LLC). Recuerda que por ley federal todos los accionistas deben ser ciudadanos o residentes fiscales de EE. UU.`,
    },
  ];
}

export const ES_HOME_FAQS: EsFaq[] = [
  {
    q: '¿Cuándo conviene pasar de LLC a S-Corp en 2026?',
    a: 'En estados sin sobretasa S-Corp como Texas, Florida, Colorado o Washington, el punto de equilibrio real en 2026 comienza alrededor de $75,000–$80,000 de utilidad neta anual (después de gastos del negocio). En estados con sobretasa como California (1.5%, mín. $800) o Illinois (1.5% PPRT), conviene esperar hasta $90,000–$95,000. Por debajo de esas cifras, los ~$1,800/año de nómina W-2 y preparación del Formulario 1120-S consumen el ahorro fiscal.',
  },
  {
    q: '¿Qué es un salario razonable W-2 ante el IRS y cómo evitar una auditoría?',
    a: 'El IRS exige que te pagues un salario W-2 equivalente a lo que cobraría otro profesional en tu zona por hacer tu trabajo antes de retirar distribuciones libres del 15.3% de FICA. No existe una "regla legal 60/40", pero un salario W-2 entre 38% y 50% de la utilidad neta respaldado por salarios BLS locales y un desglose de tus horas (operación, ventas, administración) mantiene bajo el riesgo de auditoría. Fijar un salario menor al 28% o menor a $38,000 ganando $100,000+ activa alertas inmediatas.',
  },
  {
    q: '¿Cómo afecta el tope del Seguro Social de $184,500 en 2026 al ahorro S-Corp?',
    a: 'En 2026, el impuesto de Seguro Social del 12.4% (6.2% empleador + 6.2% empleado) se detiene al alcanzar $184,500 de ingresos combinados (W-2 + trabajo independiente). Por encima de $184,500, las distribuciones S-Corp solo ahorran el 2.9% de Medicare más el 0.9% de Medicare Adicional (3.8% total). Si ya ganas $184,500+ en un empleo W-2 aparte, una S-Corp para tus ingresos 1099 ahorra mucho menos y rara vez se justifica.',
  },
  {
    q: '¿Puedo elegir S-Corp si no soy ciudadano de EE. UU. o declaro con ITIN?',
    a: 'Solo si eres residente fiscal estadounidense ("resident alien" bajo la prueba de Green Card o presencia sustancial del IRS). La ley federal prohíbe estrictamente que un extranjero no residente ("nonresident alien") o una LLC extranjera sea accionista de una S-Corp. Si eres dueño extranjero no residente de una LLC en EE. UU., presentar el Formulario 2553 es inválido legalmente y debes tributar como LLC o C-Corp.',
  },
  {
    q: '¿Por qué Nueva York (NYC 8.85%), California (1.5%) y D.C. (8.25%) cambian tanto el cálculo?',
    a: 'Muchas calculadoras ignoran los impuestos estatales y locales que castigan a las S-Corps. En 2026, California cobra 1.5% (mínimo $800), Washington D.C. cobra 8.25% corporativo y la Ciudad de Nueva York (NYC) no reconoce el estatus S-Corp y cobra 8.85% de General Corporation Tax sobre las ganancias S-Corp. ScorpSplit descuenta automáticamente la sobretasa exacta de los 51 estados + NYC y el efecto de la deducción QBI del 20%.',
  },
];

export const ES_STATES_HUB_FAQS: EsFaq[] = [
  {
    q: '¿Qué estados de EE. UU. son los mejores para una S-Corp en 2026?',
    a: 'Los estados con 0% de impuesto sobre la renta personal y $0 de impuesto estatal a entidades S-Corp —como Texas, Florida, Washington, Nevada, Wyoming, Dakota del Sur y Alaska— ofrecen el retorno más alto: conservas casi el 100% del ahorro federal de FICA a partir de ~$75,000 de ganancia neta.',
  },
  {
    q: '¿Qué estados tienen "trampa fiscal" para S-Corp en 2026?',
    a: 'Ciudad de Nueva York (8.85% NYC GCT porque NYC no reconoce S-Corps), Washington D.C. (8.25% impuesto corporativo Form D-20), Nuevo Hampshire (7.5% BPT sobre >$109k ingresos brutos) y Tennessee (6.5% Excise Tax por encima de $50,000 de utilidad). En estas jurisdicciones el impuesto local puede borrar el ahorro federal si cambias demasiado pronto.',
  },
  {
    q: '¿Puedo abrir una LLC/S-Corp en Wyoming o Delaware para evitar el impuesto de California o Nueva York?',
    a: 'No. Los impuestos estatales siguen el lugar donde vives y trabajas físicamente (nexo fiscal). Si resides en California o Nueva York y abres una S-Corp en Wyoming o Delaware, igualmente debes registrarla como entidad extranjera en tu estado y pagar las cuotas e impuestos de California ($800 / 1.5%) o Nueva York/NYC.',
  },
  {
    q: '¿Cuándo vence el plazo para elegir estatus S-Corp en 2026?',
    a: `Para una LLC existente que desea tributar como S-Corp durante todo 2026, el Formulario 2553 vence el 16 de marzo de 2026 (o dentro de los 75 días siguientes a formar una nueva LLC). Si se te pasó la fecha, puedes solicitar alivio retroactivo mediante IRS Rev. Proc. 2013-30 si cumples los requisitos de causa razonable.`,
  },
];

export const ES_PARTNER_META: Record<string, { badge: string; bestFor: string; priceHint: string }> = {
  gusto: {
    badge: 'Top Nómina Solo',
    bestFor: 'Mejor nómina W-2 para S-Corp de 1 dueño',
    priceHint: '$49/mes + $6/persona',
  },
  collective: {
    badge: 'S-Corp Todo en Uno',
    bestFor: 'Creación + Nómina + Form 1120-S integrado',
    priceHint: 'Desde $349/mes',
  },
  mercury: {
    badge: 'Cuenta $0/mes',
    bestFor: 'Banca S-Corp y subcuentas para impuestos IRS',
    priceHint: '$0/mes cuenta empresarial',
  },
  northwest: {
    badge: 'LLC Sin Sorpresas',
    bestFor: 'Formar tu LLC antes del Formulario 2553',
    priceHint: '$39 + tarifa estatal',
  },
  'turbotax-business': {
    badge: 'Hazlo Tú Mismo 1120-S',
    bestFor: 'Declarar Form 1120-S y K-1 sin pagar $1,500+ al CPA',
    priceHint: 'Software 1120-S + K-1',
  },
};

export function getSample140k(stateCode: string): ScorpCalcResult {
  return calculateScorpSplit({
    netProfit: 140000,
    w2Salary: 58800,
    stateCode,
    filingStatus: 'single',
    annualOverhead: IRS_2026.defaultComplianceOverhead,
    includeQbiImpact: true,
    nycResident: false,
  });
}

export { fmtUsd };
