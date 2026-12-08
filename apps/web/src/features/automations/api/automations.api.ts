/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export const TRIGGERS = [
  'conversation.created',
  'message.received',
  'conversation.resolved'
] as const;
export const CONDITION_FIELDS = [
  'channel',
  'text_contains',
  'contact_tag',
  'is_new_conversation'
] as const;
export const ACTION_TYPES = [
  'assign',
  'set_priority',
  'set_status',
  'set_ai_mode',
  'add_contact_tag'
] as const;

export type Workflow = {
  id: string;
  name: string;
  description: string | null;
  trigger: (typeof TRIGGERS)[number];
  conditions: Array<{
    field: (typeof CONDITION_FIELDS)[number];
    value: string;
  }>;
  actions: Array<{ type: (typeof ACTION_TYPES)[number]; value: string }>;
  enabled: boolean;
  updatedAt: string;
};

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const workflowsQuery = queryOptions({
  queryKey: ['automations'],
  queryFn: () => http.get<Workflow[]>('/automations')
});

export const automationsApi = {
  create: (body: Omit<Workflow, 'id' | 'updatedAt' | 'description'>) =>
    http.post<Workflow>('/automations', body),
  update: (id: string, body: Partial<Omit<Workflow, 'id' | 'updatedAt'>>) =>
    http.patch<Workflow>(`/automations/${id}`, body),
  remove: (id: string) => http.delete<void>(`/automations/${id}`)
};
