# Restaurant Management System - TODO

## Database & Backend
- [x] Design and apply database schema (users, employees, dishes, tables, orders, invoices, cashiers, supervisors)
- [x] Implement authentication: admin/supervisor login with email+password, customer login with phone number
- [x] Implement role-based access control (admin, supervisor, customer)
- [x] Build tRPC API for dishes (CRUD)
- [x] Build tRPC API for tables (CRUD + reservation)
- [x] Build tRPC API for employees (CRUD)
- [x] Build tRPC API for orders (create, update, status)
- [x] Build tRPC API for invoices (create, list, details)
- [x] Build tRPC API for dashboard stats

## Customer Interface
- [x] Landing page with restaurant branding (Savoria Restaurant)
- [x] Menu page with dish categories and items
- [x] Shopping cart (add multiple dishes, quantities)
- [x] Table reservation page
- [x] Checkout page with payment options (Visa card / Cash on delivery)
- [x] Secure Visa payment form (PCI-compliant UI)
- [x] Customer phone number verification on order
- [x] Order confirmation page
- [x] Bilingual support (Arabic / English) toggle

## Admin / Supervisor Dashboard
- [x] Admin login page (email + password)
- [x] Dashboard overview: employee count, dish count, cashier count, supervisor count, table count, invoices
- [x] Dishes management (add, edit, delete, count)
- [x] Tables management (add, edit, delete, count)
- [x] Employees management (add, edit, delete, count)
- [x] Invoices management (view, filter, details)
- [x] Orders management (view, update status)
- [x] Supervisor access to admin panel (limited permissions)
- [x] Bilingual support (Arabic / English) toggle

## Design & UX
- [x] Professional non-traditional design (dark/warm theme)
- [x] Responsive design (mobile + desktop)
- [x] Arabic RTL support
- [x] English LTR support
- [x] Language switcher component
- [x] Loading states and animations
- [x] Toast notifications

## Testing & Security
- [x] Visa payment security (no storing card data, secure form)
- [x] Role-based route protection
- [x] Input validation (Zod schemas)
- [x] Vitest unit tests for critical procedures
- [x] Seed data (categories, dishes, tables, employees)
- [x] Checkpoint save

## Bug Fixes
- [x] Fix admin authentication - session not recognized after email/password login
- [x] Fix AdminRoute to properly read JWT session cookie
- [x] Ensure admin dashboard pages load correctly after login
- [x] Fix email validation error when adding employee (Zod email format too strict)
