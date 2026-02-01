'use client';

// app/(dashboard)/pos/page.tsx
// Point of Sale Interface

import { useState, useEffect } from 'react';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Product = {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  sellingPrice: number;
  taxRate: number;
  image?: string;
  category?: {
    name: string;
  };
};

type CartItem = {
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  taxAmount: number;
  total: number;
};

export default function POSPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch products based on search
  useEffect(() => {
    const fetchProducts = async () => {
      if (searchQuery.length < 2) {
        setProducts([]);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `/api/products/search?q=${encodeURIComponent(searchQuery)}`
        );
        const data = await response.json();
        setProducts(data.data || []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchProducts, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Add product to cart
  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id);

    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      const unitPrice = product.sellingPrice;
      const quantity = 1;
      const subtotal = unitPrice * quantity;
      const taxAmount = subtotal * (product.taxRate / 100);
      const total = subtotal + taxAmount;

      setCart([
        ...cart,
        {
          product,
          quantity,
          unitPrice,
          subtotal,
          taxAmount,
          total,
        },
      ]);
    }

    setSearchQuery('');
    setProducts([]);
  };

  // Update quantity
  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) => {
        if (item.product.id === productId) {
          const subtotal = item.unitPrice * newQuantity;
          const taxAmount = subtotal * (item.product.taxRate / 100);
          const total = subtotal + taxAmount;

          return {
            ...item,
            quantity: newQuantity,
            subtotal,
            taxAmount,
            total,
          };
        }
        return item;
      })
    );
  };

  // Remove from cart
  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  // Calculate totals
  const cartTotals = cart.reduce(
    (acc, item) => ({
      subtotal: acc.subtotal + item.subtotal,
      tax: acc.tax + item.taxAmount,
      total: acc.total + item.total,
    }),
    { subtotal: 0, tax: 0, total: 0 }
  );

  // Clear cart
  const clearCart = () => {
    setCart([]);
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Point of Sale</h1>
            <p className="text-sm text-slate-500">Fast billing interface</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-green-600 border-green-200">
              Warehouse: Main
            </Badge>
            <Badge variant="outline" className="text-blue-600 border-blue-200">
              Cashier: John Doe
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-3 gap-6 p-6 overflow-hidden">
        {/* Left Section - Product Search & Selection */}
        <div className="col-span-2 flex flex-col gap-4">
          {/* Search Bar */}
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search by product name, SKU, or scan barcode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-lg border-slate-300"
                  autoFocus
                />
              </div>
            </CardContent>
          </Card>

          {/* Product Results */}
          <Card className="flex-1 overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Products</CardTitle>
            </CardHeader>
            <CardContent className="overflow-y-auto h-[calc(100%-60px)]">
              {loading ? (
                <div className="text-center py-8 text-slate-500">Loading...</div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {products.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      className="text-left p-4 rounded-lg border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all bg-white"
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-16 bg-slate-100 rounded-md flex items-center justify-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-md"
                            />
                          ) : (
                            <span className="text-2xl">📦</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500">{product.sku}</p>
                          <p className="text-lg font-bold text-blue-600 mt-1">
                            AED {product.sellingPrice.toFixed(3)}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery ? (
                <div className="text-center py-8 text-slate-500">
                  No products found
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Search for products to add to cart</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Section - Cart */}
        <div className="flex flex-col gap-4">
          {/* Cart Header */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-lg">Cart ({cart.length})</CardTitle>
                </div>
                {cart.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Cart Items */}
          <Card className="flex-1 overflow-hidden border-slate-200 shadow-sm">
            <CardContent className="p-0 h-full overflow-y-auto">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <ShoppingCart className="h-16 w-16 mb-3 opacity-50" />
                  <p>Cart is empty</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {cart.map((item) => (
                    <div key={item.product.id} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">
                            {item.product.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            AED {item.unitPrice.toFixed(3)} each
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-red-600 hover:text-red-700 -mt-1"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="h-8 w-8 p-0"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="h-8 w-8 p-0"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">
                            AED {item.total.toFixed(3)}
                          </p>
                          <p className="text-xs text-slate-500">
                            Tax: AED {item.taxAmount.toFixed(3)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Totals and Payment */}
          <Card className="border-slate-200 shadow-lg">
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-semibold">
                  AED {cartTotals.subtotal.toFixed(3)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">VAT (5%):</span>
                <span className="font-semibold">
                  AED {cartTotals.tax.toFixed(3)}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between">
                <span className="text-lg font-bold text-slate-900">Total:</span>
                <span className="text-2xl font-bold text-blue-600">
                  AED {cartTotals.total.toFixed(3)}
                </span>
              </div>

              <Button
                className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                disabled={cart.length === 0}
                onClick={() => setIsPaymentOpen(true)}
              >
                <CreditCard className="h-5 w-5 mr-2" />
                Proceed to Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentDialog
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        total={cartTotals.total}
        cart={cart}
        onSuccess={() => {
          clearCart();
          setIsPaymentOpen(false);
        }}
      />
    </div>
  );
}

// Payment Dialog Component
function PaymentDialog({
  isOpen,
  onClose,
  total,
  cart,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  cart: CartItem[];
  onSuccess: () => void;
}) {
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'CARD' | 'BANK_TRANSFER'>('CASH');
  const [amountReceived, setAmountReceived] = useState('');
  const [processing, setProcessing] = useState(false);

  const change = parseFloat(amountReceived || '0') - total;

  const handlePayment = async () => {
    setProcessing(true);

    try {
      // Create sale
      const saleData = {
        warehouseId: 'default-warehouse-id', // Get from context
        invoiceDate: new Date().toISOString(),
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: item.product.taxRate,
        })),
        status: 'CONFIRMED',
        walkInCustomer: 'Walk-in Customer',
      };

      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData),
      });

      if (!response.ok) throw new Error('Failed to create sale');

      const result = await response.json();

      // Record payment
      const paymentData = {
        saleId: result.data.id,
        amount: total,
        paymentMode,
        paymentDate: new Date().toISOString(),
        paymentType: 'RECEIVED',
      };

      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData),
      });

      onSuccess();
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Total Amount */}
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <p className="text-sm text-blue-600 mb-1">Total Amount</p>
            <p className="text-3xl font-bold text-blue-700">
              AED {total.toFixed(3)}
            </p>
          </div>

          {/* Payment Mode */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPaymentMode('CASH')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  paymentMode === 'CASH'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200'
                }`}
              >
                <Banknote className="h-6 w-6 mx-auto mb-1" />
                <p className="text-xs font-medium">Cash</p>
              </button>
              <button
                onClick={() => setPaymentMode('CARD')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  paymentMode === 'CARD'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200'
                }`}
              >
                <CreditCard className="h-6 w-6 mx-auto mb-1" />
                <p className="text-xs font-medium">Card</p>
              </button>
              <button
                onClick={() => setPaymentMode('BANK_TRANSFER')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  paymentMode === 'BANK_TRANSFER'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200'
                }`}
              >
                <Smartphone className="h-6 w-6 mx-auto mb-1" />
                <p className="text-xs font-medium">Transfer</p>
              </button>
            </div>
          </div>

          {/* Amount Received */}
          {paymentMode === 'CASH' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount Received</label>
              <Input
                type="number"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                placeholder="0.000"
                className="text-lg h-12"
                step="0.001"
              />
              {change > 0 && (
                <p className="text-green-600 font-semibold">
                  Change: AED {change.toFixed(3)}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              onClick={handlePayment}
              disabled={
                processing ||
                (paymentMode === 'CASH' && parseFloat(amountReceived) < total)
              }
            >
              {processing ? 'Processing...' : 'Complete Payment'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
