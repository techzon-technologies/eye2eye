import { useState, useEffect } from 'react';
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
import { productAPI } from '@/services/api';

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

  const [products, setProducts] = useState<any[]>([]);

  // Fetch products when component mounts
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productAPI.getAll();
        if (response.success && response.data) {
          setProducts(response.data);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  const selectProduct = (itemId: string, productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      updateItem(itemId, {
        productId: product.id,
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
  const quickAddProducts = products.slice(0, 4);

  return (
    <div className="glass-panel flex-1 rounded-xl flex flex-col overflow-hidden">
      <div className="p-4 border-b border-border bg-white/5 dark:bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Package className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">Invoice Items</h3>
            <p className="text-xs text-muted-foreground">{items.length} item(s) added</p>
          </div>
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="p-4 border-b border-border bg-white/5 dark:bg-white/5">
        <p className="text-xs font-medium text-muted-foreground mb-2">Quick Add:</p>
        <div className="flex flex-wrap gap-2">
          {quickAddProducts.map((product) => (
            <Button
              key={product.id}
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5 border-border bg-background/50 hover:bg-primary/20 hover:text-primary hover:border-primary/50 text-muted-foreground hover:text-primary-foreground dark:hover:text-primary"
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

      <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
        <Table>
          <TableHeader className="bg-white/5 sticky top-0 z-10 backdrop-blur-md">
            <TableRow className="border-border hover:bg-white/5">
              <TableHead className="w-[280px] font-semibold text-foreground/70">Product</TableHead>
              <TableHead className="font-semibold text-foreground/70">Code</TableHead>
              <TableHead className="w-[80px] text-center font-semibold text-foreground/70">Qty</TableHead>
              <TableHead className="w-[120px] text-right font-semibold text-foreground/70">Rate</TableHead>
              <TableHead className="w-[100px] text-center font-semibold text-foreground/70">Disc%</TableHead>
              <TableHead className="w-[100px] text-center font-semibold text-foreground/70">Tax%</TableHead>
              <TableHead className="w-[120px] text-right font-semibold text-foreground/70">Amount</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id} className="border-border hover:bg-muted/5 transition-colors animate-fade-in" style={{ animationDelay: `${index * 30}ms` }}>
                <TableCell>
                  <Select onValueChange={(value) => selectProduct(item.id, value)}>
                    <SelectTrigger className="h-10 border-border bg-transparent text-foreground focus:ring-0">
                      <SelectValue placeholder="Select product">
                        {item.productName ? (
                          <span className="flex items-center gap-2">
                            <Badge variant="secondary" className={`text-[10px] border-0 ${categoryColors[item.category]}`}>
                              {item.category}
                            </Badge>
                            <span className="truncate">{item.productName}</span>
                          </span>
                        ) : (
                          'Select product'
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border text-foreground">
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id} className="focus:bg-accent focus:text-accent-foreground">
                          <span className="flex items-center gap-2">
                            <Badge variant="secondary" className={`text-[10px] border-0 ${categoryColors[product.category]}`}>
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
                  <span className="font-mono text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded border border-border">
                    {item.itemCode || '-'}
                  </span>
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value) || 1 })}
                    className="h-10 text-center font-medium bg-muted/10 border-border text-foreground focus:bg-background/50 placeholder:text-muted-foreground/30"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-right font-mono bg-muted/10 border-border text-foreground focus:bg-background/50 placeholder:text-muted-foreground/30"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={item.discountPercent}
                    onChange={(e) => updateItem(item.id, { discountPercent: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-center bg-muted/10 border-border text-foreground focus:bg-background/50 placeholder:text-muted-foreground/30"
                    placeholder="0"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={item.taxPercent}
                    onChange={(e) => updateItem(item.id, { taxPercent: parseFloat(e.target.value) || 0 })}
                    className="h-10 text-center bg-muted/10 border-border text-foreground focus:bg-background/50 placeholder:text-muted-foreground/30"
                    placeholder="0"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <span className="font-mono text-base font-bold text-foreground">
                    {formatCurrency(item.amount)}
                  </span>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.id)}
                    className="h-9 w-9 text-red-500 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center border-0">
                  <div className="flex flex-col items-center justify-center">
                    <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center mb-3">
                      <Package className="h-8 w-8 text-muted-foreground/40" />
                    </div>
                    <p className="mt-2 text-muted-foreground">No items added yet</p>
                    <p className="text-sm text-muted-foreground">Use quick add buttons or click below</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="border-t border-border p-4 bg-muted/5">
        <Button variant="outline" onClick={addItem} className="gap-2 w-full border-dashed border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5 h-12">
          <Plus className="h-4 w-4" />
          Add Custom Item row
        </Button>
      </div>
    </div>
  );
}
