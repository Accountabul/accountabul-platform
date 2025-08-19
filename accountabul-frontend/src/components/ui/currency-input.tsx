import * as React from "react"
import { DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  showDollarSign?: boolean;
  allowDecimals?: boolean;
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ 
    className, 
    value, 
    onChange, 
    placeholder = "0.00",
    showDollarSign = true,
    allowDecimals = true,
    ...props 
  }, ref) => {
    const [displayValue, setDisplayValue] = React.useState(
      value === 0 ? '' : value.toString()
    );
    const isUserInputRef = React.useRef(false);

    // Update display value when prop value changes (but not during user input)
    React.useEffect(() => {
      if (!isUserInputRef.current) {
        const newDisplayValue = value === 0 ? '' : value.toString();
        setDisplayValue(newDisplayValue);
      }
      isUserInputRef.current = false;
    }, [value]);

    // const formatNumberWithCommas = (num: string) => {
    //   const parts = num.split('.');
    //   parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    //   return parts.join('.');
    // };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      isUserInputRef.current = true;
      let inputValue = e.target.value;
      
      // Remove all non-digit characters except decimal point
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
        onChange(numericValue);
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
        if (allowDecimals) {
          setDisplayValue(numericValue.toFixed(2));
        } else {
          setDisplayValue(Math.round(numericValue).toString());
        }
      }
    };

    const handleFocus = () => {
      if (displayValue === '0' || displayValue === '0.00') {
        setDisplayValue('');
      }
    };

    return (
      <div className="relative">
        {showDollarSign && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
            <DollarSign className="h-4 w-4" />
          </div>
        )}
        <input
          type="text"
          inputMode="decimal"
          className={cn(
            "flex h-12 w-full rounded-lg border border-input bg-background text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
            showDollarSign ? "pl-10 pr-4 py-3" : "px-4 py-3",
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
      </div>
    )
  }
)
CurrencyInput.displayName = "CurrencyInput"

export { CurrencyInput }
