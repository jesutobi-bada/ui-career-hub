"use client"

import * as React from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { ThemedButton } from "@/components/custom"
import { useSkills } from "@/lib/api/hooks/public"
import { Label } from "@/components/ui/label"

interface SkillsComboboxProps {
  selectedSkills: string[]
  onSkillsChange: (skills: string[]) => void
  error?: string
  label?: string
}

export function SkillsCombobox({
  selectedSkills,
  onSkillsChange,
  error,
  label,
}: SkillsComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const { data: skillsData } = useSkills(search, 20)

  const skills = skillsData?.skills || []

  const handleSelect = (skillName: string) => {
    const normalizedName = skillName.toLowerCase().trim()
    if (selectedSkills.includes(normalizedName)) {
      onSkillsChange(selectedSkills.filter((s) => s !== normalizedName))
    } else {
      onSkillsChange([...selectedSkills, normalizedName])
    }
    setSearch("")
  }

  const handleRemove = (skillName: string) => {
    onSkillsChange(selectedSkills.filter((s) => s !== skillName))
  }

  const handleCreateNew = () => {
    if (search.trim() && !selectedSkills.includes(search.toLowerCase().trim())) {
      onSkillsChange([...selectedSkills, search.toLowerCase().trim()])
      setSearch("")
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <Label className={cn(error && "text-destructive")}>{label}</Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            <span className="text-muted-foreground">
              {selectedSkills.length > 0
                ? `${selectedSkills.length} skill${selectedSkills.length > 1 ? "s" : ""} selected`
                : "Select skills..."}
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
              placeholder="Search skills..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {search.trim() ? (
                  <div className="p-2">
                    <ThemedButton
                      variant="default"
                      size="sm"
                      className="w-full"
                      onClick={handleCreateNew}
                    >
                      Create "{search}"
                    </ThemedButton>
                  </div>
                ) : (
                  "No skills found."
                )}
              </CommandEmpty>
              <CommandGroup>
                {skills.map((skill) => (
                  <CommandItem
                    key={skill.id}
                    value={skill.name}
                    onSelect={() => handleSelect(skill.name)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedSkills.includes(skill.name.toLowerCase())
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    <div className="flex-1">
                      <span>{skill.name}</span>
                      {skill.category && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({skill.category})
                        </span>
                      )}
                    </div>
                    {skill.usageCount > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {skill.usageCount} uses
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedSkills.map((skill) => (
            <Badge
              key={skill}
              variant="secondary"
              className="flex items-center gap-1"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemove(skill)}
                className="ml-1 rounded-full hover:bg-secondary-foreground/20"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

