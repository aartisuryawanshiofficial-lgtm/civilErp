import { PeopleDirectory } from './StaffDetails'

// Admin > Employees: employee details and logins. An employee's login opens
// only their own salary portal (pages/MySalary.tsx). Their salary and slips
// are managed on Salary & Payslips.
export default function Employees() {
  return <PeopleDirectory kind="employee" />
}
