// Content of the System Guide module (GET /api/v1/system-guide). Every
// entry describes a feature that is actually built in this ERP — when a
// module changes, update its entry here so the guide stays accurate.
//
// Served from the backend (not bundled into the frontend) so an admin whose
// access the Super Admin has switched off can't read it at all.

export interface GuideTask {
  task: string
  steps: string[]
}

export interface GuideModule {
  id: string
  group: string
  title: string
  // An IconName from the frontend's Icon component.
  icon: string
  // Where to find it in the menu.
  where: string
  // Which roles can use it.
  who: string
  what: string
  why: string[]
  how: string[]
  tasks: GuideTask[]
  tips?: string[]
}

export interface GuideGroup {
  id: string
  title: string
  intro: string
}

export const GUIDE_GROUPS: GuideGroup[] = [
  {
    id: 'basics',
    title: 'Getting started',
    intro: 'How the ERP is organised: who logs in, what each person can see, and how to sign in.',
  },
  {
    id: 'super-admin',
    title: 'Super Admin modules',
    intro: 'Platform-level tools. Only the Super Admin sees these. They manage every firm on the platform.',
  },
  {
    id: 'clients',
    title: 'Customers & sales',
    intro: 'Everything about the people you build for, from the first enquiry to the finished project.',
  },
  {
    id: 'design',
    title: 'Design & resources',
    intro: 'Your design library, AI prompts, artists, material vendors and Vastu reference.',
  },
  {
    id: 'money',
    title: 'Money & accounts',
    intro: 'Money received from customers, money spent on sites and running the office, and staff expense claims.',
  },
  {
    id: 'operations',
    title: 'Day-to-day operations',
    intro: 'Documents, site visits and messages within the team.',
  },
  {
    id: 'people',
    title: 'Team & salary',
    intro: 'Staff and employee records, salaries, salary slips and what each staff member is allowed to do.',
  },
  {
    id: 'settings',
    title: 'Website, reports & settings',
    intro: 'Your public website, business reports, dropdown lists and firm settings.',
  },
  {
    id: 'portals',
    title: 'Staff & employee portals',
    intro: 'What staff and employees see when they log in, so you can explain it to them.',
  },
]

