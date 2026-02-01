// lib/inventory/stock-manager.ts
// Inventory Management System

import { prisma } from '@/lib/prisma';
import { Decimal } from '@prisma/client/runtime/library';
import { MovementType } from '@prisma/client';

export type StockMovementInput = {
  productId: string;
  warehouseId: string;
  movementType: MovementType;
  quantity: number;
  referenceType?: string;
  referenceId?: string;
  remarks?: string;
};

/**
 * Stock Manager
 * Handles all inventory operations
 */
export class StockManager {
  /**
   * Record stock movement and update stock levels
   */
  static async recordStockMovement(input: StockMovementInput) {
    // Get current stock
    const currentStock = await this.getCurrentStock(
      input.productId,
      input.warehouseId
    );

    // Calculate new stock
    let stockAfter = currentStock;
    if (input.movementType === 'IN' || input.movementType === 'TRANSFER_IN') {
      stockAfter += input.quantity;
    } else if (input.movementType === 'OUT' || input.movementType === 'TRANSFER_OUT') {
      stockAfter -= input.quantity;

      // Check for negative stock
      if (stockAfter < 0) {
        const product = await prisma.product.findUnique({
          where: { id: input.productId },
        });
        throw new Error(
          `Insufficient stock for product ${product?.name}. Available: ${currentStock}, Required: ${input.quantity}`
        );
      }
    }

    // Create stock movement record
    const movement = await prisma.stockMovement.create({
      data: {
        productId: input.productId,
        warehouseId: input.warehouseId,
        movementType: input.movementType,
        quantity: new Decimal(input.quantity),
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        remarks: input.remarks,
        stockBefore: new Decimal(currentStock),
        stockAfter: new Decimal(stockAfter),
      },
      include: {
        product: true,
        warehouse: true,
      },
    });

    return movement;
  }

  /**
   * Record stock movements for a sale
   */
  static async recordSaleStockMovements(sale: any) {
    const movements = [];

    for (const item of sale.items) {
      const movement = await this.recordStockMovement({
        productId: item.productId,
        warehouseId: sale.warehouseId,
        movementType: 'OUT',
        quantity: parseFloat(item.quantity.toString()),
        referenceType: 'sale',
        referenceId: sale.id,
        remarks: `Sale - Invoice ${sale.invoiceNumber}`,
      });

      movements.push(movement);
    }

    return movements;
  }

  /**
   * Record stock movements for a purchase
   */
  static async recordPurchaseStockMovements(purchase: any) {
    const movements = [];

    for (const item of purchase.items) {
      const movement = await this.recordStockMovement({
        productId: item.productId,
        warehouseId: purchase.warehouseId,
        movementType: 'IN',
        quantity: parseFloat(item.quantity.toString()),
        referenceType: 'purchase',
        referenceId: purchase.id,
        remarks: `Purchase - Bill ${purchase.purchaseNumber}`,
      });

      movements.push(movement);
    }

    return movements;
  }

  /**
   * Reverse stock movements (for returns)
   */
  static async reverseStockMovements(referenceType: string, referenceId: string) {
    const movements = await prisma.stockMovement.findMany({
      where: {
        referenceType,
        referenceId,
      },
    });

    const reversedMovements = [];

    for (const movement of movements) {
      // Create reverse movement
      const reversedType: MovementType =
        movement.movementType === 'OUT' ? 'IN' : 'OUT';

      const reversed = await this.recordStockMovement({
        productId: movement.productId,
        warehouseId: movement.warehouseId,
        movementType: reversedType,
        quantity: parseFloat(movement.quantity.toString()),
        referenceType: `${referenceType}_return`,
        referenceId: referenceId,
        remarks: `Reversal of ${movement.remarks}`,
      });

      reversedMovements.push(reversed);
    }

    return reversedMovements;
  }

