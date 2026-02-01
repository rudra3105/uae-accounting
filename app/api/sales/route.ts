// app/api/sales/route.ts
// Sales API endpoints

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { JournalEngine } from '@/lib/accounting/journal-engine';
import { StockManager } from '@/lib/inventory/stock-manager';
import { VATCalculator } from '@/lib/vat/vat-calculator';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

// Validation schemas
const saleItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().positive(),
  taxRate: z.number().min(0).max(100),
  discountPercent: z.number().min(0).max(100).default(0),
});

const createSaleSchema = z.object({
  customerId: z.string().optional(),
  walkInCustomer: z.string().optional(),
  walkInPhone: z.string().optional(),
  warehouseId: z.string(),
  invoiceDate: z.string().transform((str) => new Date(str)),
  dueDate: z.string().transform((str) => new Date(str)).optional(),
  items: z.array(saleItemSchema).min(1),
  discountPercent: z.number().min(0).max(100).default(0),
  remarks: z.string().optional(),
  status: z.enum(['DRAFT', 'CONFIRMED']).default('CONFIRMED'),
});

/**
 * GET /api/sales
 * Get all sales with filters
 */
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const customerId = searchParams.get('customerId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const search = searchParams.get('search');

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (startDate && endDate) {
      where.invoiceDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { walkInCustomer: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // Get total count
    const total = await prisma.sale.count({ where });

    // Get sales with pagination
    const sales = await prisma.sale.findMany({
      where,
      include: {
        customer: true,
        warehouse: true,
        items: {
          include: {
            product: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        invoiceDate: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      success: true,
      data: sales,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching sales:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/sales
 * Create a new sale
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createSaleSchema.parse(body);

    // Check if customer or walk-in details provided
    if (!validatedData.customerId && !validatedData.walkInCustomer) {
      return NextResponse.json(
        { error: 'Either customer or walk-in customer details required' },
        { status: 400 }
      );
    }

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber(validatedData.invoiceDate);

    // Calculate totals
    const calculations = VATCalculator.calculateInvoiceTotals(
      validatedData.items,
      validatedData.discountPercent,
      false // Tax exclusive
    );

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create sale
      const sale = await tx.sale.create({
        data: {
          invoiceNumber,
          invoiceDate: validatedData.invoiceDate,
          dueDate: validatedData.dueDate,
          customerId: validatedData.customerId,
          walkInCustomer: validatedData.walkInCustomer,
          walkInPhone: validatedData.walkInPhone,
          warehouseId: validatedData.warehouseId,
          subtotal: calculations.subtotal,
          discountPercent: validatedData.discountPercent,
          discountAmount: calculations.invoiceDiscountAmount,
          taxAmount: calculations.totalTax,
          totalAmount: calculations.totalAmount,
          paidAmount: 0,
          balanceAmount: calculations.totalAmount,
          paymentStatus: 'UNPAID',
          status: validatedData.status,
          remarks: validatedData.remarks,
          createdById: session.user.id,
          items: {
            create: validatedData.items.map((item, index) => {
              const itemCalc = calculations.itemDetails[index];
              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                taxRate: item.taxRate,
                taxAmount: itemCalc.taxAmount,
                discountPercent: item.discountPercent,
                discountAmount: itemCalc.discountAmount,
                subtotal: itemCalc.subtotal,
                total: itemCalc.total,
              };
            }),
          },
        },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
          warehouse: true,
        },
      });

      // Record stock movements if confirmed
      if (validatedData.status === 'CONFIRMED') {
        await StockManager.recordSaleStockMovements(sale);

        // Create accounting journal entry
        await JournalEngine.createSaleJournalEntry(sale, session.user.id);

        // Update customer balance if customer exists
        if (sale.customerId) {
          await tx.customer.update({
            where: { id: sale.customerId },
            data: {
              currentBalance: {
                increment: parseFloat(sale.totalAmount.toString()),
              },
            },
          });
        }
      }

      return sale;
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Sale created successfully',
    });
  } catch (error) {
    console.error('Error creating sale:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create sale', message: error.message },
      { status: 500 }
    );
  }
}

/**
 * Generate unique invoice number
 * Format: INV-YYYYMM-0001
 */
async function generateInvoiceNumber(invoiceDate: Date): Promise<string> {
  const year = invoiceDate.getFullYear();
  const month = String(invoiceDate.getMonth() + 1).padStart(2, '0');
  const prefix = `INV-${year}${month}`;

  // Get last invoice number for this month
  const lastInvoice = await prisma.sale.findFirst({
    where: {
      invoiceNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      invoiceNumber: 'desc',
    },
  });

  let sequence = 1;
  if (lastInvoice) {
    const lastSequence = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
    sequence = lastSequence + 1;
  }

  return `${prefix}-${String(sequence).padStart(4, '0')}`;
}
