import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { formatCurrency } from '../lib/utils';
import { 
  Trash2, Plus, Minus, ShoppingBag, ArrowRight, Zap, CreditCard, 
  ShieldCheck, CheckCircle2, Loader2, Sparkles, AlertCircle, 
  ArrowLeft, MapPin, Truck, Package, Shield, QrCode, Phone, 
  User, Check, Globe, RefreshCcw, History, ArrowDownToLine, 
  HelpCircle, Star, Edit3, PlusCircle, CheckSquare, Square, 
  Clock, Download, Sparkle, AlertTriangle, RefreshCw, Bookmark,
  Heart, CheckSquare as CheckSquareIcon, ToggleLeft, ToggleRight, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

// Definitions for storage structures
interface AddressRecord {
  id: string;
  fullName: string;
  mobile: string;
  houseNo: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}

interface OrderRecord {
  id: string;
  date: string;
  items: any[];
  subtotal: number;
  deliveryCharge: number;
  platformFee: number;
  couponSavings: number;
  total: number;
  shippingAddress: AddressRecord;
  paymentMethod: {
    type: 'card' | 'upi' | 'netbanking' | 'cod' | 'wallet';
    detail: string;
  };
  trackingStatus: 'confirmed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
  trackingId: string;
  courierName: string;
  eta: string;
  timelineUpdates: { time: string; status: string; description: string }[];
}

interface Notification {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

// Interactive Real World Coupon database
const POPULAR_COUPONS = [
  { code: 'DEAL100', discount: 100, minCart: 500, desc: 'Flat ₹100 instant discount on orders above ₹500' },
  { code: 'SAVE500', discount: 500, minCart: 2000, desc: 'Mega saver ₹500 discount on orders above ₹2,000' },
  { code: 'NEWUSER10', percent: 10, maxDiscount: 300, minCart: 0, desc: '10% discount for your connected session (Up to ₹300)' }
];

export const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();
  
  // Checkout Process Navigation: 'cart' | 'address' | 'payment' | 'success' | 'orders'
  const [activeStep, setActiveStep] = useState<'cart' | 'address' | 'payment' | 'success' | 'orders'>('cart');
  
  // My Orders status lists & tabs: 'all' | 'active' | 'delivered' | 'cancelled' | 'returned'
  const [ordersTab, setOrdersTab] = useState<'all' | 'active' | 'delivered' | 'cancelled' | 'returned'>('all');
  
  // Coupon box and states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<typeof POPULAR_COUPONS[0] | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Shipping Addresses manager list state
  const [addresses, setAddresses] = useState<AddressRecord[]>([
    {
      id: 'addr-1',
      fullName: 'Vamshi Bukhya',
      mobile: '9876543210',
      houseNo: 'Flat 403, Block B, Premium Cyber Heights',
      street: 'Hitech Zone, Outer Ring Road, Near IT Hub',
      landmark: 'Next to Tech Galaxy Plaza',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001'
    }
  ]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('addr-1');
  const [isAddingEditAddress, setIsAddingEditAddress] = useState<boolean>(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  // Address Inputs Form Field variables
  const [addrFullName, setAddrFullName] = useState('');
  const [addrMobile, setAddrMobile] = useState('');
  const [addrHouseNo, setAddrHouseNo] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Karnataka');
  const [addrPincode, setAddrPincode] = useState('');

  // Payment Selection configuration states
  const [paymentOption, setPaymentOption] = useState<'upi' | 'card' | 'netbanking' | 'cod' | 'wallet'>('card');
  const [selectedUpiProvider, setSelectedUpiProvider] = useState<'gpay' | 'phonepe' | 'paytm'>('gpay');
  const [upiIdInput, setUpiIdInput] = useState('');
  
  // Card Detail fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Wallet and Netbanking provider fields
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('Amazon Pay');

  // Checkout process simulation signals 
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentLogs, setPaymentLogs] = useState<string[]>([]);
  const [checkoutError, setCheckoutError] = useState('');
  
  // Persistent tracking database inside state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);
  
  // Simulated System notifications for realistic user logs
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: 'Welcome to DealAgent Checkout', desc: 'Secure end-to-end sandbox SSL protocol is certified.', time: 'Just now', read: false }
  ]);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Save For Later items simulation (stored locally per tab)
  const [savedForLater, setSavedForLater] = useState<any[]>(() => {
    const cached = localStorage.getItem('dealagent_saved_later');
    return cached ? JSON.parse(cached) : [];
  });

  // Calculate order metrics considering pricing tiers & values
  const grossSubtotal = totalPrice;
  const deliveryCharge = grossSubtotal > 1500 ? 0 : 99; // Free shipping over ₹1500 like e-commerce standards
  const platformFee = grossSubtotal > 0 ? 29 : 0; // Flat platform optimization support fee
  const flatItemDiscount = grossSubtotal * 0.12; // Base system discount (12% automated discount)
  
  // Coupon computation
  let calculatedCouponSavings = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discount) {
      calculatedCouponSavings = appliedCoupon.discount;
    } else if (appliedCoupon.percent) {
      const percentageOff = (grossSubtotal * appliedCoupon.percent) / 100;
      calculatedCouponSavings = Math.min(percentageOff, appliedCoupon.maxDiscount || 9999);
    }
  }

  const finalTotalAmount = Math.max(
    0, 
    grossSubtotal + deliveryCharge + platformFee - flatItemDiscount - calculatedCouponSavings
  );

  // On page first mount: Load addresses and orders collections
  useEffect(() => {
    // 1. Fetch Addresses
    const cachedAddresses = localStorage.getItem('dealagent_addresses');
    if (cachedAddresses) {
      try {
        const parsed = JSON.parse(cachedAddresses);
        if (parsed.length > 0) {
          setAddresses(parsed);
          setSelectedAddressId(parsed[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Fetch Orders
    const cachedOrders = localStorage.getItem('dealagent_orders');
    if (cachedOrders) {
      try {
        const parsed = JSON.parse(cachedOrders);
        setOrders(parsed);
        if (parsed.length > 0) {
          setTrackedOrderId(parsed[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Update localStorage helper routines
  const persistAddresses = (newAddrs: AddressRecord[]) => {
    setAddresses(newAddrs);
    localStorage.setItem('dealagent_addresses', JSON.stringify(newAddrs));
  };

  const persistOrders = (newOrders: OrderRecord[]) => {
    setOrders(newOrders);
    localStorage.setItem('dealagent_orders', JSON.stringify(newOrders));
  };

  const persistSavedLater = (updatedList: any[]) => {
    setSavedForLater(updatedList);
    localStorage.setItem('dealagent_saved_later', JSON.stringify(updatedList));
  };

  // Coupons Engine routines
  const handleApplyCoupon = (codeToApply?: string) => {
    const targetCode = (codeToApply || couponCode).trim().toUpperCase();
    if (!targetCode) {
      setCouponError('Please input a coupon token first.');
      return;
    }

    const matchedCoupon = POPULAR_COUPONS.find(c => c.code === targetCode);
    if (!matchedCoupon) {
      setCouponError('Invalid Coupon Code. Try a popular deal coupon below!');
      setCouponSuccess('');
      return;
    }

    if (grossSubtotal < matchedCoupon.minCart) {
      setCouponError(`Min order total to redeem ${matchedCoupon.code} is ${formatCurrency(matchedCoupon.minCart)}.`);
      setCouponSuccess('');
      return;
    }

    setAppliedCoupon(matchedCoupon);
    setCouponSuccess(`Success! Coupon "${matchedCoupon.code}" applied.`);
    setCouponError('');
    setCouponCode('');

    // Trigger Notification
    triggerNotification('Coupon Applied Successfully', `You saved additional funds via code ${matchedCoupon.code}!`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
    setCouponError('');
  };

  // Address CRUD Handlers
  const handleTriggerNewAddressForm = () => {
    setEditingAddressId(null);
    setAddrFullName('');
    setAddrMobile('');
    setAddrHouseNo('');
    setAddrStreet('');
    setAddrLandmark('');
    setAddrCity('');
    setAddrState('Karnataka');
    setAddrPincode('');
    setIsAddingEditAddress(true);
  };

  const handleTriggerEditAddress = (addr: AddressRecord) => {
    setEditingAddressId(addr.id);
    setAddrFullName(addr.fullName);
    setAddrMobile(addr.mobile);
    setAddrHouseNo(addr.houseNo);
    setAddrStreet(addr.street);
    setAddrLandmark(addr.landmark);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrPincode(addr.pincode);
    setIsAddingEditAddress(true);
  };

  const handleDeleteAddress = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = addresses.filter(a => a.id !== idToDelete);
    persistAddresses(filtered);
    if (selectedAddressId === idToDelete && filtered.length > 0) {
      setSelectedAddressId(filtered[0].id);
    }
  };

  const handleSaveAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrFullName || !addrMobile || !addrHouseNo || !addrStreet || !addrCity || !addrPincode) {
      setCheckoutError('Please populate all required fields with standard address details.');
      return;
    }

    const formattedAddress: AddressRecord = {
      id: editingAddressId || `addr-${Date.now()}`,
      fullName: addrFullName,
      mobile: addrMobile,
      houseNo: addrHouseNo,
      street: addrStreet,
      landmark: addrLandmark,
      city: addrCity,
      state: addrState,
      pincode: addrPincode
    };

    let updatedAddrs: AddressRecord[];
    if (editingAddressId) {
      updatedAddrs = addresses.map(a => a.id === editingAddressId ? formattedAddress : a);
    } else {
      updatedAddrs = [...addresses, formattedAddress];
    }

    persistAddresses(updatedAddrs);
    setSelectedAddressId(formattedAddress.id);
    setIsAddingEditAddress(false);
    setEditingAddressId(null);
    setCheckoutError('');

    triggerNotification(
      editingAddressId ? 'Address Updated' : 'New Address Logged', 
      `Standard deliverable point saved: ${addrCity}, ${addrState}.`
    );
  };

  // Save for later workflows
  const moveItemToSaveForLater = (item: any) => {
    const isAlreadyPresent = savedForLater.some(s => s.productId === item.productId);
    if (!isAlreadyPresent) {
      const updatedList = [...savedForLater, item];
      persistSavedLater(updatedList);
    }
    removeFromCart(item.productId);
    triggerNotification('Saved For Later', `"${item.name}" moved to your local saved list.`);
  };

  const moveLaterItemToCart = (item: any) => {
    // We add to cart (using standard Cart Context mechanisms directly if matching properties exist)
    const savedEvent = new CustomEvent('add-to-cart', { detail: item });
    window.dispatchEvent(savedEvent);
    
    // Remote from list
    const filteredLater = savedForLater.filter(s => s.productId !== item.productId);
    persistSavedLater(filteredLater);
    triggerNotification('Added Back to Bag', `"${item.name}" relocated back to shopping list.`);
  };

  const removeSavedLaterItem = (productId: string) => {
    const filteredLater = savedForLater.filter(s => s.productId !== productId);
    persistSavedLater(filteredLater);
  };

  // Safe Dynamic Card number helper
  const formatCardInputVal = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '');
    let res = '';
    for (let i = 0; i < digitsOnly.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) res += ' ';
      res += digitsOnly[i];
    }
    setCardNumber(res);
  };

  const formatCardExpiry = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '');
    if (digitsOnly.length > 2) {
      setCardExpiry(`${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}`);
    } else {
      setCardExpiry(digitsOnly);
    }
  };

  // Custom live system notifications triggers
  const triggerNotification = (title: string, desc: string) => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title,
      desc,
      time: '1s ago',
      read: false
    };
    setNotifications([newNotif, ...notifications.slice(0, 8)]);
  };

  // Checkout and Secure gateway processing simulation
  const handleAuthorizePurchaseAction = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    // Pre-validating payment credentials based on select route to keep standard real world feel
    if (paymentOption === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setCheckoutError('Payment error: Standard Card numbers must consist of exactly 16 digits.');
        return;
      }
      if (!cardExpiry.includes('/') || cardExpiry.length < 5) {
        setCheckoutError('Payment error: Card Expiration metric should match MM/YY.');
        return;
      }
      if (cardCvv.length < 3) {
        setCheckoutError('Payment error: Input a valid 3-digit CVV security index.');
        return;
      }
    } else if (paymentOption === 'upi') {
      if (!upiIdInput.includes('@') || upiIdInput.length < 4) {
        setCheckoutError('Payment error: Provide your authentic UPI handle (e.g., cellno@upi, name@ybl).');
        return;
      }
    }

    const currentSelectedAddrObj = addresses.find(a => a.id === selectedAddressId);
    if (!currentSelectedAddrObj) {
      setCheckoutError('Fulfillment error: Select a valid shipping address destination card to route order.');
      return;
    }

    setIsProcessingPayment(true);
    setPaymentLogs([
      '[SSL GATEWAY] Authenticating transaction session key...',
      `[TLS CERT] Verified 256-Bit SHA secure tunnel to payment networks.`,
      `[AUTHENTICATE] Contacting active merchant bank APIs verifying ${paymentOption.toUpperCase()} options...`
    ]);

    // Timed simulated multi-stage payment confirmation terminal lines
    setTimeout(() => {
      setPaymentLogs(prev => [
        ...prev,
        `[CLEAR] Account ledger parameters authorized. Clearing total gross payload: ${formatCurrency(finalTotalAmount)}`,
        `[FUNDS] Confirming security signatures with ${currentSelectedAddrObj.fullName}'s provider...`
      ]);
    }, 1200);

    setTimeout(() => {
      setPaymentLogs(prev => [
        ...prev,
        `[SUCCESS] Token authorized by Central E-Commerce Node clearing house.`,
        `[LOGISTICS] Generating tracking codes with premium delivery route queues...`
      ]);
    }, 2800);

    setTimeout(() => {
      // payment completely succeeds
      const newOrderId = `DA-${Math.floor(100000 + Math.random() * 900000)}`;
      const randomCouriers = ['BlueDart Priority Air', 'Delhivery Express Plus', 'FedEx Aerospace Tracker', 'DHL Global Premium'];
      const courierPartner = randomCouriers[Math.floor(Math.random() * randomCouriers.length)];
      
      const currentLocDate = new Date();
      const currentLocTimeStr = currentLocDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      
      const futureEtaDate = new Date();
      futureEtaDate.setDate(futureEtaDate.getDate() + 3);
      const etaStr = futureEtaDate.toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' });

      const newOrderRecord: OrderRecord = {
        id: newOrderId,
        date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) + ' at ' + currentLocTimeStr,
        items: [...items],
        subtotal: grossSubtotal,
        deliveryCharge,
        platformFee,
        couponSavings: flatItemDiscount + calculatedCouponSavings,
        total: finalTotalAmount,
        shippingAddress: currentSelectedAddrObj,
        paymentMethod: {
          type: paymentOption,
          detail: paymentOption === 'card' 
            ? `VIP card ending in •••• ${cardNumber.slice(-4)}` 
            : paymentOption === 'upi' ? `VPA ID ${upiIdInput}` : `Netbanking via ${selectedBank}`
        },
        trackingStatus: 'confirmed',
        trackingId: `TRK-${Math.floor(20000000 + Math.random() * 80000000)}-UP`,
        courierName: courierPartner,
        eta: etaStr,
        timelineUpdates: [
          { time: currentLocTimeStr, status: 'Confirmed', description: 'Transaction processed securely. Your shipment pipeline is initialized.' }
        ]
      };

      const updatedHistory = [newOrderRecord, ...orders];
      persistOrders(updatedHistory);
      setTrackedOrderId(newOrderId);
      setIsProcessingPayment(false);
      setAppliedCoupon(null);
      clearCart();
      
      setActiveStep('success');
      triggerNotification('Order Placed Successfully', `Shipment order ${newOrderId} is now being processed.`);
    }, 4500);
  };

  // Support manual status transitions on My Orders page for easy testing
  const accelerateTrackingCycle = (ordId: string) => {
    const progressionMap: Record<OrderRecord['trackingStatus'], OrderRecord['trackingStatus']> = {
      confirmed: 'packed',
      packed: 'shipped',
      shipped: 'out_for_delivery',
      out_for_delivery: 'delivered',
      delivered: 'confirmed', // loop
      cancelled: 'confirmed',
      returned: 'confirmed'
    };

    const updated = orders.map(o => {
      if (o.id === ordId) {
        const nextStatus = progressionMap[o.trackingStatus];
        const updatedUpdates = [...o.timelineUpdates];
        
        const currentLocTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        let desc = `Fulfillment updated to state: ${nextStatus.toUpperCase()}`;
        if (nextStatus === 'packed') desc = 'Items validated at central hub and securely packed.';
        if (nextStatus === 'shipped') desc = 'Dispatched from sorting facility. Transit line established.';
        if (nextStatus === 'out_for_delivery') desc = 'Assigned to delivery courier scout. Arriving today!';
        if (nextStatus === 'delivered') desc = 'Order handed over successfully and verified signature at gateway address.';

        updatedUpdates.unshift({
          time: currentLocTime,
          status: nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1),
          description: desc
        });

        return {
          ...o,
          trackingStatus: nextStatus,
          timelineUpdates: updatedUpdates
        };
      }
      return o;
    });

    persistOrders(updated);
    triggerNotification('Tracking Cycle Accelerated', `Advanced order ${ordId} status workflow.`);
  };

  const handleCancelOrder = (ordId: string) => {
    const updated = orders.map(o => {
      if (o.id === ordId) {
        return {
          ...o,
          trackingStatus: 'cancelled' as const,
          timelineUpdates: [
            { time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), status: 'Cancelled', description: 'Automated order cancel request submitted & cleared.' },
            ...o.timelineUpdates
          ]
        };
      }
      return o;
    });
    persistOrders(updated);
    triggerNotification('Order Cancelled', `We have processed cancellation for sequence ${ordId}.`);
  };

  const handleReturnRequest = (ordId: string) => {
    const updated = orders.map(o => {
      if (o.id === ordId) {
        return {
          ...o,
          trackingStatus: 'returned' as const,
          timelineUpdates: [
            { time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), status: 'Returned', description: 'Return request acknowledged. Reverse-logistics scheduled.' },
            ...o.timelineUpdates
          ]
        };
      }
      return o;
    });
    persistOrders(updated);
    triggerNotification('Return Initiated', `Reverse pickup pipeline scheduled for order ${ordId}.`);
  };

  const handleReorderItems = (ord: OrderRecord) => {
    // Quick add all items back inside cart list
    ord.items.forEach(itm => {
      const reorderEvent = new CustomEvent('add-to-cart', { detail: itm });
      window.dispatchEvent(reorderEvent);
    });
    setActiveStep('cart');
    triggerNotification('Items Reordered', 'Sourced original order item details back to checkout bag.');
  };

  // Simulate an absolutely beautiful digital invoice download copy
  const handleDownloadInvoiceSim = (ord: OrderRecord) => {
    const docText = `
========================================
       DEALAGENT ELECTRONIC INVOICE     
========================================
Order Reference: ${ord.id}
Date Completed:  ${ord.date}
Tracking ID:     ${ord.trackingId}
Courier Partner: ${ord.courierName}

Consignee Details:
------------------
${ord.shippingAddress.fullName}
${ord.shippingAddress.houseNo}
${ord.shippingAddress.street}
${ord.shippingAddress.city}, ${ord.shippingAddress.state} - ${ord.shippingAddress.pincode}
Contact Phone:   +91 ${ord.shippingAddress.mobile}

Fulfillment Ledger:
-------------------
${ord.items.map((i, index) => `${index+1}. ${i.name}\n   Qty: ${i.quantity} | Price: ${formatCurrency(i.price)}`).join('\n')}

Financial Metrics:
------------------
Subtotal:          ${formatCurrency(ord.subtotal)}
Fulfillment Fee:   ${ord.deliveryCharge === 0 ? 'FREE' : formatCurrency(ord.deliveryCharge)}
Optimization Tax:  ${formatCurrency(ord.platformFee)}
Automatic Savings: -${formatCurrency(ord.couponSavings)}
========================================
TOTAL PAID:        ${formatCurrency(ord.total)}
==================================================
SSL-SECURE SANDBOX TRANSACTION LEDGER ARCHIVE.
    `;

    // Download text wrapper
    const blob = new Blob([docText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_DealAgent_${ord.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    triggerNotification('Invoice Compiled', `Receipt archived as digital Invoice_DealAgent_${ord.id}.txt.`);
  };

  // Read filtered tracked orders in User Orders Panel
  const filteredOrders = orders.filter(o => {
    if (ordersTab === 'all') return true;
    if (ordersTab === 'active') return ['confirmed', 'packed', 'shipped', 'out_for_delivery'].includes(o.trackingStatus);
    if (ordersTab === 'delivered') return o.trackingStatus === 'delivered';
    if (ordersTab === 'cancelled') return o.trackingStatus === 'cancelled';
    if (ordersTab === 'returned') return o.trackingStatus === 'returned';
    return true;
  });

  const activeTrackedOrderObj = orders.find(o => o.id === trackedOrderId) || (orders.length > 0 ? orders[0] : null);

  return (
    <div className="min-h-screen bg-[#070709] text-slate-200 selection:bg-purple-500/40 relative font-sans overflow-x-hidden pb-12">
      <Navbar />

      {/* Modern Compact Floating Logs / Notifications panel */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 rounded-2xl py-3 px-5 mb-8">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
            </span>
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">SSL Secure Sandbox</span>
          </div>
          
          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
              className="text-xs font-black uppercase tracking-widest text-[#a855f7] hover:text-[#c084fc] flex items-center gap-1.5 cursor-pointer relative"
            >
              <History size={13} />
              <span>Operations History ({notifications.length})</span>
            </button>
            <button 
              onClick={() => {
                setActiveStep('orders');
                setOrdersTab('all');
              }}
              className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Truck size={13} />
              <span>Orders Console</span>
            </button>

            {/* Notifications panel toggle list */}
            {showNotificationsDropdown && (
              <div className="absolute top-8 right-0 w-80 bg-[#121215] border border-white/10 rounded-2xl p-4 shadow-2xl z-50 overflow-hidden text-left space-y-3.5 animate-in fade-in slide-in-from-top-3 duration-200">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-[10px] font-black text-white uppercase tracking-wider">Live Security Logs</span>
                  <button 
                    onClick={() => setShowNotificationsDropdown(false)}
                    className="text-slate-500 hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
                <div className="space-y-2.5 max-h-72 overflow-y-auto no-scrollbar">
                  {notifications.map(n => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-[10px] space-y-0.5">
                      <div className="font-extrabold text-[#c084fc]">{n.title}</div>
                      <div className="text-slate-400 leading-normal">{n.desc}</div>
                      <div className="text-[8px] text-slate-600 font-mono">{n.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Steps Hub Tracker bar */}
      {activeStep !== 'success' && activeStep !== 'orders' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
          <div className="flex items-center justify-between max-w-2xl mx-auto border-b border-white/5 pb-6">
            {[
              { id: 'cart', label: '1. Cart Inventory', active: ['cart', 'address', 'payment'].includes(activeStep) },
              { id: 'address', label: '2. Address Manager', active: ['address', 'payment'].includes(activeStep) },
              { id: 'payment', label: '3. VIP Options', active: activeStep === 'payment' }
            ].map(step => (
              <div key={step.id} className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${step.active ? 'bg-purple-500 animate-pulse' : 'bg-white/10'}`} />
                <span className={`text-[10px] font-black uppercase tracking-widest ${step.active ? 'text-white' : 'text-slate-500'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Core Dynamic Workflow Wrapper */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* ======================================= */}
        {/* STEP A: THE SHOPPING CART INDEX PAGE   */}
        {/* ======================================= */}
        {activeStep === 'cart' && (
          <div className="space-y-12">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter">
                Fulfillment <span className="text-purple-400 italic">Inventory</span>
              </h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-0.5">
                Optimize and secure items prior to dispatch routing
              </p>
            </div>

            {items.length === 0 ? (
              <div className="py-20 text-center bg-white/[0.01] border border-white/5 rounded-3xl p-8">
                <ShoppingBag size={48} className="mx-auto text-slate-600 mb-4" />
                <h3 className="text-lg font-black text-white mb-2 uppercase tracking-wide">Basket Cache is Empty</h3>
                <p className="text-xs text-slate-400 mb-6 max-w-xs mx-auto">No items queued for clearing. Add premium items inside market databases.</p>
                <Link to="/products" className="py-3 px-6 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                  Browse Store Items
                </Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* Products list detail */}
                <div className="lg:col-span-8 space-y-4">
                  {items.map(p => (
                    <div key={p.productId} className="p-5 sm:p-6 bg-[#0e0e11] rounded-2xl border border-white/5 hover:border-white/10 transition-all flex flex-col sm:flex-row items-center gap-6 relative group text-left">
                      {/* Product Thumbnail image frame with tags */}
                      <Link to={`/product/${p.productId}`} className="w-24 h-24 sm:w-28 sm:h-28 bg-[#15151b] rounded-xl p-3 flex items-center justify-center border border-white/5 shrink-0 group-hover:border-purple-500/20 transition-all">
                        <img src={p.image} alt={p.name} className="max-h-full object-contain drop-shadow-md" referrerPolicy="no-referrer" />
                      </Link>

                      {/* Info lines block */}
                      <div className="flex-1 min-w-0 space-y-2 w-full">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[8px] font-black uppercase tracking-wider text-purple-400 block mb-0.5">
                              PREMIUM SHIPMENT
                            </span>
                            <h4 className="text-sm font-black text-white leading-tight truncate">
                              <Link to={`/product/${p.productId}`} className="hover:text-purple-400 transition-colors">
                                {p.name}
                              </Link>
                            </h4>
                          </div>
                          
                          {/* Trash shortcut toggle */}
                          <button 
                            onClick={() => removeFromCart(p.productId)}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Remove Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {/* Extra details like Brand, Seller, Ratings stars */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 items-center text-[10px] text-slate-400 font-medium">
                          <span>Brand: <strong className="text-white">TechIndex</strong></span>
                          <span>Seller: <strong className="text-white">DealAgent Retail</strong></span>
                          <span className="flex items-center gap-1">
                            <Star size={11} className="text-amber-500 fill-amber-500" />
                            <strong className="text-white">4.8</strong>
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                          <Truck size={12} className="text-purple-400" />
                          <span>Delivery Promised: <strong className="text-[#a855f7]">Within 3 Days</strong></span>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                          {/* Pricing details */}
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-base font-black text-white italic">{formatCurrency(p.price)}</span>
                            <span className="text-xs text-slate-500 line-through font-bold">{formatCurrency(p.price * 1.25)}</span>
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/5 py-0.5 px-2 rounded-md border border-emerald-500/10">
                              25% OFF
                            </span>
                          </div>

                          {/* Item Quantity controllers and Save for Later split items */}
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => moveItemToSaveForLater(p)}
                              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 hover:text-white text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-lg border border-white/5 transition-all flex items-center gap-1 cursor-pointer"
                              title="Save in wishlist catalog"
                            >
                              <Bookmark size={10} />
                              <span>Save For Later</span>
                            </button>

                            <div className="flex items-center gap-2 bg-white/[0.02] border border-white/5 p-0.5 rounded-lg">
                              <button 
                                onClick={() => updateQuantity(p.productId, p.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded text-slate-300 cursor-pointer"
                              >
                                <Minus size={10} />
                              </button>
                              <span className="w-4 text-center text-[10px] font-black text-white">{p.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(p.productId, p.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center bg-white/5 hover:bg-white/10 rounded text-slate-300 cursor-pointer"
                              >
                                <Plus size={10} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Save For Later List Section if populated */}
                  {savedForLater.length > 0 && (
                    <div className="mt-12 bg-white/[0.01] border border-white/5 rounded-[32px] p-6 sm:p-8 space-y-6 text-left">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                            <Bookmark size={15} className="text-purple-400" />
                            <span>Saved For Later ({savedForLater.length})</span>
                          </h3>
                          <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Relocate items back inside transaction lists</p>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        {savedForLater.map(s => (
                          <div key={s.productId} className="p-4 bg-[#0c0c0e] border border-white/5 rounded-2xl flex items-center gap-4 hover:border-white/10 transition-all">
                            <div className="w-16 h-16 bg-white/[0.02] border border-white/5 p-1.5 rounded-xl flex items-center justify-center shrink-0">
                              <img src={s.image} alt={s.name} className="max-h-full object-contain" referrerPolicy="no-referrer" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-[11px] font-black text-white truncate">{s.name}</h5>
                              <p className="text-xs font-black text-[#a855f7] italic py-0.5">{formatCurrency(s.price)}</p>
                              <div className="flex gap-2.5 pt-1">
                                <button 
                                  onClick={() => moveLaterItemToCart(s)}
                                  className="text-[9px] font-black uppercase text-emerald-400 tracking-wider hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus size={10} /> Move to Cart
                                </button>
                                <button 
                                  onClick={() => removeSavedLaterItem(s.productId)}
                                  className="text-[9px] font-black uppercase text-rose-500/70 hover:text-rose-400 tracking-wider hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right sidebar Cart checkout cost indices summary */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Coupon activation panel */}
                  <div className="bg-[#0e0e11] p-6 rounded-2xl border border-white/5 space-y-4 text-left">
                    <div className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles size={11} className="text-purple-400" />
                      <span>Promotional Coupons</span>
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Input Code e.g. SAVE500"
                        className="flex-1 bg-black/40 border border-white/5 focus:border-purple-500/30 text-[10px] font-black tracking-widest uppercase rounded-lg py-2 pl-3 focus:outline-none placeholder-slate-700 text-white"
                      />
                      <button 
                        onClick={() => handleApplyCoupon()}
                        className="py-2 px-3.5 bg-purple-600 hover:bg-purple-500 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all active:scale-95 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>

                    {couponError && <p className="text-[9px] font-black text-rose-450 uppercase tracking-wide">{couponError}</p>}
                    {couponSuccess && (
                      <div className="flex items-center justify-between bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10 text-[9px] font-bold text-emerald-400">
                        <span>{couponSuccess}</span>
                        <button onClick={handleRemoveCoupon} className="font-mono text-slate-500 hover:text-white uppercase">[Remove]</button>
                      </div>
                    )}

                    {/* Quick popular listings */}
                    <div className="pt-2 border-t border-white/5 space-y-2">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">Recommended Coupons</span>
                      {POPULAR_COUPONS.map(cp => (
                        <button
                          key={cp.code}
                          onClick={() => handleApplyCoupon(cp.code)}
                          className="w-full text-left p-2 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-purple-500/25 transition-all text-[9px] flex items-center justify-between group cursor-pointer"
                        >
                          <div>
                            <span className="font-mono text-[9.5px] font-black text-[#c084fc] group-hover:underline">{cp.code}</span>
                            <span className="text-slate-500 font-bold block leading-normal mt-0.5">{cp.desc}</span>
                          </div>
                          <span className="text-[8px] uppercase tracking-widest font-black text-emerald-400">APPLY</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary Box with Indian E-Commerce conventions */}
                  <div className="bg-[#0e0e11] p-6 sm:p-8 rounded-[28px] border border-white/5 relative overflow-hidden space-y-5 text-left">
                    <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                      <ShoppingBag size={120} className="text-purple-400" />
                    </div>

                    <h3 className="text-xs font-black tracking-widest uppercase text-white border-b border-white/5 pb-3">Price Parameters</h3>
                    
                    <div className="space-y-3.5 text-[10px] uppercase font-black text-slate-500 tracking-wider">
                      <div className="flex justify-between">
                        <span>Subtotal Value ({totalItems} items)</span>
                        <span className="text-white font-mono">{formatCurrency(grossSubtotal)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center bg-white/[0.01] p-1.5 rounded-lg border border-white/5">
                        <span>Automated Optimization Savings</span>
                        <span className="text-emerald-400 font-mono italic">-{formatCurrency(flatItemDiscount)}</span>
                      </div>

                      {appliedCoupon && (
                        <div className="flex justify-between items-center text-[#c084fc]">
                          <span>Coupon {appliedCoupon.code} Savings</span>
                          <span className="font-mono">-{formatCurrency(calculatedCouponSavings)}</span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span>Logistics Delivery Charge</span>
                        {deliveryCharge === 0 ? (
                          <span className="text-emerald-400 text-[9px] font-black uppercase tracking-widest bg-emerald-500/5 py-0.5 px-2 border border-emerald-500/10 rounded">FREE SHIPPING</span>
                        ) : (
                          <span className="text-white font-mono">{formatCurrency(deliveryCharge)}</span>
                        )}
                      </div>

                      <div className="flex justify-between">
                        <span>Clearing Platform Fee</span>
                        <span className="text-white font-mono">{formatCurrency(platformFee)}</span>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                        <span className="text-xs font-black text-slate-300">Clearing Total Payment</span>
                        <span className="text-2xl font-black text-white font-display italic">
                          {formatCurrency(finalTotalAmount)}
                        </span>
                      </div>
                    </div>

                    {deliveryCharge > 0 && (
                      <p className="text-[8.5px] font-bold text-slate-500 uppercase tracking-wide leading-normal">
                        💡 Add components worth <strong>{formatCurrency(1500 - grossSubtotal)}</strong> more to unlock zero logistics delivery fee codes globally.
                      </p>
                    )}

                    <button 
                      onClick={() => {
                        // Advance to select/add direct delivery address
                        setActiveStep('address');
                      }}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white py-4.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-purple-600/15 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                    >
                      <span>Proceed To Address Selection</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* STEP B: REAL WORLD ADDRESS MANAGEMENT   */}
        {/* ======================================= */}
        {activeStep === 'address' && (
          <div className="space-y-8 text-left max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <button 
                  onClick={() => setActiveStep('cart')}
                  className="inline-flex items-center gap-1 text-[9px] font-black text-slate-500 hover:text-white uppercase tracking-widest mb-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft size={10} /> Back To Inventory Cart
                </button>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight">
                  Logistics <span className="text-purple-400 italic font-display">Hub</span>
                </h2>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Confirm coordinates and active parcel delivery networks
                </p>
              </div>

              {!isAddingEditAddress && (
                <button 
                  onClick={handleTriggerNewAddressForm}
                  className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle size={13} />
                  <span>Register New Destination</span>
                </button>
              )}
            </div>

            {checkoutError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/15 text-rose-400 text-[10px] font-black uppercase tracking-wider rounded-xl flex items-center gap-2.5">
                <AlertTriangle size={14} className="text-rose-500 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            {/* Address Management Screen Form Toggle State */}
            {isAddingEditAddress ? (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 sm:p-8 bg-[#0c0c0f] border border-white/5 rounded-3xl space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    {editingAddressId ? 'Update Delivery Endpoint' : 'Register Delivery Endpoint Address'}
                  </span>
                  <button 
                    onClick={() => setIsAddingEditAddress(false)}
                    className="text-[9px] font-black text-slate-500 hover:text-white uppercase tracking-widest cursor-pointer"
                  >
                    Cancel Action
                  </button>
                </div>

                <form onSubmit={handleSaveAddressSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Consignee Full Name</label>
                      <input 
                        type="text"
                        required
                        value={addrFullName}
                        onChange={(e) => setAddrFullName(e.target.value)}
                        placeholder="Vamshi Bukhya"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Mobile Phone (No-Prefix Spaces)</label>
                      <input 
                        type="text"
                        required
                        maxLength={10}
                        value={addrMobile}
                        onChange={(e) => setAddrMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">House / Apartment No.</label>
                      <input 
                        type="text"
                        required
                        value={addrHouseNo}
                        onChange={(e) => setAddrHouseNo(e.target.value)}
                        placeholder="Apt 403, Cyber Heights"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Street Address / Block / Colony</label>
                      <input 
                        type="text"
                        required
                        value={addrStreet}
                        onChange={(e) => setAddrStreet(e.target.value)}
                        placeholder="Tech Zone Road, Inner Hub Sector"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Landmark Indicators (Optional)</label>
                      <input 
                        type="text"
                        value={addrLandmark}
                        onChange={(e) => setAddrLandmark(e.target.value)}
                        placeholder="Opposite central park gates"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">City / Location</label>
                      <input 
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Area Pincode (6-Digits)</label>
                      <input 
                        type="text"
                        required
                        maxLength={6}
                        value={addrPincode}
                        onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="560001"
                        className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">State Province Selection</label>
                    <select
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-3 focus:outline-none text-slate-300 cursor-pointer"
                    >
                      {['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Telangana', 'West Bengal', 'Gujarat', 'Haryana', 'Uttar Pradesh'].map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-2 flex justify-end gap-3.5 border-t border-white/5">
                    <button 
                      type="button"
                      onClick={() => setIsAddingEditAddress(false)}
                      className="py-3 px-5 text-slate-400 hover:text-white text-[10px] uppercase font-black tracking-widest cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="py-3 px-6 bg-purple-600 hover:bg-purple-500 text-white text-[10px] uppercase font-black tracking-widest rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Save Parameters & Deploy Here
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              /* Addresses selective Cards list display */
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  {addresses.map(addr => {
                    const isSelected = selectedAddressId === addr.id;
                    return (
                      <div 
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`p-6 rounded-2xl border text-left cursor-pointer transition-all relative flex flex-col justify-between group ${
                          isSelected 
                            ? 'bg-purple-950/20 border-purple-500 shadow-[0_0_20px_rgba(147,51,234,0.1)]' 
                            : 'bg-[#0a0a0d] border-white/5 hover:border-white/10 hover:bg-white/[0.01]'
                        }`}
                      >
                        {/* Selector check graphic */}
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTriggerEditAddress(addr);
                            }}
                            className="p-1 px-2.5 bg-white/5 rounded border border-white/5 text-[9px] hover:text-purple-400 block tracking-widest font-black uppercase text-slate-400 cursor-pointer"
                            title="Edit coordinates"
                          >
                            <Edit3 size={9} className="inline mr-1" /> Edit
                          </button>
                          
                          {addresses.length > 1 && (
                            <button 
                              onClick={(e) => handleDeleteAddress(addr.id, e)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete address"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>

                        <div className="space-y-3.5 pr-16">
                          <div className="flex items-center gap-2">
                            <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#a855f7]' : 'border-slate-700'
                            }`}>
                              {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" />}
                            </div>
                            <span className="text-xs font-black text-white">{addr.fullName}</span>
                          </div>

                          <div className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                            <span className="block">{addr.houseNo}</span>
                            <span className="block">{addr.street}</span>
                            {addr.landmark && <span className="block text-slate-500 italic">landmark: {addr.landmark}</span>}
                            <span className="block text-white mt-1">{addr.city}, {addr.state} - <strong className="font-mono text-purple-400">{addr.pincode}</strong></span>
                          </div>

                          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                            Phone contact: <strong className="text-slate-300 font-mono">+91 {addr.mobile}</strong>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-4 pt-3 border-t border-purple-500/10 flex items-center gap-1.5 text-[8.5px] font-black text-purple-400 uppercase tracking-widest">
                            <Check size={12} />
                            <span>Active Fulfillment Destination</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Final step confirmation */}
                <div className="p-6 bg-[#0e0e11] rounded-2xl border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-left space-y-1">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Order Total</span>
                    <h3 className="text-lg font-black text-white italic">{formatCurrency(finalTotalAmount)}</h3>
                    <p className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">
                      Selected Route: {addresses.find(a => a.id === selectedAddressId)?.fullName}'s Delivery Card
                    </p>
                  </div>

                  <button 
                    onClick={() => {
                      if (!selectedAddressId) {
                        setCheckoutError('Select a registered address card first.');
                        return;
                      }
                      setActiveStep('payment');
                    }}
                    className="w-full sm:w-auto px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-purple-600/15 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Deliver To This Address</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* STEP C: PAYMENT OPTION INTERFACES      */}
        {/* ======================================= */}
        {activeStep === 'payment' && (
          <div className="max-w-4xl mx-auto space-y-8 text-left">
            <div>
              <button 
                onClick={() => setActiveStep('address')}
                className="inline-flex items-center gap-1 text-[9px] font-black text-slate-500 hover:text-white uppercase tracking-widest mb-2 transition-all cursor-pointer"
              >
                <ArrowLeft size={10} /> Back To Address List
              </button>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">
                Secure <span className="text-purple-400 italic font-display">Gateway</span>
              </h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Deploy liquid funds allocations to fulfill parcel logistics
              </p>
            </div>

            {checkoutError && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/15 text-rose-450 text-[10px] font-black uppercase tracking-wider rounded-xl flex items-center gap-2">
                <AlertTriangle size={14} className="text-rose-500 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            {isProcessingPayment ? (
              /* INTERMEDIATE TERMINAL SYSTEM LOGS */
              <div className="bg-[#0b0b0e] p-8 rounded-[32px] border border-white/5 space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="animate-spin text-purple-400" size={18} />
                    <span className="text-xs font-black text-white uppercase tracking-wider">Gateway Processing Tunnel</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 font-black">SSL PROXIES CONNECTED</span>
                </div>

                <div className="bg-black/50 border border-white/5 rounded-xl p-5 font-mono text-[10px] select-none text-left space-y-2 text-purple-400 tracking-wider">
                  {paymentLogs.map((log, idx) => (
                    <div key={idx} className="animate-in fade-in duration-150">
                      <span className="text-slate-600 font-bold">&gt;&gt;</span> {log}
                    </div>
                  ))}
                  <div className="text-slate-500 animate-pulse mt-2 font-normal">-- performing secure ledger handshake loops --</div>
                </div>

                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black text-center">
                  ⚠️ Authentication protocol running in secure sandbox. Please avoid manual session boots.
                </p>
              </div>
            ) : (
              /* PAYMENT OPTIONS SPLIT GRID */
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* Method Options Rail left (5 items) */}
                <div className="lg:col-span-4 space-y-2">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 px-1">Payment Corridors</span>
                  
                  {[
                    { id: 'card', name: 'Credit/Debit Card', desc: 'Secure Mastercard, Visa, RuPay', icon: <CreditCard size={15} /> },
                    { id: 'upi', name: 'UPI Real-Time', desc: 'Google Pay, PhonePe, Paytm VPA', icon: <Zap size={15} /> },
                    { id: 'netbanking', name: 'Net Banking Network', desc: 'Direct secure bank logins', icon: <Globe size={15} /> },
                    { id: 'wallet', name: 'E-Payment Wallets', desc: 'Amazon Pay, Paytm Balance', icon: <ShoppingBag size={15} /> },
                    { id: 'cod', name: 'Cash on Delivery (COD)', desc: 'Scan QR / Cash verified arrival', icon: <Package size={15} /> }
                  ].map(method => {
                    const isSelected = paymentOption === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          setPaymentOption(method.id as any);
                          setCheckoutError('');
                        }}
                        className={`w-full p-4 rounded-xl text-left border transition-all flex items-start gap-3.5 cursor-pointer ${
                          isSelected 
                            ? 'bg-purple-950/20 border-purple-500 text-white' 
                            : 'bg-[#09090c] border-white/5 text-slate-400 hover:bg-white/[0.01]'
                        }`}
                      >
                        <div className={`p-2 rounded-lg bg-white/5 border border-white/5 shrink-0 ${isSelected ? 'text-[#a855f7]' : 'text-slate-500'}`}>
                          {method.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black uppercase tracking-wider">{method.name}</div>
                          <div className="text-[9px] text-slate-500 font-bold tracking-wide mt-0.5">{method.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected option active field panel */}
                <div className="lg:col-span-8">
                  <div className="bg-[#0e0e11] p-6 sm:p-8 rounded-[32px] border border-white/5 space-y-6">
                    
                    {/* Form header */}
                    <div className="border-b border-white/5 pb-4">
                      <span className="text-xs font-black text-white uppercase tracking-wider">
                        {paymentOption === 'card' && 'Confirm VIP Card parameters'}
                        {paymentOption === 'upi' && 'Instant UPI clearing option'}
                        {paymentOption === 'netbanking' && 'Choose Authorized Bank Endpoint'}
                        {paymentOption === 'wallet' && 'Select Secure Digital Wallet'}
                        {paymentOption === 'cod' && 'Cash on Delivery (COD) Routing verification'}
                      </span>
                    </div>

                    <form onSubmit={handleAuthorizePurchaseAction} className="space-y-6">
                      
                      {/* DYNAMIC CASE A: CREDIT CARDS */}
                      {paymentOption === 'card' && (
                        <div className="space-y-4">
                          {/* Glowing Card Interface Graphic */}
                          <div className="w-full max-w-md mx-auto bg-gradient-to-tr from-[#1a1c24] via-indigo-950 to-purple-900 border border-purple-500/20 rounded-2xl p-5 text-white flex flex-col justify-between shadow-xl min-h-[160px] relative overflow-hidden animate-in fade-in duration-200">
                            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                              <Zap size={110} className="text-purple-400" />
                            </div>
                            
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[7.5px] uppercase font-black text-purple-400 tracking-widest block">DEALAGENT SANDBOX CARD</span>
                                <span className="text-xs font-black tracking-tight uppercase">VIP ACCESS</span>
                              </div>
                              <span className="bg-white/5 border border-white/5 text-[9px] font-black px-2.5 py-0.5 rounded italic">VISA Platinum</span>
                            </div>

                            <div className="font-mono text-sm sm:text-base tracking-widest text-slate-100 font-black">
                              {cardNumber || '•••• •••• •••• ••••'}
                            </div>

                            <div className="flex justify-between items-end text-xs">
                              <div>
                                <span className="text-[6.5px] text-slate-500 font-black uppercase block">Holder</span>
                                <span className="font-mono font-bold text-slate-300 uppercase max-w-[150px] truncate block">{cardName || 'Vamshi Bukhya'}</span>
                              </div>
                              <div className="flex gap-4">
                                <div>
                                  <span className="text-[6.5px] text-slate-500 font-black uppercase block">Expiry</span>
                                  <span className="font-mono font-bold text-slate-300 block">{cardExpiry || 'MM/YY'}</span>
                                </div>
                                <div>
                                  <span className="text-[6.5px] text-slate-500 font-black uppercase block">CVV</span>
                                  <span className="font-mono font-bold text-slate-300 block">{cardCvv ? '•••' : '000'}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Inputs lines */}
                          <div className="space-y-3.5">
                            <div>
                              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Cardholder Full Name</label>
                              <input 
                                type="text"
                                required
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                placeholder="Vamshi Bukhya"
                                className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">16-Digit Credit Card Number</label>
                              <input 
                                type="text"
                                required
                                value={cardNumber}
                                onChange={(e) => formatCardInputVal(e.target.value)}
                                placeholder="4000 1234 5678 9010"
                                maxLength={19}
                                className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white font-mono"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Expiration MM/YY</label>
                                <input 
                                  type="text"
                                  required
                                  value={cardExpiry}
                                  onChange={(e) => formatCardExpiry(e.target.value)}
                                  placeholder="12/28"
                                  maxLength={5}
                                  className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Card CVV PIN</label>
                                <input 
                                  type="password"
                                  required
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                  placeholder="•••"
                                  maxLength={3}
                                  className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white font-mono"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* DYNAMIC CASE B: UPI CHOICES */}
                      {paymentOption === 'upi' && (
                        <div className="space-y-5 animate-in fade-in duration-200">
                          {/* Providers checkboxes */}
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { id: 'gpay', title: 'Google Pay', icon: '⚡ GPay' },
                              { id: 'phonepe', title: 'PhonePe', icon: '⚡ PhonePe' },
                              { id: 'paytm', title: 'Paytm Wallet', icon: '⚡ Paytm' }
                            ].map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedUpiProvider(item.id as any)}
                                className={`p-4 rounded-xl text-center border font-black uppercase text-[10px] tracking-widest cursor-pointer transition-all ${
                                  selectedUpiProvider === item.id 
                                    ? 'bg-purple-900/30 border-purple-500 text-white' 
                                    : 'bg-[#050507] border-white/5 text-slate-400 hover:text-white'
                                }`}
                              >
                                {item.icon}
                              </button>
                            ))}
                          </div>

                          <div className="space-y-2">
                            <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Enter Virtual Placement Address VPA ID</label>
                            <input 
                              type="text"
                              required
                              value={upiIdInput}
                              onChange={(e) => setUpiIdInput(e.target.value)}
                              placeholder="9876543210@ybl"
                              className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3 px-4 focus:outline-none transition-all placeholder-slate-700 text-white font-mono"
                            />
                            <p className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wide">
                              ℹ️ A collect request will be pushed instantly to your selected provider platform application for quick validation.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* DYNAMIC CASE C: NET BANKING */}
                      {paymentOption === 'netbanking' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                          <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Choose Clearing Bank Account Node</label>
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3.5 px-3 focus:outline-none text-slate-200 cursor-pointer"
                          >
                            {['HDFC Bank VIP', 'ICICI Bank SmartLogin', 'State Bank of India', 'Axis Bank Net', 'Kotak Mahindra Bank Network'].map(bnk => (
                              <option key={bnk} value={bnk}>{bnk}</option>
                            ))}
                          </select>
                          <p className="text-[8.5px] text-slate-500 font-bold leading-normal uppercase">
                            ℹ️ After authorizing payment, we've established secure TLS tunnel access for prompt bank single-sign-on verification.
                          </p>
                        </div>
                      )}

                      {/* DYNAMIC CASE D: DIGITAL WALLET */}
                      {paymentOption === 'wallet' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                          <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Select Active Digital Wallet Platform</label>
                          <select
                            value={selectedWallet}
                            onChange={(e) => setSelectedWallet(e.target.value)}
                            className="w-full bg-[#050507] border border-white/5 focus:border-purple-500/30 text-xs font-bold rounded-xl py-3.5 px-3 py-3 focus:outline-none text-slate-200 cursor-pointer"
                          >
                            {['Amazon Pay Connected Balance', 'Paytm Premium Wallet', 'PhonePe Active Wallet Balance', 'Mobikwik Balance'].map(w => (
                              <option key={w} value={w}>{w}</option>
                            ))}
                          </select>
                          <p className="text-[8.5px] text-slate-500 font-bold leading-normal uppercase">
                            ℹ️ Seamless checkout balance deduction via direct wallet verification pipelines.
                          </p>
                        </div>
                      )}

                      {/* DYNAMIC CASE E: CASH ON DELIVERY */}
                      {paymentOption === 'cod' && (
                        <div className="p-5 bg-white/[0.01] border border-white/5 rounded-2xl space-y-2 text-left animate-in fade-in duration-150">
                          <div className="text-[9.5px] font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <CheckSquareIcon size={13} className="text-purple-400" />
                            <span>COD Logistics Rules</span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                            Deliveries scheduled through Cash on Delivery mandate standard OTP confirmations upon courier arrival at the active address endpoint. Secure QR scanning option is available at delivery too.
                          </p>
                        </div>
                      )}

                      {/* Security Trust Badges footer */}
                      <div className="pt-5 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-slate-500 font-black text-[9px] uppercase tracking-wider">
                          <ShieldCheck size={14} className="text-emerald-500" />
                          <span>SSL 256-Bit Protection Enforced</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="w-6 h-4 bg-zinc-900 border border-white/10 rounded flex items-center justify-center font-mono text-[6px] font-black tracking-tighter">VISA</span>
                          <span className="w-6 h-4 bg-zinc-900 border border-white/10 rounded flex items-center justify-center font-mono text-[6px] font-black tracking-tighter">M/C</span>
                          <span className="w-6 h-4 bg-zinc-900 border border-white/10 rounded flex items-center justify-center font-mono text-[6px] font-black tracking-tighter">RUPAY</span>
                        </div>
                      </div>

                      {/* Final Confirm Pay Button */}
                      <button 
                        type="submit"
                        className="w-full bg-[#9333ea] hover:bg-[#a855f7] text-white py-4.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98] cursor-pointer"
                      >
                        Authorize Sandbox Transaction ({formatCurrency(finalTotalAmount)})
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================= */}
        {/* TAB D: ORDER SUCCESS CELEBRATION BLOCK  */}
        {/* ======================================= */}
        {activeStep === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto py-12 px-6 sm:px-10 bg-[#0e0e11] rounded-[36px] border border-emerald-500/20 shadow-2xl relative text-center"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-400 animate-pulse" />
            
            {/* Green glowing confirm shield */}
            <div className="inline-flex p-5 bg-emerald-500/10 rounded-3xl border border-emerald-500/20 text-emerald-400 mb-6 animate-bounce">
              <CheckCircle2 size={44} />
            </div>

            <h2 className="text-3xl font-black text-white uppercase tracking-tight">Order Placed Successfully</h2>
            <p className="text-xs font-black text-emerald-400 uppercase tracking-widest tracking-[0.2em] mt-1 mb-8">
              Protocol Cleared & Dispatched to Active Queues
            </p>

            <div className="p-6 bg-[#040406] border border-white/5 rounded-2xl text-left space-y-4 text-xs">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="font-bold text-slate-500 uppercase tracking-wider">Secure Order ID:</span>
                <span className="font-mono font-black text-white">{trackedOrderId}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="font-bold text-slate-500 uppercase tracking-wider">Clearing Total Paid:</span>
                <span className="font-black text-emerald-400 text-sm font-mono italic">
                  {formatCurrency(orders.find(o => o.id === trackedOrderId)?.total || finalTotalAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="font-bold text-slate-500 uppercase tracking-wider">Estimated Delivery Target:</span>
                <span className="font-medium text-slate-200">
                  {orders.find(o => o.id === trackedOrderId)?.eta || 'Within 3 Days'}
                </span>
              </div>
              <div className="flex justify-between items-start">
                <span className="font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-4">Consignee Shipping Address:</span>
                <span className="text-slate-300 font-semibold leading-relaxed text-right min-w-0 truncate">
                  {orders.find(o => o.id === trackedOrderId)?.shippingAddress.fullName}, {orders.find(o => o.id === trackedOrderId)?.shippingAddress.city} ({orders.find(o => o.id === trackedOrderId)?.shippingAddress.pincode})
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-semibold mt-8 mb-8 text-center px-4">
              Detailed tracking dispatch states and timelines are registered. You can verify real-time status transitions or download legal copies of electronic invoices at any point inside your workspace database below.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => {
                  setActiveStep('orders');
                  setOrdersTab('all');
                }}
                className="py-4 px-8 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-purple-600/15 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                Track Fulfillment Route <Truck size={14} />
              </button>
              
              <button 
                onClick={() => {
                  const targetOrdObj = orders.find(o => o.id === trackedOrderId);
                  if (targetOrdObj) handleDownloadInvoiceSim(targetOrdObj);
                }}
                className="py-4 px-6 bg-white/[0.02] border border-white/10 hover:bg-white/[0.06] text-slate-300 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download size={13} strokeWidth={2.5} />
                <span>Save Electronic Invoice</span>
              </button>

              <Link 
                to="/products"
                className="py-4 px-6 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl flex items-center justify-center gap-1"
              >
                Continue <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        )}

        {/* ======================================= */}
        {/* TAB E: USER DASHBOARD MY ORDERS MODULE  */}
        {/* ======================================= */}
        {activeStep === 'orders' && (
          <div className="space-y-12 text-left">
            
            {/* Title header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
              <div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                  Account <span className="text-purple-400 italic font-display">Dashboard</span>
                </h2>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                  Historical registries, active delivery timeline tracking logs, reverse-logistics
                </p>
              </div>

              <Link 
                to="/products"
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest shadow hover:bg-purple-400 hover:text-black transition-all cursor-pointer"
              >
                Browse Catalog Devices <ArrowRight size={13} />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="py-24 text-center bg-white/[0.01] border border-white/5 rounded-[36px] p-8 max-w-2xl mx-auto">
                <History size={40} className="mx-auto text-slate-650 mb-4" />
                <h3 className="text-xl font-black text-white mb-2 uppercase tracking-wide">No Active Sequences Placed Yet</h3>
                <p className="text-xs text-slate-400 mb-6 max-w-sm mx-auto">You have not submitted order clearances on this active profile checkout. Secure dynamic deals over key components first!</p>
                <Link 
                  to="/products"
                  className="py-3.5 px-6 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black uppercase tracking-widest"
                >
                  Start Fulfillment Search
                </Link>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* Orders rail & filters selector tab list */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Grid Tabs filters selector */}
                  <div className="flex flex-wrap gap-2 p-1 bg-white/[0.02] border border-white/5 rounded-xl">
                    {[
                      { id: 'all', label: 'All Orders' },
                      { id: 'active', label: 'In Transit / Active' },
                      { id: 'delivered', label: 'Package Delivered' },
                      { id: 'cancelled', label: 'Cancelled' },
                      { id: 'returned', label: 'Returned' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrdersTab(tab.id as any)}
                        className={`py-2 px-4.5 rounded-lg text-[9.5px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                          ordersTab === tab.id 
                            ? 'bg-purple-600 text-white shadow' 
                            : 'text-slate-500 hover:text-slate-205'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Filtered Orders Items cards stack */}
                  <div className="space-y-4">
                    {filteredOrders.length === 0 ? (
                      <div className="p-12 text-center border border-dashed border-white/5 bg-white/[0.01] rounded-2xl text-slate-500 text-xs font-semibold">
                        No orders matched this status filter category.
                      </div>
                    ) : (
                      filteredOrders.map(ord => {
                        const isCurrentlyTrackedInView = trackedOrderId === ord.id;
                        return (
                          <div 
                            key={ord.id}
                            className={`p-6 rounded-2xl border text-left transition-all space-y-4 cursor-pointer hover:border-white/10 ${
                              isCurrentlyTrackedInView 
                                ? 'bg-purple-950/5 border-purple-500/40 shadow-sm shadow-purple-600/5' 
                                : 'bg-[#0b0b0e] border-white/5'
                            }`}
                            onClick={() => setTrackedOrderId(ord.id)}
                          >
                            {/* Summary strip details row card headers */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-4.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <div className="flex flex-wrap gap-x-4">
                                <span>Placed: <strong className="text-white font-mono">{ord.date}</strong></span>
                                <span>Ref: <strong className="text-[#c084fc] font-mono">{ord.id}</strong></span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {/* Tracking Status Badge Pill custom design */}
                                <span className={`text-[8.5px] font-black tracking-widest uppercase px-2 py-0.5 rounded border ${
                                  ord.trackingStatus === 'delivered' ? 'bg-emerald-500/10 border-emerald-500/15 text-emerald-400' :
                                  ord.trackingStatus === 'cancelled' ? 'bg-rose-500/10 border-rose-500/15 text-rose-450' :
                                  ord.trackingStatus === 'returned' ? 'bg-blue-500/10 border-blue-500/15 text-blue-400' :
                                  'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                }`}>
                                  ● {ord.trackingStatus.replace('_', ' ')}
                                </span>

                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    accelerateTrackingCycle(ord.id);
                                  }}
                                  className="py-1 px-2.5 bg-white/5 rounded border border-white/5 hover:text-white text-[8px] font-black uppercase tracking-widest text-[#a855f7] cursor-pointer"
                                  title="Skip timeline status for demonstration"
                                >
                                  Accelerate Tracking Log ⚡
                                </button>
                              </div>
                            </div>

                            {/* Products sub-list thumbnails summary */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <div className="flex -space-x-4 overflow-hidden py-1">
                                  {ord.items.map((itm, i) => (
                                    <div key={i} className="w-12 h-12 rounded-lg bg-zinc-900 border border-white/10 p-1 flex items-center justify-center shrink-0">
                                      <img src={itm.image} alt="Thumbnail" className="max-h-full object-contain" referrerPolicy="no-referrer" />
                                    </div>
                                  ))}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-white truncate max-w-[280px]">
                                    {ord.items[0]?.name} {ord.items.length > 1 ? `and ${ord.items.length - 1} other items` : ''}
                                  </div>
                                  <div className="text-[10px] text-zinc-550 font-bold mt-0.5">
                                    Fulfillment Agent: <strong className="text-white">{ord.paymentMethod.detail}</strong>
                                  </div>
                                </div>
                              </div>

                              <div className="text-left sm:text-right shrink-0">
                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-0.5">Total Premium Paid</span>
                                <span className="text-sm font-black text-[#a855f7] italic">{formatCurrency(ord.total)}</span>
                              </div>
                            </div>

                            {/* Support Action options like Invoice, Cancel, Return, Reorder */}
                            <div className="flex flex-wrap items-center justify-between pt-4 border-t border-white/5 gap-3">
                              <div className="flex flex-wrap gap-2.5">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownloadInvoiceSim(ord);
                                  }}
                                  className="px-3.5 py-2 bg-white/[0.02] hover:bg-white/[0.07] border border-white/5 text-[9px] text-slate-300 font-extrabold uppercase tracking-widest rounded-lg flex items-center gap-1 cursor-pointer"
                                >
                                  <Download size={11} /> Invoice
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleReorderItems(ord);
                                  }}
                                  className="px-3.5 py-2 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/15 text-[9px] text-white font-extrabold uppercase tracking-widest rounded-lg flex items-center gap-1.5 cursor-pointer"
                                >
                                  <RefreshCw size={11} /> Reorder Device
                                </button>
                              </div>

                              {/* State specific cancellations or feedback requests triggers */}
                              <div className="flex gap-2">
                                {['confirmed', 'packed'].includes(ord.trackingStatus) && (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCancelOrder(ord.id);
                                    }}
                                    className="px-3.5 py-2 bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/15 text-[9px] font-black uppercase text-rose-450 tracking-wider rounded-lg cursor-pointer"
                                  >
                                    Cancel Order
                                  </button>
                                )}
                                {ord.trackingStatus === 'delivered' && (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleReturnRequest(ord.id);
                                    }}
                                    className="px-3 py-1.5 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 text-[9px] font-black uppercase text-amber-400 tracking-wider rounded-lg cursor-pointer"
                                  >
                                    Return Sequence
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right sidebar real-time Track Delivery Progress details */}
                <div className="lg:col-span-4 sticky top-28">
                  {activeTrackedOrderObj ? (
                    <div className="bg-[#0e0e11] border border-white/5 rounded-3xl p-6 sm:p-7 space-y-6">
                      
                      {/* Active header */}
                      <div className="border-b border-white/5 pb-4">
                        <span className="text-[8px] font-black text-[#a855f7] block uppercase tracking-widest">REAL TIME SENSOR SYSTEM</span>
                        <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
                          <Truck size={14} />
                          <span>Timeline Tracking Logs</span>
                        </h3>
                        <p className="text-[10px] font-mono text-zinc-500 font-extrabold mt-1">ID: {activeTrackedOrderObj.id}</p>
                      </div>

                      {/* Summary blocks detail */}
                      <div className="space-y-4 text-xs font-semibold">
                        <div className="bg-white/[0.01] p-4 rounded-xl border border-white/5 space-y-2 text-[11px]">
                          <div className="text-slate-500 uppercase tracking-widest text-[8px] font-black">Consignee Shipping Target</div>
                          <div className="text-white font-extrabold">{activeTrackedOrderObj.shippingAddress?.fullName}</div>
                          <p className="text-slate-400 leading-normal">{activeTrackedOrderObj.shippingAddress?.houseNo}, {activeTrackedOrderObj.shippingAddress?.street}, {activeTrackedOrderObj.shippingAddress?.city}</p>
                          <span className="text-[9px] font-mono p-1 bg-white/5 rounded text-white border border-white/5 inline-block mt-1 font-bold">
                            PIN {activeTrackedOrderObj.shippingAddress?.pincode}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3.5 text-[10px] uppercase font-black tracking-wider border-b border-white/5 pb-4">
                          <div>
                            <span className="text-slate-500 text-[8px] block">Transit Courier</span>
                            <span className="text-white italic mt-1 block">{activeTrackedOrderObj.courierName}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 text-[8px] block">Estimated Est. ETA</span>
                            <span className="text-purple-400 mt-1 block">{activeTrackedOrderObj.eta}</span>
                          </div>
                        </div>
                      </div>

                      {/* Timeliness animation stages */}
                      <div className="relative pl-6 space-y-6 border-l border-white/10 ml-2.5">
                        {[
                          { id: 'confirmed', title: 'Order Confirmed', label: 'Payment parameters clear' },
                          { id: 'packed', title: 'Package Ready', label: 'Fulfillment packaging finalized' },
                          { id: 'shipped', title: 'Shipment Left', label: 'In transit sorting gateway' },
                          { id: 'out_for_delivery', title: 'Courier Scout Out', label: 'Local rider assigned' },
                          { id: 'delivered', title: 'Delivered', label: 'Arrived and signed successfully' }
                        ].map((stage, orderStepIdx) => {
                          // Simple state verification logic
                          const statusRanks: Record<string, number> = {
                            confirmed: 1,
                            packed: 2,
                            shipped: 3,
                            out_for_delivery: 4,
                            delivered: 5,
                            cancelled: -1,
                            returned: -1
                          };

                          const currentRank = statusRanks[activeTrackedOrderObj.trackingStatus] || 1;
                          const targetRank = statusRanks[stage.id] || 0;
                          
                          const isAchieved = currentRank >= targetRank;
                          const isCurrentlyStanding = currentRank === targetRank;

                          return (
                            <div key={stage.id} className="relative text-xs">
                              {/* Glowing dot index trackers */}
                              <div className={`absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full border transition-all ${
                                isCurrentlyStanding ? 'bg-purple-500 border-purple-400 scale-125 animate-ping' :
                                isAchieved ? 'bg-[#9333ea] border-[#c084fc]' : 'bg-zinc-850 border-zinc-700'
                              }`} />
                              <div className={`absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full border transition-all ${
                                isCurrentlyStanding ? 'bg-purple-500 border-purple-400 scale-125' :
                                isAchieved ? 'bg-[#9333ea] border-[#c084fc]' : 'bg-zinc-850 border-zinc-700'
                              }`} />
                              
                              <div className="text-left space-y-0.5">
                                <h4 className={`text-[10.5px] font-black uppercase tracking-wider ${
                                  isCurrentlyStanding ? 'text-[#c084fc]' : 
                                  isAchieved ? 'text-slate-100' : 'text-slate-600'
                                }`}>
                                  {stage.title}
                                </h4>
                                <p className={`text-[9.5px] font-semibold leading-normal ${
                                  isAchieved ? 'text-slate-400' : 'text-slate-650'
                                }`}>
                                  {stage.label}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Display live written logistics reports */}
                      <div className="pt-4 border-t border-white/5">
                        <span className="text-[8.5px] block font-black text-slate-500 uppercase tracking-widest text-left mb-2">Live Operation Updates</span>
                        <div className="space-y-3.5 max-h-[160px] overflow-y-auto no-scrollbar font-mono text-[9px] text-slate-400 text-left">
                          {activeTrackedOrderObj.timelineUpdates.map((t, idx) => (
                            <div key={idx} className="border-l-2 border-purple-500/20 pl-2 space-y-0.5">
                              <div className="flex justify-between items-center text-[#c084fc] font-bold">
                                <span>{t.status}</span>
                                <span>{t.time}</span>
                              </div>
                              <p className="leading-relaxed text-slate-500">{t.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="p-6 bg-zinc-950/20 border border-dashed border-white/5 rounded-3xl text-slate-500 text-xs">
                      No active tracked order selected.
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
