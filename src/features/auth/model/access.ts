export const workspaces = ['admin', 'dispatch', 'client', 'tech'] as const;
export type Workspace = (typeof workspaces)[number];

const workspacesByRole = {
  platform_admin: 'admin',
  dispatcher: 'dispatch',
  our_technician: 'tech',
  client_admin: 'client',
  client_user: 'client',
  client_technician: 'tech',
} satisfies Record<string, Workspace>;

export type Role = keyof typeof workspacesByRole;

export const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && Object.hasOwn(workspacesByRole, value);

export const getWorkspace = (role: Role) => workspacesByRole[role];

export const getHomeRoute = (role?: Role) => (role ? getWorkspace(role) : 'index');

export const getHomeHref = (role?: Role) => (role ? (`/${getWorkspace(role)}` as const) : '/');
