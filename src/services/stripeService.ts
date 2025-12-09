/**
 * Stripe payment service (test mode)
 * In production, integrate with real Stripe API
 */

export interface PaymentResult {
  success: boolean;
  subscriptionId?: string;
  error?: string;
}

/**
 * Simulate Stripe payment in test mode
 * In production: Call Stripe API via backend
 */
export const processPayment = async (
  email: string,
  priceId: string,
  planName: string
): Promise<PaymentResult> => {
  try {
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // In test mode, always succeed
    const fakeSubscriptionId = `sub_test_${Date.now()}`;
    
    // In production, this would be:
    // const response = await fetch('/api/create-subscription', {
    //   method: 'POST',
    //   body: JSON.stringify({ email, priceId })
    // });
    
    return {
      success: true,
      subscriptionId: fakeSubscriptionId,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Payment failed',
    };
  }
};

/**
 * Cancel Stripe subscription
 */
export const cancelSubscription = async (subscriptionId: string): Promise<PaymentResult> => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // In production:
    // const response = await fetch('/api/cancel-subscription', {
    //   method: 'POST',
    //   body: JSON.stringify({ subscriptionId })
    // });
    
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Cancellation failed',
    };
  }
};

export const STRIPE_PRICES = {
  PREMIUM_MONTHLY: 'price_premium_monthly',
  PREMIUM_YEARLY: 'price_premium_yearly',
  VERIFIED_ADDON: 'price_verified_addon',
};

