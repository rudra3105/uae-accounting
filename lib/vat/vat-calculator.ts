// lib/vat/vat-calculator.ts
// UAE VAT Calculator and Reports

import { prisma } from '@/lib/prisma';
import { Decimal } from '@prisma/client/runtime/library';

export type VATCalculationInput = {
  amount: number;
  taxRate: number;
  isTaxInclusive: boolean;
};

export type VATSummary = {
  outputVAT: number;
  inputVAT: number;
  vatPayable: number;
  totalSales: number;
  totalPurchases: number;
};

/**
 * VAT Calculator for UAE (5% VAT)
 */
export class VATCalculator {
  /**
   * Calculate VAT amount
   */
  static calculateVAT(input: VATCalculationInput): {
    baseAmount: number;
    taxAmount: number;
    totalAmount: number;
  } {
    const { amount, taxRate, isTaxInclusive } = input;

    if (isTaxInclusive) {
      // Tax is already included in the amount
      // baseAmount = amount / (1 + taxRate/100)
      const baseAmount = amount / (1 + taxRate / 100);
      const taxAmount = amount - baseAmount;
      
      return {
        baseAmount: this.roundAmount(baseAmount),
        taxAmount: this.roundAmount(taxAmount),
        totalAmount: this.roundAmount(amount),
      };
    } else {
      // Tax needs to be added to the amount
      // taxAmount = amount * (taxRate/100)
      const taxAmount = amount * (taxRate / 100);
      const totalAmount = amount + taxAmount;
      
      return {
        baseAmount: this.roundAmount(amount),
        taxAmount: this.roundAmount(taxAmount),
        totalAmount: this.roundAmount(totalAmount),
      };
    }
  }

  /**
   * Calculate line item with VAT
   */
  static calculateLineItem(
    quantity: number,
    unitPrice: number,
    taxRate: number,
    discountPercent: number = 0,
    isTaxInclusive: boolean = false
  ) {
    // Calculate subtotal
    const subtotal = quantity * unitPrice;

    // Apply discount
    const discountAmount = subtotal * (discountPercent / 100);
    const amountAfterDiscount = subtotal - discountAmount;

    // Calculate VAT
    const vatCalc = this.calculateVAT({
      amount: amountAfterDiscount,
      taxRate,
      isTaxInclusive,
    });

    return {
      quantity,
      unitPrice: this.roundAmount(unitPrice),
      subtotal: this.roundAmount(subtotal),
      discountPercent,
      discountAmount: this.roundAmount(discountAmount),
      amountAfterDiscount: this.roundAmount(amountAfterDiscount),
      taxRate,
      taxAmount: vatCalc.taxAmount,
      total: vatCalc.totalAmount,
    };
  }

  /**
   * Calculate invoice totals
   */
  static calculateInvoiceTotals(
    items: Array<{
      quantity: number;
      unitPrice: number;
      taxRate: number;
      discountPercent?: number;
    }>,
    invoiceDiscountPercent: number = 0,
    isTaxInclusive: boolean = false
  ) {
    let subtotal = 0;
    let totalTax = 0;
    const itemDetails = [];

    // Calculate each line item
    for (const item of items) {
      const lineItem = this.calculateLineItem(
        item.quantity,
        item.unitPrice,
        item.taxRate,
        item.discountPercent || 0,
        isTaxInclusive
      );

      subtotal += lineItem.subtotal;
      totalTax += lineItem.taxAmount;
      itemDetails.push(lineItem);
    }

    // Apply invoice-level discount
    const invoiceDiscountAmount = subtotal * (invoiceDiscountPercent / 100);
    const subtotalAfterDiscount = subtotal - invoiceDiscountAmount;

    // Recalculate tax on discounted amount if needed
    let finalTax = totalTax;
    if (invoiceDiscountPercent > 0 && !isTaxInclusive) {
      // Proportionally reduce tax based on discount
      finalTax = totalTax * (1 - invoiceDiscountPercent / 100);
    }

    const totalAmount = isTaxInclusive
      ? subtotalAfterDiscount
      : subtotalAfterDiscount + finalTax;

    return {
      subtotal: this.roundAmount(subtotal),
      invoiceDiscountPercent,
      invoiceDiscountAmount: this.roundAmount(invoiceDiscountAmount),
      subtotalAfterDiscount: this.roundAmount(subtotalAfterDiscount),
      totalTax: this.roundAmount(finalTax),
      totalAmount: this.roundAmount(totalAmount),
      itemDetails,
    };
  }

  /**
   * Get VAT summary for a period
   */
  static async getVATSummary(
    startDate: Date,
    endDate: Date,
    warehouseId?: string
  ): Promise<VATSummary> {
    // Get sales (Output VAT)
    const salesWhere: any = {
      invoiceDate: {
        gte: startDate,
        lte: endDate,
      },
      status: 'CONFIRMED',
      isReturn: false,
    };

    if (warehouseId) {
      salesWhere.warehouseId = warehouseId;
    }

    const sales = await prisma.sale.findMany({
      where: salesWhere,
    });

    const totalSales = sales.reduce(
      (sum, sale) => sum + parseFloat(sale.totalAmount.toString()),
      0
    );

    const outputVAT = sales.reduce(
      (sum, sale) => sum + parseFloat(sale.taxAmount.toString()),
      0
    );

    // Get purchases (Input VAT)
    const purchasesWhere: any = {
      purchaseDate: {
        gte: startDate,
        lte: endDate,
      },
      status: 'CONFIRMED',
      isReturn: false,
    };

    if (warehouseId) {
      purchasesWhere.warehouseId = warehouseId;
    }

    const purchases = await prisma.purchase.findMany({
      where: purchasesWhere,
    });

    const totalPurchases = purchases.reduce(
      (sum, purchase) => sum + parseFloat(purchase.totalAmount.toString()),
      0
    );

    const inputVAT = purchases.reduce(
      (sum, purchase) => sum + parseFloat(purchase.taxAmount.toString()),
      0
    );

    // Calculate VAT payable
    const vatPayable = outputVAT - inputVAT;

    return {
      outputVAT: this.roundAmount(outputVAT),
      inputVAT: this.roundAmount(inputVAT),
      vatPayable: this.roundAmount(vatPayable),
      totalSales: this.roundAmount(totalSales),
      totalPurchases: this.roundAmount(totalPurchases),
    };
  }

