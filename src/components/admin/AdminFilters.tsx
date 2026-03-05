import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
  color?: string;
  icon?: React.ReactNode;
};

type AdminFilterProps = {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
};

export function AdminFilter({
  label,
  value,
  options,
  onChange,
  icon,
}: AdminFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className='relative' ref={dropdownRef}>
      <button
        type='button'
        onClick={() => setIsOpen(!isOpen)}
        className='flex items-center gap-2 px-3 py-2 rounded-lg border border-(--border-primary) bg-(--bg-primary) text-sm text-(--text-primary) hover:bg-(--bg-secondary) transition-colors'
      >
        {icon}
        <span className='text-[11px] font-medium'>
          {label}: {selectedOption?.label || "Tous"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-(--text-tertiary) transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className='absolute top-full left-0 mt-1 w-48 rounded-lg border border-(--border-primary) bg-(--bg-primary) shadow-lg z-50 overflow-hidden'>
          <div className='py-1'>
            {options.map((option) => (
              <button
                key={option.value}
                type='button'
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-(--bg-secondary) transition-colors ${
                  value === option.value ? "bg-(--bg-secondary)" : ""
                }`}
              >
                <div className='flex items-center gap-2'>
                  {option.icon}
                  <span
                    className={`text-[11px] font-medium ${
                      value === option.value
                        ? "text-(--text-primary)"
                        : "text-(--text-secondary)"
                    }`}
                  >
                    {option.label}
                  </span>
                </div>
                {option.count !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      option.color || "bg-(--bg-tertiary) text-(--text-tertiary)"
                    }`}
                  >
                    {option.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

type AdminFiltersProps = {
  children: React.ReactNode;
};

export function AdminFilters({ children }: AdminFiltersProps) {
  return <div className='flex items-center gap-2 flex-wrap'>{children}</div>;
}
