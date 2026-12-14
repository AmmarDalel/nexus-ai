/* -------------------------------------------------------------------------- */
/*                                  Glossary                                  */
/* -------------------------------------------------------------------------- */

// Product terms shown both in the apps and in the emails. One translation per term and language,
// so a role reads the same in the dashboard and in the invitation that granted it.

import type { Sector, SupportedLocale } from './auth';
import type { WorkspaceRole } from './roles';

export const ROLE_LABELS: Readonly<Record<SupportedLocale, Readonly<Record<WorkspaceRole, string>>>> = {
  fr: { OWNER: 'Propriétaire', ADMIN: 'Admin', SUPERVISOR: 'Superviseur', AGENT: 'Agent' },
  en: { OWNER: 'Owner', ADMIN: 'Admin', SUPERVISOR: 'Supervisor', AGENT: 'Agent' },
  ar: { OWNER: 'المالك', ADMIN: 'مسؤول', SUPERVISOR: 'مشرف', AGENT: 'وكيل' },
};

export const SECTOR_LABELS: Readonly<Record<SupportedLocale, Readonly<Record<Sector, string>>>> = {
  fr: {
    ONLINE_EDUCATION: 'Formation en ligne',
    ECOMMERCE: 'E-commerce',
    SAAS: 'SaaS',
    FINANCIAL_SERVICES: 'Services financiers',
    HEALTH_WELLNESS: 'Santé et bien-être',
    OTHER: 'Autre',
  },
  en: {
    ONLINE_EDUCATION: 'Online education',
    ECOMMERCE: 'E-commerce',
    SAAS: 'SaaS',
    FINANCIAL_SERVICES: 'Financial services',
    HEALTH_WELLNESS: 'Health and wellness',
    OTHER: 'Other',
  },
  ar: {
    ONLINE_EDUCATION: 'التعليم عبر الإنترنت',
    ECOMMERCE: 'التجارة الإلكترونية',
    SAAS: 'البرمجيات كخدمة',
    FINANCIAL_SERVICES: 'الخدمات المالية',
    HEALTH_WELLNESS: 'الصحة والعافية',
    OTHER: 'أخرى',
  },
};
