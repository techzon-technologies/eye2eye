import React, { useState, useEffect } from 'react';
import { Building, Check, ChevronsUpDown, Search, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useOptical } from '@/contexts/OpticalContext';
import { Badge } from '@/components/ui/badge';

interface BranchSelectorProps {
    onSelect: (branchId: string, branchName: string) => void;
    selectedBranchId?: string;
    className?: string;
}

export function BranchSelector({ onSelect, selectedBranchId, className }: BranchSelectorProps) {
    const [open, setOpen] = useState(false);
    const { branches } = useOptical();
    const [searchValue, setSearchValue] = useState("");

    const selectedBranch = branches.find((branch) => branch.id === selectedBranchId);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn("w-full justify-between h-10 bg-background/50 border-input hover:border-primary/50", className)}
                >
                    <div className="flex items-center gap-2 truncate">
                        <Building className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">
                            {selectedBranch ? selectedBranch.name : "Select Branch..."}
                        </span>
                    </div>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
                <Command>
                    <CommandInput
                        placeholder="Search city, area or branch name..."
                        value={searchValue}
                        onValueChange={setSearchValue}
                    />
                    <CommandList>
                        <CommandEmpty>No branch found.</CommandEmpty>
                        <CommandGroup heading="Available Branches">
                            <CommandItem
                                value="all branches across all locations"
                                onSelect={() => {
                                    onSelect('', '');
                                    setOpen(false);
                                }}
                                className="flex flex-col items-start gap-1 py-3 cursor-pointer"
                            >
                                <div className="flex items-center justify-between w-full">
                                    <span className="font-bold text-foreground">All Branches</span>
                                    {(!selectedBranchId || selectedBranchId === '') && (
                                        <Check className="h-4 w-4 text-primary" />
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground uppercase tracking-widest">
                                    Global Inventory View
                                </div>
                            </CommandItem>
                            {branches.filter(b => b.isActive).map((branch) => (
                                <CommandItem
                                    key={branch.id}
                                    value={`${branch.name} ${branch.city} ${branch.area}`}
                                    onSelect={() => {
                                        onSelect(branch.id.toString(), branch.name);
                                        setOpen(false);
                                    }}
                                    className="flex flex-col items-start gap-1 py-3"
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <span className="font-semibold text-foreground">{branch.name}</span>
                                        {selectedBranchId === branch.id.toString() && (
                                            <Check className="h-4 w-4 text-primary" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <MapPin className="h-3 w-3" />
                                        <span>{branch.city}{branch.area ? `, ${branch.area}` : ""}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
