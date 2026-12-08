import React, { useEffect, useState } from 'react';
import { UseFormRegister, FieldErrors, UseFormWatch } from 'react-hook-form';
import { CheckoutFormData } from '../../types/checkout';
import { CreditCard, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { storefrontApi } from '../../services/storefrontApi';

interface PaymentStepProps {
  register: UseFormRegister<CheckoutFormData>;
  errors: FieldErrors<CheckoutFormData>;
  watch: UseFormWatch<CheckoutFormData>;
}

export const PaymentStep: React.FC<PaymentStepProps> = ({ register, watch }) => {
  const selectedPayment = watch('paymentMethod');
  const { isAuthenticated } = useAuth();
  const [sslAvailable, setSslAvailable] = useState(false);

  useEffect(() => {
    storefrontApi.getPaymentMethods().then(methods => setSslAvailable(methods.sslcommerz)).catch(() => setSslAvailable(false));
  }, []);

  const methods = [
    { id: 'cod', name: 'Cash on Delivery', icon: Truck, description: 'Pay when you receive the package' },
    ...(sslAvailable && isAuthenticated ? [{ id: 'sslcommerz', name: 'SSLCommerz', icon: CreditCard, description: 'Pay securely online' }] : []),
  ];

  return (
    <div className="space-y-2.5">
      {!sslAvailable && <p className="text-xs text-muted">Online payment is temporarily unavailable.</p>}
      {sslAvailable && !isAuthenticated && <p className="text-xs text-muted">Sign in to pay online.</p>}
      {methods.map((method) => {
        const Icon = method.icon;
        const isActive = selectedPayment === method.id;

        return (
          <label 
            key={method.id}
            className={`
              flex items-center gap-3.5 p-3.5 rounded-lg border transition-colors cursor-pointer
              ${isActive ? 'border-primary bg-sage/30 ring-1 ring-primary' : 'border-champagne/50 bg-white hover:border-[#111827]'}
            `}
          >
            <input
              type="radio"
              value={method.id}
              {...register('paymentMethod')}
              className="hidden"
            />
            
            <div className={`p-2 rounded-md ${isActive ? 'bg-primary text-white' : 'bg-[#F9FAFB] text-muted border border-champagne/50'}`}>
              <Icon size={18} />
            </div>
            
            <div className="flex-1">
              <div className="text-xs font-bold text-ink">{method.name}</div>
              <div className="text-[11px] text-muted">{method.description}</div>
            </div>
            
            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isActive ? 'border-primary' : 'border-champagne/50'}`}>
              {isActive && <div className="w-2 h-2 rounded-full bg-primary" />}
            </div>
          </label>
        );
      })}
    </div>
  );
};
