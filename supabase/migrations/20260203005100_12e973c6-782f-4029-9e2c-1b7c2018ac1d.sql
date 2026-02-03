-- Tabela para rastrear documentos gerados
CREATE TABLE public.document_generations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    document_type text NOT NULL,
    document_title text NOT NULL,
    status text NOT NULL DEFAULT 'completed',
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.document_generations ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view their own generations"
ON public.document_generations
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own generations"
ON public.document_generations
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all generations"
ON public.document_generations
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Índice para performance
CREATE INDEX idx_document_generations_user_id ON public.document_generations(user_id);
CREATE INDEX idx_document_generations_created_at ON public.document_generations(created_at DESC);