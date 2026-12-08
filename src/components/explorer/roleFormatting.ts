import type { HouseholdCostBearer, MotherWorkMode, PersonaId, RoleFocus } from '@/types';

export function formatRoleFocusLabel(focus: RoleFocus): string {
  switch (focus) {
    case 'father_primary':
      return 'Father Primary';
    case 'mother_primary':
      return 'Mother Primary';
    case 'shared_spousal':
      return 'Shared Spousal';
    case 'father_support_for_family':
      return 'Father Supporting Wife/Kids';
    case 'mother_support_for_family':
      return 'Mother Supporting Family';
    case 'individual':
    default:
      return 'Individual';
  }
}

export function formatRoleFocusCompact(focus: RoleFocus): string {
  switch (focus) {
    case 'father_primary':
      return 'Father Primary';
    case 'mother_primary':
      return 'Mother Primary';
    case 'shared_spousal':
      return 'Shared Spousal';
    case 'father_support_for_family':
      return 'Father → Family';
    case 'mother_support_for_family':
      return 'Mother → Family';
    case 'individual':
    default:
      return 'Individual';
  }
}

export function getRoleFocusChipStyle(focus: RoleFocus): string {
  switch (focus) {
    case 'father_primary':
      return 'border-sky-500/45 bg-sky-950/65 text-sky-200';
    case 'mother_primary':
      return 'border-emerald-500/45 bg-emerald-950/65 text-emerald-200';
    case 'shared_spousal':
      return 'border-amber-500/45 bg-amber-950/65 text-amber-200';
    case 'father_support_for_family':
      return 'border-cyan-500/45 bg-cyan-950/65 text-cyan-200';
    case 'mother_support_for_family':
      return 'border-teal-500/45 bg-teal-950/65 text-teal-200';
    case 'individual':
    default:
      return 'border-slate-700 bg-slate-900/80 text-slate-300';
  }
}

export function formatCostBearerLabel(bearer: HouseholdCostBearer): string {
  return bearer === 'joint_household' ? 'Joint Household' : 'Self';
}

export function isMarriedPersona(persona: PersonaId): boolean {
  return persona === 'married-father' || persona === 'married-mother';
}

export function getPersonaShortModeLabel(
  persona: PersonaId,
  motherWorkMode: MotherWorkMode,
): string {
  switch (persona) {
    case 'married-father':
      return motherWorkMode === 'part-time'
        ? 'Married Father (PT Wife)'
        : 'Married Father (SAHM)';
    case 'married-mother':
      return motherWorkMode === 'part-time'
        ? 'Married Mother (Part-Time 20h)'
        : 'Married Mother (Stay-at-Home)';
    case 'single-female':
      return 'Single Female Homeowner';
    case 'single-male':
    default:
      return 'Single Male Homeowner';
  }
}

export const ALL_ROLE_FOCUSES: RoleFocus[] = [
  'father_primary',
  'mother_primary',
  'shared_spousal',
  'father_support_for_family',
  'mother_support_for_family',
  'individual',
];
