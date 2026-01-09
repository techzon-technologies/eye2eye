import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useOptical } from '@/contexts/OpticalContext';
import { Customer } from '@/types/optical';

export function AddCustomerDialog() {
  const { toast } = useToast();
  const { addCustomer } = useOptical();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !mobile.trim()) {
      toast({
        title: 'Error',
        description: 'Name and mobile are required',
        variant: 'destructive',
      });
      return;
    }

    const newCustomer: Customer = {
      id: Date.now().toString(),
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      age: age ? parseInt(age) : undefined,
      createdAt: new Date(),
    };

    addCustomer(newCustomer);

    toast({
      title: 'Customer Added',
      description: `${name} has been added successfully.`,
    });

    // Reset form and close
    setName('');
    setMobile('');
    setEmail('');
    setAddress('');
    setAge('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 gradient-primary hover:opacity-90">
          <UserPlus className="h-4 w-4" />
          Add Customer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] glass-panel border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Add New Customer</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter customer details below. Name and mobile are required.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground/80">Full Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                required
                className="bg-background/50 border-input text-foreground placeholder:text-muted-foreground max-h-[120px] focus:border-primary/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile" className="text-foreground/80">Mobile Number *</Label>
              <Input
                id="mobile"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                required
                className="bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground/80">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age" className="text-foreground/80">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Age"
                  className="bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="text-foreground/80">Address</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, State"
                  className="bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="border-border hover:bg-accent/10 hover:text-foreground">
              Cancel
            </Button>
            <Button type="submit" className="bg-primary text-white dark:text-black hover:bg-primary/90">
              Add Customer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
