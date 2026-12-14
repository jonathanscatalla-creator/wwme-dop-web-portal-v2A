import type { CommunityProfile, UserRole } from '@/types/communio';

/**
 * Testing-Phase Auth Bypass Feature Flag
 *
 * Defaults to `true` during the active V2 testing phase so every route and modal
 * (`/`, `/member-portal`, `/team-portal`, `/dialogue`, `/weekends/*`, `/teams/*`,
 * `/community`, `/structure`, `/zet/*`, `/audit-log`) can be tested immediately
 * without mandatory Firebase Auth sign-in redirects.
 *
 * Before production launch, set `NEXT_PUBLIC_BYPASS_AUTH_FOR_TESTING=false` in
 * environment variables (or flip the fallback below to `false`) to re-enable
 * mandatory Firebase Auth route guards in one place.
 */
export const BYPASS_AUTH_FOR_TESTING: boolean =
  process.env.NEXT_PUBLIC_BYPASS_AUTH_FOR_TESTING !== 'false';

export type TestingRolePresetId =
  | 'zet_couple'
  | 'zet_priest'
  | 'pillar_weekend'
  | 'pillar_teams'
  | 'pillar_community'
  | 'pillar_structure_secretariat'
  | 'pillar_structure_finance'
  | 'pillar_structure_governance'
  | 'presenting_team_couple'
  | 'presenting_team_priest_with_talks'
  | 'presenting_team_priest_no_talks'
  | 'discerned_encountered_couple'
  | 'non_discerned_encountered_couple';

export type TestingRoleGroup =
  | 'Zone Ecclesial Team (ZET)'
  | 'The Four Pillars'
  | 'Presenting Teams (Tier A)'
  | 'Encountered Couples';

export interface TestingRolePreset {
  id: TestingRolePresetId;
  group: TestingRoleGroup;
  label: string;
  shortLabel: string;
  role: UserRole;
  vocation: 'couple' | 'priest';
  hasWrittenTalks?: boolean;
  /** Optional Tier B/C override for Encountered Couple testing presets */
  memberTierHint?: 'presenting_team' | 'discerned_pre_team' | 'encountered_member';
  email: string;
  profileId: string;
}

