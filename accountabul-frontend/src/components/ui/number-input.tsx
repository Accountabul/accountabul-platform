/* eslint-disable */
import * as React from "react"
import { Hash } from "lucide-react"
import { cn } from "@/lib/utils"

export interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  showNumberSign?: boolean;
  allowDecimals?: boolean;
  min?: number;
  max?: number;
  suffix?: string;
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ 
    className, 
    value, 
    onChange, 
    placeholder = "0",
    showNumberSign = false,
    allowDecimals = false,
    min,
    max,
    suffix,
    ...props 
  }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(
      value === 0 ? '' : value.toString()
    );

    // Update display value when prop value changes
    React.useEffect(() => {
      if (value === 0 && displayValue === '') return;
      setDisplayValue(value === 0 ? '' : value.toString());
    }, [value]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let inputValue = e.target.value;
      
      // Remove all non-digit characters except decimal point if allowed
      if (allowDecimals) {
        inputValue = inputValue.replace(/[^0-9.]/g, '');
        // Ensure only one decimal point
        const decimalCount = (inputValue.match(/\./g) || []).length;
        if (decimalCount > 1) {
          inputValue = inputValue.substring(0, inputValue.lastIndexOf('.'));
        }
      } else {
        inputValue = inputValue.replace(/[^0-9]/g, '');
      }

      setDisplayValue(inputValue);
      
      // Convert to number and call onChange
      const numericValue = inputValue === '' ? 0 : parseFloat(inputValue);
      if (!isNaN(numericValue)) {
        let finalValue = numericValue;
        
        // Apply min/max constraints
        if (min !== undefined && finalValue < min) finalValue = min;
        if (max !== undefined && finalValue > max) finalValue = max;
        
        onChange(finalValue);
      }
    };

    const handleBlur = () => {
      if (displayValue === '') {
        setDisplayValue('');
        onChange(0);
        return;
      }
      
      let numericValue = parseFloat(displayValue);
      if (!isNaN(numericValue)) {
        // Apply min/max constraints
        if (min !== undefined && numericValue < min) numericValue = min;
        if (max !== undefined && numericValue > max) numericValue = max;
        
        if (allowDecimals) {
          setDisplayValue(numericValue.toFixed(2));
        } else {
          setDisplayValue(Math.round(numericValue).toString());
        }
        onChange(numericValue);
      }
    };

    const handleFocus = () => {
      if (displayValue === '0' || displayValue === '0.00') {
        setDisplayValue('');
      }
    };

    const hasLeftIcon = showNumberSign;
    const hasRightSuffix = !!suffix;

    return (
      <div className="relative">
        {hasLeftIcon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
            <Hash className="h-4 w-4" />
          </div>
        )}
        <input
          type="text"
          inputMode={allowDecimals ? "decimal" : "numeric"}
          className={cn(
            "flex h-12 w-full rounded-lg border border-input bg-background text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
            hasLeftIcon ? "pl-10" : "pl-4",
            hasRightSuffix ? "pr-16" : "pr-4",
            "py-3",
            "hover:border-gray-400 focus:border-blue-500 focus:shadow-md",
            className
          )}
          placeholder={placeholder}
          value={displayValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          ref={ref}
          {...props}
        />
        {hasRightSuffix && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
            <span className="text-sm font-medium">{suffix}</span>
          </div>
        )}
      </div>
    )
  }
)
NumberInput.displayName = "NumberInput"

export { NumberInput }
