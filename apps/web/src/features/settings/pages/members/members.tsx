/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MailPlus, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSIGNABLE_ROLES, type AssignableRole } from '@nexus/shared';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Input,
  NativeSelect,
  Skeleton,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  initials
} from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatDate, formatRelative } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useSession } from '@shared/hooks/use-session';
import { membersQuery, settingsApi } from '../../api/settings.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function Members() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const session = useSession();
  const { data, isPending } = useQuery(membersQuery);
  const [emails, setEmails] = useState('');
  const [role, setRole] = useState<AssignableRole>('AGENT');
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: membersQuery.queryKey });

  const invite = useMutation({
    mutationFn: settingsApi.invite,
    onSuccess: (res) => {
      setEmails('');
      invalidate();
      showSuccessNotification(
        t('settings.members.invited', { count: res.sent.length })
      );
    },
    onError: handleApiError
  });
  const update = useMutation({
    mutationFn: ({ id, role }: { id: string; role: AssignableRole }) =>
      settingsApi.updateMember(id, { role }),
    onSuccess: invalidate,
    onError: handleApiError
  });
  const remove = useMutation({
    mutationFn: settingsApi.removeMember,
    onSuccess: invalidate,
    onError: handleApiError
  });
  const revoke = useMutation({
    mutationFn: settingsApi.revokeInvitation,
    onSuccess: invalidate,
    onError: handleApiError
  });

  const onInvite = (e: FormEvent) => {
    e.preventDefault();
    const list = emails
      .split(/[,;\s]+/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (list.length) invite.mutate({ emails: list, role });
  };

  return (
    <Page
      title={t('settings.members.title')}
      description={t('settings.members.description')}
    >
      <Card>
        <form onSubmit={onInvite} className="flex flex-col gap-3 md:flex-row">
          <Input
            className="flex-1"
            placeholder={t('settings.members.emails')}
            aria-label={t('settings.members.emails')}
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
          />
          <NativeSelect
            className="md:w-48"
            value={role}
            onChange={(e) => setRole(e.target.value as AssignableRole)}
            aria-label={t('settings.members.role')}
          >
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </NativeSelect>
          <Button
            type="submit"
            size="lg"
            disabled={invite.isPending || !emails.trim()}
          >
            {invite.isPending ? <Spinner /> : <MailPlus />}{' '}
            {t('settings.members.invite')}
          </Button>
        </form>
      </Card>

      <Card className="gap-0 p-2">
        {isPending ? (
          <Skeleton className="m-3 h-40" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('common.name')}</TableHead>
                <TableHead>{t('settings.members.role')}</TableHead>
                <TableHead>{t('common.status')}</TableHead>
                <TableHead>{t('settings.members.lastActive')}</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.members.map((m) => {
                const isMe = m.userId === session?.user.id;
                const editable = !isMe && m.role !== 'OWNER';
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback>{initials(m.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {m.name}{' '}
                            {isMe && (
                              <span className="font-normal text-muted-foreground">
                                ({t('settings.members.you')})
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {m.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {editable ? (
                        <NativeSelect
                          className="w-40"
                          value={m.role}
                          onChange={(e) =>
                            update.mutate({
                              id: m.id,
                              role: e.target.value as AssignableRole
                            })
                          }
                          aria-label={t('settings.members.role')}
                        >
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {t(`roles.${r}`)}
                            </option>
                          ))}
                        </NativeSelect>
                      ) : (
                        <Badge>{t(`roles.${m.role}`)}</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          m.status === 'ACTIVE'
                            ? 'success'
                            : m.status === 'SUSPENDED'
                              ? 'destructive'
                              : 'muted'
                        }
                      >
                        {t(`settings.members.statuses.${m.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {m.lastActiveAt
                        ? formatRelative(m.lastActiveAt)
                        : t('common.never')}
                    </TableCell>
                    <TableCell>
                      {editable && (
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          aria-label={t('settings.members.remove')}
                          onClick={() =>
                            confirm(t('common.confirmDelete')) &&
                            remove.mutate(m.id)
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Card>

      {!!data?.invitations.length && (
        <Card>
          <CardHeader>
            <CardTitle>{t('settings.members.pending')}</CardTitle>
          </CardHeader>
          <ul className="divide-y">
            {data.invitations.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="flex-1 truncate font-medium">{i.email}</span>
                <Badge variant="muted">{t(`roles.${i.role}`)}</Badge>
                <span className="hidden text-xs text-muted-foreground sm:block">
                  {t('settings.members.expires', {
                    date: formatDate(i.expiresAt)
                  })}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => revoke.mutate(i.id)}
                >
                  <X /> {t('settings.members.revoke')}
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}
