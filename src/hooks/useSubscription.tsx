import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Subscription {
  id: string;
  status: string;
  expires_at: string | null;
  paid_at: string | null;
}

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!user) {
        setSubscription(null);
        setIsActive(false);
        setLoading(false);
        return;
      }

      try {
        // Check by user_id or email
        const { data, error } = await supabase
          .from('subscriptions')
          .select('id, status, expires_at, paid_at')
          .or(`user_id.eq.${user.id},email.eq.${user.email}`)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error('Error checking subscription:', error);
          setSubscription(null);
          setIsActive(false);
        } else if (data) {
          setSubscription(data);
          // Check if subscription is still valid
          const isValid = data.expires_at 
            ? new Date(data.expires_at) > new Date() 
            : true;
          setIsActive(isValid);
        } else {
          setSubscription(null);
          setIsActive(false);
        }
      } catch (err) {
        console.error('Subscription check error:', err);
        setSubscription(null);
        setIsActive(false);
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, [user]);

  return { subscription, loading, isActive };
};
