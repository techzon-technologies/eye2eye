import { useState } from 'react';
import { Save, Building2, Receipt, Palette } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { BranchesTab } from '@/components/settings/BranchesTab';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useOptical } from '@/contexts/OpticalContext';
import { useToast } from '@/hooks/use-toast';
import { ShopSettings } from '@/types/optical';

export default function Settings() {
    const { settings, updateSettings } = useOptical();
    const { toast } = useToast();
    const [formData, setFormData] = useState<ShopSettings>(settings);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'taxRate' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSave = () => {
        updateSettings(formData);
        toast({
            title: 'Settings Saved',
            description: 'Your changes have been successfully saved.',
        });
    };

    return (
        <AppLayout>
            <div className="h-full flex flex-col overflow-hidden bg-muted/5 relative">
                {/* Header with Glassmorphism */}
                <div className="flex-none p-6 lg:p-8 flex items-center justify-between border-b border-white/10 bg-background/60 backdrop-blur-xl z-10 sticky top-0">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                            Settings
                        </h1>
                        <p className="text-muted-foreground">Manage your shop preferences and configuration</p>
                    </div>
                    <Button onClick={handleSave} size="lg" className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                        <Save className="h-4 w-4" />
                        Save Changes
                    </Button>
                </div>

                {/* Main Content Scrollable Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8">
                    <div className="max-w-6xl mx-auto">
                        <Tabs defaultValue="general" className="space-y-8">
                            <TabsList className="w-full justify-start h-auto p-1 bg-background/50 backdrop-blur-md border border-border/50 rounded-xl gap-2">
                                <TabsTrigger
                                    value="general"
                                    className="gap-2 px-6 py-3 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                                >
                                    <Building2 className="h-4 w-4" />
                                    General Info
                                </TabsTrigger>
                                <TabsTrigger
                                    value="billing"
                                    className="gap-2 px-6 py-3 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                                >
                                    <Receipt className="h-4 w-4" />
                                    Billing & Tax
                                </TabsTrigger>
                                <TabsTrigger
                                    value="branches"
                                    className="gap-2 px-6 py-3 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"
                                >
                                    <Palette className="h-4 w-4" />
                                    Branches
                                </TabsTrigger>
                            </TabsList>

                            {/* General Tab */}
                            <TabsContent value="general" className="space-y-6 slide-in-from-bottom-5 animate-in fade-in duration-500">
                                <div className="grid gap-6 md:grid-cols-2">
                                    <Card className="border-border/50 bg-background/40 backdrop-blur-sm hover:bg-background/60 transition-colors">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Building2 className="w-5 h-5 text-primary" />
                                                Shop Identity
                                            </CardTitle>
                                            <CardDescription>Basic information about your optical store.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="name">Shop Name</Label>
                                                <Input
                                                    id="name"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    className="bg-background/50"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="email">Email Address</Label>
                                                <Input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    className="bg-background/50"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="phone">Phone Number</Label>
                                                <Input
                                                    id="phone"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    className="bg-background/50"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="border-border/50 bg-background/40 backdrop-blur-sm hover:bg-background/60 transition-colors">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Building2 className="w-5 h-5 text-primary" />
                                                Location
                                            </CardTitle>
                                            <CardDescription>Where your main branch is located.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-2">
                                                <Label htmlFor="address">Full Address</Label>
                                                <textarea
                                                    id="address"
                                                    name="address"
                                                    value={formData.address}
                                                    onChange={(e: any) => handleChange(e)}
                                                    className="flex min-h-[120px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* Billing Tab */}
                            <TabsContent value="billing" className="space-y-6 slide-in-from-bottom-5 animate-in fade-in duration-500">
                                <Card className="border-border/50 bg-background/40 backdrop-blur-sm">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Receipt className="w-5 h-5 text-primary" />
                                            Tax & Currency
                                        </CardTitle>
                                        <CardDescription>Configure how your invoices are calculated.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-6 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="gstNo">GST / VAT Number</Label>
                                            <Input
                                                id="gstNo"
                                                name="gstNo"
                                                value={formData.gstNo}
                                                onChange={handleChange}
                                                placeholder="e.g. 29ABCDE1234F1Z5"
                                                className="bg-background/50 font-mono"
                                            />
                                        </div>
                                        <div className="space-y-2 hidden md:block"></div> {/* Spacer */}

                                        <div className="space-y-2">
                                            <Label htmlFor="taxRate">Default Tax Rate (%)</Label>
                                            <div className="relative">
                                                <Input
                                                    id="taxRate"
                                                    name="taxRate"
                                                    type="number"
                                                    value={formData.taxRate}
                                                    onChange={handleChange}
                                                    className="bg-background/50 pr-8"
                                                />
                                                <span className="absolute right-3 top-2.5 text-muted-foreground text-sm">%</span>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="currency">Currency Symbol</Label>
                                            <Input
                                                id="currency"
                                                name="currency"
                                                value={formData.currency}
                                                onChange={handleChange}
                                                className="bg-background/50"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Branches Tab */}
                            <TabsContent value="branches" className="mt-6 space-y-6 slide-in-from-bottom-5 animate-in fade-in duration-500">
                                <BranchesTab />
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
