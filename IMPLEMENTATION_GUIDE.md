# Implementation Guide
## UAE Cloud Accounting + POS + Inventory Management System

This guide provides step-by-step instructions for setting up and customizing the system.

## 📚 Table of Contents

1. [Initial Setup](#initial-setup)
2. [Database Configuration](#database-configuration)
3. [Core Business Logic](#core-business-logic)
4. [UI Components](#ui-components)
5. [API Development](#api-development)
6. [Testing](#testing)
7. [Deployment](#deployment)

## 🚀 Initial Setup

### Step 1: Prerequisites Check

Ensure you have:
- Node.js 18+ installed
- PostgreSQL 14+ running
- Git installed
- A code editor (VS Code recommended)

### Step 2: Project Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd uae-saas-erp

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
```

### Step 3: Configure Environment

Edit `.env.local`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/uae_erp"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
```

### Step 4: Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed initial data
npm run db:seed
```

### Step 5: Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000 and login with:
- Email: admin@example.com
- Password: admin123

## 🗄️ Database Configuration

### Understanding the Schema

The database uses a comprehensive schema with:

1. **Core Tables**
   - `users`, `roles`, `permissions` - Authentication & authorization
   - `company_settings` - Company configuration
   - `accounts`, `journal_entries`, `journal_items` - Accounting
   - `products`, `categories`, `warehouses`, `stock_movements` - Inventory
   - `sales`, `purchases`, `quotations` - Transactions
   - `customers`, `vendors` - Contacts
   - `payments` - Payment records

2. **Relationships**
   - One-to-Many: User → Sales, Customer → Sales
   - Many-to-One: Sale → Customer, Product → Category
   - Many-to-Many: Role → Permissions

### Adding Custom Fields

To add a custom field:

1. Edit `prisma/schema.prisma`
2. Add field to model
3. Run migration

```prisma
model Product {
  // ... existing fields
  customField String?
}
```

```bash
npx prisma migrate dev --name add_custom_field
```

### Creating Indexes

For performance, add indexes on frequently queried fields:

```prisma
model Sale {
  // ... fields
  @@index([invoiceDate])
  @@index([customerId])
  @@index([status])
}
```

## 💡 Core Business Logic

### Accounting Engine

Located in `lib/accounting/journal-engine.ts`

**Key Methods:**
- `createJournalEntry()` - Create balanced journal entry
- `createSaleJournalEntry()` - Auto-create entries for sales
- `createPurchaseJournalEntry()` - Auto-create entries for purchases
- `getAccountBalance()` - Get account balance
- `getTrialBalance()` - Generate trial balance

**Example: Custom Journal Entry**

```typescript
import { JournalEngine } from '@/lib/accounting/journal-engine';

const entry = await JournalEngine.createJournalEntry({
  entryDate: new Date(),
  referenceType: 'expense',
  referenceId: expenseId,
  description: 'Rent payment',
  createdById: userId,
  items: [
    {
      accountId: rentExpenseAccountId,
      description: 'Monthly rent',
      debit: 5000,
      credit: 0,
    },
    {
      accountId: cashAccountId,
      description: 'Cash paid',
      debit: 0,
      credit: 5000,
    },
  ],
});
```

### Inventory Management

Located in `lib/inventory/stock-manager.ts`

**Key Methods:**
- `recordStockMovement()` - Record stock in/out
- `getCurrentStock()` - Get current stock level
- `getTotalStock()` - Get stock across all warehouses
- `transferStock()` - Transfer between warehouses
- `getLowStockProducts()` - Get low stock alerts

**Example: Manual Stock Adjustment**

```typescript
import { StockManager } from '@/lib/inventory/stock-manager';

await StockManager.adjustStock(
  productId,
  warehouseId,
  100, // New quantity
  'Physical count adjustment'
);
```

### VAT Calculation

Located in `lib/vat/vat-calculator.ts`

**Key Methods:**
- `calculateVAT()` - Calculate tax amount
- `calculateLineItem()` - Calculate line with tax
- `calculateInvoiceTotals()` - Calculate full invoice
- `getVATSummary()` - Get VAT summary for period

**Example: Calculate Invoice**

```typescript
import { VATCalculator } from '@/lib/vat/vat-calculator';

const totals = VATCalculator.calculateInvoiceTotals(
  [
    { quantity: 10, unitPrice: 100, taxRate: 5 },
    { quantity: 5, unitPrice: 200, taxRate: 5 },
  ],
  10, // 10% invoice discount
  false // Tax exclusive
);

console.log(totals);
// {
//   subtotal: 2000,
//   invoiceDiscountAmount: 200,
//   totalTax: 90,
//   totalAmount: 1890
// }
```

## 🎨 UI Components

### Using shadcn/ui Components

The system uses shadcn/ui components. To add a new component:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add dialog
```

### Creating Custom Components

Example: Product Card Component

```typescript
// components/inventory/product-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function ProductCard({ product }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{product.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>SKU: {product.sku}</p>
        <p>Price: AED {product.sellingPrice}</p>
        <Badge>{product.category?.name}</Badge>
      </CardContent>
    </Card>
  );
}
```

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow consistent spacing (p-4, p-6, etc.)
- Use color scheme: blue for primary, green for success, red for danger
- Maintain responsive design (mobile-first)

## 🔌 API Development

### Creating API Routes

Example: Product Search API

```typescript
// app/api/products/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');

  if (!query || query.length < 2) {
    return NextResponse.json({ data: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { sku: { contains: query, mode: 'insensitive' } },
        { barcode: { contains: query, mode: 'insensitive' } },
      ],
      isActive: true,
    },
    include: {
      category: true,
    },
    take: 20,
  });

  return NextResponse.json({ data: products });
}
```

### API Best Practices

1. **Always validate input** using Zod
2. **Check authentication** using NextAuth
3. **Use transactions** for multi-step operations
4. **Return consistent format**:
   ```typescript
   return NextResponse.json({
     success: true,
     data: result,
     message: 'Operation successful'
   });
   ```
5. **Handle errors gracefully**:
   ```typescript
   try {
     // ... operation
   } catch (error) {
     console.error('Error:', error);
     return NextResponse.json(
       { error: 'Operation failed' },
       { status: 500 }
     );
   }
   ```

## 🧪 Testing

### Manual Testing Checklist

**Sales Module:**
- [ ] Create cash sale
- [ ] Create credit sale
- [ ] Add discount
- [ ] Process payment
- [ ] Generate invoice PDF
- [ ] Check stock reduction
- [ ] Verify journal entry

**Purchase Module:**
- [ ] Create purchase
- [ ] Check stock increase
- [ ] Record payment
- [ ] Verify journal entry

**Inventory:**
- [ ] Add product
- [ ] Transfer stock
- [ ] Adjust stock
- [ ] Check low stock alerts

**Accounting:**
- [ ] Create manual journal entry
- [ ] Check trial balance
- [ ] Generate P&L report
- [ ] Generate balance sheet

**VAT:**
- [ ] Check VAT calculation
- [ ] Generate VAT report
- [ ] Verify input/output VAT

### Performance Testing

Test with large datasets:
- 10,000+ products
- 50,000+ transactions
- 100+ users

Monitor:
- Page load times
- API response times
- Database query performance

## 🚀 Deployment

### Pre-Deployment Checklist

- [ ] Update environment variables
- [ ] Run production build: `npm run build`
- [ ] Test production build: `npm start`
- [ ] Set up database backups
- [ ] Configure SSL certificate
- [ ] Set up monitoring (Sentry)
- [ ] Configure CDN for assets

### Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Environment Variables in Production

Set these in your hosting platform:
- `DATABASE_URL` - Production database
- `NEXTAUTH_SECRET` - Secure secret
- `NEXTAUTH_URL` - Production URL

### Database Migration in Production

```bash
# Run migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

### Post-Deployment

1. Test all critical features
2. Monitor error logs
3. Check performance metrics
4. Set up automated backups
5. Configure monitoring alerts

## 📝 Customization Examples

### Adding a New Module

1. Create route: `app/(dashboard)/expenses/page.tsx`
2. Create API: `app/api/expenses/route.ts`
3. Update sidebar navigation
4. Add permissions to roles
5. Create database table if needed

### Customizing Invoice Template

Edit `lib/pdf/invoice-pdf.ts` to customize:
- Header layout
- Logo placement
- Colors and fonts
- Footer content
- Additional fields

### Adding Email Notifications

1. Install email library: `npm install nodemailer`
2. Configure SMTP settings
3. Create email templates
4. Add to transaction workflows

## 🐛 Common Issues

### Database Connection Error

```bash
# Check connection
npx prisma db pull

# Regenerate client
npx prisma generate
```

### Migration Conflicts

```bash
# Reset migrations (dev only)
npx prisma migrate reset
```

### Build Errors

```bash
# Clear cache
rm -rf .next
npm run build
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [shadcn/ui Components](https://ui.shadcn.com)
- [TanStack Table](https://tanstack.com/table/latest)
- [UAE VAT Guidelines](https://tax.gov.ae/en/vat.aspx)

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request
5. Update documentation

---

**Need help?** Create an issue in the repository or contact the development team.