  /**
   * Get detailed VAT report
   */
  static async getVATReport(
    startDate: Date,
    endDate: Date,
    warehouseId?: string
  ) {
    // Get sales with items
    const salesWhere: any = {
      invoiceDate: {
        gte: startDate,
        lte: endDate,
      },
      status: 'CONFIRMED',
    };

    if (warehouseId) {
      salesWhere.warehouseId = warehouseId;
    }

    const sales = await prisma.sale.findMany({
      where: salesWhere,
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        invoiceDate: 'asc',
      },
    });

    // Get purchases with items
    const purchasesWhere: any = {
      purchaseDate: {
        gte: startDate,
        lte: endDate,
      },
      status: 'CONFIRMED',
    };

    if (warehouseId) {
      purchasesWhere.warehouseId = warehouseId;
    }

    const purchases = await prisma.purchase.findMany({
      where: purchasesWhere,
      include: {
        vendor: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        purchaseDate: 'asc',
      },
    });

    // Group by tax rate
    const salesByTaxRate = this.groupByTaxRate(sales, 'sale');
    const purchasesByTaxRate = this.groupByTaxRate(purchases, 'purchase');

    // Get summary
    const summary = await this.getVATSummary(startDate, endDate, warehouseId);

    return {
      period: {
        startDate,
        endDate,
      },
      summary,
      sales: {
        total: sales.length,
        byTaxRate: salesByTaxRate,
        transactions: sales,
      },
      purchases: {
        total: purchases.length,
        byTaxRate: purchasesByTaxRate,
        transactions: purchases,
      },
    };
  }

  /**
   * Group transactions by tax rate
   */
  private static groupByTaxRate(
    transactions: any[],
    type: 'sale' | 'purchase'
  ) {
    const grouped = new Map<number, {
      taxRate: number;
      count: number;
      subtotal: number;
      taxAmount: number;
      total: number;
    }>();

    for (const transaction of transactions) {
      for (const item of transaction.items) {
        const taxRate = parseFloat(item.taxRate.toString());
        const existing = grouped.get(taxRate);

        if (existing) {
          existing.count += 1;
          existing.subtotal += parseFloat(item.subtotal.toString());
          existing.taxAmount += parseFloat(item.taxAmount.toString());
          existing.total += parseFloat(item.total.toString());
        } else {
          grouped.set(taxRate, {
            taxRate,
            count: 1,
            subtotal: parseFloat(item.subtotal.toString()),
            taxAmount: parseFloat(item.taxAmount.toString()),
            total: parseFloat(item.total.toString()),
          });
        }
      }
    }

    return Array.from(grouped.values());
  }

  /**
   * Validate TRN (Tax Registration Number)
   * UAE TRN format: 15 digits starting with 1
   */
  static validateTRN(trn: string): boolean {
    // Remove spaces and dashes
    const cleanTRN = trn.replace(/[\s-]/g, '');

    // Check if 15 digits
    if (!/^\d{15}$/.test(cleanTRN)) {
      return false;
    }

    // Check if starts with 1
    if (!cleanTRN.startsWith('1')) {
      return false;
    }

    return true;
  }

  /**
   * Format TRN for display
   */
  static formatTRN(trn: string): string {
    const cleanTRN = trn.replace(/[\s-]/g, '');
    // Format as XXX-XXXX-XXXX-XXX
    return cleanTRN.replace(/(\d{3})(\d{4})(\d{4})(\d{4})/, '$1-$2-$3-$4');
  }

  /**
   * Round amount to 3 decimal places (AED fils precision)
   */
  private static roundAmount(amount: number): number {
    return Math.round(amount * 1000) / 1000;
  }

  /**
   * Check if VAT return is due
   */
  static async getVATReturnStatus() {
    const companySetting = await prisma.companySetting.findFirst();

    if (!companySetting || !companySetting.vatEnabled) {
      return {
        isDue: false,
        message: 'VAT is not enabled',
      };
    }

    // UAE VAT returns are quarterly
    // Check if current quarter's return is pending
    const now = new Date();
    const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
    const currentYear = now.getFullYear();

    // Calculate quarter start and end dates
    const quarterStartMonth = (currentQuarter - 1) * 3;
    const quarterStart = new Date(currentYear, quarterStartMonth, 1);
    const quarterEnd = new Date(currentYear, quarterStartMonth + 3, 0);

    // Get VAT summary for current quarter
    const summary = await this.getVATSummary(quarterStart, quarterEnd);

    // VAT return is due 28 days after quarter end
    const dueDate = new Date(quarterEnd);
    dueDate.setDate(dueDate.getDate() + 28);

    const isDue = now > dueDate;

    return {
      isDue,
      quarter: currentQuarter,
      year: currentYear,
      quarterStart,
      quarterEnd,
      dueDate,
      summary,
    };
  }
}
