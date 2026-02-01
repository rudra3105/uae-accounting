# UAE Cloud Accounting + POS + Inventory Management System

A full-featured, production-ready SaaS application built with Next.js 14, PostgreSQL, and modern UI components. Designed specifically for UAE businesses with VAT compliance, TRN support, and multi-currency capabilities.

## 🌟 Features

### Core Modules
- **Dashboard** - Real-time statistics, charts, and insights
- **Point of Sale (POS)** - Fast billing interface with barcode support
- **Sales Management** - Invoicing, quotations, and returns
- **Purchase Management** - Bills, orders, and vendor management
- **Inventory Management** - Multi-warehouse stock control
- **Accounting Engine** - Double-entry bookkeeping with auto journal entries
- **VAT Management** - UAE VAT compliance with 5% tax rate
- **Reports** - Profit & Loss, Balance Sheet, VAT reports, and more
- **User Management** - Role-based access control

### UAE-Specific Features
- ✅ VAT 5% compliance
- ✅ TRN (Tax Registration Number) support
- ✅ Arabic language support
- ✅ AED currency (multi-currency ready)
- ✅ UAE invoice format

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui components**
- **TanStack Table**
- **Recharts**
- **Zustand** (state management)

### Backend
- **PostgreSQL** database
- **Prisma ORM**
- **NextAuth.js** authentication
- **Zod** validation

### Core Libraries
- **bcryptjs** - Password hashing
- **jsPDF** - PDF generation
- **date-fns** - Date utilities
- **Lucide React** - Icons

## 📋 Prerequisites

- Node.js 18.x or higher
- PostgreSQL 14.x or higher
- npm or yarn

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd uae-saas-erp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/uae_erp_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here" # Generate with: openssl rand -base64 32

