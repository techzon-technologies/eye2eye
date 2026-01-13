import { useState, useEffect, useMemo } from 'react';
import {
    Package,
    Search,
    Filter,
    Plus,
    Eye,
    AlertTriangle,
    Building2,
    MoreVertical,
    PlusCircle,
    TrendingDown
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useOptical } from '@/contexts/OpticalContext';
import { Product } from '@/types/optical';
import { ProductStockModal } from '@/components/sales/ProductStockModal';
import { AddProductDialog } from '@/components/product/AddProductDialog';
import { cn } from '@/lib/utils';

const categories = ['all', 'frame', 'lens', 'accessory', 'service'];

export default function Products() {
    const { products, branches, loadProducts } = useOptical();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedBranch, setSelectedBranch] = useState('all');
    const [selectedProductForStock, setSelectedProductForStock] = useState<Product | null>(null);
    const [isStockModalOpen, setIsStockModalOpen] = useState(false);

    useEffect(() => {
        loadProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.id?.toString().includes(searchTerm);
            const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

            // Filter by branch stock if a specific branch is selected
            if (selectedBranch !== 'all' && product.branchStock) {
                const branchStock = product.branchStock.find(bs => bs.branchId.toString() === selectedBranch);
                return matchesSearch && matchesCategory && branchStock && branchStock.quantity > 0;
            }

            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, selectedCategory, selectedBranch]);

    const getStockStatus = (stock: number) => {
        if (stock <= 0) return { label: 'Out of Stock', color: 'text-destructive bg-destructive/10 border-destructive/20' };
        if (stock <= 5) return { label: 'Low Stock', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' };
        return { label: 'In Stock', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' };
    };

    const handleShowStock = (product: Product) => {
        setSelectedProductForStock(product);
        setIsStockModalOpen(true);
    };

    return (
        <AppLayout>
            <div className="flex flex-col h-full space-y-6 animate-fade-in-up">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Product Inventory</h1>
                        <p className="text-muted-foreground mt-1">Manage items, track stock across branches, and view availability.</p>
                    </div>
                    <AddProductDialog />
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-background/50 p-4 rounded-xl border border-border backdrop-blur-sm">
                    <div className="md:col-span-2 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, code or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 bg-background/50 border-border focus:ring-primary/20"
                        />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="bg-background/50 border-border">
                            <div className="flex items-center gap-2">
                                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                                <SelectValue placeholder="Category" />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            {categories.map(cat => (
                                <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                        <SelectTrigger className="bg-background/50 border-border">
                            <div className="flex items-center gap-2">
                                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                                <SelectValue placeholder="All Branches" />
                            </div>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Branches</SelectItem>
                            {branches.map(branch => (
                                <SelectItem key={branch.id} value={branch.id!.toString()}>{branch.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Products Table */}
                <div className="glass-panel flex-1 rounded-xl overflow-hidden flex flex-col">
                    <div className="overflow-x-auto overflow-y-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
                                <TableRow className="border-border">
                                    <TableHead className="w-[60px]">ID</TableHead>
                                    <TableHead className="w-[80px]">Image</TableHead>
                                    <TableHead>Product Info</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Total Stock</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => {
                                        const status = getStockStatus(product.stock);
                                        return (
                                            <TableRow key={product.id} className="border-border hover:bg-muted/5 group transition-colors">
                                                <TableCell className="font-mono text-muted-foreground">{product.id}</TableCell>
                                                <TableCell>
                                                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center border border-border overflow-hidden">
                                                        {product.category === 'frame' ? <Package className="h-5 w-5 text-muted-foreground/50" /> : <TrendingDown className="h-5 w-5 text-muted-foreground/50" />}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-foreground group-hover:text-primary transition-colors">{product.name}</span>
                                                        <span className="text-xs font-mono text-muted-foreground">{product.code}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize border-primary/20 text-primary font-medium">
                                                        {product.category}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-mono font-bold text-foreground">
                                                    AED {product.price.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-right font-bold text-foreground">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {product.stock <= 5 && <AlertTriangle className="h-3 w-3 text-amber-500" />}
                                                        {product.stock}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge className={cn("text-[10px] font-bold uppercase tracking-wider h-5", status.color)}>
                                                        {status.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-primary hover:bg-primary/10"
                                                            onClick={() => handleShowStock(product)}
                                                            title="View Availability"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="bg-popover border-border">
                                                                <DropdownMenuItem className="cursor-pointer focus:bg-primary/10 transition-colors">
                                                                    Edit Product
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="cursor-pointer focus:bg-primary/10 transition-colors">Stock Adjustment</DropdownMenuItem>
                                                                <DropdownMenuItem className="text-destructive cursor-pointer focus:bg-destructive/10 transition-colors">Deactivate</DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center opacity-50">
                                                <Package className="h-12 w-12 mb-4 text-muted-foreground" />
                                                <p className="text-lg font-medium text-foreground">No products found</p>
                                                <p className="text-sm text-muted-foreground">Try adjusting your filters or search terms</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="p-4 border-t border-border bg-muted/20 text-xs text-muted-foreground flex justify-between items-center">
                        <span>Showing {filteredProducts.length} of {products.length} products</span>
                        <div className="flex gap-2">
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" /> <span>Normal</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-amber-500" /> <span>Low Stock</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-destructive" /> <span>Out of Stock</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ProductStockModal
                product={selectedProductForStock}
                isOpen={isStockModalOpen}
                onClose={() => setIsStockModalOpen(false)}
            />
        </AppLayout >
    );
}
