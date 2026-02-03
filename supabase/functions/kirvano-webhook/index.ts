import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing Supabase configuration');
    }

    // Create Supabase client with service role for admin operations
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const payload = await req.json();
    
    console.log('Kirvano webhook received:', JSON.stringify(payload, null, 2));

    const { 
      event, 
      sale_id, 
      checkout_id, 
      status, 
      payment_method, 
      total_price,
      customer 
    } = payload;

    // Handle different Kirvano events
    // Main events: SALE_APPROVED, SALE_REFUSED, SALE_REFUNDED, SALE_CHARGEBACK
    // PIX events: PIX_GENERATED, PIX_EXPIRED
    // Boleto events: BANK_SLIP_GENERATED, BANK_SLIP_EXPIRED
    
    if (!customer?.email) {
      console.log('No customer email in webhook payload');
      return new Response(
        JSON.stringify({ success: true, message: 'No customer email' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const email = customer.email.toLowerCase();

    // Calculate expiration (7 days from now for weekly plan)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    if (event === 'SALE_APPROVED') {
      // Payment approved - create or update subscription
      const { data: existingSubscription } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('kirvano_sale_id', sale_id)
        .single();

      if (existingSubscription) {
        // Update existing subscription
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'active',
            paid_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString(),
          })
          .eq('kirvano_sale_id', sale_id);

        if (error) {
          console.error('Error updating subscription:', error);
          throw error;
        }
        console.log('Subscription updated for sale:', sale_id);
      } else {
        // Try to find user by email
        const { data: users } = await supabase.auth.admin.listUsers();
        const user = users?.users?.find(u => u.email?.toLowerCase() === email);

        // Create new subscription
        const { error } = await supabase
          .from('subscriptions')
          .insert({
            user_id: user?.id || null,
            email,
            status: 'active',
            payment_method,
            kirvano_sale_id: sale_id,
            kirvano_checkout_id: checkout_id,
            amount: total_price,
            paid_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString(),
          });

        if (error) {
          console.error('Error creating subscription:', error);
          throw error;
        }
        console.log('Subscription created for email:', email);
      }
    } else if (event === 'SALE_REFUNDED' || event === 'SALE_CHARGEBACK') {
      // Payment refunded or charged back - cancel subscription
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: event === 'SALE_REFUNDED' ? 'refunded' : 'chargeback',
        })
        .eq('kirvano_sale_id', sale_id);

      if (error) {
        console.error('Error updating subscription:', error);
        throw error;
      }
      console.log('Subscription cancelled for sale:', sale_id);
    } else if (event === 'PIX_GENERATED' || event === 'BANK_SLIP_GENERATED') {
      // Payment pending - create pending subscription
      const { data: users } = await supabase.auth.admin.listUsers();
      const user = users?.users?.find(u => u.email?.toLowerCase() === email);

      const { error } = await supabase
        .from('subscriptions')
        .upsert({
          user_id: user?.id || null,
          email,
          status: 'pending',
          payment_method,
          kirvano_sale_id: sale_id,
          kirvano_checkout_id: checkout_id,
          amount: total_price,
        }, {
          onConflict: 'kirvano_sale_id',
        });

      if (error) {
        console.error('Error creating pending subscription:', error);
        throw error;
      }
      console.log('Pending subscription created for email:', email);
    }

    return new Response(
      JSON.stringify({ success: true, event }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Webhook error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
