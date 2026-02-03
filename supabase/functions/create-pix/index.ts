import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PUSHINPAY_API_URL = 'https://api.pushinpay.com.br/api/pix/cashIn';

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const PUSHINPAY_API_KEY = Deno.env.get('PUSHINPAY_API_KEY');
    
    if (!PUSHINPAY_API_KEY) {
      throw new Error('PUSHINPAY_API_KEY is not configured');
    }

    const { value, webhook_url } = await req.json();

    // Validate value (minimum 50 centavos)
    if (!value || value < 50) {
      return new Response(
        JSON.stringify({ error: 'Valor mínimo é 50 centavos' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Creating PIX payment:', { value, webhook_url });

    const response = await fetch(PUSHINPAY_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PUSHINPAY_API_KEY}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        value,
        webhook_url: webhook_url || undefined,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Pushin Pay API error:', data);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar pagamento PIX', details: data }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('PIX created successfully:', data.id);

    return new Response(
      JSON.stringify({
        id: data.id,
        qr_code: data.qr_code,
        qr_code_base64: data.qr_code_base64,
        status: data.status,
        value: data.value,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error creating PIX:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro interno do servidor';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
