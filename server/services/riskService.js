const RULE_SET_VERSION = '1.0.0';

const RISK_THRESHOLDS = {
  LOW: { min: 0, max: 19, severity: 'low' },
  MEDIUM: { min: 20, max: 44, severity: 'medium' },
  HIGH: { min: 45, max: 74, severity: 'high' },
  CRITICAL: { min: 75, max: 100, severity: 'critical' },
};

const RISK_RULES = {
  APPLICATION_FEE: {
    id: 'APPLICATION_FEE',
    description: 'The listing mentions an application or registration fee.',
    weight: 35,
  },
  UPFRONT_PAYMENT: {
    id: 'UPFRONT_PAYMENT',
    description: 'The listing mentions an upfront payment or security deposit.',
    weight: 35,
  },
  PERSONAL_EMAIL: {
    id: 'PERSONAL_EMAIL',
    description: 'The recruiter uses a personal email domain instead of a corporate domain.',
    weight: 10,
  },
  NO_COMPANY_WEBSITE: {
    id: 'NO_COMPANY_WEBSITE',
    description: 'No official company website has been provided on the recruiter profile.',
    weight: 6,
  },
  WEBSITE_DOMAIN_MISMATCH: {
    id: 'WEBSITE_DOMAIN_MISMATCH',
    description: 'The recruiter email domain does not match the company website domain.',
    weight: 20,
  },
  VAGUE_DESCRIPTION: {
    id: 'VAGUE_DESCRIPTION',
    description: 'The job description is very short or contains vague earnings claims.',
    weight: 8,
  },
  INCOMPLETE_LISTING: {
    id: 'INCOMPLETE_LISTING',
    description: 'Important listing details (location, type, or requirements) are missing.',
    weight: 5,
  },
};

