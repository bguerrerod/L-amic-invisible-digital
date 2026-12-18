import * as React from 'react';
import {cn} from '../../lib/utils';

interface TabsContextValue {
  value: string;
  onValueChange: (val: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  onValueChange: (value: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({value, onValueChange, className, children, ...props}) => (
  <TabsContext.Provider value={{value, onValueChange}}>
    <div className={cn('w-full', className)} {...props}>
      {children}
    </div>
  </TabsContext.Provider>
);

export const TabsList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    role="tablist"
    className={cn(
      'inline-flex items-center gap-1 rounded-xl border border-[#2e2e2e] bg-[#161616] p-1 shadow-[0_1px_2px_rgba(0,0,0,0.3)]',
      className,
    )}
    {...props}
  />
);

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({value, className, children, ...props}) => {
  const ctx = React.useContext(TabsContext);
  const isActive = ctx?.value === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => ctx?.onValueChange(value)}
      className={cn(
        'min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6c5ce7]',
        isActive
          ? 'bg-[#6c5ce7] text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]'
          : 'text-[#a0a0a0] hover:bg-[#1f1f1f] hover:text-[#f5f5f5]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const TabsContent: React.FC<TabsContentProps> = ({value, className, children, ...props}) => {
  const ctx = React.useContext(TabsContext);
  if (ctx?.value !== value) return null;
  return (
    <div role="tabpanel" className={cn('animate-panel-fade', className)} {...props}>
      {children}
    </div>
  );
};
