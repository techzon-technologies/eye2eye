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
  const { customers, selectedCustomer, searchCustomers } = useOptical();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchTerm) {
        setIsSearching(true);
        const results = await searchCustomers(searchTerm);
        setSearchResults(results);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, searchCustomers]);

  // Use search results if searching, otherwise show nothing or maybe recent ones?
  // Let's stick to showing search results only when searching
  const displayCustomers = searchTerm ? searchResults : customers.slice(0, 10);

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
          <div className="relative flex-1 group">
            <div className="absolute inset-0 bg-primary/20 blur-md rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
            <Input
              placeholder="Search by ID, Name, Mobile or Email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="pl-10 h-11 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50 relative z-10"
            />
          </div>
          <Button variant="outline" size="icon" className="h-11 w-11 border-border hover:bg-accent/10 text-foreground">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Search Dropdown */}
      {isOpen && searchTerm && !selectedCustomer && (
        <div className="absolute z-50 mt-2 w-full shadow-2xl animate-scale-in bg-black/90 backdrop-blur-md rounded-xl overflow-hidden border border-primary/20">
          {isSearching ? (
            <div className="p-4 text-center text-sm text-muted-foreground">Searching...</div>
          ) : displayCustomers.length > 0 ? (
            <ul className="max-h-60 overflow-auto divide-y divide-border custom-scrollbar">
              {displayCustomers.map((customer) => (
                <li key={customer.id}>
                  <button
                    type="button"
                    className="w-full flex items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-accent/10"
                    onClick={() => handleSelect(customer)}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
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
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full border border-border">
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
              <Button variant="outline" size="sm" className="mt-3 gap-1 border-primary/50 text-primary hover:bg-primary/20">
                <Plus className="h-3.5 w-3.5" />
                Add New Customer
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Selected Customer Display */}
      {selectedCustomer && (
        <div className="glass-panel border-l-4 border-l-primary/50 bg-gradient-to-r from-primary/10 to-transparent p-4 rounded-xl animate-fade-in flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-black shadow-[0_0_15px_rgba(0,255,255,0.4)]">
            <User className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-lg text-foreground">{selectedCustomer.name}</p>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-primary" />
                {selectedCustomer.mobile}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {selectedCustomer.age && (
              <Badge className="bg-primary/10 text-foreground border-0">
                {selectedCustomer.age} years
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelect(null as unknown as Customer)}
              className="text-muted-foreground hover:text-foreground hover:bg-accent/10 h-8 text-xs"
            >
              Change
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
