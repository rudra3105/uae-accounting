# UAE Cloud Accounting + POS + Inventory Management System

## Project Structure

```
uae-saas-erp/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   │
│   │   ├── pos/
│   │   │   └── page.tsx
│   │   │
│   │   ├── sales/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx
│   │   │   │   └── edit/
│   │   │   │       └── page.tsx
│   │   │   └── returns/
│   │   │       └── page.tsx
│   │   │
│   │   ├── quotations/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── purchases/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── returns/
│   │   │       └── page.tsx
│   │   │
│   │   ├── inventory/
│   │   │   ├── products/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── categories/
│   │   │   │   └── page.tsx
│   │   │   ├── stock/
│   │   │   │   └── page.tsx
│   │   │   └── warehouses/
│   │   │       └── page.tsx
│   │   │
│   │   ├── contacts/
│   │   │   ├── customers/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   └── vendors/
│   │   │       ├── page.tsx
│   │   │       ├── new/
│   │   │       │   └── page.tsx
│   │   │       └── [id]/
│   │   │           └── page.tsx
│   │   │
│   │   ├── accounts/
│   │   │   ├── chart-of-accounts/
│   │   │   │   └── page.tsx
│   │   │   ├── journal-entries/
│   │   │   │   ├── page.tsx
│   │   │   │   └── new/
│   │   │   │       └── page.tsx
│   │   │   └── financial-years/
│   │   │       └── page.tsx
│   │   │
│   │   ├── reports/
│   │   │   ├── profit-loss/
│   │   │   │   └── page.tsx
│   │   │   ├── balance-sheet/
│   │   │   │   └── page.tsx
│   │   │   ├── trial-balance/
│   │   │   │   └── page.tsx
│   │   │   ├── day-book/
│   │   │   │   └── page.tsx
│   │   │   ├── vat-report/
│   │   │   │   └── page.tsx
│   │   │   ├── sales-report/
│   │   │   │   └── page.tsx
│   │   │   ├── purchase-report/
│   │   │   │   └── page.tsx
│   │   │   └── inventory-report/
│   │   │       └── page.tsx
│   │   │
│   │   └── settings/
│   │       ├── company/
│   │       │   └── page.tsx
│   │       ├── users/
│   │       │   └── page.tsx
│   │       ├── roles/
│   │       │   └── page.tsx
│   │       ├── tax-rates/
│   │       │   └── page.tsx
│   │       └── general/
│   │           └── page.tsx
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── me/
│   │   │       └── route.ts
│   │   │
│   │   ├── sales/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   │
│   │   ├── purchases/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   │
│   │   ├── products/
│   │   │   ├── route.ts
│   │   │   ├── [id]/
│   │   │   │   └── route.ts
│   │   │   └── search/
│   │   │       └── route.ts
│   │   │
│   │   ├── customers/
│   │   │   └── route.ts
│   │   │
│   │   ├── vendors/
│   │   │   └── route.ts
│   │   │
│   │   ├── reports/
│   │   │   ├── profit-loss/
│   │   │   │   └── route.ts
│   │   │   ├── balance-sheet/
│   │   │   │   └── route.ts
│   │   │   └── vat-summary/
│   │   │       └── route.ts
│   │   │
│   │   └── settings/
│   │       └── company/
│   │           └── route.ts
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── table.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── select.tsx
│   │   ├── badge.tsx
│   │   └── ... (other shadcn components)
│   │
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   └── footer.tsx
│   │
│   ├── dashboard/
│   │   ├── stats-card.tsx
│   │   ├── revenue-chart.tsx
│   │   └── recent-sales.tsx
│   │
│   ├── pos/
│   │   ├── product-search.tsx
│   │   ├── cart.tsx
│   │   ├── payment-modal.tsx
│   │   └── receipt.tsx
│   │
│   ├── forms/
│   │   ├── sale-form.tsx
│   │   ├── purchase-form.tsx
│   │   ├── product-form.tsx
│   │   ├── customer-form.tsx
│   │   └── vendor-form.tsx
│   │
│   └── shared/
│       ├── data-table.tsx
│       ├── loading.tsx
│       ├── error-boundary.tsx
│       └── page-header.tsx
│
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── utils.ts
│   │
│   ├── accounting/
│   │   ├── journal-engine.ts
│   │   ├── account-balances.ts
│   │   └── financial-reports.ts
│   │
│   ├── inventory/
│   │   ├── stock-manager.ts
│   │   └── stock-valuation.ts
│   │
│   ├── vat/
│   │   ├── vat-calculator.ts
│   │   └── vat-reports.ts
│   │
│   ├── pdf/
│   │   ├── invoice-pdf.ts
│   │   ├── receipt-pdf.ts
│   │   └── report-pdf.ts
│   │
│   └── validators/
│       ├── sale-validator.ts
│       ├── purchase-validator.ts
│       └── product-validator.ts
│
├── types/
│   ├── index.ts
│   ├── api.ts
│   └── models.ts
│
├── hooks/
│   ├── use-auth.ts
│   ├── use-sales.ts
│   ├── use-products.ts
│   └── use-permissions.ts
│
├── middleware.ts
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── public/
│   ├── images/
│   └── fonts/
│
├── .env.example
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Key Features by Module

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Manager, Cashier, Accountant)
- Protected routes
- Permission middleware

### 2. Dashboard
- Real-time statistics
- Revenue charts
- VAT summary
- Recent transactions
- Low stock alerts

### 3. Point of Sale (POS)
- Fast product search (by name, SKU, barcode)
- Cart management
- Multiple payment modes
- Quick invoice generation
- Receipt printing
- Walk-in customer support

### 4. Sales Management
- Invoice creation
- Sales returns
- Payment tracking
- Customer ledger
- Sales reports

### 5. Purchase Management
- Purchase order creation
- Purchase returns
- Vendor payments
- Vendor ledger
- Purchase reports

### 6. Inventory Management
- Product master
- Category hierarchy
- Multi-warehouse support
- Stock movements tracking
- Stock valuation (FIFO/LIFO/Average)
- Low stock alerts
- Barcode generation

### 7. Accounting Engine
- Double-entry bookkeeping
- Auto journal entries for:
  - Sales
  - Purchases
  - Payments
  - Expenses
- Chart of accounts
- Manual journal entries
- Financial year management

### 8. VAT Management
- Automatic VAT calculation
- Tax-inclusive/exclusive pricing
- Output VAT tracking
- Input VAT tracking
- VAT return reports
- TRN validation

### 9. Reports
- Profit & Loss Statement
- Balance Sheet
- Trial Balance
- Day Book
- Cash Book
- VAT Summary Report
- Sales Analysis
- Purchase Analysis
- Inventory Valuation
- Customer Outstanding
- Vendor Outstanding
- Product-wise Profit

### 10. Settings
- Company profile
- User management
- Role & permissions
- Tax rate configuration
- Invoice series
- Payment modes
- Backup & restore

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Data Tables**: TanStack Table
- **Forms**: React Hook Form + Zod
- **State Management**: Zustand
- **Charts**: Recharts
- **PDF Generation**: jsPDF / react-pdf
- **Date Handling**: date-fns
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js / JWT
- **Validation**: Zod
- **PDF**: PDFKit / jsPDF

### DevOps
- **Hosting**: Vercel / AWS
- **Database**: Supabase / AWS RDS
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry
- **Analytics**: Plausible

## Database Schema Highlights

### Accounting (Double Entry)
- `accounts` - Chart of accounts
- `journal_entries` - Journal entry header
- `journal_items` - Journal entry lines (debits/credits)
- `financial_years` - Financial year periods

### Sales & Billing
- `sales` - Sales invoices
- `sale_items` - Invoice line items
- `quotations` - Sales quotations
- `payments` - Payment records

### Purchases
- `purchases` - Purchase invoices
- `purchase_items` - Purchase line items

### Inventory
- `products` - Product master
- `categories` - Product categories
- `warehouses` - Storage locations
- `stock_movements` - Stock in/out tracking

### Master Data
- `customers` - Customer master
- `vendors` - Vendor master
- `tax_rates` - VAT rates configuration

### System
- `users` - System users
- `roles` - User roles
- `permissions` - Role permissions
- `company_settings` - Company configuration

## Core Business Logic

### 1. Sale Transaction Flow
```
1. Create Sale Invoice
2. Calculate VAT
3. Create Stock Movement (OUT)
4. Create Journal Entry:
   - Debit: Cash/Customer Account
   - Credit: Sales Account
   - Credit: VAT Output Account