const stripHtml = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const normalizeDomain = (value) => {
  if (!value) return null;
  try {
    const url = value.includes('://') ? value : `https://${value}`;
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
};

const getEmailDomain = (email) => {
  if (!email || !email.includes('@')) return null;
  return email.split('@').pop().toLowerCase().trim();
};

const isPersonalEmail = (email) => {
  const personalDomains = [
    'gmail.com',
    'yahoo.com',
    'outlook.com',
    'hotmail.com',
    'rediffmail.com',
    'icloud.com',
    'proton.me',
    'protonmail.com',
  ];
  return personalDomains.includes(getEmailDomain(email));
};

const hasApplicationFeeRequest = (text) => {
  const patterns = [
    /\bapplication fee\b/i,
    /\bregistration fee\b/i,
    /\bprocessing fee\b/i,
    /\bpay\s+(?:a|the)\s+fee\b/i,
    /\bfee\s+(?:is|required|must be paid)\b/i,
  ];
  return patterns.some((pattern) => pattern.test(text || ''));
};

const hasUpfrontPaymentRequest = (text) => {
  const patterns = [
    /\bupfront payment\b/i,
    /\badvance payment\b/i,
    /\bsecurity deposit\b/i,
    /\btraining fee\b/i,
    /\bpay\s+(?:an?\s+)?(?:advance|deposit)\b/i,
    /\bpayment required before (?:joining|starting|selection|application)\b/i,
  ];
  return patterns.some((pattern) => pattern.test(text || ''));
};

const isVagueDescription = (plainText) => {
  if (!plainText || plainText.length < 80) return true;
  const vaguePatterns = [
    /earn money from home/i,
    /no skills required/i,
    /guaranteed income/i,
    /easy work/i,
    /limited seats apply now/i,
  ];
  return vaguePatterns.some((pattern) => pattern.test(plainText));
};

const getSeverity = (score) => {
  for (const threshold of Object.values(RISK_THRESHOLDS)) {
    if (score >= threshold.min && score <= threshold.max) {
      return threshold.severity;
    }
  }
  return 'critical';
};

function assessJobRisk(job, recruiter = {}) {
  const plainDescription = stripHtml(job?.description);
  const companyWebsite = recruiter?.website || '';
  const contactEmail = recruiter?.email || '';

  const triggeredRules = [];
  const trigger = (rule, observed) => {
    triggeredRules.push({
      ruleId: rule.id,
      description: rule.description,
      weight: rule.weight,
      observed: String(observed).slice(0, 300),
    });
  };

  const feeFlag = hasApplicationFeeRequest(plainDescription);
  if (feeFlag) trigger(RISK_RULES.APPLICATION_FEE, 'Application/registration fee phrase detected.');

  const depositFlag = hasUpfrontPaymentRequest(plainDescription);
  if (depositFlag) trigger(RISK_RULES.UPFRONT_PAYMENT, 'Upfront payment/training fee phrase detected.');

  const personalEmailFlag = Boolean(contactEmail && isPersonalEmail(contactEmail));
  if (personalEmailFlag) trigger(RISK_RULES.PERSONAL_EMAIL, `Domain: ${getEmailDomain(contactEmail)}`);

  const noWebsiteFlag = !companyWebsite;
  if (noWebsiteFlag) trigger(RISK_RULES.NO_COMPANY_WEBSITE, 'Company website not listed.');

  const websiteDomain = normalizeDomain(companyWebsite);
  const emailDomain = getEmailDomain(contactEmail);
  const mismatchFlag = Boolean(
    websiteDomain &&
      emailDomain &&
      !isPersonalEmail(contactEmail) &&
      websiteDomain !== emailDomain &&
      !websiteDomain.endsWith(`.${emailDomain}`) &&
      !emailDomain.endsWith(`.${websiteDomain}`)
  );
  if (mismatchFlag) {
    trigger(RISK_RULES.WEBSITE_DOMAIN_MISMATCH, `${websiteDomain} vs ${emailDomain}`);
  }

  const vagueFlag = isVagueDescription(plainDescription);
  if (vagueFlag) trigger(RISK_RULES.VAGUE_DESCRIPTION, 'Description is short or contains vague claims.');

  const missingFields = [];
  if (!job?.title) missingFields.push('title');
  if (!job?.location) missingFields.push('location');
  if (!job?.type) missingFields.push('job type');
  if (!Array.isArray(job?.requirements) || job.requirements.length === 0) {
    missingFields.push('skills');
  }
  const incompleteFlag = missingFields.length > 0;
  if (incompleteFlag) {
    trigger(RISK_RULES.INCOMPLETE_LISTING, `Missing: ${missingFields.join(', ')}`);
  }

  const rawScore = triggeredRules.reduce((sum, r) => sum + r.weight, 0);
  const score = Math.min(rawScore, 100);
  const severity = getSeverity(score);

  const checks = [
    {
      id: 'fee-audit',
      label: 'Zero Fee Audit',
      status: feeFlag || depositFlag ? 'FLAG' : 'PASS',
      detail:
        feeFlag || depositFlag
          ? 'Potential fee or deposit wording found in description.'
          : 'No registration charges or upfront deposits detected.',
    },
    {
      id: 'recruiter-domain',
      label: 'Recruiter Email Domain',
      status: personalEmailFlag || mismatchFlag ? 'FLAG' : 'PASS',
      detail: personalEmailFlag
        ? 'Recruiter uses a personal email domain.'
        : mismatchFlag
        ? 'Email domain differs from listed company website.'
        : emailDomain
        ? `Verified sender domain (${emailDomain}).`
        : 'Corporate sender check active.',
    },
    {
      id: 'company-website',
      label: 'Company Website',
      status: noWebsiteFlag ? 'FLAG' : 'PASS',
      detail: noWebsiteFlag
        ? 'No corporate website linked on recruiter profile yet.'
        : `Website listed (${websiteDomain || companyWebsite}).`,
    },
    {
      id: 'description-quality',
      label: 'Role Description Quality',
      status: vagueFlag ? 'FLAG' : 'PASS',
      detail: vagueFlag
        ? 'Role description is brief or uses generic phrasing.'
        : 'Clear role expectations and structured description.',
    },
    {
      id: 'listing-completeness',
      label: 'Listing Completeness',
      status: incompleteFlag ? 'FLAG' : 'PASS',
      detail: incompleteFlag
        ? `Missing: ${missingFields.join(', ')}.`
        : 'All core role metadata and skill requirements provided.',
    },
  ];

  return {
    score,
    severity,
    decision: score >= 45 || feeFlag || depositFlag ? 'flagged' : score >= 20 ? 'needs_review' : 'approved',
    reasons: triggeredRules.map((r) => r.description),
    triggeredRules,
    checks,
    ruleSetVersion: RULE_SET_VERSION,
    checkedAt: new Date(),
  };
}

module.exports = {
  assessJobRisk,
  RULE_SET_VERSION,
};
