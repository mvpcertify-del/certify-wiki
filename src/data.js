// Certify.wiki content. Plain-English reference material: no prices, no client counts, no guaranteed timelines.
export const CX = 'https://certify.cx';
export const LINKS = {
  login: `${CX}/login`,
  home: CX,
  gap: `${CX}/gap-analysis`,
  hub: `${CX}/iso-certification`,
  contact: `${CX}/contact`,
};

export const STANDARDS = [
  {
    slug: 'iso-9001', code: 'ISO 9001', name: 'Quality management', accent: '#60a5fa',
    summary: 'The most widely used management system standard. It helps an organisation deliver consistent products and services and keep improving.',
    who: 'Any organisation, of any size or sector, that wants consistent quality and customer trust.',
    clauses: ['Context of the organisation', 'Leadership', 'Planning', 'Support', 'Operation', 'Performance evaluation', 'Improvement'],
    records: ['Quality policy and objectives', 'Process descriptions', 'Internal audit reports', 'Management review minutes', 'Nonconformity and corrective action records'],
    cx: `${CX}/iso-9001-certification`,
  },
  {
    slug: 'iso-14001', code: 'ISO 14001', name: 'Environmental management', accent: '#3ecf8e',
    summary: 'Helps an organisation control its environmental impact, meet legal requirements and improve environmental performance.',
    who: 'Organisations that want to manage waste, energy, emissions and compliance in a structured way.',
    clauses: ['Context and interested parties', 'Environmental aspects and impacts', 'Compliance obligations', 'Operational control', 'Emergency preparedness', 'Evaluation', 'Improvement'],
    records: ['Environmental policy', 'Aspects and impacts register', 'Legal requirements register', 'Monitoring results', 'Internal audit and review records'],
    cx: `${CX}/iso-14001-certification`,
  },
  {
    slug: 'iso-45001', code: 'ISO 45001', name: 'Occupational health and safety', accent: '#f59e0b',
    summary: 'Sets out how to prevent work-related injury and ill health and provide safe workplaces.',
    who: 'Organisations with employees, contractors or sites where people face workplace risk.',
    clauses: ['Worker consultation and participation', 'Hazard identification', 'Risk and opportunity assessment', 'Operational controls', 'Incident investigation', 'Evaluation', 'Improvement'],
    records: ['OH&S policy', 'Hazard and risk register', 'Incident reports', 'Training records', 'Internal audit and review records'],
    cx: `${CX}/iso-45001-certification`,
  },
  {
    slug: 'iso-iec-27001', code: 'ISO/IEC 27001', name: 'Information security', accent: '#a78bfa',
    summary: 'Defines how to establish an information security management system that protects data through risk management and controls.',
    who: 'Organisations that handle customer, financial or sensitive data, or are asked for security assurance in tenders.',
    clauses: ['Context and scope', 'Leadership', 'Information security risk assessment', 'Risk treatment', 'Statement of Applicability', 'Evaluation', 'Improvement'],
    records: ['Scope statement', 'Risk assessment and treatment plan', 'Statement of Applicability', 'Access and incident records', 'Internal audit and review records'],
    cx: `${CX}/iso-iec-27001-certification`,
  },
];

export const GLOSSARY = [
  ['Audit', 'A systematic, independent check of whether activities and results match the planned arrangements and the standard.'],
  ['Corrective action', 'Action taken to remove the cause of a nonconformity so it does not happen again.'],
  ['Certification body', 'An independent organisation that audits a management system and issues the certificate.'],
  ['Continual improvement', 'The ongoing effort to enhance performance of the management system.'],
  ['Gap analysis', 'A comparison of current practice with a standard to list what is missing.'],
  ['Internal audit', 'An audit an organisation carries out on its own system, as the standards require.'],
  ['Management review', 'A scheduled review of the system by top management to check it stays suitable and effective.'],
  ['Nonconformity (NC)', 'A requirement that is not fulfilled. Often graded as major or minor by the auditor.'],
  ['Risk register', 'A record of identified risks, their rating and the controls applied.'],
  ['Surveillance audit', 'A follow-up audit between certification cycles to confirm the system is still maintained.'],
];

export const COURSES = [
  { title: 'ISO 9001 awareness', level: 'Free', status: 'Opening soon', text: 'What the standard asks, in about one short session.' },
  { title: 'ISO 14001 awareness', level: 'Free', status: 'Opening soon', text: 'Environmental aspects, compliance and control basics.' },
  { title: 'ISO 9001 internal auditor', level: 'Paid', status: 'Planned', text: 'Plan, run and report an internal audit, with assessment and certificate.' },
  { title: 'Affiliate onboarding', level: 'Affiliates', status: 'Planned', text: 'Services, how to refer, and the affiliate agreement.' },
  { title: 'Client onboarding', level: 'Clients', status: 'Planned', text: 'Using the Certify.cx portal, audit alerts and QMS.' },
];

export const NEXT = [
  ['Certificate verification', 'Check an issued certificate by its ID.'],
  ['Regulatory update tracker', 'Standards news by standard and country.'],
  ['Template library', 'Policies, procedures and checklists to download.'],
];
