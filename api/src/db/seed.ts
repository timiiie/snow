import 'dotenv/config'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import bcrypt from 'bcryptjs'
import * as schema from './schema.js'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

async function seed() {
  console.log('🌱 Seeding database…')

  // ── Users ──────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password123', 10)

  const [admin] = await db.insert(schema.users).values([
    { name: 'Ebitimi Iyoro',    email: 'admin@charterhouselagos.com',   passwordHash, role: 'Administrator', avatarBg: '#EBF5FF', avatarColor: '#2563EB', status: 'Approved', department: 'IT' },
    { name: 'Chinaza Ukaegbu',  email: 'chinaza@charterhouselagos.com', passwordHash, role: 'Manager',       avatarBg: '#F0FDF4', avatarColor: '#16A34A', status: 'Approved', department: 'IT' },
    { name: 'Tolu Adeyemi',     email: 'tolu@charterhouselagos.com',    passwordHash, role: 'Editor',        avatarBg: '#FFF7ED', avatarColor: '#EA580C', status: 'Approved', department: 'Finance' },
    { name: 'Amaka Obi',        email: 'amaka@charterhouselagos.com',   passwordHash, role: 'Viewer',        avatarBg: '#FDF4FF', avatarColor: '#9333EA', status: 'Pending',  department: 'HR' },
    { name: 'Seun Balogun',     email: 'seun@charterhouselagos.com',    passwordHash, role: 'Creator',       avatarBg: '#F0F9FF', avatarColor: '#0284C7', status: 'Approved', department: 'Operations' },
  ]).returning()

  console.log('✓ Users seeded')

  // ── Documents ──────────────────────────────────────────────────────────────
  const [doc1, doc2, doc3] = await db.insert(schema.documents).values([
    { title: 'Network Topology & Infrastructure', authorId: admin.id, status: 'Published', icon: 'layers', category: 'Infrastructure', overview: 'This document describes the physical and logical network topology deployed across the Charterhouse Lagos campus.' },
    { title: 'Onboarding Checklist – New Staff',  authorId: admin.id, status: 'Published', icon: 'book',   category: 'Infrastructure', overview: 'This document outlines the step-by-step onboarding process for new staff joining Charterhouse Lagos.' },
    { title: 'Offboarding Checklist – Staff',     authorId: admin.id, status: 'Draft',     icon: 'book',   category: 'Compliance',     overview: 'This document outlines the offboarding procedure for departing staff, ensuring all access is revoked and assets returned.' },
  ]).returning()

  await db.insert(schema.documentSections).values([
    { documentId: doc1.id, heading: 'Network Segments', position: 0 },
    { documentId: doc1.id, heading: 'Core Equipment',   position: 1 },
    { documentId: doc2.id, heading: 'Checklist Items',  position: 0 },
    { documentId: doc3.id, heading: 'Checklist Items',  position: 0 },
  ]).returning().then(async ([s1, s2, s3, s4]) => {
    await db.insert(schema.sectionBullets).values([
      { sectionId: s1.id, bold: 'VLAN 10', rest: ' – Admin: 192.168.10.0/24',     position: 0 },
      { sectionId: s1.id, bold: 'VLAN 20', rest: ' – Academic: 192.168.20.0/24',  position: 1 },
      { sectionId: s1.id, bold: 'VLAN 30', rest: ' – Guest: 192.168.30.0/24',     position: 2 },
      { sectionId: s1.id, bold: 'VLAN 99', rest: ' – Management: 10.0.99.0/24',   position: 3 },
      { sectionId: s2.id, bold: 'Firewall:',     rest: ' Cisco ASA 5506-X',        position: 0 },
      { sectionId: s2.id, bold: 'Core Switch:',  rest: ' Cisco SG350-28',          position: 1 },
      { sectionId: s2.id, bold: 'Wireless:',     rest: ' Ubiquiti UniFi AP AC Pro × 4', position: 2 },
      { sectionId: s2.id, bold: 'Internet:',     rest: ' Spectranet Fibre 100Mbps', position: 3 },
      { sectionId: s3.id, rest: 'Create user account in Active Directory',          position: 0 },
      { sectionId: s3.id, rest: 'Issue staff laptop and configure device policy',   position: 1 },
      { sectionId: s3.id, rest: 'Grant access to email and shared drives',          position: 2 },
      { sectionId: s3.id, rest: 'Schedule IT orientation session',                  position: 3 },
      { sectionId: s4.id, rest: 'Disable Active Directory account on last day',     position: 0 },
      { sectionId: s4.id, rest: 'Revoke access to all systems and portals',         position: 1 },
      { sectionId: s4.id, rest: 'Retrieve company devices and update asset register', position: 2 },
      { sectionId: s4.id, rest: 'Archive email account for 90 days',                position: 3 },
    ])
  })

  await db.insert(schema.documentVersions).values([
    { documentId: doc1.id, summary: 'Initial draft',                        author: 'Ebitimi Iyoro', snapshot: { overview: 'Initial network overview.', sections: [] } },
    { documentId: doc1.id, summary: 'Added VLAN details and equipment list', author: 'Ebitimi Iyoro', snapshot: { overview: 'Describes the network topology.', sections: [] } },
    { documentId: doc2.id, summary: 'Created onboarding template',           author: 'Chinaza Ukaegbu', snapshot: { overview: 'Step-by-step onboarding process.', sections: [] } },
  ])

  console.log('✓ Documents seeded')

  // ── Credential Folders ─────────────────────────────────────────────────────
  const [f1, f2, f3, f4] = await db.insert(schema.credentialFolders).values([
    { name: 'Work',             color: '#95A4FC', ownerId: admin.id },
    { name: 'Infrastructure',   color: '#7DBBFF', ownerId: admin.id },
    { name: 'Design & Tools',   color: '#BAEDBD', ownerId: admin.id },
    { name: 'Personal',         color: '#F4C8A0', ownerId: admin.id },
  ]).returning()

  // ── Credentials ────────────────────────────────────────────────────────────
  const enc = (p: string) => bcrypt.hashSync(p, 10) // placeholder; real impl uses AES
  await db.insert(schema.credentials).values([
    { site: 'GitHub',        username: 'iyoro_e',          passwordEncrypted: enc('gh_token_123'),   url: 'https://github.com',        category: 'Development',    color: '#F0F9FF', textColor: '#0284C7', folderId: f1.id, ownerId: admin.id },
    { site: 'AWS Console',   username: 'aws-admin',        passwordEncrypted: enc('Aws@Secure!2024'), url: 'https://aws.amazon.com',    category: 'Infrastructure', color: '#FFF7ED', textColor: '#EA580C', folderId: f2.id, ownerId: admin.id },
    { site: 'Figma',         username: 'design@charter',   passwordEncrypted: enc('Figma2024#'),     url: 'https://figma.com',         category: 'Design',         color: '#F0FDF4', textColor: '#16A34A', folderId: f3.id, ownerId: admin.id },
    { site: 'Slack',         username: 'team@charter',     passwordEncrypted: enc('Slack!23'),       url: 'https://slack.com',         category: 'Communication',  color: '#EBF5FF', textColor: '#2563EB', folderId: f1.id, ownerId: admin.id },
    { site: 'Cisco ASA',     username: 'firewall-admin',   passwordEncrypted: enc('Asa#Prod99'),     url: 'https://10.0.99.1',         category: 'Infrastructure', color: '#FFF7ED', textColor: '#C2410C', folderId: f2.id, ownerId: admin.id },
    { site: 'Google Workspace', username: 'admin@charter', passwordEncrypted: enc('GWS_Adm1n!'),    url: 'https://workspace.google.com', category: 'Productivity', color: '#F0FDF4', textColor: '#15803D', folderId: f1.id, ownerId: admin.id },
    { site: 'Cloudflare',    username: 'infra@charter',    passwordEncrypted: enc('CF_Zone!2024'),   url: 'https://cloudflare.com',    category: 'Infrastructure', color: '#F0F9FF', textColor: '#0284C7', folderId: f2.id, ownerId: admin.id },
    { site: 'Notion',        username: 'docs@charter',     passwordEncrypted: enc('Notion#23'),      url: 'https://notion.so',         category: 'Productivity',   color: '#EBF5FF', textColor: '#1D4ED8', folderId: f1.id, ownerId: admin.id },
  ])

  console.log('✓ Credentials seeded')

  // ── Locations ──────────────────────────────────────────────────────────────
  await db.insert(schema.locations).values([
    { name: 'Server Room',        building: 'Main Block',    floor: 'Ground Floor', address: '14 Keffi Street, Ikoyi, Lagos',       description: 'Primary server room housing core network infrastructure and UPS systems.' },
    { name: 'IT Office',          building: 'Admin Block',   floor: '1st Floor',    address: '14 Keffi Street, Ikoyi, Lagos',       description: 'IT department workspace with helpdesk and NOC monitors.' },
    { name: 'Library',            building: 'Academic Block', floor: '2nd Floor',   address: '14 Keffi Street, Ikoyi, Lagos',       description: 'Academic library with 20 networked workstations and Wi-Fi.' },
    { name: 'Finance Office',     building: 'Admin Block',   floor: 'Ground Floor', address: '14 Keffi Street, Ikoyi, Lagos',       description: 'Finance and accounts department — restricted access zone.' },
    { name: 'Secondary Campus',   building: 'Annex',         floor: 'All Floors',   address: '21 Awolowo Road, Ikoyi, Lagos',       description: 'Secondary campus building with independent network uplink via Spectranet.' },
  ])

  console.log('✓ Locations seeded')

  // ── Contacts ───────────────────────────────────────────────────────────────
  await db.insert(schema.contacts).values([
    { name: 'Ebitimi Iyoro',   email: 'admin@charterhouselagos.com',   phone: '+234 801 234 5678', department: 'IT',          title: 'IT Manager',       avatarBg: '#EBF5FF', avatarColor: '#2563EB' },
    { name: 'Chinaza Ukaegbu', email: 'chinaza@charterhouselagos.com', phone: '+234 802 345 6789', department: 'IT',          title: 'Systems Engineer', avatarBg: '#F0FDF4', avatarColor: '#16A34A' },
    { name: 'Tolu Adeyemi',    email: 'tolu@charterhouselagos.com',    phone: '+234 803 456 7890', department: 'Finance',     title: 'Finance Lead',     avatarBg: '#FFF7ED', avatarColor: '#EA580C' },
    { name: 'Amaka Obi',       email: 'amaka@charterhouselagos.com',   phone: '+234 804 567 8901', department: 'HR',          title: 'HR Manager',       avatarBg: '#FDF4FF', avatarColor: '#9333EA' },
    { name: 'Seun Balogun',    email: 'seun@charterhouselagos.com',    phone: '+234 805 678 9012', department: 'Operations',  title: 'Ops Coordinator',  avatarBg: '#F0F9FF', avatarColor: '#0284C7' },
  ])

  console.log('✓ Contacts seeded')

  // ── Checklists ─────────────────────────────────────────────────────────────
  const [cl1, cl2, cl3, cl4] = await db.insert(schema.checklists).values([
    { title: 'New Staff Onboarding',        category: 'Onboarding',  isRunbook: false, assignee: 'Chinaza Ukaegbu', completed: false },
    { title: 'Monthly Server Maintenance',  category: 'Maintenance', isRunbook: true,  assignee: 'Ebitimi Iyoro',   completed: false },
    { title: 'P1 Incident Response',        category: 'Incident',    isRunbook: true,  assignee: 'Ebitimi Iyoro',   completed: false },
    { title: 'Staff Offboarding Procedure', category: 'Offboarding', isRunbook: false, assignee: 'Chinaza Ukaegbu', completed: false },
  ]).returning()

  await db.insert(schema.checklistTasks).values([
    { checklistId: cl1.id, text: 'Create Active Directory account',      checked: true,  position: 0 },
    { checklistId: cl1.id, text: 'Issue laptop and configure MDM policy', checked: true,  position: 1 },
    { checklistId: cl1.id, text: 'Grant email and portal access',         checked: false, position: 2 },
    { checklistId: cl1.id, text: 'Schedule IT orientation',               checked: false, position: 3 },
    { checklistId: cl2.id, text: 'Check disk usage on all servers',       checked: false, position: 0 },
    { checklistId: cl2.id, text: 'Review security patch status',          checked: false, position: 1 },
    { checklistId: cl2.id, text: 'Test UPS failover',                     checked: false, position: 2 },
    { checklistId: cl2.id, text: 'Verify backup integrity',               checked: false, position: 3 },
    { checklistId: cl3.id, text: 'Isolate affected system from network',  checked: false, position: 0 },
    { checklistId: cl3.id, text: 'Notify SOC and raise P1 ticket',        checked: false, position: 1 },
    { checklistId: cl3.id, text: 'Begin root cause analysis',             checked: false, position: 2 },
    { checklistId: cl3.id, text: 'Document timeline and actions',         checked: false, position: 3 },
    { checklistId: cl4.id, text: 'Disable AD account on last working day', checked: false, position: 0 },
    { checklistId: cl4.id, text: 'Revoke all system access',               checked: false, position: 1 },
    { checklistId: cl4.id, text: 'Retrieve company devices',               checked: false, position: 2 },
    { checklistId: cl4.id, text: 'Archive email for 90 days',              checked: false, position: 3 },
  ])

  console.log('✓ Checklists seeded')

  // ── Configuration Items ────────────────────────────────────────────────────
  await db.insert(schema.configurationItems).values([
    { name: 'CORE-SW-01',      type: 'Switch',         ip: '10.0.99.2',    serial: 'FOC2341X001', os: 'IOS 15.2',         vendor: 'Cisco',    status: 'Active',          notes: 'Core distribution switch, VLAN trunking enabled.' },
    { name: 'FW-ASA-01',       type: 'Firewall',       ip: '10.0.99.1',    serial: 'JAD2245Y002', os: 'ASA 9.16',         vendor: 'Cisco',    status: 'Active',          notes: 'Primary perimeter firewall. Failover pair with FW-ASA-02.' },
    { name: 'SRV-AD-01',       type: 'Server',         ip: '192.168.10.5', serial: 'MXQ9240Z003', os: 'Windows Server 2022', vendor: 'Dell', status: 'Active',          notes: 'Primary Active Directory and DNS server.' },
    { name: 'SRV-FILE-01',     type: 'Server',         ip: '192.168.10.6', serial: 'MXQ9240Z004', os: 'Windows Server 2019', vendor: 'Dell', status: 'Active',          notes: 'File server — shared drives mapped via GPO.' },
    { name: 'AP-FLOOR1-01',    type: 'Access Point',   ip: '192.168.10.20', serial: 'FCCS2112A005', os: 'UniFi 6.5.55',  vendor: 'Ubiquiti', status: 'Active',         notes: 'Ground floor wireless — academic SSID on VLAN 20.' },
    { name: 'WS-FINANCE-01',   type: 'Workstation',    ip: '192.168.10.45', serial: 'BNKF3321W006', os: 'Windows 11 Pro', vendor: 'HP',     status: 'Active',          notes: 'Finance department workstation — BitLocker enabled.' },
    { name: 'SRV-BACKUP-01',   type: 'Server',         ip: '192.168.10.8', serial: 'MXQ9240Z007', os: 'Ubuntu 22.04 LTS', vendor: 'Dell',  status: 'Active',          notes: 'Backup server — Veeam Agent. Incremental nightly, full weekly.' },
    { name: 'PRINT-ADMIN-01',  type: 'Printer',        ip: '192.168.10.55', serial: 'VNLA4412P008', os: 'Firmware 2.4',  vendor: 'HP',     status: 'Inactive',        notes: 'Admin block printer — awaiting toner replacement.' },
  ])

  console.log('✓ Configuration items seeded')

  // ── Audit Log ──────────────────────────────────────────────────────────────
  const now = new Date()
  const mins = (n: number) => new Date(now.getTime() - n * 60000)

  await db.insert(schema.auditLog).values([
    { action: 'Document published',            resource: 'Network Topology & Infrastructure', resourceType: 'document', userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(5)    },
    { action: 'Credential added',              resource: 'AWS Console',                       resourceType: 'password', userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(18)   },
    { action: 'User access approved',          resource: 'Amaka Obi',                         resourceType: 'user',     userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(35)   },
    { action: 'Asset status updated',          resource: 'SRV-AD-01',                         resourceType: 'asset',    userId: admin.id, userLabel: 'Chinaza Ukaegbu', status: 'warning', createdAt: mins(62)   },
    { action: 'Checklist completed',           resource: 'New Staff Onboarding',              resourceType: 'checklist',userId: admin.id, userLabel: 'Chinaza Ukaegbu', status: 'success', createdAt: mins(90)   },
    { action: 'Failed login attempt',          resource: 'admin portal',                      resourceType: 'system',   userId: null,     userLabel: 'Unknown',         status: 'error',   createdAt: mins(120)  },
    { action: 'Credential deleted',            resource: 'Legacy VPN',                        resourceType: 'password', userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(180)  },
    { action: 'Document version restored',     resource: 'Onboarding Checklist – New Staff',  resourceType: 'document', userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(240)  },
    { action: 'Settings updated',              resource: 'System Preferences',               resourceType: 'settings', userId: admin.id, userLabel: 'Ebitimi Iyoro',   status: 'success', createdAt: mins(300)  },
    { action: 'Location added',                resource: 'Secondary Campus',                  resourceType: 'location', userId: admin.id, userLabel: 'Seun Balogun',    status: 'success', createdAt: mins(360)  },
  ])

  console.log('✓ Audit log seeded')
  console.log('\n✅ Seed complete.')
  await client.end()
}

seed().catch(err => {
  console.error('Seed failed:', err)
  process.exit(1)
})