export const GUIDE_MODULES: GuideModule[] = [
  // ───────────────────────── Getting started ─────────────────────────
  {
    id: 'roles',
    group: 'basics',
    title: 'Users & roles',
    icon: 'users',
    where: 'Applies to the whole system',
    who: 'Everyone',
    what: 'The ERP has four kinds of login. Each one sees a different menu, with only the modules that role needs.',
    why: [
      'Keeps each firm’s data separate. A firm’s people only ever see their own firm.',
      'Gives each person only the screens they need, so nobody sees salary or money details by mistake.',
    ],
    how: [
      'Super Admin: runs the platform. Creates firms and their admin logins, assigns packages and sees platform-wide reports.',
      'Admin: the owner or manager of one firm. Has the full menu for that firm: customers, money, staff, salary, settings and more.',
      'Staff: team members of a firm. They see a smaller menu. The admin decides what each staff member can do on the Permission Matrix.',
      'Employee: sees only their own salary portal (salary slips and notes). Employees have no access to customers or other ERP data.',
      'A firm’s package (set by the Super Admin) decides which optional modules appear at all. A module that is not in the package is hidden for the admin and staff of that firm.',
    ],
    tasks: [
      {
        task: 'Decide who gets which login',
        steps: [
          'Super Admin creates the firm and its first admin login (Super Admin › Firms).',
          'The admin adds staff logins on Staff Details and employee logins on Employees.',
          'The admin sets what each staff member may do on the Permission Matrix.',
        ],
      },
    ],
  },
  {
    id: 'login',
    group: 'basics',
    title: 'Signing in & passwords',
    icon: 'shield',
    where: 'The Login page (/login)',
    who: 'Everyone',
    what: 'One login page for every role. The system detects the role from the account and opens the right dashboard.',
    why: ['One address to remember for the whole team.', 'Passwords are reset by a person, so no automated email is needed.'],
    how: [
      'Sign in with your username or email and your password. The eye icon shows or hides the password.',
      'After login you land on your own dashboard: Super Admin, Admin, Staff or the employee salary portal.',
      '“Forgot password?” explains who can reset it. Admins ask the Super Admin (Super Admin › Firms › Edit › Firm admin). Staff and employees ask their admin, who sets a new password from Staff Details or Employees.',
      'The ERP can be installed as an app on a phone or computer with the “Install” option in the menu.',
      '“Log out” is at the bottom of the side menu.',
    ],
    tasks: [
      {
        task: 'Reset an admin’s password (Super Admin)',
        steps: [
          'Open Super Admin › Firms and click Edit on the firm.',
          'In the “Firm admin” section, reset the password.',
          'Copy the new password and share it with the admin directly. It is shown only once.',
        ],
      },
      {
        task: 'Reset a staff member’s or employee’s password (Admin)',
        steps: [
          'Open Staff Details (or Employees) and click Edit on the person.',
          'Type a new password in the password field. Leave it blank to keep the current one.',
          'Save, then tell the person their new password.',
        ],
      },
    ],
  },
  {
    id: 'dashboards',
    group: 'basics',
    title: 'Dashboards',
    icon: 'home',
    where: 'The first menu item, Dashboard',
    who: 'Super Admin, Admin, Staff',
    what: 'The home screen after login: a quick summary and shortcut buttons to the most used modules.',
    why: ['See the state of the business at a glance.', 'Jump straight to the work you do most often.'],
    how: [
      'Admin dashboard: shows your firm card plus counts of customers, ongoing projects, leads and this month’s office expenses, with quick buttons to common modules.',
      'Staff dashboard: shortcuts to the modules that staff member is allowed to use (customers, site visits, design gallery, office expenses, my salary).',
      'Super Admin dashboard: shortcuts to Firms and Platform Reports.',
      'When a new enquiry arrives from the public website, a red banner appears at the top of every admin and staff page (for staff who can view leads). Click it to open the new leads.',
    ],
    tasks: [
      {
        task: 'Check what needs attention today',
        steps: [
          'Log in and look at the Dashboard numbers.',
          'If a red “new leads” banner is showing, click it to handle the enquiries.',
          'Use the quick buttons to go to Customers, Scheduling or other modules.',
        ],
      },
    ],
  },

  // ───────────────────────── Super Admin ─────────────────────────
  {
    id: 'firms',
    group: 'super-admin',
    title: 'Firms',
    icon: 'building',
    where: 'Super Admin › Firms',
    who: 'Super Admin only',
    what: 'Create and manage every firm (company) that uses the ERP, along with its first admin login, package, logo and website key.',
    why: [
      'Each firm gets its own separate space: its own customers, staff, money and website.',
      'Lets you set up a new client company in a minute and control what they can use.',
    ],
    how: [
      'Each firm has a name, brand color and logo. These show in that firm’s ERP and on its public website. With no logo, the firm’s initials are shown.',
      'Creating a firm also creates its first admin login. A temporary password is generated for you to pass on to the admin.',
      'Package: decides which optional modules the firm’s admin and staff can see. “Unrestricted” means every module is enabled.',
      'Website domain: for your reference only, it does not give access.',
      'Site API key: the key the firm’s public website uses to load its data. Without a key, the public site cannot show anything. Rotate makes a new key (the old one stops working); Revoke removes it.',
      'Firm admin: shows the firm’s admin and lets you reset their password.',
      'Delete removes the firm and all of its customers, staff, documents, payments and gallery items. This cannot be undone.',
    ],
    tasks: [
      {
        task: 'Add a new firm',
        steps: [
          'Open Super Admin › Firms.',
          'Enter the firm name and pick a brand color.',
          'Under “First admin login”, enter the admin’s name and a username or email.',
          'Click “Create firm”.',
          'Copy the temporary password shown and give it to the admin.',
        ],
      },
      {
        task: 'Change a firm’s package, logo or site key',
        steps: [
          'Click Edit on the firm.',
          'Upload a logo (it saves immediately), choose a package, or generate / rotate / revoke the site API key.',
          'Click “Save changes”.',
        ],
      },
    ],
    tips: ['Deleting a firm cannot be undone. Make sure you have the right firm before confirming.'],
  },
  {
    id: 'packages',
    group: 'super-admin',
    title: 'Packages',
    icon: 'layers',
    where: 'Super Admin › Packages',
    who: 'Super Admin only',
    what: 'Bundle optional modules into a plan (for example “Basic” or “Pro”), then assign one package to each firm.',
    why: [
      'Sell different plans to different firms.',
      'A firm only sees the modules it pays for. Everything else is hidden from its menu and blocked if someone types the address.',
    ],
    how: [
      'Optional modules that can be put in a package: Leads, Design Gallery, Artists, Material Vendors, AI Prompt Library, Vastu Shastra Rules, Payments & Accounting, Site Expenses, Documents, Scheduling, Website Content, Office Expenses, and Staff Details & Salary.',
      'Core modules are always available and are never part of a package: Dashboard, Customers, Staff Details, Permission Matrix, Reports and Firm Settings.',
      'One package can be marked as the Default. New firms get the default package automatically.',
      'You assign a package to a firm from Super Admin › Firms › Edit.',
    ],
    tasks: [
      {
        task: 'Create a package',
        steps: [
          'Open Super Admin › Packages and click “+ New Package”.',
          'Enter a name and an optional description.',
          'Tick the modules to include.',
          'Save. Then assign it to firms from Super Admin › Firms.',
        ],
      },
      {
        task: 'Delete a package',
        steps: [
          'Move any firms still on that package to another package first.',
          'Click Delete on the package and confirm.',
        ],
      },
    ],
  },
  {
    id: 'platform-reports',
    group: 'super-admin',
    title: 'Platform Reports',
    icon: 'bar-chart',
    where: 'Super Admin › Platform Reports',
    who: 'Super Admin only',
    what: 'Totals across the whole platform: number of firms, total customers, platform-wide revenue and total payments recorded, with a per-firm breakdown.',
    why: ['See how the whole platform is growing.', 'Compare firms side by side.'],
    how: ['Numbers are calculated live from every firm’s data.', 'The per-firm breakdown table lists each firm’s own figures.'],
    tasks: [
      {
        task: 'Review platform performance',
        steps: ['Open Super Admin › Platform Reports.', 'Read the totals at the top.', 'Scroll to “Per-firm breakdown” to compare firms.'],
      },
    ],
  },
  {
    id: 'system-guide',
    group: 'super-admin',
    title: 'System Guide & admin access',
    icon: 'book',
    where: 'System Guide (this page)',
    who: 'Super Admin; firm admins only when the Super Admin allows it',
    what: 'This guide. It explains every module of the ERP. The Super Admin decides, firm by firm, whether that firm’s admin can open it.',
    why: [
      'Train new admins without a call or meeting.',
      'Keep the guide private until you choose to share it with a firm.',
    ],
    how: [
      'The guide is always available to the Super Admin.',
      'For each firm there is an on/off switch under “Admin access” at the top of this page (visible to the Super Admin only).',
      'Switched off (the default): the firm’s admin does not see “System Guide” in the menu, and opening the address directly is blocked.',
      'Switched on: the firm’s admin sees “System Guide” in their menu and can read the full guide. They cannot change the access switch.',
      'Staff and employees never have access to the System Guide.',
    ],
    tasks: [
      {
        task: 'Give a firm’s admin access to the guide',
        steps: [
          'Open System Guide as Super Admin.',
          'In the “Admin access” panel, find the firm.',
          'Turn its switch on. It saves immediately.',
          'The admin sees the module after their next page refresh or login.',
        ],
      },
      {
        task: 'Take access away',
        steps: ['Turn the firm’s switch off. The admin loses the menu item and the page right away (after a refresh).'],
      },
    ],
  },

  // ───────────────────────── Customers & sales ─────────────────────────
  {
    id: 'leads',
    group: 'clients',
    title: 'Leads',
    icon: 'inbox',
    where: 'Admin › Leads (Staff › Leads, if allowed)',
    who: 'Admin; staff with the “View Leads” permission',
    what: 'An inbox of enquiries that visitors send through the Contact form on your public website.',
    why: ['No enquiry gets lost. Every website message lands here.', 'Track which enquiries you have called back and which became customers.'],
    how: [
      'When a visitor fills the Contact form on your website (name, phone, optional email and project details), a lead with status “New” is created.',
      'A red banner shows on admin and staff pages while there are new leads.',
      'Each lead has a status: New, Contacted, Converted or Closed. Change it from the dropdown on the lead.',
      'Filter the list by status using the buttons at the top.',
      '“Call” starts a phone call to the lead (on a phone). “Delete” removes the lead permanently.',
    ],
    tasks: [
      {
        task: 'Handle a new enquiry',
        steps: [
          'Click the red banner, or open Leads and choose the “New” filter.',
          'Read the message and click “Call” to phone them.',
          'Change the status to “Contacted”.',
          'If they become a customer, add them in Customers and set the lead to “Converted”. If not, set it to “Closed”.',
        ],
      },
    ],
  },
  {
    id: 'customers',
    group: 'clients',
    title: 'Customers',
    icon: 'users',
    where: 'Customers',
    who: 'Admin; staff (view / edit depends on permissions)',
    what: 'The heart of the ERP. One record per customer with their project details, agreement, documents, payments and site visits in one place.',
    why: [
      'All information about a project is on one screen, so anyone in the team can answer a customer’s question.',
      'Track the money owed by every customer automatically.',
    ],
    how: [
      'The list can be searched and filtered by year and status (Lead, Ongoing, Completed, On Hold).',
      'A customer record holds: name, phone, email, area, plot address, plot size, customer type (Construction, Interior, Renovation, Commercial), work basis (Supervision, Site Visit Only, 3D/2D Design Only, Commercial), material supply (With Material / Without Material), status, contract value, start date, expected completion date and notes.',
      '“With Material” means your firm supplies the materials. Only these customers get the Agreement tab and appear in Site Expenses.',
      'Open a customer to see its tabs: Overview, Agreement, Documents, Payments and Visits.',
      'Overview: contract value, amount paid and outstanding balance, the site location (paste a Google Maps link or use your current location; open in Maps or share on WhatsApp) and suggested artists who work in the customer’s area.',
      'Agreement (With Material customers): list the scope items section by section, then click “Print agreement”.',
      'Documents: upload files with a title and category.',
      'Payments: record each amount received with date, mode and milestone, and print a receipt.',
      'Visits: schedule site visits for this customer and mark them complete.',
      'Staff without the “View Payments” permission see amounts hidden.',
    ],
    tasks: [
      {
        task: 'Add a new customer',
        steps: [
          'Open Customers and click the add button.',
          'Fill in name, phone, area and plot details.',
          'Choose customer type, work basis and material supply.',
          'Enter the contract value, start date and expected completion date.',
          'Set the status (for example “Ongoing”) and save.',
        ],
      },
      {
        task: 'Record a payment from a customer',
        steps: [
          'Open the customer and go to the Payments tab.',
          'Enter amount, date, payment mode and milestone.',
          'Save. The paid and outstanding totals update straight away.',
          'Click the receipt option to print a receipt for the customer.',
        ],
      },
      {
        task: 'Prepare and print an agreement',
        steps: [
          'Make sure the customer is set to “With Material”.',
          'Open the Agreement tab and add scope items under each section.',
          'Click “Print agreement”.',
        ],
      },
      {
        task: 'Upload a document for a customer',
        steps: ['Open the customer and go to the Documents tab.', 'Enter a title, choose a category and pick the file.', 'Upload. It also appears in the Documents module.'],
      },
    ],
    tips: ['Keep the status up to date. Reports and the dashboard count customers by status.'],
  },

  // ───────────────────────── Design & resources ─────────────────────────
  {
    id: 'gallery',
    group: 'design',
    title: 'Design Gallery',
    icon: 'image',
    where: 'Admin › Design Gallery (Staff › Design Gallery)',
    who: 'Admin; staff with the “Manage Gallery” permission can add images',
    what: 'A library of your 3D exteriors, 2D floor plans and interior designs, tagged so they are easy to find. Selected images also appear on your public website portfolio.',
    why: [
      'Quickly show customers designs similar to what they want.',
      'Build your website portfolio without any technical work.',
    ],
    how: [
      'Each image is tagged with details such as 2D/3D, BHK, plot type, structure type, usage, floors, built-up area and interior/exterior.',
      'Filter the gallery by any tag to find matching designs.',
      'Switch on “Show on public website portfolio” for an image to show it on your website.',
      '“Generate with AI” opens the AI Prompt Library to create new designs.',
    ],
    tasks: [
      {
        task: 'Add a design image',
        steps: [
          'Open Design Gallery and click “Add Image”.',
          'Choose the image file.',
          'Fill in the tags (BHK, floors, usage and so on).',
          'Turn on “Show on public website portfolio” if customers should see it on your website.',
          'Save.',
        ],
      },
    ],
  },
  {
    id: 'prompt-library',
    group: 'design',
    title: 'AI Prompt Library',
    icon: 'sparkles',
    where: 'Admin › AI Prompt Library',
    who: 'Admin',
    what: 'Builds ready-to-use text prompts for AI image tools from simple choices, and keeps your best prompts saved for reuse.',
    why: ['Create concept designs quickly with AI tools, without having to write prompts yourself.', 'Reuse prompts that gave good results.'],
    how: [
      'Prompt builder: choose BHK, plot, structure, usage, style and lighting. The prompt text is written for you.',
      'Copy the prompt or open it in your AI tool, generate the image there, then use “Save to gallery” to add the result to the Design Gallery.',
      'Saved Prompts: your stored prompts. Mark favourites and filter by 3D or 2D.',
      '“+ Add Prompt” saves your own prompt with a title, the prompt text, the AI tool it is for, and its type (3D/2D).',
    ],
    tasks: [
      {
        task: 'Generate a design with AI',
        steps: [
          'Open AI Prompt Library.',
          'Pick the options in the prompt builder.',
          'Copy the prompt and paste it into your AI image tool.',
          'Download the result and use “Save to gallery” to store it in the Design Gallery.',
        ],
      },
      {
        task: 'Save a prompt you like',
        steps: ['Click “+ Add Prompt”.', 'Enter a title, the prompt text, the AI tool and the type.', 'Save. Star it to mark it as a favourite.'],
      },
    ],
  },
  {
    id: 'artists',
    group: 'design',
    title: 'Artists',
    icon: 'palette',
    where: 'Admin › Artists',
    who: 'Admin',
    what: 'A directory of the artists and skilled workers you work with, with the areas they cover and their ratings.',
    why: [
      'Find the right person for a site quickly.',
      'Customers’ Overview tab suggests artists who cover that customer’s area.',
    ],
    how: [
      'Each artist has a name, mobile number, years of experience, expertise, address and the areas they cover.',
      'Give a star rating for the work they did on each project. Their average rating helps you choose next time.',
    ],
    tasks: [
      {
        task: 'Register an artist',
        steps: ['Open Artists and click the add button.', 'Enter name, mobile, experience, expertise, address and areas covered.', 'Save.'],
      },
      {
        task: 'Rate an artist',
        steps: ['Click the rating option on the artist.', 'Optionally choose the project, give a star rating and write a short review.', 'Click “Submit Rating”.'],
      },
    ],
  },
  {
    id: 'vendors',
    group: 'design',
    title: 'Material Vendors',
    icon: 'package',
    where: 'Admin › Material Vendors',
    who: 'Admin',
    what: 'A directory of material suppliers, the materials they sell and their prices, with ratings.',
    why: ['Compare suppliers and prices in one place.', 'Remember which vendors were reliable.'],
    how: [
      'Each vendor has contact details, categories, and a list of materials.',
      'For each material: name (chosen from the material catalog), price, unit, quality and supply type.',
      'Rate vendors after working with them.',
    ],
    tasks: [
      {
        task: 'Add a vendor with their materials',
        steps: [
          'Open Material Vendors and click the add button.',
          'Enter the vendor details and categories.',
          'Add each material with price, unit, quality and supply type.',
          'Save.',
        ],
      },
    ],
  },
  {
    id: 'vastu',
    group: 'design',
    title: 'Vastu Shastra Rules',
    icon: 'compass',
    where: 'Admin › Vastu Shastra Rules (Staff, if allowed)',
    who: 'Admin; staff with the “View Vastu Shastra” permission',
    what: 'A reference you can walk customers through: tutorial videos, reference diagrams and topics on Vastu principles.',
    why: ['Answer customers’ Vastu questions confidently during design discussions.'],
    how: [
      '“Watch & Learn” has tutorial videos (play here or watch on YouTube).',
      '“Reference Diagrams” open full-size when clicked, and you can zoom in.',
      '“Topics” explains the main rules.',
      'Use Vastu as guidance alongside sound structural engineering and local building codes, never in place of them.',
    ],
    tasks: [
      {
        task: 'Show a customer a Vastu diagram',
        steps: ['Open Vastu Shastra Rules.', 'Click a diagram under “Reference Diagrams”.', 'Zoom in to explain the detail.'],
      },
    ],
  },

  // ───────────────────────── Money ─────────────────────────
  {
    id: 'payments',
    group: 'money',
    title: 'Payments & Accounting',
    icon: 'credit-card',
    where: 'Admin › Payments & Accounting',
    who: 'Admin',
    what: 'All money received from customers across every project, with revenue totals and outstanding amounts.',
    why: ['Know exactly how much has come in and how much is still to be collected.', 'Reprint any receipt later.'],
    how: [
      'Payments are recorded from each customer’s Payments tab. This page lists them all together.',
      'Shows revenue received for the selected year filter and for all time, the total contract value and the outstanding balance.',
      'Search by receipt number, customer or payment mode. A payment can be deleted here (this also removes its receipt).',
      'Each payment can show its receipt for printing.',
    ],
    tasks: [
      {
        task: 'Check outstanding amounts',
        steps: ['Open Payments & Accounting.', 'Read the revenue, contract value and outstanding totals at the top.', 'Use the filters to look at a particular period.'],
      },
      {
        task: 'Record a new payment',
        steps: ['Go to Customers, open the customer, and use the Payments tab.'],
      },
    ],
  },
  {
    id: 'expenses',
    group: 'money',
    title: 'Site Expenses',
    icon: 'wallet',
    where: 'Admin › Site Expenses',
    who: 'Admin',
    what: 'Material, labour and site costs spent on each customer’s project. This is separate from Payments, which tracks money received.',
    why: ['See the real profit or loss of every project.', 'Know where site money is going, by category.'],
    how: [
      'Only “With Material” customers appear in the customer list here.',
      'Pick a customer, then add expenses with a category (choose a suggestion or type a new one), amount, date and optional notes.',
      'Report: totals for a period (Week, Month, Quarter, 6 Month, Year) for all customers, with an expense breakdown by category.',
      '“Profit / loss by project” compares each project’s contract value against everything spent on it.',
    ],
    tasks: [
      {
        task: 'Add a site expense',
        steps: [
          'Open Site Expenses and click the customer in the list.',
          'Click “+ Add Expense”.',
          'Choose or type a category (for example Cement or Labour), then enter amount and date.',
          'Save.',
        ],
      },
      {
        task: 'Check a project’s profit',
        steps: ['Scroll to “Profit / loss by project”.', 'Find the customer and compare contract value, expenses and profit / loss.'],
      },
    ],
  },
  {
    id: 'office-expenses',
    group: 'money',
    title: 'Office Expenses',
    icon: 'receipt',
    where: 'Admin › Office Expenses (Staff, if allowed)',
    who: 'Admin; staff with the “Manage Office Expenses” permission',
    what: 'Day-to-day office running costs such as rent, electricity, stationery and travel.',
    why: ['Track overheads that do not belong to any one project.', 'See monthly office spending at a glance.'],
    how: [
      'Each entry has a category, amount, date and how it was paid.',
      'Shows today’s and this month’s totals, plus a breakdown by category (click a category for details).',
    ],
    tasks: [
      {
        task: 'Record an office expense',
        steps: ['Open Office Expenses and click “Add”.', 'Enter category, amount, date and how it was paid.', 'Save.'],
      },
    ],
  },

  {
    id: 'reimbursements',
    group: 'money',
    title: 'Reimbursements',
    icon: 'refund',
    where: 'Admin › Reimbursements; Staff › Reimbursements',
    who: 'Admin; every staff member (their own requests only)',
    what: 'Staff claim back money they spent for the firm, with the receipt as proof. The admin reviews each claim, approves or rejects it, and records when it is paid.',
    why: [
      'No more paper bills and forgotten claims. Every claim, receipt and decision is in one place.',
      'Staff can see the status of their claims at any time.',
      'The admin knows exactly how much is owed to staff and where the money goes.',
    ],
    how: [
      'A request has an expense title, category, amount, expense date, description and a receipt / bill (JPG, JPEG, PNG or PDF, up to 15 MB). The receipt is required.',
      'Status flow: Pending → Approved → Paid. The admin can also reject a Pending or Approved request, giving a reason. A rejected request can be approved later. Paid is final.',
      'Staff see only their own requests. They can edit or delete a request while it is Pending.',
      'The admin sees every request and can file one on behalf of a staff member, edit any request that is not Paid, delete requests and add comments. Comments, the rejection reason and every status change appear in the request’s history, which the staff member can see too.',
      'Filters: status, staff member, category, expense date range and search.',
      'Reports tab (admin): total claimed, paid, approved-but-unpaid, pending and rejected amounts, with breakdowns by staff member, category and month. Export to CSV or print.',
      'Categories can be extended with “+ Add new option…” (see Dropdown Options).',
    ],
    tasks: [
      {
        task: 'Submit a reimbursement request (staff)',
        steps: [
          'Open Reimbursements and click “+ New Request”.',
          'Enter the expense title, choose a category, and enter the amount and expense date.',
          'Add a short description and attach the receipt or bill.',
          'Click “Submit request”. It appears as Pending.',
        ],
      },
      {
        task: 'Review a request (admin)',
        steps: [
          'Open Reimbursements and click the “Pending” filter.',
          'Click a request to see its details and receipt.',
          'Click “Approve” (with an optional comment), or “Reject” and type the reason.',
        ],
      },
      {
        task: 'Record the payment (admin)',
        steps: ['Open an Approved request and click “Mark as Paid”.', 'Enter the paid date, payment mode and an optional reference (UTR / cheque no.).', 'Confirm. The staff member sees it as Paid.'],
      },
      {
        task: 'File a request for a staff member (admin)',
        steps: ['Click “+ New Request”.', 'Choose the staff member, fill in the expense details and attach the receipt.', 'Submit. The history shows it was filed by the admin on their behalf.'],
      },
      {
        task: 'See the reimbursement report (admin)',
        steps: ['Open the “Reports” tab.', 'Set filters such as date range or staff member.', 'Read the totals and breakdowns, then use “Export CSV” or “Print report” if needed.'],
      },
    ],
  },

  // ───────────────────────── Operations ─────────────────────────
  {
    id: 'documents',
    group: 'operations',
    title: 'Documents',
    icon: 'file-text',
    where: 'Admin › Documents',
    who: 'Admin; staff with “Upload Documents” can upload on customers',
    what: 'All files for every customer in one list: 3D/2D layouts, permission paperwork, progress reports and receipts.',
    why: ['Find any file without remembering which customer it belongs to.'],
    how: [
      'New documents are uploaded from a customer’s own Documents tab.',
      'This page lists every document, with a category filter.',
      'Documents can be opened or deleted from here.',
    ],
    tasks: [
      {
        task: 'Find a document',
        steps: ['Open Documents.', 'Choose a category in the filter.', 'Open the file you need.'],
      },
    ],
  },
  {
    id: 'scheduling',
    group: 'operations',
    title: 'Scheduling & Site Visits',
    icon: 'calendar',
    where: 'Admin › Scheduling (Staff › Site Visits, if allowed)',
    who: 'Admin; staff with the “View Scheduling” permission',
    what: 'A calendar of site visits and meetings with customers.',
    why: ['Never miss a site visit.', 'Keep a history of what happened at each visit.'],
    how: [
      'The calendar shows visits by date. Sundays are tinted.',
      'Click a date to see its visits, or use “View today’s meetings”. You can also jump to any date.',
      '“+ Schedule Visit” books a visit with customer, date, type and notes.',
      'Opening a visit shows the customer’s visit history and the visit’s status (Scheduled, Completed or Cancelled). You can change the date, type and status, add a visit note and site photos, record a payment received on that visit, or delete the visit.',
    ],
    tasks: [
      {
        task: 'Schedule a site visit',
        steps: ['Open Scheduling.', 'Click “+ Schedule Visit”.', 'Choose the customer, date and visit type, add notes, and save.'],
      },
      {
        task: 'Complete a visit',
        steps: [
          'Click the visit on the calendar.',
          'Add a note and any site photos.',
          'If a payment was collected, enter it.',
          'Set the status to Completed and save.',
        ],
      },
    ],
  },
  {
    id: 'notes',
    group: 'operations',
    title: 'Notes',
    icon: 'message',
    where: 'Admin › Notes (Staff › Notes, if allowed)',
    who: 'Admin; staff with “View Notes”; employees from their salary portal',
    what: 'Short messages between the admin and the team.',
    why: ['Share instructions with everyone at once.', 'Let staff and employees send a quick message to the admin.'],
    how: [
      'The admin can send a note to everyone, to all staff, or to all employees.',
      'Staff and employees can send notes to the admin if they are allowed to.',
      'Notes can be marked as read and deleted.',
      'The admin can turn note-sending on or off for everyone at once, per staff member (Permission Matrix), or per employee (Employees).',
    ],
    tasks: [
      {
        task: 'Send a note to the team',
        steps: ['Open Notes.', 'Choose who it is for (everyone, all staff or all employees).', 'Write the note and send.'],
      },
      {
        task: 'Stop a staff member from seeing notes',
        steps: ['Open Permission Matrix.', 'Turn off “View Notes” for that staff member.'],
      },
    ],
  },

  // ───────────────────────── Team & salary ─────────────────────────
  {
    id: 'staff-details',
    group: 'people',
    title: 'Staff Details',
    icon: 'id-card',
    where: 'Admin › Staff Details',
    who: 'Admin',
    what: 'Add and manage staff logins, with each person’s personal, contact, job and bank details.',
    why: ['Keep complete records of your team in one place.', 'Create the logins staff use to work in the ERP.'],
    how: [
      'Each staff member has a login (username and password) plus job details, personal details, contact details, emergency contact and ID & bank details.',
      'The list shows status (Active / On leave), and the monthly net payroll of active staff.',
      'Search by name, code, designation, department or phone.',
      'What a staff member can do in the ERP is set separately on the Permission Matrix.',
      'Their salary is managed from Salary & Payslips.',
    ],
    tasks: [
      {
        task: 'Add a staff member',
        steps: [
          'Open Staff Details and click “+ Add”.',
          'Enter full name, login username and password.',
          'Fill in job, personal, contact and bank details.',
          'Save. Then set their permissions on the Permission Matrix.',
        ],
      },
    ],
  },
  {
    id: 'employees',
    group: 'people',
    title: 'Employees',
    icon: 'briefcase',
    where: 'Admin › Employees',
    who: 'Admin',
    what: 'Records of employees (for example site workers) whose login opens only their own salary portal.',
    why: ['Employees can see and print their own salary slips without access to any business data.'],
    how: [
      'Same details as staff: login, job, personal, contact, emergency contact, and ID & bank details.',
      'An employee login opens only their salary slips (view, print, download) and notes.',
      'Choose whether each employee can send notes to the admin.',
    ],
    tasks: [
      {
        task: 'Add an employee',
        steps: ['Open Employees and click “+ Add”.', 'Enter full name, login username and password.', 'Fill in the other details and save.', 'Share the username and password with the employee.'],
      },
    ],
  },
  {
    id: 'salary',
    group: 'people',
    title: 'Salary & Payslips',
    icon: 'banknote',
    where: 'Admin › Salary & Payslips',
    who: 'Admin only',
    what: 'Set the salary of each employee and staff member, generate monthly salary slips, and download them as PDF.',
    why: ['Prepare everyone’s payslips in a few clicks every month.', 'Each person sees only their own slips.'],
    how: [
      '“Salary structure” tab: set each person’s basic salary, allowances and deductions. The net salary is calculated for you. A changed salary applies to new slips only; slips already generated keep their amounts.',
      '“Generate slips”: creates slips for a month for everyone with a salary set. Anyone who already has a slip for that month is skipped, never overwritten.',
      '“+ New slip”: create or edit a single slip (month, basic salary, working days, paid days, status, payment date, payment mode, remarks).',
      'Slip status: Draft slips are visible to the admin only. Issued and Paid slips appear in the person’s own salary portal.',
      'Filter by employees or staff, by month, or search. View or download any slip as PDF.',
    ],
    tasks: [
      {
        task: 'Pay the monthly salaries',
        steps: [
          'First time only: open the “Salary structure” tab and set each person’s salary.',
          'Click “Generate slips” and choose the month.',
          'Review the slips, then edit each one to set the status to Issued or Paid, with payment date and mode.',
          'Staff and employees can now see their slips in My Salary.',
        ],
      },
    ],
  },
  {
    id: 'permissions',
    group: 'people',
    title: 'Permission Matrix',
    icon: 'shield',
    where: 'Admin › Permission Matrix',
    who: 'Admin',
    what: 'A table of switches deciding what each staff member can see and do.',
    why: ['Give each staff member exactly the access their job needs.', 'Protect sensitive information such as payments.'],
    how: [
      'One row per staff member, one switch per permission. Changes save instantly.',
      'Permissions: View Customers, Edit Customers, View Payments, Edit Payments, Upload Documents, Manage Gallery, View Leads, View Scheduling, View Vastu Shastra, Manage Office Expenses, View Notes, Send Notes and Add Dropdown Options.',
      'A module also has to be in the firm’s package. Turning a permission on does not show a module the package does not include.',
    ],
    tasks: [
      {
        task: 'Let a staff member see payments',
        steps: ['Open Permission Matrix.', 'Find the staff member.', 'Turn on “View Payments” (and “Edit Payments” if they should record payments).'],
      },
    ],
  },

  // ───────────────────────── Website, reports & settings ─────────────────────────
  {
    id: 'website',
    group: 'settings',
    title: 'Website Content & public portfolio',
    icon: 'globe',
    where: 'Admin › Website Content',
    who: 'Admin',
    what: 'Edit your firm’s public website without any coding. Changes go live straight away.',
    why: ['Keep your website up to date yourself.', 'Get enquiries straight into Leads.'],
    how: [
      'Sections you can edit: hero (tagline, browser tab title, headline, background image), about, services, stats, why choose us, testimonials, contact details and social links.',
      'The public website shows these sections, plus a design portfolio of the gallery images marked “Show on public website portfolio”, with search and filters (2D/3D, view, usage, BHK, floors, built-up area).',
      'Visitors can send an enquiry through the Contact form. It arrives in Leads.',
      'The public website needs a site API key, set by the Super Admin in Firms.',
    ],
    tasks: [
      {
        task: 'Update your website',
        steps: ['Open Website Content.', 'Edit the section you want to change.', 'Save. The live website updates immediately.'],
      },
    ],
  },
  {
    id: 'reports',
    group: 'settings',
    title: 'Reports',
    icon: 'bar-chart',
    where: 'Admin › Reports',
    who: 'Admin',
    what: 'Business reports for your firm.',
    why: ['See how your business is growing year by year.', 'Know which areas and types of work bring the most business.'],
    how: [
      'Totals: customers, revenue, ongoing projects and years active.',
      'Yearly new customers and revenue.',
      'Breakdowns by area, by status and by work basis.',
    ],
    tasks: [{ task: 'Review the year', steps: ['Open Reports.', 'Read the yearly figures and the breakdown charts.'] }],
  },
  {
    id: 'dropdown-options',
    group: 'settings',
    title: 'Dropdown Options',
    icon: 'list',
    where: 'Admin › Dropdown Options, and “+ Add new option…” inside dropdowns',
    who: 'Admin; staff with the “Add Dropdown Options” permission can add',
    what: 'Add your own values to the ERP’s dropdown lists when the value you need is not there.',
    why: ['Fit the ERP to the way your firm works, for example a new payment mode or document category.'],
    how: [
      'Lists that accept custom values include: payment mode, document category, visit type, material quality, material supply type, agreement section, employment type, gender, blood group, reimbursement category, and the gallery tags (BHK, plot type, structure type, usage, floors, built-up area, interior/exterior).',
      'Inside a supported dropdown, choose “+ Add new option…”, type the value and save. It is selected straight away and offered to everyone in the firm from then on.',
      'The Dropdown Options page lists all custom values by list. The admin can add or remove them there.',
      'Removing a value only stops it being offered. Records that already use it keep their value.',
      'Staff can add values only if the admin turns on “Add Dropdown Options” for them (it is off by default). Only the admin can remove values.',
    ],
    tasks: [
      {
        task: 'Add a new payment mode',
        steps: ['Open a payment form and open the payment mode dropdown.', 'Choose “+ Add new option…”.', 'Type the new mode (for example “Debit Card”) and save.'],
      },
      {
        task: 'Remove a custom value',
        steps: ['Open Dropdown Options.', 'Find the value under its list.', 'Click Remove and confirm.'],
      },
    ],
  },
  {
    id: 'firm-settings',
    group: 'settings',
    title: 'Firm Settings',
    icon: 'settings',
    where: 'Admin › Firm Settings',
    who: 'Admin',
    what: 'Your firm’s profile and your own password.',
    why: ['Your name, logo and details appear across the ERP, on receipts, agreements and on your website.'],
    how: [
      'Firm profile: name, logo, brand color, phone, email, address and GSTIN.',
      'Change your own login password.',
    ],
    tasks: [
      { task: 'Update firm details', steps: ['Open Firm Settings.', 'Change the details or upload a new logo.', 'Save.'] },
      { task: 'Change your password', steps: ['Open Firm Settings and go to “Reset password”.', 'Enter the new password twice and save.'] },
    ],
  },

  // ───────────────────────── Portals ─────────────────────────
  {
    id: 'staff-portal',
    group: 'portals',
    title: 'Staff portal',
    icon: 'user-check',
    where: 'What staff see after login',
    who: 'Staff',
    what: 'A smaller menu with only the modules the admin allows.',
    why: ['Staff can do their daily work without seeing what they shouldn’t.'],
    how: [
      'Possible menu items: Dashboard, Leads, Customers, Site Visits, Design Gallery, Vastu Shastra Rules, Office Expenses, Reimbursements, My Salary and Notes.',
      'Each item shows only if the firm’s package includes it and the staff member has the matching permission.',
      'Amounts are hidden from staff who do not have “View Payments”.',
    ],
    tasks: [
      {
        task: 'Check what a staff member can see',
        steps: ['Open Permission Matrix and look at their row.', 'Turn switches on or off as needed.'],
      },
    ],
  },
  {
    id: 'my-salary',
    group: 'portals',
    title: 'My Salary (staff & employee salary portal)',
    icon: 'banknote',
    where: 'Staff › My Salary; employees land here after login',
    who: 'Staff and employees (their own slips only)',
    what: 'Each person’s own salary details and salary slips.',
    why: ['People get their payslips themselves, any time, without asking the office.'],
    how: [
      'Shows monthly gross, monthly net salary, the latest slip and the net received this year, with the earnings and deductions breakdown.',
      'Lists all Issued and Paid salary slips (Draft slips stay hidden). Search by month or slip number.',
      '“View / Print” opens a slip for printing; “Download PDF” saves it.',
      'To correct any details, the person contacts the admin.',
      'Employees can also read and send notes from their portal, if allowed.',
    ],
    tasks: [
      {
        task: 'Print a salary slip (staff or employee)',
        steps: ['Log in and open My Salary.', 'Find the month in “Salary slips”.', 'Click “View / Print” or “Download PDF”.'],
      },
    ],
  },
]