export const TESTING_ROLE_PRESETS: readonly TestingRolePreset[] = [
  {
    id: 'zet_couple',
    group: 'Zone Ecclesial Team (ZET)',
    label: 'ZET Couple',
    shortLabel: 'ZET Couple',
    role: 'zet_couple',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'jonathan.s.catalla@gmail.com',
    profileId: 'cp-master-zet',
  },
  {
    id: 'zet_priest',
    group: 'Zone Ecclesial Team (ZET)',
    label: 'ZET Priest',
    shortLabel: 'ZET Priest',
    role: 'zet_priest',
    vocation: 'priest',
    hasWrittenTalks: true,
    email: 'fathereguys@gmail.com',
    profileId: 'cp-test-zet-priest',
  },
  {
    id: 'pillar_weekend',
    group: 'The Four Pillars',
    label: 'Pillar 1 — Weekend',
    shortLabel: 'Pillar 1 (Weekend)',
    role: 'pillar_weekend',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'johannmangussad@gmail.com',
    profileId: 'cp-test-pillar-weekend',
  },
  {
    id: 'pillar_teams',
    group: 'The Four Pillars',
    label: 'Pillar 2 — Teams & Formation',
    shortLabel: 'Pillar 2 (Teams)',
    role: 'pillar_teams',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'teams@wwmedop.org',
    profileId: 'cp-test-pillar-teams',
  },
  {
    id: 'pillar_community',
    group: 'The Four Pillars',
    label: 'Pillar 3 — Community',
    shortLabel: 'Pillar 3 (Community)',
    role: 'pillar_community',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'community@wwmedop.org',
    profileId: 'cp-test-pillar-community',
  },
  {
    id: 'pillar_structure_secretariat',
    group: 'The Four Pillars',
    label: 'Pillar 4 — Structure (Secretariat)',
    shortLabel: 'Pillar 4 (Structure)',
    role: 'pillar_structure_secretariat',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'secretariat@wwmedop.org',
    profileId: 'cp-test-p4-secretariat',
  },
  {
    id: 'pillar_structure_finance',
    group: 'The Four Pillars',
    label: 'Pillar 4 — Structure (Finance)',
    shortLabel: 'Pillar 4 (Structure)',
    role: 'pillar_structure_finance',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'finance@wwmedop.org',
    profileId: 'cp-test-p4-finance',
  },
  {
    id: 'pillar_structure_governance',
    group: 'The Four Pillars',
    label: 'Pillar 4 — Structure (Governance & Care)',
    shortLabel: 'Pillar 4 (Structure)',
    role: 'pillar_structure_governance',
    vocation: 'couple',
    hasWrittenTalks: true,
    email: 'governance@wwmedop.org',
    profileId: 'cp-test-p4-governance',
  },
  {
    id: 'presenting_team_couple',
    group: 'Presenting Teams (Tier A)',
    label: 'Presenting Team — Couple',
    shortLabel: 'PT Couple',
    role: 'presenting_team',
    vocation: 'couple',
    hasWrittenTalks: true,
    memberTierHint: 'presenting_team',
    email: 'dadohipolito@gmail.com',
    profileId: 'cp-test-pt-couple',
  },
  {
    id: 'presenting_team_priest_with_talks',
    group: 'Presenting Teams (Tier A)',
    label: 'Presenting Team — Priest (Has Talks)',
    shortLabel: 'PT Priest (Talks)',
    role: 'presenting_team',
    vocation: 'priest',
    hasWrittenTalks: true,
    memberTierHint: 'presenting_team',
    email: 'fathereguys@gmail.com',
    profileId: 'cp-test-pt-priest-talks',
  },
  {
    id: 'presenting_team_priest_no_talks',
    group: 'Presenting Teams (Tier A)',
    label: 'Presenting Team — Priest (No Talks Yet)',
    shortLabel: 'PT Priest (New)',
    role: 'presenting_team',
    vocation: 'priest',
    hasWrittenTalks: false,
    memberTierHint: 'presenting_team',
    email: 'bermas.ricky@yahoo.com',
    profileId: 'cp-test-pt-priest-new',
  },
  {
    id: 'discerned_encountered_couple',
    group: 'Encountered Couples',
    label: 'Discerned Encountered Couple (Pre-Team / Tier B)',
    shortLabel: 'Pre-Team Couple',
    role: 'encountered_member',
    vocation: 'couple',
    hasWrittenTalks: false,
    memberTierHint: 'discerned_pre_team',
    email: 'benjie.datoc@wwmedop.org',
    profileId: 'cp-test-discerned-couple',
  },
  {
    id: 'non_discerned_encountered_couple',
    group: 'Encountered Couples',
    label: 'Non-Discerned Encountered Couple (Tier C)',
    shortLabel: 'Encountered Couple',
    role: 'encountered_member',
    vocation: 'couple',
    hasWrittenTalks: false,
    memberTierHint: 'encountered_member',
    email: 'member@wwmedop.org',
    profileId: 'cp-test-encountered-couple',
  },
] as const;

export function getTestingRolePreset(presetId?: TestingRolePresetId | null): TestingRolePreset {
  return (
    TESTING_ROLE_PRESETS.find((p) => p.id === presetId) ?? TESTING_ROLE_PRESETS[0]
  );
}

/**
 * Builds a realistic, RA 10173-safe testing profile for the selected Testing Role Preset
 * so greetings, vocation-aware 10/10 dialogues, Priest talk prompts, and RBAC permissions
 * immediately reflect the chosen test persona without mutating the Master Directory.
 */
