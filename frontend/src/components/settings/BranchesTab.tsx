import React, { useState } from 'react';
import { Building2, Plus, MapPin, Phone, Check, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOptical } from '@/contexts/OpticalContext';
import { useToast } from '@/hooks/use-toast';
import { branchAPI } from '@/services/api';

export function BranchesTab() {
    const { branches, loadBranches } = useOptical();
    const { toast } = useToast();
    const [isAdding, setIsAdding] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        city: '',
        area: '',
        address: '',
        phone: '',
        isActive: true
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await branchAPI.create(formData);
            if (response.success) {
                toast({
                    title: 'Success',
                    description: 'Branch created successfully',
                });
                setIsAdding(false);
                setFormData({ name: '', city: '', area: '', address: '', phone: '', isActive: true });
                await loadBranches();
            }
        } catch (err) {
            toast({
                title: 'Error',
                description: 'Failed to create branch',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium text-foreground">Shop Branches</h3>
                    <p className="text-sm text-muted-foreground">Manage your multiple locations and service centers</p>
                </div>
                <Button onClick={() => setIsAdding(!isAdding)} variant={isAdding ? "ghost" : "default"} className="gap-2">
                    {isAdding ? "Cancel" : <><Plus className="h-4 w-4" /> Add Branch</>}
                </Button>
            </div>

            {isAdding && (
                <Card className="animate-scale-in border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-sm">New Branch Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="b-name">Branch Name</Label>
                                <Input
                                    id="b-name"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Downtown Gallery"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="b-phone">Phone</Label>
                                <Input
                                    id="b-phone"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+91 ..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="b-city">City</Label>
                                <Input
                                    id="b-city"
                                    required
                                    value={formData.city}
                                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                                    placeholder="e.g. Mumbai"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="b-area">Area / Locality</Label>
                                <Input
                                    id="b-area"
                                    value={formData.area}
                                    onChange={e => setFormData({ ...formData, area: e.target.value })}
                                    placeholder="e.g. Bandra West"
                                />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <Label htmlFor="b-address">Full Address</Label>
                                <Input
                                    id="b-address"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Street name, landmark, etc."
                                />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                                <Button type="submit" disabled={loading} className="gradient-primary text-black font-bold">
                                    {loading ? "Saving..." : "Create Branch"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {branches.map((branch) => (
                    <Card key={branch.id} className="group hover:border-primary/50 transition-all bg-background/50">
                        <CardContent className="p-5">
                            <div className="flex items-start justify-between">
                                <div className="flex gap-4">
                                    <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                                        <Building2 className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-lg text-foreground">{branch.name}</h4>
                                            {branch.isActive ? (
                                                <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[10px] h-4">Active</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-[10px] h-4">Inactive</Badge>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1.5">
                                                <MapPin className="h-3.5 w-3.5" />
                                                <span>{branch.city}{branch.area ? `, ${branch.area}` : ''}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Phone className="h-3.5 w-3.5" />
                                                <span>{branch.phone || 'No phone'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Settings2 className="h-4 w-4" />
                                </Button>
                            </div>
                            {branch.address && (
                                <p className="mt-4 text-xs text-muted-foreground italic border-t border-border/50 pt-2">
                                    {branch.address}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
