import React, { useState } from 'react';
import { PRICING_TIERS } from '../constants';
import { CreditCard, Zap, ArrowLeft, Lock, CheckCircle, ShieldCheck } from 'lucide-react';

interface Props {
  onClose: () => void;
  onPurchase: (amount: number) => void;
  currentTokens: number;
}

const BillingModal: React.FC<Props> = ({ onClose, onPurchase, currentTokens }) => {
  const [selectedTier, setSelectedTier] = useState<typeof PRICING_TIERS[0] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Form state
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate Checkout.com processing delay and verification
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      
      // Complete purchase after showing success message
      setTimeout(() => {
        if (selectedTier) {
          onPurchase(selectedTier.tokens);
        }
      }, 2000);
    }, 2500);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const parts = [];
    for (let i = 0; i < v.length; i += 4) {
      parts.push(v.substring(i, i + 4));
    }
    return parts.length > 1 ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
    }
    return v;
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row min-h-[550px]">
        
        {/* Sidebar Info */}
        <div className="bg-gray-900 text-white p-8 md:w-1/3 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative Circle */}
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-8 text-indigo-400">
               <Zap size={24} />
               <span className="font-bold text-xl">USEE Pay</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">Top Up Tokens</h2>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Unlock the full potential of AI with our premium token packages. Secure payment processed by Checkout.com.
            </p>
            
            <div className="bg-gray-800 rounded-lg p-4 mb-4 border border-gray-700">
              <div className="text-xs text-gray-500 uppercase font-bold mb-1">Current Balance</div>
              <div className="text-2xl font-mono font-bold text-white tracking-wider">{currentTokens.toLocaleString()}</div>
            </div>

            {selectedTier && (
              <div className="bg-indigo-900/50 border border-indigo-500/50 rounded-lg p-4 animate-fadeIn shadow-lg">
                <div className="text-xs text-indigo-300 uppercase font-bold mb-1">Selected Package</div>
                <div className="text-xl font-bold text-white mb-1">{selectedTier.label}</div>
                <div className="text-lg text-indigo-200">Rp {selectedTier.price.toLocaleString()}</div>
              </div>
            )}
          </div>
          
          <div className="text-xs text-gray-500 mt-8 flex items-center gap-2 relative z-10">
            <ShieldCheck size={14} className="text-green-500" />
            <span>SSL Secured Transaction</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 bg-white p-8 relative flex flex-col">
           <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors bg-gray-100 rounded-full p-1 z-20">✕</button>

           {/* VIEW 1: SELECT TIER */}
           {!selectedTier && (
             <div className="h-full flex flex-col">
               <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                 Select a Package
               </h3>
               <div className="grid gap-4 flex-1 overflow-y-auto pr-2">
                 {PRICING_TIERS.map((tier, index) => (
                   <div 
                    key={index} 
                    onClick={() => setSelectedTier(tier)}
                    className="border border-gray-200 rounded-xl p-4 hover:border-indigo-600 hover:shadow-lg hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between group"
                   >
                     <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                         <Zap size={20} />
                       </div>
                       <div>
                         <h4 className="font-bold text-gray-900">{tier.label}</h4>
                         <p className="text-sm text-gray-500">{tier.tokens.toLocaleString()} tokens</p>
                       </div>
                     </div>
                     <div className="text-right">
                       <div className="font-bold text-gray-900">Rp {tier.price.toLocaleString()}</div>
                       <span className="text-xs text-indigo-600 font-medium group-hover:underline">Select</span>
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* VIEW 2: PAYMENT FORM */}
           {selectedTier && !paymentSuccess && (
             <div className="h-full flex flex-col animate-fadeIn">
               <button 
                onClick={() => setSelectedTier(null)}
                className="flex items-center text-sm text-gray-500 hover:text-gray-800 mb-6 w-fit transition-colors"
               >
                 <ArrowLeft size={16} className="mr-1" /> Back to Packages
               </button>

               <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                 Payment Details <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">Checkout.com</span>
               </h3>
               
               <form onSubmit={handlePay} className="space-y-5 flex-1 flex flex-col">
                 <div>
                   <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Card Number</label>
                   <div className="relative group">
                     <CreditCard className="absolute left-3 top-3 text-gray-400 group-focus-within:text-indigo-500" size={18} />
                     <input 
                      type="text" 
                      required
                      placeholder="0000 0000 0000 0000"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono transition-shadow outline-none"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      maxLength={19}
                     />
                     <div className="absolute right-3 top-2.5 flex space-x-1">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg" alt="Visa" className="h-5" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-5" />
                     </div>
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Expiry Date</label>
                     <input 
                      type="text" 
                      required
                      placeholder="MM/YY"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                     />
                   </div>
                   <div>
                     <label className="block text-xs font-bold text-gray-700 uppercase mb-2">CVV</label>
                     <div className="relative group">
                        <Lock className="absolute left-3 top-3 text-gray-400 group-focus-within:text-indigo-500" size={16} />
                        <input 
                          type="password" 
                          required
                          placeholder="•••"
                          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          maxLength={3}
                        />
                     </div>
                   </div>
                 </div>

                 <div>
                   <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Cardholder Name</label>
                   <input 
                    type="text" 
                    required
                    placeholder="NAME ON CARD"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none uppercase transition-shadow"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                   />
                 </div>

                 <div className="mt-auto pt-6">
                   <button 
                    type="submit" 
                    disabled={isProcessing}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-lg shadow-lg flex items-center justify-center transition-all disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.99]"
                   >
                     {isProcessing ? (
                       <>
                         <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                         Processing Payment...
                       </>
                     ) : (
                       <>
                         Pay Rp {selectedTier.price.toLocaleString()}
                       </>
                     )}
                   </button>
                 </div>
               </form>
             </div>
           )}

           {/* VIEW 3: SUCCESS */}
           {paymentSuccess && (
             <div className="h-full flex flex-col items-center justify-center text-center animate-fadeIn">
               <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-sm">
                 <CheckCircle size={48} className="animate-bounce" />
               </div>
               <h3 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h3>
               <p className="text-gray-500 mb-8 max-w-sm">
                 Your transaction has been securely processed.<br/>
                 <span className="font-bold text-gray-800">{selectedTier?.tokens.toLocaleString()} tokens</span> have been added to your account.
               </p>
               <div className="animate-pulse text-sm text-indigo-600 font-medium">
                 Redirecting back to workspace...
               </div>
             </div>
           )}

        </div>
      </div>
    </div>
  );
};

export default BillingModal;