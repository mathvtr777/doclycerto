export interface DocumentType {
  id: string;
  title: string;
  description: string;
  fields: FormField[];
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export const documentTypes: DocumentType[] = [
  {
    id: 'recommendation-letter',
    title: 'Carta de Recomendação',
    description: 'Carta formal recomendando um profissional',
    fields: [
      { name: 'recommendedName', label: 'Nome do recomendado', type: 'text', placeholder: 'João Silva', required: true },
      { name: 'position', label: 'Cargo do recomendado', type: 'text', placeholder: 'Desenvolvedor Senior', required: true },
      { name: 'company', label: 'Empresa onde trabalharam juntos', type: 'text', placeholder: 'Tech Corp', required: true },
      { name: 'workTime', label: 'Tempo trabalhando junto', type: 'text', placeholder: '2 anos', required: true },
      { name: 'strengths', label: 'Pontos fortes', type: 'textarea', placeholder: 'Descreva as principais qualidades...', required: true },
      { name: 'recommenderName', label: 'Seu nome (quem recomenda)', type: 'text', placeholder: 'Maria Santos', required: true },
      { name: 'recommenderPosition', label: 'Seu cargo', type: 'text', placeholder: 'Gerente de Projetos', required: true },
      { name: 'recommenderEmail', label: 'Seu email de contato', type: 'text', placeholder: 'maria@empresa.com', required: true },
      { name: 'tone', label: 'Tom desejado', type: 'select', options: ['Profissional', 'Simples', 'Direto'], required: true },
    ],
  },
  {
    id: 'professional-bio',
    title: 'Bio Profissional',
    description: 'Biografia curta para perfis e apresentações',
    fields: [
      { name: 'name', label: 'Seu nome', type: 'text', placeholder: 'Maria Santos', required: true },
      { name: 'profession', label: 'Profissão', type: 'text', placeholder: 'Designer UX/UI', required: true },
      { name: 'experience', label: 'Anos de experiência', type: 'text', placeholder: '5 anos', required: true },
      { name: 'specialties', label: 'Especialidades', type: 'textarea', placeholder: 'Design de interfaces, pesquisa de usuário...', required: true },
      { name: 'achievements', label: 'Conquistas', type: 'textarea', placeholder: 'Projetos relevantes, prêmios...', required: false },
      { name: 'length', label: 'Tamanho', type: 'select', options: ['Curto (2-3 frases)', 'Médio (1 parágrafo)', 'Longo (2-3 parágrafos)'], required: true },
    ],
  },
  {
    id: 'personal-pitch',
    title: 'Pitch Pessoal',
    description: 'Apresentação pessoal impactante',
    fields: [
      { name: 'name', label: 'Seu nome', type: 'text', placeholder: 'Carlos Lima', required: true },
      { name: 'role', label: 'Seu papel/profissão', type: 'text', placeholder: 'Empreendedor', required: true },
      { name: 'problem', label: 'Problema que você resolve', type: 'textarea', placeholder: 'Descreva o problema...', required: true },
      { name: 'solution', label: 'Sua solução', type: 'textarea', placeholder: 'Como você resolve...', required: true },
      { name: 'differentiator', label: 'Seu diferencial', type: 'textarea', placeholder: 'O que te torna único...', required: true },
      { name: 'duration', label: 'Duração', type: 'select', options: ['30 segundos', '1 minuto', '2 minutos'], required: true },
    ],
  },
  {
    id: 'resignation-letter',
    title: 'Carta de Demissão',
    description: 'Carta formal de desligamento',
    fields: [
      { name: 'name', label: 'Seu nome completo', type: 'text', placeholder: 'Ana Costa', required: true },
      { name: 'position', label: 'Seu cargo atual', type: 'text', placeholder: 'Analista de Marketing', required: true },
      { name: 'company', label: 'Nome da empresa', type: 'text', placeholder: 'Marketing Pro', required: true },
      { name: 'managerName', label: 'Nome do gestor/RH', type: 'text', placeholder: 'Carlos Silva', required: true },
      { name: 'lastDay', label: 'Último dia de trabalho', type: 'text', placeholder: '15/03/2024', required: true },
      { name: 'reason', label: 'Motivo (opcional)', type: 'textarea', placeholder: 'Nova oportunidade, mudança de carreira...', required: false },
      { name: 'email', label: 'Seu email de contato', type: 'text', placeholder: 'ana@email.com', required: true },
      { name: 'phone', label: 'Seu telefone', type: 'text', placeholder: '(11) 99999-9999', required: false },
      { name: 'tone', label: 'Tom', type: 'select', options: ['Cordial', 'Formal', 'Neutro'], required: true },
    ],
  },
  {
    id: 'cover-letter',
    title: 'Carta de Apresentação',
    description: 'Carta para acompanhar seu currículo',
    fields: [
      { name: 'name', label: 'Seu nome completo', type: 'text', placeholder: 'Pedro Oliveira', required: true },
      { name: 'email', label: 'Seu email', type: 'text', placeholder: 'pedro@email.com', required: true },
      { name: 'phone', label: 'Seu telefone', type: 'text', placeholder: '(11) 99999-9999', required: true },
      { name: 'targetPosition', label: 'Vaga desejada', type: 'text', placeholder: 'Gerente de Projetos', required: true },
      { name: 'company', label: 'Empresa', type: 'text', placeholder: 'Startup XYZ', required: true },
      { name: 'hiringManager', label: 'Nome do recrutador (se souber)', type: 'text', placeholder: 'Maria Santos', required: false },
      { name: 'experience', label: 'Experiência relevante', type: 'textarea', placeholder: 'Suas experiências mais relevantes...', required: true },
      { name: 'motivation', label: 'Por que esta empresa?', type: 'textarea', placeholder: 'O que te atrai na empresa...', required: true },
      { name: 'tone', label: 'Tom', type: 'select', options: ['Entusiasmado', 'Profissional', 'Confiante'], required: true },
    ],
  },
  {
    id: 'job-description',
    title: 'Descrição para Vaga',
    description: 'Texto descritivo para vagas de emprego',
    fields: [
      { name: 'jobTitle', label: 'Título da vaga', type: 'text', placeholder: 'Desenvolvedor Full Stack', required: true },
      { name: 'company', label: 'Nome da empresa', type: 'text', placeholder: 'Tech Solutions', required: true },
      { name: 'location', label: 'Local de trabalho', type: 'text', placeholder: 'Remoto / São Paulo, SP', required: true },
      { name: 'responsibilities', label: 'Responsabilidades', type: 'textarea', placeholder: 'Principais atividades do cargo...', required: true },
      { name: 'requirements', label: 'Requisitos', type: 'textarea', placeholder: 'Habilidades e experiência necessárias...', required: true },
      { name: 'benefits', label: 'Benefícios', type: 'textarea', placeholder: 'O que a empresa oferece...', required: false },
      { name: 'contactEmail', label: 'Email para candidatura', type: 'text', placeholder: 'rh@empresa.com', required: true },
      { name: 'style', label: 'Estilo', type: 'select', options: ['Formal', 'Moderno', 'Descontraído'], required: true },
    ],
  },
  {
    id: 'pdf-summary',
    title: 'Resumo de Texto',
    description: 'Resuma qualquer texto de forma concisa',
    fields: [
      { name: 'content', label: 'Cole o texto aqui', type: 'textarea', placeholder: 'Cole o conteúdo que deseja resumir...', required: true },
      { name: 'length', label: 'Tamanho do resumo', type: 'select', options: ['Muito curto (2-3 frases)', 'Curto (1 parágrafo)', 'Médio (2-3 parágrafos)'], required: true },
      { name: 'focus', label: 'Foco', type: 'select', options: ['Pontos principais', 'Ações e conclusões', 'Dados e fatos'], required: true },
    ],
  },
  {
    id: 'linkedin-post',
    title: 'Texto para LinkedIn',
    description: 'Post engajador para LinkedIn',
    fields: [
      { name: 'topic', label: 'Tema do post', type: 'text', placeholder: 'Liderança, carreira, tecnologia...', required: true },
      { name: 'message', label: 'Mensagem principal', type: 'textarea', placeholder: 'O que você quer comunicar...', required: true },
      { name: 'callToAction', label: 'Call to action', type: 'text', placeholder: 'Comente, compartilhe, conecte-se...', required: false },
      { name: 'tone', label: 'Tom', type: 'select', options: ['Inspirador', 'Educativo', 'Pessoal', 'Profissional'], required: true },
      { name: 'includeEmoji', label: 'Incluir emojis?', type: 'select', options: ['Sim', 'Não', 'Poucos'], required: true },
    ],
  },
  {
    id: 'formal-business-text',
    title: 'Texto Formal para Empresas',
    description: 'Comunicação formal e profissional',
    fields: [
      { name: 'purpose', label: 'Propósito', type: 'select', options: ['Proposta comercial', 'Solicitação', 'Agradecimento', 'Reclamação', 'Outro'], required: true },
      { name: 'recipient', label: 'Destinatário', type: 'text', placeholder: 'Nome ou cargo do destinatário', required: true },
      { name: 'recipientCompany', label: 'Empresa destinatária', type: 'text', placeholder: 'Nome da empresa', required: true },
      { name: 'subject', label: 'Assunto', type: 'text', placeholder: 'Sobre o que é a comunicação', required: true },
      { name: 'details', label: 'Detalhes', type: 'textarea', placeholder: 'Informações relevantes...', required: true },
      { name: 'senderName', label: 'Seu nome completo', type: 'text', placeholder: 'Seu nome', required: true },
      { name: 'senderPosition', label: 'Seu cargo', type: 'text', placeholder: 'Diretor Comercial', required: true },
      { name: 'senderCompany', label: 'Sua empresa', type: 'text', placeholder: 'Nome da sua empresa', required: true },
      { name: 'senderEmail', label: 'Seu email', type: 'text', placeholder: 'seu@email.com', required: true },
      { name: 'senderPhone', label: 'Seu telefone', type: 'text', placeholder: '(11) 99999-9999', required: false },
    ],
  },
];

export const getDocumentById = (id: string): DocumentType | undefined => {
  return documentTypes.find((doc) => doc.id === id);
};