export function buildTestingProfileForPreset(
  presetId: TestingRolePresetId,
  existingProfiles: CommunityProfile[] = []
): CommunityProfile {
  const baseFields = {
    approvalStatus: 'approved' as const,
    isClaimed: true,
    consentGiven: true,
    directoryOptIn: true,
    mediaOptIn: true,
    userProvidedPhone: false,
    userProvidedAddress: false,
    updatedAt: '2026-12-13',
  };

  if (presetId === 'zet_couple') {
    const master = existingProfiles.find((p) => p.id === 'cp-master-zet');
    if (master) {
      return {
        ...master,
        vocation: 'couple',
        hasWrittenTalks: true,
        weekendDate: master.weekendDate || '2019-03-15',
        originalWeekendVenue:
          master.originalWeekendVenue || 'Villa Silvina Retreat House, Tagaytay',
      };
    }
    return {
      id: 'cp-master-zet',
      entityType: 'couple',
      vocation: 'couple',
      hasWrittenTalks: true,
      displayName: 'Jonathan ❤️ Eden Catalla',
      husbandFirstName: 'Jonathan',
      husbandLastName: 'Catalla',
      husbandNickname: 'Jonathan',
      husbandEmail: 'jonathan.s.catalla@gmail.com',
      wifeFirstName: 'Eden',
      wifeLastName: 'Catalla',
      wifeNickname: 'Eden',
      wifeEmail: 'embc1290@gmail.com',
      homeParish: "St. Andrew's Cathedral, Parañaque",
      batchNumber: 120,
      weekendDate: '2019-03-15',
      originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
      memberStatus: 'presenter',
      presentingTeamStatus: 'active_dop',
      qualifiedTalkSets: ['set_1', 'set_2', 'set_3'],
      ao2019UpdatedSets: ['set_1', 'set_2', 'set_3'],
      createdByRole: 'zet_couple',
      ...baseFields,
    };
  }

  switch (presetId) {
    case 'zet_priest':
      return {
        id: 'cp-test-zet-priest',
        entityType: 'clergy_religious',
        vocation: 'priest',
        hasWrittenTalks: true,
        displayName: 'Fr. Edgar Moron',
        religiousTitle: 'Msgr.',
        religiousVocation: 'diocesan_priest',
        religiousOrder: 'Diocesan (DOP)',
        clergyFullName: 'Edgar Moron',
        clergyNickname: 'Fr. Edgar',
        clergyEmail: 'fathereguys@gmail.com',
        homeParish: 'Presentation of the Child Jesus, BF Homes',
        batchNumber: 68,
        weekendDate: '1999-02-19',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        activeBoardRole: 'zet_priest',
        ao2019TeamMeetingUpdated: true,
        createdByRole: 'zet_priest',
        ...baseFields,
      };

    case 'pillar_weekend':
      return {
        id: 'cp-test-pillar-weekend',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        husbandEmail: 'johannmangussad@gmail.com',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: 'Diocese of Parañaque',
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        qualifiedTalkSets: ['set_1', 'set_2'],
        createdByRole: 'pillar_weekend',
        ...baseFields,
      };

    case 'pillar_teams':
      return {
        id: 'cp-test-pillar-teams',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: 'Diocese of Parañaque',
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        qualifiedTalkSets: ['set_1', 'set_2', 'set_3'],
        workshopperStatus: 'facilitator',
        createdByRole: 'pillar_teams',
        ...baseFields,
      };

    case 'pillar_community':
      return {
        id: 'cp-test-pillar-community',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: "St. Andrew's Cathedral, Parañaque",
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        loveCircleId: 'lc-1',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        createdByRole: 'pillar_community',
        ...baseFields,
      };

    case 'pillar_structure_secretariat':
      return {
        id: 'cp-test-p4-secretariat',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: 'Presentation of the Child Jesus, BF Homes',
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        createdByRole: 'pillar_structure_secretariat',
        ...baseFields,
      };

    case 'pillar_structure_finance':
      return {
        id: 'cp-test-p4-finance',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: 'San Antonio de Padua, Better Living',
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        createdByRole: 'pillar_structure_finance',
        ...baseFields,
      };

    case 'pillar_structure_governance':
      return {
        id: 'cp-test-p4-governance',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Jay ❤️ Ana Mangussad',
        husbandFirstName: 'Johann Kristian',
        husbandLastName: 'Mangussad',
        husbandNickname: 'Jay',
        wifeFirstName: 'Analyn',
        wifeLastName: 'Mangussad',
        wifeNickname: 'Ana',
        homeParish: 'Resurrection of Our Lord, BF Homes',
        batchNumber: 128,
        weekendDate: '2020-02-21',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        createdByRole: 'pillar_structure_governance',
        ...baseFields,
      };

    case 'presenting_team_couple':
      return {
        id: 'cp-test-pt-couple',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: true,
        displayName: 'Dado ❤️ Cory Hipolito',
        husbandFirstName: 'Dado',
        husbandLastName: 'Hipolito',
        husbandNickname: 'Dado',
        husbandEmail: 'dadohipolito@gmail.com',
        wifeFirstName: 'Cory',
        wifeLastName: 'Hipolito',
        wifeNickname: 'Cory',
        homeParish: 'San Antonio de Padua, Better Living',
        batchNumber: 102,
        weekendDate: '2009-04-17',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        loveCircleId: 'lc-2',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        qualifiedTalkSets: ['set_1', 'set_2'],
        ao2019UpdatedSets: ['set_1'],
        createdByRole: 'presenting_team',
        ...baseFields,
      };

    case 'presenting_team_priest_with_talks':
      return {
        id: 'cp-test-pt-priest-talks',
        entityType: 'clergy_religious',
        vocation: 'priest',
        hasWrittenTalks: true,
        displayName: 'Fr. Edgar Moron',
        religiousTitle: 'Rev. Fr.',
        religiousVocation: 'diocesan_priest',
        religiousOrder: 'Diocesan (DOP)',
        clergyFullName: 'Edgar Moron',
        clergyNickname: 'Fr. Edgar',
        clergyEmail: 'fathereguys@gmail.com',
        homeParish: 'Presentation of the Child Jesus, BF Homes',
        batchNumber: 68,
        weekendDate: '1999-02-19',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        memberStatus: 'presenter',
        presentingTeamStatus: 'active_dop',
        ao2019TeamMeetingUpdated: false,
        createdByRole: 'presenting_team',
        ...baseFields,
      };

    case 'presenting_team_priest_no_talks':
      return {
        id: 'cp-test-pt-priest-new',
        entityType: 'clergy_religious',
        vocation: 'priest',
        hasWrittenTalks: false,
        displayName: 'Fr. Ricky Bermas',
        religiousTitle: 'Rev. Fr.',
        religiousVocation: 'religious_priest',
        religiousOrder: 'SDB (Salesians of Don Bosco)',
        clergyFullName: 'Ricky Bermas',
        clergyNickname: 'Fr. Ricky',
        clergyEmail: 'bermas.ricky@yahoo.com',
        homeParish: 'San Antonio de Padua, Better Living',
        batchNumber: 141,
        weekendDate: '2023-08-25',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        // Even if memberStatus is 'encountered', priests are ALWAYS Tier A Presenting Team
        memberStatus: 'encountered',
        createdByRole: 'presenting_team',
        ...baseFields,
      };

    case 'discerned_encountered_couple':
      return {
        id: 'cp-test-discerned-couple',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: false,
        displayName: 'Benjie ❤️ Chita Datoc',
        husbandFirstName: 'Benjie',
        husbandLastName: 'Datoc',
        husbandNickname: 'Benjie',
        husbandEmail: 'benjie.datoc@wwmedop.org',
        wifeFirstName: 'Chita',
        wifeLastName: 'Datoc',
        wifeNickname: 'Chita',
        homeParish: 'Presentation of the Child Jesus, BF Homes',
        batchNumber: 136,
        weekendDate: '2022-09-16',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        loveCircleId: 'lc-1',
        memberStatus: 'active',
        presentingTeamStatus: 'pre_team',
        preTeamStatus: 'kickoff_1_completed',
        createdByRole: 'encountered_member',
        ...baseFields,
      };

    case 'non_discerned_encountered_couple':
    default:
      return {
        id: 'cp-test-encountered-couple',
        entityType: 'couple',
        vocation: 'couple',
        hasWrittenTalks: false,
        displayName: 'Eric ❤️ Judy Saclamitao',
        husbandFirstName: 'Eric',
        husbandLastName: 'Saclamitao',
        husbandNickname: 'Eric',
        husbandEmail: 'member@wwmedop.org',
        wifeFirstName: 'Judy',
        wifeLastName: 'Saclamitao',
        wifeNickname: 'Judy',
        homeParish: "St. Andrew's Cathedral, Parañaque",
        batchNumber: 144,
        weekendDate: '2024-08-23',
        originalWeekendVenue: 'Villa Silvina Retreat House, Tagaytay',
        loveCircleId: 'lc-1',
        memberStatus: 'encountered',
        createdByRole: 'encountered_member',
        ...baseFields,
      };
  }
}