  /**
   * Get current stock for a product in a warehouse
   */
  static async getCurrentStock(productId: string, warehouseId: string): Promise<number> {
    // Get the last stock movement to get current stock
    const lastMovement = await prisma.stockMovement.findFirst({
      where: {
        productId,
        warehouseId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (lastMovement) {
      return parseFloat(lastMovement.stockAfter.toString());
    }

    return 0;
  }

  /**
   * Get stock across all warehouses for a product
   */
  static async getTotalStock(productId: string) {
    const warehouses = await prisma.warehouse.findMany({
      where: { isActive: true },
    });

    const stockByWarehouse = [];
    let totalStock = 0;

    for (const warehouse of warehouses) {
      const stock = await this.getCurrentStock(productId, warehouse.id);
      totalStock += stock;
      stockByWarehouse.push({
        warehouse,
        stock,
      });
    }

    return {
      totalStock,
      stockByWarehouse,
    };
  }

  /**
   * Get low stock products
   */
  static async getLowStockProducts(warehouseId?: string) {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        trackInventory: true,
        minStockLevel: {
          gt: 0,
        },
      },
      include: {
        category: true,
      },
    });

    const lowStockProducts = [];

    for (const product of products) {
      if (warehouseId) {
        const stock = await this.getCurrentStock(product.id, warehouseId);
        const minLevel = parseFloat(product.minStockLevel?.toString() || '0');

        if (stock <= minLevel) {
          lowStockProducts.push({
            product,
            currentStock: stock,
            minStockLevel: minLevel,
            warehouseId,
          });
        }
      } else {
        // Check across all warehouses
        const { totalStock } = await this.getTotalStock(product.id);
        const minLevel = parseFloat(product.minStockLevel?.toString() || '0');

        if (totalStock <= minLevel) {
          lowStockProducts.push({
            product,
            currentStock: totalStock,
            minStockLevel: minLevel,
          });
        }
      }
    }

    return lowStockProducts;
  }

  /**
   * Get stock valuation using different methods
   */
  static async getStockValuation(
    method: 'FIFO' | 'LIFO' | 'AVERAGE' = 'AVERAGE',
    warehouseId?: string
  ) {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        trackInventory: true,
      },
      include: {
        category: true,
      },
    });

    const valuations = [];
    let totalValue = 0;

    for (const product of products) {
      let stock = 0;
      if (warehouseId) {
        stock = await this.getCurrentStock(product.id, warehouseId);
      } else {
        const { totalStock } = await this.getTotalStock(product.id);
        stock = totalStock;
      }

      // For simplicity, we'll use cost price for valuation
      // In production, you'd implement actual FIFO/LIFO/Average cost calculation
      const costPrice = parseFloat(product.costPrice.toString());
      const value = stock * costPrice;

      totalValue += value;

      valuations.push({
        product,
        stock,
        costPrice,
        value,
      });
    }

    return {
      totalValue,
      valuations,
    };
  }

  /**
   * Transfer stock between warehouses
   */
  static async transferStock(
    productId: string,
    fromWarehouseId: string,
    toWarehouseId: string,
    quantity: number,
    remarks?: string
  ) {
    // Check if sufficient stock available
    const currentStock = await this.getCurrentStock(productId, fromWarehouseId);
    if (currentStock < quantity) {
      throw new Error(
        `Insufficient stock in source warehouse. Available: ${currentStock}, Required: ${quantity}`
      );
    }

    // Create OUT movement from source warehouse
    const outMovement = await this.recordStockMovement({
      productId,
      warehouseId: fromWarehouseId,
      movementType: 'TRANSFER_OUT',
      quantity,
      referenceType: 'transfer',
      remarks: remarks || 'Stock transfer',
    });

    // Create IN movement to destination warehouse
    const inMovement = await this.recordStockMovement({
      productId,
      warehouseId: toWarehouseId,
      movementType: 'TRANSFER_IN',
      quantity,
      referenceType: 'transfer',
      referenceId: outMovement.id,
      remarks: remarks || 'Stock transfer',
    });

    return {
      outMovement,
      inMovement,
    };
  }

  /**
   * Stock adjustment (for corrections)
   */
  static async adjustStock(
    productId: string,
    warehouseId: string,
    newQuantity: number,
    remarks: string
  ) {
    const currentStock = await this.getCurrentStock(productId, warehouseId);
    const difference = newQuantity - currentStock;

    if (difference === 0) {
      return null;
    }

    const movementType: MovementType = difference > 0 ? 'IN' : 'OUT';
    const quantity = Math.abs(difference);

    return await this.recordStockMovement({
      productId,
      warehouseId,
      movementType,
      quantity,
      referenceType: 'adjustment',
      remarks: remarks || 'Stock adjustment',
    });
  }

  /**
   * Get stock movement history
   */
  static async getStockHistory(
    productId: string,
    warehouseId?: string,
    startDate?: Date,
    endDate?: Date
  ) {
    const whereClause: any = {
      productId,
    };

    if (warehouseId) {
      whereClause.warehouseId = warehouseId;
    }

    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    return await prisma.stockMovement.findMany({
      where: whereClause,
      include: {
        product: true,
        warehouse: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
