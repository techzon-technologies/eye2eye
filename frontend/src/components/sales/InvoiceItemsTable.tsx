import { useState, useEffect } from 'react';
import { Plus, Trash2, Package, Eye, PlusCircle, Search, Check, ChevronsUpDown } from 'lucide-react';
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
import { InvoiceItem, Product } from '@/types/optical';
import { productAPI } from '@/services/api';
import { ProductStockModal } from './ProductStockModal';
import { AddProductDialog } from '../product/AddProductDialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from '@/lib/utils';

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
  const [selectedProductForStock, setSelectedProductForStock] = useState<Product | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

  const showStockModal = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setSelectedProductForStock(product);
      setIsStockModalOpen(true);
    }
  };

  const addProductToInvoice = (product: Product) => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      productId: product.id,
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
    setIsSearchOpen(false);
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
        <AddProductDialog
          onSuccess={() => {
            // Re-fetch products to update the list
            productAPI.getAll().then(res => {
              if (res.success && res.data) setProducts(res.data);
            });
          }}
          trigger={
            <Button size="sm" className="gradient-primary text-black font-bold h-9 px-4 shadow-lg shadow-primary/10">
              <PlusCircle className="h-4 w-4 mr-2" /> Add New Product
            </Button>
          }
        />
      </div>

      {/* Product Search Bar */}
      <div className="p-4 border-b border-border bg-white/5 dark:bg-white/5 flex flex-col gap-2">
        <p className="text-xs font-medium text-white/70 mb-1 flex items-center gap-2">
          <Search className="h-3 w-3" /> Search and Add Products:
        </p>
        <div className="flex gap-2">
          <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={isSearchOpen}
                className="w-full justify-between bg-background/50 border-border h-11 text-muted-foreground hover:text-foreground hover:bg-white/10"
              >
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 opacity-50" />
                  <span>Search by Name or Item Code...</span>
                </div>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 glass-panel border-border shadow-2xl z-50">
              <Command className="bg-transparent">
                <CommandInput
                  placeholder="Type product name or code..."
                  className="h-11 border-none focus:ring-0 bg-transparent text-foreground"
                />
                <CommandList className="max-h-[300px] overflow-y-auto custom-scrollbar">
                  <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
                    No products found.
                  </CommandEmpty>
                  <CommandGroup heading="Available Products" className="px-2">
                    {products.map((product) => (
                      <CommandItem
                        key={product.id}
                        value={`${product.name} ${product.code}`}
                        onSelect={() => addProductToInvoice(product)}
                        className="flex items-center justify-between py-3 px-4 rounded-lg cursor-pointer hover:bg-primary/20 aria-selected:bg-primary/30 transition-colors mb-1"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-foreground">{product.name}</span>
                          <span className="text-[10px] font-mono text-muted-foreground uppercase opacity-70">
                            {product.code} • {product.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="font-mono text-[10px] border-primary/30 text-primary">
                            {new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED' }).format(product.price)}
                          </Badge>
                          <Plus className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            onClick={addItem}
            className="h-11 px-4 border border-dashed border-border hover:border-primary/50 hover:bg-primary/5 text-muted-foreground hover:text-primary shrink-0"
            title="Add blank custom row"
          >
            <PlusCircle className="h-5 w-5" />
          </Button>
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
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-1">
                      {item.productId ? (
                        <div className="flex-1 flex items-center gap-2 p-2 rounded-md bg-muted/10 border border-border/50">
                          <Badge variant="secondary" className={`text-[10px] border-0 shrink-0 ${categoryColors[item.category]}`}>
                            {item.category}
                          </Badge>
                          <span className="truncate text-sm font-medium">{item.productName}</span>
                        </div>
                      ) : (
                        <div className="flex-1 space-y-2">
                          <Input
                            placeholder="Enter item name..."
                            value={item.productName}
                            onChange={(e) => updateItem(item.id, { productName: e.target.value })}
                            className="h-9 text-sm bg-muted/5 focus:bg-background border-border"
                          />
                          <div className="flex items-center gap-2">
                            <Select
                              value={item.category}
                              onValueChange={(v) => updateItem(item.id, { category: v as any })}
                            >
                              <SelectTrigger className="h-7 text-[10px] w-24 bg-muted/5 border-border">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.keys(categoryColors).map(cat => (
                                  <SelectItem key={cat} value={cat} className="text-[10px] uppercase">{cat}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <span className="text-[10px] text-muted-foreground italic">← Select category</span>
                          </div>
                        </div>
                      )}

                      {!item.productId && (
                        <Select onValueChange={(value) => selectProduct(item.id, value)}>
                          <SelectTrigger className="w-10 h-9 p-0 border-border bg-primary/10 hover:bg-primary/20 flex items-center justify-center">
                            <Plus className="h-4 w-4 text-primary" />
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
                      )}

                      {item.productId && (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary hover:bg-primary/10"
                            onClick={() => showStockModal(item.productId!)}
                            title="View Branch Stock"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:bg-muted/10"
                            onClick={() => updateItem(item.id, { productId: undefined, itemCode: '' })}
                            title="Switch to custom"
                          >
                            <Plus className="h-4 w-4 rotate-45 transform" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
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
                    <p className="text-sm text-muted-foreground">Search products above or add a custom row</p>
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

      <ProductStockModal
        product={selectedProductForStock}
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
      />
    </div>
  );
}
