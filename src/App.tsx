import AppRouter from './router';
import { AuthProvider } from './contexts/AuthContext';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

// Load Stripe with test mode for development
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder', {
  betas: ['elements_enable_deferred_intent_beta_1'],
});

export default function App() {
  return (
    <Elements stripe={stripePromise}>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </Elements>
  );
}
