import {
  BarChart3,
  Building2,
  History,
  HelpCircle,
  Images,
  LayoutDashboard,
  MapPinned,
  MessagesSquare,
  Package,
  ReceiptText,
  Route,
  Star,
  Wallet,
} from 'lucide-react'

/**
 * Single source of admin navigation. The sidebar renders it (filtered by
 * role), the header reads the current page title from it, and the route table
 * in App.jsx mirrors it.
 *
 * `roles` is the navigation-level allow-list. The route guards in App.jsx and
 * Firestore rules remain the authoritative checks — navigation filtering only
 * prevents dead links for staff/testers.
 */
export const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'staff', 'tester'] },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { to: '/admin/packages', label: 'Packages', icon: Package, roles: ['admin', 'tester'] },
      { to: '/admin/destinations', label: 'Destinations', icon: MapPinned, roles: ['admin', 'tester'] },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/trips', label: 'Trips', icon: Route, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/expenses', label: 'Expenses', icon: Wallet, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/bills', label: 'Bills', icon: ReceiptText, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/enquiries', label: 'Enquiries', icon: MessagesSquare, roles: ['admin', 'staff', 'tester'] },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/gallery', label: 'Gallery', icon: Images, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/reviews', label: 'Reviews', icon: Star, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/happy-clients', label: 'Happy Clients', icon: Star, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/route-destinations', label: 'Route Stops', icon: Route, roles: ['admin', 'staff', 'tester'] },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/admin/reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'staff', 'tester'] },
      { to: '/admin/trip-history', label: 'Trip History', icon: History, roles: ['admin', 'staff', 'tester'] },
    ],
  },
  {
    label: 'Settings',
    items: [
      { to: '/admin/company', label: 'Company', icon: Building2, roles: ['admin'] },
    ],
  },
]

/** Sections visible to a role, with empty sections removed. */
export function navSectionsForRole(role) {
  return NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => item.roles.includes(role)),
  })).filter((section) => section.items.length > 0)
}

/** `{ pathname → label }` for the header title. */
export const NAV_LOOKUP = new Map(
  NAV_SECTIONS.flatMap((section) => section.items).map((item) => [item.to, item.label]),
)
