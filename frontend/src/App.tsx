import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { FirmProvider } from './context/FirmContext'
import { erpRoutesAvailable, isRealErpDeployment } from './lib/hosting'
import AdminDashboard from './pages/AdminDashboard'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'
import Documents from './pages/Documents'
import Expenses from './pages/Expenses'
import FirmSettings from './pages/FirmSettings'
import Gallery from './pages/Gallery'
import Artists from './pages/Artists'
import Vendors from './pages/Vendors'
import Leads from './pages/Leads'
import Login from './pages/Login'
import OfficeExpenses from './pages/OfficeExpenses'
import Payments from './pages/Payments'
import PermissionMatrix from './pages/PermissionMatrix'
import PlatformReports from './pages/PlatformReports'
import Portfolio from './pages/Portfolio'
import PromptLibrary from './pages/PromptLibrary'
import Reports from './pages/Reports'
import Scheduling from './pages/Scheduling'
import StaffDashboard from './pages/StaffDashboard'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import SuperAdminFirms from './pages/SuperAdminFirms'
import Packages from './pages/Packages'
import VastuShastra from './pages/VastuShastra'
import WebsiteContent from './pages/WebsiteContent'
import StaffDetails from './pages/StaffDetails'
import Employees from './pages/Employees'
import Notes from './pages/Notes'
import DropdownOptions from './pages/DropdownOptions'
import SystemGuide from './pages/SystemGuide'
import Reimbursements from './pages/Reimbursements'
import Salary from './pages/Salary'
import MySalary from './pages/MySalary'
import ProtectedRoute from './routes/ProtectedRoute'

