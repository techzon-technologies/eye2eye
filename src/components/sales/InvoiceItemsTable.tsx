import { useState } from 'react';
import { Plus, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { InvoiceItem } from '@/types/optical';
import { mockProducts } from '@/lib/mock-data';

interface InvoiceItemsTableProps {
  items: InvoiceItem[];
  onChange: (items: InvoiceItem[]) => void;
}

const categoryColors: Record<string, string> = {
  frame: 'bg-primary/10 text-primary',
  lens: 'bg-success/10 text-success',
  accessory: 'bg-warning/10 text-warning',
  service: 'bg-chart-4/10 text-chart-4',
};

export function InvoiceItemsTable({ items, onChange }: InvoiceItemsTableProps) {
  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      productName: '',
      itemCode: '',
      category: 'frame',
      quantity: 1,
      rate: 0,
      discountPercent: 0,
      taxPercent: 18,
      amount: 0,
    };
    onChange([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<InvoiceItem>) => {
    const updatedItems = items.map((item) => {
      if (item.id !== id) return item;
      
      const updated = { ...item, ...updates };
      
      // Recalculate amount
      const subtotal = updated.quantity * updated.rate;
      const discount = subtotal * (updated.discountPercent / 100);
      const taxable = subtotal - discount;
      const tax = taxable * (updated.taxPercent / 100);
      updated.amount = taxable + tax;
      
      return updated;
    });
    onChange(updatedItems);
  };

  const selectProduct = (itemId: string, productId: string) => {
    const product = mockProducts.find((p) => p.id === productId);
    if (product) {
      updateItem(itemId, {
        productName: product.name,
        itemCode: product.code,
        category: product.category,
        rate: product.price,
        taxPercent: product.taxPercent,
      });
    }
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Quick add buttons for common products
  const quickAddProducts = mockProducts.slice(0, 4);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border bg-gradient-to-r from-muted/50 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Invoice Items</CardTitle>
              <p className="text-xs text-muted-foreground">{items.length} item(s) added</p>
            </div>
          </div>
        </div>
      </CardHeader>
      
      {/* Quick Add Buttons */}
      <div className="p-4 border-b border-border bg-muted/30">
        <p className="text-xs font-medium text-muted-foreground mb-2">Quick Add:</p>
        <div className="flex flex-wrap gap-2">
          {quickAddProducts.map((product) => (
            <Button
              key={product.id}
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => {
                const newItem: InvoiceItem = {
                  id: Date.now().toString(),
                  productName: product.name,
                  itemCode: product.code,
                  category: product.category,
                  quantity: 1,
                  rate: product.price,
                  discountPercent: 0,
                  taxPercent: product.taxPercent,
                  amount: product.price * (1 + product.taxPercent / 100),
                };
                onChange([...items, newItem]);
              }}
            >
              <Plus className="h-3 w-3" />
              {product.name.split(' ').slice(0, 2).join(' ')}
            </Button>
          ))}
        </div>
      </div>
      
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/20 hover:bg-muted/20">
              <TableHead className="w-[280px] font-semibold">Product</TableHead>
              <TableHead className="font-semibold">Code</TableHead>
              <TableHead className="w-[80px] text-center font-semibold">Qty</TableHead>
              <TableHead className="w-[120px] text-right font-semibold">Rate</TableHead>
              <TableHead className="w-[70px] text-center font-semibold">Disc%</TableHead>
              <TableHead className="w-[70px] text-center font-semibold">Tax%</TableHead>
              <TableHead className="w-[120px] text-right font-semibold">Amount</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id} className="hover:bg-accent/30 animate-fade-in" style={{ animationDelay: `${index * 30}ms` }}>
                <TableCell>
                  <Select onValueChange={(value) => selectProduct(item.id, value)}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select product">
                        {item.productName ? (
                          <span className="flex items-center gap-2">
                            <Badge variant="secondary" className={`text-[10px] ${categoryColors[item.category]}`}>
                              {item.category}
                            </Badge>
                            <span className="truncate">{item.productName}</span>
                          </span>
                        ) : (
                          'Select product'
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {mockProducts.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          <span className="flex items-center gap-2">
                            <Badge variant="secondary" className={`text-[10px] ${categoryColors[product.category]}`}>
                              {product.category}
                            </Badge>
                            {product.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                    {item.itemCode || '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value) || 1 })}
                    className="h-10 text-center font-medium"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-right font-mono"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={item.discountPercent}
                    onChange={(e) => updateItem(item.id, { discountPercent: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-center"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={item.taxPercent}
                    onChange={(e) => updateItem(item.id, { taxPercent: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-center"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-mono text-base font-semibold text-foreground">
                    {formatCurrency(item.amount)}
                  </span>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.id)}
                    className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Package className="h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-2 text-muted-foreground">No items added yet</p>
                    <p className="text-sm text-muted-foreground">Use quick add buttons or click below</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="border-t border-border p-4 bg-muted/20">
          <Button variant="outline" onClick={addItem} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Custom Item
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
