/* eslint-disable */
import * as React from "react"
import { Percent } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PercentageInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  showPercentSign?: boolean;
  maxValue?: number;
}

const PercentageInput = React.forwardRef<HTMLInputElement, PercentageInputProps>(
  ({ 
    className, 
    value, 
    onChange, 
    placeholder = "0.00",
    showPercentSign = true,
    maxValue = 100,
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
      
      // Remove all non-digit characters except decimal point
      inputValue = inputValue.replace(/[^0-9.]/g, '');
      
      // Ensure only one decimal point
      const decimalCount = (inputValue.match(/\./g) || []).length;
      if (decimalCount > 1) {
        inputValue = inputValue.substring(0, inputValue.lastIndexOf('.'));
      }

      // Limit to maxValue if specified
      const numericValue = parseFloat(inputValue);
      if (!isNaN(numericValue) && numericValue > maxValue) {
        inputValue = maxValue.toString();
      }

      setDisplayValue(inputValue);
      
      // Convert to number and call onChange
      const finalValue = inputValue === '' ? 0 : parseFloat(inputValue);
      if (!isNaN(finalValue)) {
        onChange(finalValue);
      }
    };

    const handleBlur = () => {
      if (displayValue === '') {
        setDisplayValue('');
        onChange(0);
        return;
      }
      
      const numericValue = parseFloat(displayValue);
      if (!isNaN(numericValue)) {
        const boundedValue = Math.min(numericValue, maxValue);
        setDisplayValue(boundedValue.toFixed(2));
        onChange(boundedValue);
      }
    };

    const handleFocus = () => {
      if (displayValue === '0' || displayValue === '0.00') {
        setDisplayValue('');
      }
    };

    return (
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          className={cn(
            "flex h-12 w-full rounded-lg border border-input bg-background text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
            showPercentSign ? "pl-4 pr-10 py-3" : "px-4 py-3",
            "hover:border-gray-400 focus:border-blue-500 focus:shadow-md",
            className
          )}
          placeholder={showPercentSign ? `${placeholder}%` : placeholder}
          value={displayValue}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          ref={ref}
          {...props}
        />
        {showPercentSign && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
            <Percent className="h-4 w-4" />
          </div>
        )}
      </div>
    )
  }
)
PercentageInput.displayName = "PercentageInput"

export { PercentageInput }
