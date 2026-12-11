import { describe, expect, it } from 'vitest';
import { PERMISSIONS, can, canAll } from './permissions';
import { assignableRoles, canManageRole } from './roles';

describe('permission matrix', () => {
  it('grants every permission to the Owner', () => {
    expect(canAll('OWNER', PERMISSIONS)).toBe(true);
  });

  it('keeps billing for the Owner only', () => {
    for (const role of ['ADMIN', 'SUPERVISOR', 'AGENT'] as const) {
      expect(can(role, 'billing:manage')).toBe(false);
    }
  });

  it('gives the Admin the day-to-day configuration', () => {
    const daily = [
      'workspace:manage',
      'members:manage',
      'channels:manage',
      'ai:configure',
      'knowledge:manage',
      'automations:manage',
      'conversations:read:all',
      'analytics:read',
    ] as const;
    expect(canAll('ADMIN', daily)).toBe(true);
  });

  it('limits the Supervisor to team supervision', () => {
    expect(canAll('SUPERVISOR', ['conversations:read:team', 'conversations:assign'])).toBe(true);
    expect(can('SUPERVISOR', 'conversations:read:all')).toBe(false);
    expect(can('SUPERVISOR', 'members:manage')).toBe(false);
  });

  it('limits the Agent to assigned conversations', () => {
    expect(canAll('AGENT', ['conversations:read:assigned', 'conversations:reply'])).toBe(true);
    expect(can('AGENT', 'conversations:assign')).toBe(false);
    expect(can('AGENT', 'analytics:read')).toBe(false);
  });

  it('denies everything without a role', () => {
    expect(can(null, 'conversations:reply')).toBe(false);
    expect(canAll(undefined, ['copilot:use'])).toBe(false);
  });
});

describe('role hierarchy', () => {
  it('never assigns the Owner role', () => {
    expect(canManageRole('OWNER', 'OWNER')).toBe(false);
    expect(canManageRole('ADMIN', 'OWNER')).toBe(false);
  });

  it('lets only the Owner manage Admins', () => {
    expect(canManageRole('OWNER', 'ADMIN')).toBe(true);
    expect(canManageRole('ADMIN', 'ADMIN')).toBe(false);
  });

  it('lets Admins manage Supervisors and Agents', () => {
    expect(assignableRoles('ADMIN')).toEqual(['SUPERVISOR', 'AGENT']);
    expect(assignableRoles('OWNER')).toEqual(['ADMIN', 'SUPERVISOR', 'AGENT']);
  });

  it('gives no management right to Supervisors and Agents', () => {
    expect(assignableRoles('SUPERVISOR')).toEqual([]);
    expect(assignableRoles('AGENT')).toEqual([]);
  });
});
