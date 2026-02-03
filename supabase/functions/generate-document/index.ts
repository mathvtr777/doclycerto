import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { documentType, documentTitle, formData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `Você é um especialista em redação profissional em português do Brasil. 
Você gera documentos formais, bem estruturados e prontos para uso.
Sempre responda apenas com o documento gerado, sem explicações adicionais.
Use formatação adequada com parágrafos bem definidos.
O tom deve ser profissional e adequado ao contexto.`;

    const userPrompt = buildPrompt(documentType, documentTitle, formData);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em alguns minutos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos insuficientes. Por favor, adicione créditos." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content generated");
    }

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function buildPrompt(documentType: string, documentTitle: string, formData: Record<string, string>): string {
  const dataDescription = Object.entries(formData)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join('\n');

  const prompts: Record<string, string> = {
    'recommendation-letter': `Gere uma carta de recomendação profissional COMPLETA com as seguintes informações:
${dataDescription}

IMPORTANTE: 
- A carta deve ser formal, destacar as qualidades do recomendado e ser convincente.
- NÃO use placeholders como [Nome], [Cargo], etc. Use TODOS os dados fornecidos.
- A assinatura final DEVE conter o nome do recomendador, seu cargo e email de contato.
- Gere o documento 100% pronto para uso, sem campos em branco.`,

    'professional-bio': `Gere uma bio profissional com as seguintes informações:
${dataDescription}

A bio deve ser envolvente, destacar conquistas e ser adequada para perfis profissionais.`,

    'personal-pitch': `Gere um pitch pessoal com as seguintes informações:
${dataDescription}

O pitch deve ser impactante, memorável e comunicar claramente o valor do profissional.`,

    'resignation-letter': `Gere uma carta de demissão profissional COMPLETA com as seguintes informações:
${dataDescription}

IMPORTANTE:
- A carta deve ser endereçada ao gestor/RH informado.
- Deve ser respeitosa, agradecer pela oportunidade e manter boas relações.
- NÃO use placeholders como [Nome], [Data], etc. Use TODOS os dados fornecidos.
- A assinatura final DEVE conter o nome completo, email e telefone (se fornecido).
- Gere o documento 100% pronto para uso, sem campos em branco.`,

    'cover-letter': `Gere uma carta de apresentação profissional COMPLETA com as seguintes informações:
${dataDescription}

IMPORTANTE:
- Se o nome do recrutador foi fornecido, enderece a carta a ele.
- A carta deve destacar a adequação do candidato à vaga e demonstrar entusiasmo.
- NÃO use placeholders como [Nome], [Empresa], etc. Use TODOS os dados fornecidos.
- O cabeçalho/assinatura DEVE conter nome completo, email e telefone do candidato.
- Gere o documento 100% pronto para uso, sem campos em branco.`,

    'job-description': `Gere uma descrição de vaga de emprego COMPLETA com as seguintes informações:
${dataDescription}

IMPORTANTE:
- A descrição deve ser clara, atrativa e comunicar bem as expectativas e benefícios.
- NÃO use placeholders. Use TODOS os dados fornecidos.
- Inclua o local de trabalho e o email para candidatura.
- Gere o documento 100% pronto para publicação, sem campos em branco.`,

    'pdf-summary': `Resuma o seguinte texto de acordo com as preferências indicadas:
${dataDescription}

O resumo deve ser claro, objetivo e capturar os pontos mais importantes.`,

    'linkedin-post': `Gere um post para LinkedIn com as seguintes informações:
${dataDescription}

O post deve ser engajador, profissional e adequado para a plataforma.`,

    'formal-business-text': `Gere um texto formal empresarial COMPLETO com as seguintes informações:
${dataDescription}

IMPORTANTE:
- O texto deve ser profissional, claro e adequado para comunicação corporativa.
- NÃO use placeholders como [Nome], [Empresa], etc. Use TODOS os dados fornecidos.
- O cabeçalho deve incluir o destinatário e sua empresa.
- A assinatura DEVE conter: nome completo, cargo, empresa, email e telefone (se fornecido).
- Gere o documento 100% pronto para envio, sem campos em branco.`,
  };

  return prompts[documentType] || `Gere um documento do tipo "${documentTitle}" com as seguintes informações:\n${dataDescription}`;
}
