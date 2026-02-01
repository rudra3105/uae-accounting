// lib/accounting/journal-engine.ts
// Core Accounting Engine - Double Entry Bookkeeping System

import { prisma } from '@/lib/prisma';
import { Decimal } from '@prisma/client/runtime/library';

export type JournalEntryInput = {
  entryDate: Date;
  referenceType: string;
  referenceId: string;
  description: string;
  createdById: string;
  items: JournalItemInput[];
};

export type JournalItemInput = {
  accountId: string;
  description?: string;
  debit: number;
  credit: number;
};

/**
 * Journal Engine
 * Handles all double-entry accounting operations
 */
export class JournalEngine {
  /**
   * Create a journal entry with validation
   * Ensures debits = credits (accounting equation)
   */
  static async createJournalEntry(input: JournalEntryInput) {
    // Validate: Total debits must equal total credits
    const totalDebit = input.items.reduce((sum, item) => sum + item.debit, 0);
    const totalCredit = input.items.reduce((sum, item) => sum + item.credit, 0);

    if (Math.abs(totalDebit - totalCredit) > 0.001) {
      throw new Error(
        `Journal entry not balanced. Debits: ${totalDebit}, Credits: ${totalCredit}`
      );
    }

    // Generate entry number
    const entryNumber = await this.generateEntryNumber(input.entryDate);

    // Create journal entry with items
    const journalEntry = await prisma.journalEntry.create({
      data: {
        entryNumber,
        entryDate: input.entryDate,
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        description: input.description,
        totalDebit: new Decimal(totalDebit),
        totalCredit: new Decimal(totalCredit),
        isPosted: true,
        postedAt: new Date(),
        createdById: input.createdById,
        items: {
          create: input.items.map((item) => ({
            accountId: item.accountId,
            description: item.description,
            debit: new Decimal(item.debit),
            credit: new Decimal(item.credit),
          })),
        },
      },
      include: {
        items: {
          include: {
            account: true,
          },
        },
      },
    });

    return journalEntry;
  }