5. Update Customer Balance
6. Update Stock Levels
```

### 2. Purchase Transaction Flow
```
1. Create Purchase Invoice
2. Calculate VAT
3. Create Stock Movement (IN)
4. Create Journal Entry:
   - Debit: Purchase Account
   - Debit: VAT Input Account
   - Credit: Cash/Vendor Account
5. Update Vendor Balance
6. Update Stock Levels
```

### 3. Payment Flow
```
1. Record Payment
2. Update Invoice Status
3. Create Journal Entry:
   - Debit/Credit: Cash/Bank Account
   - Credit/Debit: Customer/Vendor Account
4. Update Balance
```

## Security Features

1. **Authentication**
   - Secure password hashing (bcrypt)
   - JWT tokens
   - Session management

2. **Authorization**
   - Role-based access control
   - Permission middleware
   - API route protection

3. **Data Validation**
   - Input sanitization
   - Zod schema validation
   - SQL injection prevention (Prisma)

4. **Audit Trail**
   - User activity logging
   - Created/Updated timestamps
   - Transaction history

## Performance Optimization

1. **Database**
   - Proper indexing
   - Query optimization
   - Connection pooling

2. **Frontend**
   - Server-side rendering
   - Static generation where possible
   - Code splitting
   - Image optimization

3. **Caching**
   - API response caching
   - Static asset caching
   - Database query caching

## UAE Specific Features

1. **VAT Compliance**
   - 5% VAT rate
   - TRN validation
   - VAT invoice format
   - VAT return reports

2. **Multi-language**
   - English/Arabic support
   - RTL layout support

3. **Currency**
   - Default AED
   - Multi-currency support
   - Exchange rate management

4. **Business Format**
   - UAE invoice format
   - TRN display
   - Arabic company name

## Getting Started

1. Clone repository
2. Install dependencies: `npm install`
3. Setup database: `npx prisma migrate dev`
4. Seed data: `npx prisma db seed`
5. Run development: `npm run dev`
6. Build production: `npm run build`
