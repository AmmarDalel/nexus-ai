/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Coins } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Card,
  EmptyState,
  Skeleton,
  StatCard,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import {
  formatMicros,
  formatNumber,
  formatPercent
} from '@shared/helpers/format.helper';
import { aiUsageQuery } from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const RANGES = [7, 30, 90] as const;

export function AiUsage() {
  const { t } = useTranslation();
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const { data, isPending } = useQuery(aiUsageQuery(days));
  const totals = (data ?? []).reduce(
    (acc, r) => ({
      calls: acc.calls + r.calls,
      cost: acc.cost + r.costMicros,
      errors: acc.errors + r.errors
    }),
    { calls: 0, cost: 0, errors: 0 }
  );

  return (
    <Page
      title={t('usage.title')}
      description={t('usage.description')}
      actions={
        <div className="inline-flex rounded-xl border bg-card p-1" role="group">
          {RANGES.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={d === days ? 'secondary' : 'ghost'}
              aria-pressed={d === days}
              onClick={() => setDays(d)}
            >
              {d} j
            </Button>
          ))}
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('usage.calls')}
          loading={isPending}
          value={formatNumber(totals.calls)}
        />
        <StatCard
          label={t('usage.cost')}
          loading={isPending}
          value={formatMicros(totals.cost)}
        />
        <StatCard
          label={t('usage.errors')}
          loading={isPending}
          value={
            totals.calls ? formatPercent(totals.errors / totals.calls) : '—'
          }
        />
      </div>
      <Card className="gap-0 p-2">
        {isPending ? (
          <Skeleton className="m-3 h-48" />
        ) : !data?.length ? (
          <EmptyState
            className="m-2"
            icon={<Coins />}
            title={t('usage.empty')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('usage.day')}</TableHead>
                <TableHead>{t('usage.model')}</TableHead>
                <TableHead className="text-right">{t('usage.calls')}</TableHead>
                <TableHead className="text-right">
                  {t('usage.tokens')}
                </TableHead>
                <TableHead className="text-right">{t('usage.cost')}</TableHead>
                <TableHead className="text-right">
                  {t('usage.errors')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((r) => (
                <TableRow key={`${r.day}-${r.provider}-${r.model}`}>
                  <TableCell className="tabular-nums">{r.day}</TableCell>
                  <TableCell>
                    <span className="font-medium">{r.model}</span>{' '}
                    <span className="text-xs text-muted-foreground">
                      {r.provider}
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(r.calls)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground tabular-nums">
                    {formatNumber(r.inputTokens)} /{' '}
                    {formatNumber(r.outputTokens)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatMicros(r.costMicros)}
                  </TableCell>
                  <TableCell
                    className={
                      r.errors
                        ? 'text-right text-destructive tabular-nums'
                        : 'text-right tabular-nums'
                    }
                  >
                    {r.errors}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </Page>
  );
}