  /**
   * Generate unique journal entry number
   * Format: JE-YYYYMM-0001
   */
  private static async generateEntryNumber(entryDate: Date): Promise<string> {
    const year = entryDate.getFullYear();
    const month = String(entryDate.getMonth() + 1).padStart(2, '0');
    const prefix = `JE-${year}${month}`;

    // Get last entry number for this month
    const lastEntry = await prisma.journalEntry.findFirst({
      where: {
        entryNumber: {
          startsWith: prefix,
        },
      },
      orderBy: {
        entryNumber: 'desc',
      },
    });

    let sequence = 1;
    if (lastEntry) {
      const lastSequence = parseInt(lastEntry.entryNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }

    return `${prefix}-${String(sequence).padStart(4, '0')}`;
  }

  /**
   * Create journal entry for a sale transaction
   */
  static async createSaleJournalEntry(sale: any, userId: string) {
    // Get company settings for account mappings
    const settings = await prisma.companySetting.findFirst();
    
    // Get system accounts
    const accounts = await this.getSystemAccounts();

    const items: JournalItemInput[] = [];

    // Debit: Cash/Accounts Receivable (Asset account)
    if (sale.customer) {
      // If customer exists, post to Accounts Receivable
      items.push({
        accountId: accounts.accountsReceivable.id,
        description: `Sale to ${sale.customer.name} - Invoice ${sale.invoiceNumber}`,
        debit: parseFloat(sale.totalAmount.toString()),
        credit: 0,
      });
    } else {
      // Walk-in customer, post to Cash
      items.push({
        accountId: accounts.cash.id,
        description: `Cash sale - Invoice ${sale.invoiceNumber}`,
        debit: parseFloat(sale.totalAmount.toString()),
        credit: 0,
      });
    }

    // Credit: Sales Revenue (Revenue account)
    const salesAmount = parseFloat(sale.subtotal.toString()) - parseFloat(sale.discountAmount.toString());
    items.push({
      accountId: accounts.salesRevenue.id,
      description: `Sale - Invoice ${sale.invoiceNumber}`,
      debit: 0,
      credit: salesAmount,
    });

    // Credit: VAT Output (Liability account)
    if (parseFloat(sale.taxAmount.toString()) > 0) {
      items.push({
        accountId: accounts.vatOutput.id,
        description: `VAT on sale - Invoice ${sale.invoiceNumber}`,
        debit: 0,
        credit: parseFloat(sale.taxAmount.toString()),
      });
    }

    // Debit: Cost of Goods Sold (Expense account)
    // Credit: Inventory (Asset account)
    let totalCost = 0;
    for (const item of sale.items) {
      const costPrice = parseFloat(item.product.costPrice.toString());
      const quantity = parseFloat(item.quantity.toString());
      totalCost += costPrice * quantity;
    }

    if (totalCost > 0) {
      items.push({
        accountId: accounts.costOfGoodsSold.id,
        description: `COGS - Invoice ${sale.invoiceNumber}`,
        debit: totalCost,
        credit: 0,
      });

      items.push({
        accountId: accounts.inventory.id,
        description: `Inventory reduction - Invoice ${sale.invoiceNumber}`,
        debit: 0,
        credit: totalCost,
      });
    }

    return await this.createJournalEntry({
      entryDate: sale.invoiceDate,
      referenceType: 'sale',
      referenceId: sale.id,
      description: `Sale - Invoice ${sale.invoiceNumber}`,
      createdById: userId,
      items,
    });
  }

  /**
   * Create journal entry for a purchase transaction
   */
  static async createPurchaseJournalEntry(purchase: any, userId: string) {
    const accounts = await this.getSystemAccounts();

    const items: JournalItemInput[] = [];

    // Debit: Inventory (Asset account)
    const inventoryAmount = parseFloat(purchase.subtotal.toString()) - parseFloat(purchase.discountAmount.toString());
    items.push({
      accountId: accounts.inventory.id,
      description: `Purchase from ${purchase.vendor.name} - Bill ${purchase.purchaseNumber}`,
      debit: inventoryAmount,
      credit: 0,
    });

    // Debit: VAT Input (Asset account - recoverable)
    if (parseFloat(purchase.taxAmount.toString()) > 0) {
      items.push({
        accountId: accounts.vatInput.id,
        description: `VAT on purchase - Bill ${purchase.purchaseNumber}`,
        debit: parseFloat(purchase.taxAmount.toString()),
        credit: 0,
      });
    }

    // Credit: Accounts Payable (Liability account)
    items.push({
      accountId: accounts.accountsPayable.id,
      description: `Purchase from ${purchase.vendor.name} - Bill ${purchase.purchaseNumber}`,
      debit: 0,
      credit: parseFloat(purchase.totalAmount.toString()),
    });

    return await this.createJournalEntry({
      entryDate: purchase.purchaseDate,
      referenceType: 'purchase',
      referenceId: purchase.id,
      description: `Purchase - Bill ${purchase.purchaseNumber}`,
      createdById: userId,
      items,
    });
  }

  /**
   * Create journal entry for payment received from customer
   */
  static async createPaymentReceivedEntry(payment: any, userId: string) {
    const accounts = await this.getSystemAccounts();

    const items: JournalItemInput[] = [];

    // Debit: Cash/Bank (Asset account)
    const cashAccountId = payment.paymentMode === 'CASH' 
      ? accounts.cash.id 
      : accounts.bank.id;

    items.push({
      accountId: cashAccountId,
      description: `Payment received from ${payment.customer?.name || 'Customer'} - ${payment.paymentNumber}`,
      debit: parseFloat(payment.amount.toString()),
      credit: 0,
    });

    // Credit: Accounts Receivable (Asset account)
    items.push({
      accountId: accounts.accountsReceivable.id,
      description: `Payment for Invoice ${payment.sale?.invoiceNumber || ''} - ${payment.paymentNumber}`,
      debit: 0,
      credit: parseFloat(payment.amount.toString()),
    });

    return await this.createJournalEntry({
      entryDate: payment.paymentDate,
      referenceType: 'payment_received',
      referenceId: payment.id,
      description: `Payment received - ${payment.paymentNumber}`,
      createdById: userId,
      items,
    });
  }

  /**
   * Create journal entry for payment made to vendor
   */
  static async createPaymentMadeEntry(payment: any, userId: string) {
    const accounts = await this.getSystemAccounts();

    const items: JournalItemInput[] = [];

    // Debit: Accounts Payable (Liability account)
    items.push({
      accountId: accounts.accountsPayable.id,
      description: `Payment to ${payment.vendor?.name || 'Vendor'} - ${payment.paymentNumber}`,
      debit: parseFloat(payment.amount.toString()),
      credit: 0,
    });

    // Credit: Cash/Bank (Asset account)
    const cashAccountId = payment.paymentMode === 'CASH' 
      ? accounts.cash.id 
      : accounts.bank.id;

    items.push({
      accountId: cashAccountId,
      description: `Payment for Bill ${payment.purchase?.purchaseNumber || ''} - ${payment.paymentNumber}`,
      debit: 0,
      credit: parseFloat(payment.amount.toString()),
    });

    return await this.createJournalEntry({
      entryDate: payment.paymentDate,
      referenceType: 'payment_made',
      referenceId: payment.id,
      description: `Payment made - ${payment.paymentNumber}`,
      createdById: userId,
      items,
    });
  }

  /**
   * Get system accounts for automatic journal entries
   * These accounts must be created during initial setup
   */
  private static async getSystemAccounts() {
    const accountMap = {
      cash: await prisma.account.findFirst({ where: { code: '1001', isSystem: true } }),
      bank: await prisma.account.findFirst({ where: { code: '1002', isSystem: true } }),
      accountsReceivable: await prisma.account.findFirst({ where: { code: '1100', isSystem: true } }),
      inventory: await prisma.account.findFirst({ where: { code: '1300', isSystem: true } }),
      accountsPayable: await prisma.account.findFirst({ where: { code: '2100', isSystem: true } }),
      vatOutput: await prisma.account.findFirst({ where: { code: '2200', isSystem: true } }),
      vatInput: await prisma.account.findFirst({ where: { code: '1400', isSystem: true } }),
      salesRevenue: await prisma.account.findFirst({ where: { code: '4000', isSystem: true } }),
      costOfGoodsSold: await prisma.account.findFirst({ where: { code: '6000', isSystem: true } }),
    };

    // Validate all required accounts exist
    for (const [key, account] of Object.entries(accountMap)) {
      if (!account) {
        throw new Error(`System account not found: ${key}. Please run database seed.`);
      }
    }

    return accountMap as Record<keyof typeof accountMap, NonNullable<typeof accountMap[keyof typeof accountMap]>>;
  }

  /**
   * Get account balance
   */
  static async getAccountBalance(accountId: string, upToDate?: Date) {
    const whereClause: any = {
      accountId,
      journalEntry: {
        isPosted: true,
      },
    };

    if (upToDate) {
      whereClause.journalEntry.entryDate = {
        lte: upToDate,
      };
    }

    const items = await prisma.journalItem.findMany({
      where: whereClause,
    });

    let balance = 0;
    for (const item of items) {
      balance += parseFloat(item.debit.toString()) - parseFloat(item.credit.toString());
    }

    return balance;
  }

  /**
   * Get trial balance
   */
  static async getTrialBalance(startDate?: Date, endDate?: Date) {
    const whereClause: any = {
      isPosted: true,
    };

    if (startDate && endDate) {
      whereClause.entryDate = {
        gte: startDate,
        lte: endDate,
      };
    }

    const entries = await prisma.journalEntry.findMany({
      where: whereClause,
      include: {
        items: {
          include: {
            account: true,
          },
        },
      },
    });

    // Aggregate by account
    const accountBalances = new Map<string, { account: any; debit: number; credit: number }>();

    for (const entry of entries) {
      for (const item of entry.items) {
        const existing = accountBalances.get(item.accountId);
        if (existing) {
          existing.debit += parseFloat(item.debit.toString());
          existing.credit += parseFloat(item.credit.toString());
        } else {
          accountBalances.set(item.accountId, {
            account: item.account,
            debit: parseFloat(item.debit.toString()),
            credit: parseFloat(item.credit.toString()),
          });
        }
      }
    }

    return Array.from(accountBalances.values()).map((item) => ({
      account: item.account,
      debit: item.debit,
      credit: item.credit,
      balance: item.debit - item.credit,
    }));
  }
}
