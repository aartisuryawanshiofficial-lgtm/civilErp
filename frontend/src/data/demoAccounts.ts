export type RoleCode = 'super_admin' | 'admin' | 'staff' | 'employee'

export interface DemoAccount {
  roleCode: RoleCode
  role: 'Super Admin' | 'Admin' | 'Staff'
  name: string
  description: string
  username: string
  password: string
  firmId?: string
}

export const demoAccounts: DemoAccount[] = [
  {
    roleCode: 'super_admin',
    role: 'Super Admin',
    name: 'Platform Owner',
    description: 'Platform owner — manages all firms',
    username: 'superadmin@civilerp.com',
    password: 'SuperAdmin@123',
  },
  {
    roleCode: 'admin',
    role: 'Admin',
    name: 'Rajesh Patil',
    description: 'Civil engineer / firm owner — full ERP access',
    username: 'admin@civilerp.com',
    password: 'Admin@123',
    firmId: 'firm-shiv-buildcon',
  },
  {
    roleCode: 'staff',
    role: 'Staff',
    name: 'Site Staff',
    description: 'Firm employee — limited access',
    username: 'staff@civilerp.com',
    password: 'Staff@123',
    firmId: 'firm-shiv-buildcon',
  },
]
