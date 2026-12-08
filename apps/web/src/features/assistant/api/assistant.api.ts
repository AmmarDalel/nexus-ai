/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type Assistant = {
  name: string;
  language: string;
  provider: 'anthropic' | 'openai';
  model: string;
  autoReply: boolean;
  confidenceThreshold: number;
  systemPrompt: string;
  handoffMessage: string;
  updatedAt: string;
};

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const assistantQuery = queryOptions({
  queryKey: ['assistant'],
  queryFn: () => http.get<Assistant>('/assistant')
});

export const updateAssistant = (body: Partial<Omit<Assistant, 'updatedAt'>>) =>
  http.patch<Assistant>('/assistant', body);
