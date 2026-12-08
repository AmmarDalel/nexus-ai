import { describe, expect, it } from 'vitest';
import { can, conversationScope } from './permissions';

describe('matrice des permissions', () => {
  it('réserve le transfert de propriété et la facturation à l’Owner', () => {
    expect(can('OWNER', 'workspace:transfer')).toBe(true);
    expect(can('ADMIN', 'workspace:transfer')).toBe(false);
    expect(can('ADMIN', 'billing:manage')).toBe(false);
  });

  it('donne à l’Admin la gestion quotidienne', () => {
    for (const p of [
      'members:manage',
      'channels:manage',
      'ai:configure',
      'knowledge:manage',
      'automations:manage',
      'analytics:read',
    ] as const) {
      expect(can('ADMIN', p)).toBe(true);
    }
  });

  it('limite la visibilité des conversations selon le rôle', () => {
    expect(conversationScope('ADMIN')).toBe('all');
    expect(conversationScope('SUPERVISOR')).toBe('team');
    expect(conversationScope('AGENT')).toBe('assigned');
  });

  it('refuse tout sans rôle', () => {
    expect(can(null, 'conversations:reply')).toBe(false);
  });
});
