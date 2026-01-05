import { useState, useEffect, useRef } from 'react';
import { Search, User, Plus, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useOptical } from '@/contexts/OpticalContext';
import { Customer } from '@/types/optical';

interface CustomerSelectorProps {
  onSelect: (customer: Customer) => void;
}

export function CustomerSelector({ onSelect }: CustomerSelectorProps) {
  const { customers, selectedCustomer } = useOptical();
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.mobile.includes(searchTerm)
  );

  const handleSelect = (customer: Customer) => {
    onSelect(customer);
    setIsOpen(false);
    setSearchTerm('');
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      {/* Search Input - only show when no customer selected */}
      {!selectedCustomer && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or mobile..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="pl-10 h-11"
            />
          </div>
          <Button variant="outline" size="icon" className="h-11 w-11">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Search Dropdown */}
      {isOpen && searchTerm && !selectedCustomer && (
        <Card className="absolute z-50 mt-2 w-full shadow-xl border-0 animate-scale-in">
          <CardContent className="p-0">
            {filteredCustomers.length > 0 ? (
              <ul className="max-h-60 overflow-auto divide-y divide-border">
                {filteredCustomers.map((customer) => (
                  <li key={customer.id}>
                    <button
                      type="button"
                      className="w-full flex items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-accent"
                      onClick={() => handleSelect(customer)}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{customer.name}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {customer.mobile}
                        </p>
                      </div>
                      {customer.age && (
                        <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full">
                          {customer.age} yrs
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-6 text-center">
                <User className="h-8 w-8 mx-auto text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">No customers found</p>
                <Button variant="outline" size="sm" className="mt-3 gap-1">
                  <Plus className="h-3.5 w-3.5" />
                  Add New Customer
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Selected Customer Display */}
      {selectedCustomer && (
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-transparent animate-fade-in">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full gradient-primary shadow-lg">
              <User className="h-7 w-7 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg text-foreground">{selectedCustomer.name}</p>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {selectedCustomer.mobile}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedCustomer.age && (
                <Badge className="gradient-primary text-primary-foreground border-0">
                  {selectedCustomer.age} years
                </Badge>
              )}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onSelect(null as unknown as Customer)}
                className="text-muted-foreground hover:text-foreground"
              >
                Change
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
