import { DataTypes, type Model } from 'sequelize'

// Shared helpers for the salary models: itemised { name, amount } lists are
// stored as JSON text (works the same on MySQL and MariaDB), and DECIMAL
// columns come back from mysql2 as strings, so they're coerced to numbers.
export interface SalaryLine {
  name: string
  amount: number
}

export function salaryLinesColumn<M extends Model>(field: string) {
  return {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: M): SalaryLine[] {
      const raw: unknown = this.getDataValue(field as never)
      if (!raw) return []
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
        return Array.isArray(parsed) ? parsed : []
      } catch {
        return []
      }
    },
    set(this: M, value: SalaryLine[] | null) {
      this.setDataValue(field as never, JSON.stringify(value ?? []) as never)
    },
  }
}

export function moneyColumn<M extends Model>(field: string, dbField?: string) {
  return {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0,
    ...(dbField ? { field: dbField } : {}),
    get(this: M): number {
      const raw: unknown = this.getDataValue(field as never)
      return raw === null || raw === undefined ? 0 : Number(raw)
    },
  }
}

export const sumLines = (lines: SalaryLine[]) => lines.reduce((s, l) => s + (Number(l.amount) || 0), 0)
