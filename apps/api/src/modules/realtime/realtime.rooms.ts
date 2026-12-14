/** Socket.IO rooms: emit to a whole workspace, one member (all devices) or one session. */
export const REALTIME_ROOMS = {
  workspace: (workspaceId: string) => `workspace:${workspaceId}`,
  member: (memberId: string) => `member:${memberId}`,
  session: (familyId: string) => `session:${familyId}`,
} as const;
