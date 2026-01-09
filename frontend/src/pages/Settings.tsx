import { useState } from 'react';
import { Save, Building2, Receipt, Palette } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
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
            <div className="h-full overflow-y-auto custom-scrollbar p-6 lg:p-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Settings</h1>
                    <p className="text-muted-foreground mt-2">Manage your shop details and preferences</p>
                </div>

                <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                        <TabsTrigger value="general" className="gap-2">
                            <Building2 className="h-4 w-4" />
                            General
                        </TabsTrigger>
                        <TabsTrigger value="billing" className="gap-2">
                            <Receipt className="h-4 w-4" />
                            Billing
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="mt-6 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Shop Details</CardTitle>
                                <CardDescription>
                                    Enter the details that will appear on invoices and reports.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Shop Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="max-w-md"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Input
                                        id="address"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="max-w-md"
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 max-w-md">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="billing" className="mt-6 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Billing Configuration</CardTitle>
                                <CardDescription>
                                    Set up your tax and currency preferences.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="gstNo">GST / Tax ID Number</Label>
                                    <Input
                                        id="gstNo"
                                        name="gstNo"
                                        value={formData.gstNo}
                                        onChange={handleChange}
                                        className="max-w-md"
                                        placeholder="e.g. GSTIN123456789"
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 max-w-md">
                                    <div className="space-y-2">
                                        <Label htmlFor="taxRate">Default Tax Rate (%)</Label>
                                        <Input
                                            id="taxRate"
                                            name="taxRate"
                                            type="number"
                                            value={formData.taxRate}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="currency">Currency Symbol</Label>
                                        <Input
                                            id="currency"
                                            name="currency"
                                            value={formData.currency}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <div className="flex justify-end pt-4">
                    <Button onClick={handleSave} size="lg" className="gap-2">
                        <Save className="h-4 w-4" />
                        Save Changes
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