# App
NODE_ENV="development"
```

### 4. Database Setup

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed the database
npm run db:seed
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Login

Default admin credentials:
- **Email**: admin@example.com
- **Password**: admin123

⚠️ **Important**: Change the admin password immediately after first login!

## 📁 Project Structure

```
uae-saas-erp/
├── app/                      # Next.js 14 App Router
│   ├── (auth)/              # Authentication pages
│   ├── (dashboard)/         # Protected dashboard pages
│   ├── api/                 # API routes
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── layout/              # Layout components
│   ├── dashboard/           # Dashboard widgets
│   ├── pos/                 # POS components
│   └── forms/               # Form components
├── lib/                     # Core business logic
│   ├── accounting/          # Accounting engine
│   ├── inventory/           # Stock management
│   ├── vat/                 # VAT calculations
│   ├── pdf/                 # PDF generation
│   └── validators/          # Zod schemas
├── prisma/                  # Database schema & migrations
│   ├── schema.prisma        # Database schema
│   ├── seed.ts              # Seed data
│   └── migrations/          # Migration files
├── types/                   # TypeScript types
├── hooks/                   # Custom React hooks
└── middleware.ts            # Auth middleware
```

## 🔐 Security Features

- **Password Hashing** - bcrypt with 12 rounds
- **JWT Authentication** - Secure session management
- **Role-Based Access Control** - Granular permissions
- **SQL Injection Prevention** - Prisma ORM protection
- **Input Validation** - Zod schema validation
- **Protected Routes** - Middleware authentication

## 💼 Business Logic

### Double-Entry Accounting

Every financial transaction automatically creates balanced journal entries:

**Sale Transaction:**
```
Debit: Cash/Accounts Receivable
Credit: Sales Revenue
Credit: VAT Output
Debit: Cost of Goods Sold
Credit: Inventory
```

**Purchase Transaction:**
```
Debit: Inventory
Debit: VAT Input
Credit: Accounts Payable
```

### Inventory Management

- Multi-warehouse support
- Real-time stock tracking
- Stock valuation (FIFO/LIFO/Average)
- Low stock alerts
- Stock movement history

### VAT Calculation

- Tax-inclusive/exclusive pricing
- Automatic VAT calculation
- Output VAT tracking (sales)
- Input VAT tracking (purchases)
- VAT payable = Output VAT - Input VAT

## 📊 Default Chart of Accounts

| Code | Account Name | Type |
|------|-------------|------|
| 1001 | Cash | Asset |
| 1002 | Bank | Asset |
| 1100 | Accounts Receivable | Asset |
| 1300 | Inventory | Asset |
| 1400 | VAT Input | Asset |
| 2100 | Accounts Payable | Liability |
| 2200 | VAT Output | Liability |
| 3000 | Owner Equity | Equity |
| 4000 | Sales Revenue | Revenue |
| 5000 | Operating Expenses | Expense |
| 6000 | Cost of Goods Sold | COGS |

## 👥 User Roles

### Admin
- Full system access
- User management
- Company settings
- All modules

### Manager
- Sales management
- Purchase management
- Inventory management
- Reports access

### Accountant
- Accounting module
- Financial reports
- Journal entries
- Read-only sales/purchases

### Cashier
- POS access only
- Create sales invoices
- Process payments

## 📈 Reports

### Financial Reports
- Profit & Loss Statement
- Balance Sheet
- Trial Balance
- Day Book
- Cash Book

### VAT Reports
- VAT Summary Report
- Output VAT (Sales)
- Input VAT (Purchases)
- VAT Payable

### Business Reports
- Sales Analysis
- Purchase Analysis
- Inventory Valuation
- Customer Outstanding
- Vendor Outstanding
- Product-wise Profit

## 🔧 Configuration

### Company Settings

Navigate to Settings > Company to configure:
- Company name (English & Arabic)
- TRN (Tax Registration Number)
- Address & contact details
- Financial year
- VAT settings
- Currency

### Tax Rates

Configure multiple tax rates:
- Standard VAT (5%)
- Zero-rated (0%)
- Exempt (0%)

### Warehouses

Add multiple warehouse locations for stock management.

## 🏗️ Database Migrations

### Create a new migration

```bash
npx prisma migrate dev --name migration_name
```

### Apply migrations in production

```bash
npx prisma migrate deploy
```

### Reset database (development only)

```bash
npx prisma migrate reset
```

## 📦 Production Deployment

### Build for production

```bash
npm run build
```

### Start production server

```bash
npm start
```

### Environment Variables for Production

```env
NODE_ENV="production"
DATABASE_URL="your-production-database-url"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-production-secret"
```

### Recommended Hosting

- **Frontend**: Vercel, Netlify
- **Database**: Supabase, AWS RDS, DigitalOcean
- **File Storage**: AWS S3, Cloudflare R2

## 🐛 Troubleshooting

### Database connection issues

```bash
# Test database connection
npx prisma db pull
```

### Prisma Client issues

```bash
# Regenerate Prisma Client
npx prisma generate
```

### Migration conflicts

```bash
# Reset migrations (dev only)
npx prisma migrate reset
```

## 📝 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow ESLint rules
- Use Prettier for formatting

### Component Structure
- Keep components small and focused
- Use server components by default
- Add 'use client' only when needed

### API Routes
- Validate all inputs with Zod
- Return consistent response format
- Use proper HTTP status codes
- Handle errors gracefully

### Database
- Always use transactions for multi-step operations
- Add proper indexes for performance
- Never expose sensitive data
- Use Prisma's query optimization

## 🔄 Workflow Examples

### Creating a Sale

1. Navigate to POS or Sales
2. Add products to cart
3. Apply discounts (optional)
4. Select customer (optional for POS)
5. Complete payment
6. System automatically:
   - Reduces stock
   - Creates journal entry
   - Updates customer balance
   - Generates invoice

### Recording a Purchase

1. Navigate to Purchases > New
2. Select vendor
3. Add products and quantities
4. Review calculations
5. Submit
6. System automatically:
   - Increases stock
   - Creates journal entry
   - Updates vendor balance

## 📞 Support

For issues or questions:
- Create an issue in the repository
- Check documentation
- Review code comments

## 📄 License

This project is proprietary and confidential.

## 🙏 Acknowledgments

- shadcn/ui for beautiful components
- Prisma for excellent ORM
- Next.js team for amazing framework
- UAE Federal Tax Authority for VAT guidelines

---

**Built with ❤️ for UAE businesses**