function App() {
  // One build is deployed to every domain this app runs on. In a real
  // production deployment, erp.techyogi.in shows login+dashboards (with "/"
  // redirecting to "/login"), while every other domain shows only the
  // public Portfolio page — none of the login/dashboard routes are even
  // registered there. In dev (`npm run dev`), both signals stay "on" no
  // matter the hostname, so "/" shows Portfolio AND every ERP route still
  // works, exactly as before this split existed.
  const erpAvailable = erpRoutesAvailable()
  const erpIsRoot = isRealErpDeployment()

  return (
    <AuthProvider>
      <FirmProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={erpIsRoot ? <Navigate to="/login" replace /> : <Portfolio />} />
            <Route path="/portfolio" element={<Portfolio />} />

            {erpAvailable && (
              <>
                <Route path="/login" element={<Login />} />

                {/* Super Admin */}
                <Route path="/super-admin" element={<ProtectedRoute allow={['super_admin']}><SuperAdminDashboard /></ProtectedRoute>} />
                <Route path="/super-admin/firms" element={<ProtectedRoute allow={['super_admin']}><SuperAdminFirms /></ProtectedRoute>} />
                <Route path="/super-admin/packages" element={<ProtectedRoute allow={['super_admin']}><Packages /></ProtectedRoute>} />
                <Route path="/super-admin/reports" element={<ProtectedRoute allow={['super_admin']}><PlatformReports /></ProtectedRoute>} />
                <Route path="/super-admin/system-guide" element={<ProtectedRoute allow={['super_admin']}><SystemGuide /></ProtectedRoute>} />

                {/* Admin */}
                <Route path="/admin" element={<ProtectedRoute allow={['admin']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/leads" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="leads" staffPermissionKey="viewLeads"><Leads /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute allow={['admin']}><FirmSettings /></ProtectedRoute>} />
                <Route path="/admin/gallery" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="gallery"><Gallery /></ProtectedRoute>} />
                <Route path="/admin/artists" element={<ProtectedRoute allow={['admin']} featureKey="artists"><Artists /></ProtectedRoute>} />
                <Route path="/admin/vendors" element={<ProtectedRoute allow={['admin']} featureKey="vendors"><Vendors /></ProtectedRoute>} />
                <Route path="/admin/prompt-library" element={<ProtectedRoute allow={['admin']} featureKey="promptLibrary"><PromptLibrary /></ProtectedRoute>} />
                <Route path="/admin/payments" element={<ProtectedRoute allow={['admin']} featureKey="payments"><Payments /></ProtectedRoute>} />
                <Route path="/admin/expenses" element={<ProtectedRoute allow={['admin']} featureKey="expenses"><Expenses /></ProtectedRoute>} />
                <Route path="/admin/office-expenses" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="officeExpenses" staffPermissionKey="manageOfficeExpenses"><OfficeExpenses /></ProtectedRoute>} />
                <Route path="/admin/documents" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="documents"><Documents /></ProtectedRoute>} />
                <Route path="/admin/scheduling" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="scheduling" staffPermissionKey="viewScheduling"><Scheduling /></ProtectedRoute>} />
                <Route path="/admin/website" element={<ProtectedRoute allow={['admin']} featureKey="websiteContent"><WebsiteContent /></ProtectedRoute>} />
                {/* The old Staff page was merged into Staff Details; keep old links working. */}
                <Route path="/admin/staff" element={<Navigate to="/admin/staff-details" replace />} />
                <Route path="/admin/permissions" element={<ProtectedRoute allow={['admin']}><PermissionMatrix /></ProtectedRoute>} />
                <Route path="/admin/vastu-shastra" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="vastuShastra" staffPermissionKey="viewVastuShastra"><VastuShastra /></ProtectedRoute>} />
                <Route path="/admin/reports" element={<ProtectedRoute allow={['admin']}><Reports /></ProtectedRoute>} />
                <Route path="/admin/staff-details" element={<ProtectedRoute allow={['admin']}><StaffDetails /></ProtectedRoute>} />
                <Route path="/admin/employees" element={<ProtectedRoute allow={['admin']} featureKey="staffSalary"><Employees /></ProtectedRoute>} />
                <Route path="/admin/notes" element={<ProtectedRoute allow={['admin']}><Notes /></ProtectedRoute>} />
                <Route path="/admin/dropdown-options" element={<ProtectedRoute allow={['admin']}><DropdownOptions /></ProtectedRoute>} />
                <Route path="/admin/system-guide" element={<ProtectedRoute allow={['admin']} firmFlag="systemGuideEnabled"><SystemGuide /></ProtectedRoute>} />
                <Route path="/admin/reimbursements" element={<ProtectedRoute allow={['admin']}><Reimbursements /></ProtectedRoute>} />
                <Route path="/staff/reimbursements" element={<ProtectedRoute allow={['staff']}><Reimbursements /></ProtectedRoute>} />
                <Route path="/admin/salary" element={<ProtectedRoute allow={['admin']} featureKey="staffSalary"><Salary /></ProtectedRoute>} />

                {/* Shared (role-aware inside the page) */}
                <Route path="/customers" element={<ProtectedRoute allow={['admin', 'staff']}><Customers /></ProtectedRoute>} />
                <Route path="/customers/:id" element={<ProtectedRoute allow={['admin', 'staff']}><CustomerDetail /></ProtectedRoute>} />

                {/* Staff */}
                <Route path="/staff" element={<ProtectedRoute allow={['staff']}><StaffDashboard /></ProtectedRoute>} />
                <Route path="/staff/leads" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="leads" staffPermissionKey="viewLeads"><Leads /></ProtectedRoute>} />
                <Route path="/staff/scheduling" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="scheduling" staffPermissionKey="viewScheduling"><Scheduling /></ProtectedRoute>} />
                <Route path="/staff/gallery" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="gallery"><Gallery /></ProtectedRoute>} />
                <Route path="/staff/vastu-shastra" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="vastuShastra" staffPermissionKey="viewVastuShastra"><VastuShastra /></ProtectedRoute>} />
                <Route path="/staff/office-expenses" element={<ProtectedRoute allow={['admin', 'staff']} featureKey="officeExpenses" staffPermissionKey="manageOfficeExpenses"><OfficeExpenses /></ProtectedRoute>} />
                <Route path="/employee" element={<ProtectedRoute allow={['employee']} featureKey="staffSalary"><MySalary /></ProtectedRoute>} />
                <Route path="/staff/my-salary" element={<ProtectedRoute allow={['staff']} featureKey="staffSalary"><MySalary /></ProtectedRoute>} />
                <Route path="/staff/notes" element={<ProtectedRoute allow={['staff']} staffPermissionKey="viewNotes"><Notes /></ProtectedRoute>} />
              </>
            )}

            <Route path="*" element={<Navigate to={erpIsRoot ? '/login' : '/'} replace />} />
          </Routes>
        </BrowserRouter>
      </FirmProvider>
    </AuthProvider>
  )
}

export default App
