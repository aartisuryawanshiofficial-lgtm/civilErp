import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'] as const
export const EMPLOYEE_STATUSES = ['Active', 'On Leave', 'Inactive', 'Resigned'] as const

// HR / personal details for one staff login — see migration 040.
export class StaffProfile extends Model<InferAttributes<StaffProfile>, InferCreationAttributes<StaffProfile>> {
  declare userId: string
  declare firmId: string
  declare employeeCode: string | null
  declare designation: string | null
  declare department: string | null
  declare employmentType: string | null
  declare status: CreationOptional<string>
  declare dateOfJoining: string | null
  declare dateOfBirth: string | null
  declare gender: string | null
  declare bloodGroup: string | null
  declare phone: string | null
  declare alternatePhone: string | null
  declare email: string | null
  declare address: string | null
  declare city: string | null
  declare state: string | null
  declare pincode: string | null
  declare emergencyContactName: string | null
  declare emergencyContactPhone: string | null
  declare emergencyContactRelation: string | null
  declare panNumber: string | null
  declare aadhaarNumber: string | null
  declare bankName: string | null
  declare bankAccountNumber: string | null
  declare bankIfsc: string | null
  declare notes: string | null
  declare createdAt: CreationOptional<Date>
}

const str = (len: number) => ({ type: DataTypes.STRING(len), allowNull: true })

StaffProfile.init(
  {
    userId: { type: DataTypes.UUID, primaryKey: true, field: 'user_id' },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    employeeCode: str(50),
    designation: str(100),
    department: str(100),
    employmentType: str(30),
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
    dateOfJoining: { type: DataTypes.DATEONLY, allowNull: true },
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
    gender: str(20),
    bloodGroup: str(10),
    phone: str(20),
    alternatePhone: str(20),
    email: str(150),
    address: str(255),
    city: str(100),
    state: str(100),
    pincode: str(15),
    emergencyContactName: str(150),
    emergencyContactPhone: str(20),
    emergencyContactRelation: str(50),
    panNumber: str(20),
    aadhaarNumber: str(20),
    bankName: str(100),
    bankAccountNumber: str(40),
    bankIfsc: str(20),
    notes: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'StaffProfile', tableName: 'staff_profiles' },
)

// Every editable profile field (everything except keys and createdAt).
export const STAFF_PROFILE_FIELDS = [
  'employeeCode',
  'designation',
  'department',
  'employmentType',
  'status',
  'dateOfJoining',
  'dateOfBirth',
  'gender',
  'bloodGroup',
  'phone',
  'alternatePhone',
  'email',
  'address',
  'city',
  'state',
  'pincode',
  'emergencyContactName',
  'emergencyContactPhone',
  'emergencyContactRelation',
  'panNumber',
  'aadhaarNumber',
  'bankName',
  'bankAccountNumber',
  'bankIfsc',
  'notes',
] as const
