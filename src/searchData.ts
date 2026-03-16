export type SearchResultType = 'user' | 'asset' | 'document' | 'password' | 'page'

export interface SearchResult {
  id: string
  title: string
  subtitle: string
  meta: string
  page: string
  type: SearchResultType
}

export const SEARCH_INDEX: SearchResult[] = [
  // ── Pages ──────────────────────────────────────────────────────
  { id: 'pg-dashboard',  title: 'Dashboard',       subtitle: 'Overview & analytics',              meta: 'Page', page: 'Dashboard',      type: 'page' },
  { id: 'pg-docs',       title: 'Documentation',   subtitle: 'Docs, drafts & approvals',          meta: 'Page', page: 'Documentation',   type: 'page' },
  { id: 'pg-assets',     title: 'Assets',          subtitle: 'Inventory & equipment',             meta: 'Page', page: 'Assets',          type: 'page' },
  { id: 'pg-passwords',  title: 'Passwords',       subtitle: 'Credentials & secrets',             meta: 'Page', page: 'Passwords',        type: 'page' },
  { id: 'pg-users',      title: 'Users & Access',  subtitle: 'Team members & permissions',        meta: 'Page', page: 'Users & Access',   type: 'page' },

  // ── Users ───────────────────────────────────────────────────────
  { id: 'u1', title: 'Kate Morrison',  subtitle: 'kate.morrison@charterhouselagos.com', meta: 'In Progress', page: 'Users & Access', type: 'user' },
  { id: 'u2', title: 'Aliah Lane',     subtitle: 'aliah.lane@charterhouselagos.com',    meta: 'Rejected',    page: 'Users & Access', type: 'user' },
  { id: 'u3', title: 'Andi Lane',      subtitle: 'andi.lane@charterhouselagos.com',     meta: 'Approved',    page: 'Users & Access', type: 'user' },
  { id: 'u4', title: 'Drew Cano',      subtitle: 'drew.cano@charterhouselagos.com',     meta: 'Pending',     page: 'Users & Access', type: 'user' },
  { id: 'u5', title: 'Koray Okumus',   subtitle: 'koray.okumus@charterhouselagos.com',  meta: 'Complete',    page: 'Users & Access', type: 'user' },

  // ── Assets ──────────────────────────────────────────────────────
  { id: 'a1', title: 'Dell XPS 15 Laptop',     subtitle: '#CM9801 · Fm Office',         meta: 'Available',   page: 'Assets', type: 'asset' },
  { id: 'a2', title: 'HP LaserJet Pro M428',   subtitle: '#CM9802 · Staff Apartment',   meta: 'Available',   page: 'Assets', type: 'asset' },
  { id: 'a3', title: 'Samsung 32" Monitor',    subtitle: '#CM9803 · Boarding House',    meta: 'Available',   page: 'Assets', type: 'asset' },
  { id: 'a4', title: 'APC UPS 1500VA',         subtitle: '#CM9804 · Driver\'s Office',  meta: 'Maintenance', page: 'Assets', type: 'asset' },

  // ── Documents ───────────────────────────────────────────────────
  { id: 'd1', title: 'Network Topology & Infrastructure', subtitle: 'Ebitimi Iyoro · Infrastructure', meta: 'Published',         page: 'Documentation', type: 'document' },
  { id: 'd2', title: 'Onboarding Checklist – New Staff',  subtitle: 'Chinaza Ukaegbu · Infrastructure', meta: 'Published',      page: 'Documentation', type: 'document' },
  { id: 'd3', title: 'Offloading Checklist – New Staff',  subtitle: 'Chinaza Ukaegbu · Compliance',    meta: 'Draft',           page: 'Documentation', type: 'document' },

  // ── Passwords ───────────────────────────────────────────────────
  { id: 'p1', title: 'GitHub',            subtitle: 'kate.morrison@ch... · github.com',            meta: 'Development',    page: 'Passwords', type: 'password' },
  { id: 'p2', title: 'AWS Console',       subtitle: 'admin@charterhouse · console.aws.amazon.com', meta: 'Infrastructure', page: 'Passwords', type: 'password' },
  { id: 'p3', title: 'Figma',             subtitle: 'design@charter... · figma.com',               meta: 'Design',         page: 'Passwords', type: 'password' },
  { id: 'p4', title: 'Notion',            subtitle: 'team@charterhouse · notion.so',               meta: 'Productivity',   page: 'Passwords', type: 'password' },
  { id: 'p5', title: 'Slack',             subtitle: 'ops@charterhouse · slack.com',                meta: 'Communication',  page: 'Passwords', type: 'password' },
  { id: 'p6', title: 'Cloudflare',        subtitle: 'infra@charter... · cloudflare.com',           meta: 'Infrastructure', page: 'Passwords', type: 'password' },
  { id: 'p7', title: 'Linear',            subtitle: 'dev@charterhouse · linear.app',               meta: 'Development',    page: 'Passwords', type: 'password' },
  { id: 'p8', title: 'Google Workspace',  subtitle: 'admin@charter... · workspace.google.com',     meta: 'Productivity',   page: 'Passwords', type: 'password' },
]
