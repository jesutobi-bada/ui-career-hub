"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "@/components/ui/label"
import { useDepartments } from "@/lib/api/hooks/public"

interface DepartmentComboboxProps {
  value?: string
  onValueChange: (value: string) => void
  error?: string
  label?: string
  placeholder?: string
}

export function DepartmentCombobox({
  value,
  onValueChange,
  error,
  label,
  placeholder = "Select your department",
}: DepartmentComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const { data: departmentsData } = useDepartments()

  const departments = React.useMemo(() => {
    const depts = departmentsData?.departments || []
    return depts.filter((dept) => dept.isActive)
  }, [departmentsData])

  // Filter departments based on search query
  const filteredDepartments = React.useMemo(() => {
    if (!search.trim()) {
      return departments
    }
    const searchLower = search.toLowerCase()
    return departments.filter(
      (dept) =>
        dept.name.toLowerCase().includes(searchLower) ||
        dept.code.toLowerCase().includes(searchLower)
    )
  }, [departments, search])

  const selectedDepartment = React.useMemo(() => {
    return departments.find((dept) => dept.name === value)
  }, [departments, value])

  const handleSelect = (departmentName: string) => {
    if (value === departmentName) {
      // If clicking the same department, close the popover
      setOpen(false)
    } else {
      onValueChange(departmentName)
      setOpen(false)
      setSearch("")
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <Label className={cn(error && "text-destructive")}>
          {label}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-full justify-between",
              error && "border-destructive",
              !selectedDepartment && "text-muted-foreground"
            )}
          >
            <span>
              {selectedDepartment
                ? `${selectedDepartment.name} (${selectedDepartment.code})`
                : placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="p-0 !w-[var(--radix-popover-trigger-width)]"
          align="start"
        >
          <Command>
            <CommandInput
              placeholder="Search departments..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {departments.length === 0
                  ? "No departments available. Please contact admin."
                  : search.trim()
                  ? `No departments found matching "${search}"`
                  : "No departments found."}
              </CommandEmpty>
              <CommandGroup>
                {filteredDepartments.map((dept) => (
                  <CommandItem
                    key={dept.id}
                    value={`${dept.name} ${dept.code}`}
                    onSelect={() => handleSelect(dept.name)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === dept.name ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex-1">
                      <span className="font-medium">{dept.name}</span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        ({dept.code})
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

