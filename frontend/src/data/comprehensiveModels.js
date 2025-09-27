// Comprehensive list of NVIDIA NIM API models
// Based on the latest NVIDIA NIM documentation and available models

export const COMPREHENSIVE_MODELS = [
  // ===== META LLAMA MODELS =====
  {
    id: 'meta/llama-3.3-70b-instruct',
    name: 'Llama 3.3 70B Instruct',
    description: 'Latest Meta Llama 3.3 with enhanced capabilities',
    provider: 'Meta',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Text Generation', 'Instruction Following', 'Reasoning'],
    size: '70B'
  },
  {
    id: 'meta/llama-3.1-8b-instruct',
    name: 'Llama 3.1 8B Instruct',
    description: 'Fast and efficient instruction-following model',
    provider: 'Meta',
    category: 'Language',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Text Generation', 'Instruction Following'],
    size: '8B'
  },
  {
    id: 'meta/llama-3.1-70b-instruct',
    name: 'Llama 3.1 70B Instruct',
    description: 'High-performance instruction-following model',
    provider: 'Meta',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Text Generation', 'Instruction Following', 'Complex Reasoning'],
    size: '70B'
  },
  {
    id: 'meta/llama-3.1-405b-instruct',
    name: 'Llama 3.1 405B Instruct',
    description: 'Meta\'s largest and most capable model',
    provider: 'Meta',
    category: 'Language',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Text Generation', 'Advanced Reasoning', 'Complex Tasks'],
    size: '405B'
  },
  {
    id: 'meta/llama-3.2-90b-vision-instruct',
    name: 'Llama 3.2 90B Vision Instruct',
    description: 'Multimodal Llama with vision capabilities',
    provider: 'Meta',
    category: 'Vision',
    maxTokens: 8192,
    isMultimodal: true,
    features: ['Text Generation', 'Image Understanding', 'Visual Q&A', 'Document Analysis'],
    size: '90B'
  },
  {
    id: 'meta/llama-3.2-11b-vision-instruct',
    name: 'Llama 3.2 11B Vision Instruct',
    description: 'Efficient multimodal Llama with vision capabilities',
    provider: 'Meta',
    category: 'Vision',
    maxTokens: 8192,
    isMultimodal: true,
    features: ['Text Generation', 'Image Understanding', 'Visual Q&A', 'Efficient Processing'],
    size: '11B'
  },
  {
    id: 'meta/llama-4-scout-17b-16e-instruct',
    name: 'Llama 4 Scout 17B',
    description: 'Early access Llama 4 scout model',
    provider: 'Meta',
    category: 'Vision',
    maxTokens: 8192,
    isMultimodal: true,
    features: ['Text Generation', 'Multimodal Understanding'],
    size: '17B'
  },

  // ===== DEEPSEEK MODELS =====
  {
    id: 'deepseek-ai/deepseek-r1',
    name: 'DeepSeek R1',
    description: 'Latest flagship DeepSeek reasoning model',
    provider: 'DeepSeek',
    category: 'Reasoning',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Advanced Reasoning', 'Chain of Thought', 'Problem Solving'],
    size: 'Large'
  },
  {
    id: 'deepseek-ai/deepseek-r1-distill-llama-8b',
    name: 'DeepSeek R1 Distill Llama 8B',
    description: 'Llama-based distillation of DeepSeek R1',
    provider: 'DeepSeek',
    category: 'Reasoning',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Reasoning', 'Efficient Processing', 'Instruction Following'],
    size: '8B'
  },
  {
    id: 'deepseek-ai/deepseek-r1-distill-qwen-32b',
    name: 'DeepSeek R1 Distill Qwen 32B',
    description: 'Qwen 32B distillation with DeepSeek reasoning',
    provider: 'DeepSeek',
    category: 'Reasoning',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Advanced Reasoning', 'Multilingual Support', 'Mathematical Reasoning'],
    size: '32B'
  },
  {
    id: 'deepseek-ai/deepseek-r1-distill-qwen-14b',
    name: 'DeepSeek R1 Distill Qwen 14B',
    description: 'Qwen 14B distillation with DeepSeek capabilities',
    provider: 'DeepSeek',
    category: 'Reasoning',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Reasoning', 'Code Understanding', 'Mathematical Tasks'],
    size: '14B'
  },
  {
    id: 'deepseek-ai/deepseek-coder-v2-instruct',
    name: 'DeepSeek Coder v2 Instruct',
    description: 'Advanced coding assistance model',
    provider: 'DeepSeek',
    category: 'Code',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Code Generation', 'Code Completion', 'Debugging', 'Code Review'],
    size: 'Large'
  },
  {
    id: 'deepseek-ai/deepseek-math-7b-instruct',
    name: 'DeepSeek Math 7B Instruct',
    description: 'Specialized mathematical reasoning model',
    provider: 'DeepSeek',
    category: 'Reasoning',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Mathematical Reasoning', 'Problem Solving', 'Step-by-step Solutions'],
    size: '7B'
  },
  {
    id: 'deepseek-ai/deepseek-llm-67b-chat',
    name: 'DeepSeek LLM 67B Chat',
    description: 'Large conversational model',
    provider: 'DeepSeek',
    category: 'Language',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Conversational AI', 'Text Generation', 'Question Answering'],
    size: '67B'
  },

  // ===== QWEN MODELS =====
  {
    id: 'qwen/qwen2.5-72b-instruct',
    name: 'Qwen 2.5 72B Instruct',
    description: 'Latest Qwen model with enhanced capabilities',
    provider: 'Qwen',
    category: 'Language',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Text Generation', 'Multilingual Support', 'Instruction Following'],
    size: '72B'
  },
  {
    id: 'qwen/qwen3-coder-480b',
    name: 'Qwen3 Coder 480B',
    description: 'Massive specialized coding model',
    provider: 'Qwen',
    category: 'Code',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Advanced Code Generation', 'Multiple Languages', 'Architecture Design'],
    size: '480B'
  },
  {
    id: 'qwen/qwen3-235b-a22b',
    name: 'Qwen3 235B A22B',
    description: 'Large-scale Qwen reasoning model',
    provider: 'Qwen',
    category: 'Reasoning',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Complex Reasoning', 'Advanced Problem Solving', 'Multi-step Tasks'],
    size: '235B'
  },
  {
    id: 'qwen/qwen2-vl-72b-instruct',
    name: 'Qwen2 VL 72B Instruct',
    description: 'Qwen vision-language model',
    provider: 'Qwen',
    category: 'Vision',
    maxTokens: 16384,
    isMultimodal: true,
    features: ['Image Understanding', 'Visual Q&A', 'Document Analysis'],
    size: '72B'
  },
  {
    id: 'qwen/qwen-qwq-32b-preview',
    name: 'Qwen QwQ 32B Preview',
    description: 'Question-with-Question reasoning model',
    provider: 'Qwen',
    category: 'Reasoning',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Self-Questioning', 'Deep Reasoning', 'Critical Thinking'],
    size: '32B'
  },
  {
    id: 'qwen/qwen2.5-7b-instruct',
    name: 'Qwen 2.5 7B Instruct',
    description: 'Efficient Qwen model for general tasks',
    provider: 'Qwen',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Text Generation', 'Instruction Following', 'Multilingual'],
    size: '7B'
  },

  // ===== NVIDIA MODELS =====
  {
    id: 'nvidia/nemotron-4-340b-instruct',
    name: 'Nemotron 4 340B Instruct',
    description: 'NVIDIA\'s most powerful foundation model',
    provider: 'NVIDIA',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: true,
    features: ['Advanced Reasoning', 'Multimodal Understanding', 'Code Generation'],
    size: '340B'
  },
  {
    id: 'nvidia/nvidia-nemotron-nano-9b-v2',
    name: 'Nemotron Nano 9B v2',
    description: 'Compact and efficient NVIDIA model',
    provider: 'NVIDIA',
    category: 'Language',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Efficient Processing', 'Fast Inference', 'Instruction Following'],
    size: '9B'
  },
  {
    id: 'nvidia/llama-3.3-nemotron-super-49b-v1.5',
    name: 'Llama 3.3 Nemotron Super 49B',
    description: 'NVIDIA optimized Llama 3.3 variant',
    provider: 'NVIDIA',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Enhanced Performance', 'Optimized Inference', 'Advanced Reasoning'],
    size: '49B'
  },
  {
    id: 'nvidia/nemotron-4-mini-flash-reasoning',
    name: 'Nemotron 4 Mini Flash Reasoning',
    description: 'Fast reasoning-focused model',
    provider: 'NVIDIA',
    category: 'Reasoning',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Fast Reasoning', 'Logical Problem Solving', 'Quick Inference'],
    size: 'Mini'
  },

  // ===== MICROSOFT MODELS =====
  {
    id: 'microsoft/phi-4-mini-flash-reasoning',
    name: 'Phi-4 Mini Flash Reasoning',
    description: 'Microsoft\'s compact reasoning model',
    provider: 'Microsoft',
    category: 'Reasoning',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Efficient Reasoning', 'Mathematical Problem Solving', 'Code Understanding'],
    size: 'Mini'
  },
  {
    id: 'microsoft/phi-4-multimodal-instruct',
    name: 'Phi-4 Multimodal Instruct',
    description: 'Microsoft\'s multimodal instruction model',
    provider: 'Microsoft',
    category: 'Vision',
    maxTokens: 8192,
    isMultimodal: true,
    features: ['Image Understanding', 'Document Analysis', 'Visual Reasoning'],
    size: 'Medium'
  },
  {
    id: 'microsoft/phi-3.5-mini-instruct',
    name: 'Phi-3.5 Mini Instruct',
    description: 'Lightweight instruction-following model',
    provider: 'Microsoft',
    category: 'Language',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Instruction Following', 'Efficient Processing', 'General Tasks'],
    size: 'Mini'
  },

  // ===== GOOGLE MODELS =====
  {
    id: 'google/gemma-3-27b-it',
    name: 'Gemma 3 27B IT',
    description: 'Google\'s latest Gemma model',
    provider: 'Google',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Text Generation', 'Instruction Following', 'Reasoning'],
    size: '27B'
  },
  {
    id: 'google/gemma-2-9b-it',
    name: 'Gemma 2 9B IT',
    description: 'Efficient Gemma model for general tasks',
    provider: 'Google',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Text Generation', 'Efficient Processing', 'Multilingual'],
    size: '9B'
  },
  {
    id: 'google/gemma-2-2b-it',
    name: 'Gemma 2 2B IT',
    description: 'Compact Gemma model for edge deployment',
    provider: 'Google',
    category: 'Language',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Lightweight', 'Fast Inference', 'Edge Computing'],
    size: '2B'
  },

  // ===== MISTRAL MODELS =====
  {
    id: 'mistralai/mistral-large-2411',
    name: 'Mistral Large 2411',
    description: 'Latest Mistral large model',
    provider: 'Mistral',
    category: 'Language',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Advanced Reasoning', 'Code Generation', 'Multilingual'],
    size: 'Large'
  },
  {
    id: 'mistralai/mistral-small-2409',
    name: 'Mistral Small 2409',
    description: 'Efficient Mistral model',
    provider: 'Mistral',
    category: 'Language',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Fast Processing', 'Cost-Effective', 'General Purpose'],
    size: 'Small'
  },
  {
    id: 'mistralai/mixtral-8x7b-instruct',
    name: 'Mixtral 8x7B Instruct',
    description: 'Mixture of Experts model',
    provider: 'Mistral',
    category: 'Language',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Mixture of Experts', 'Efficient Scaling', 'Multilingual'],
    size: '8x7B'
  },
  {
    id: 'mistralai/mixtral-8x22b-instruct',
    name: 'Mixtral 8x22B Instruct',
    description: 'Larger Mixture of Experts model',
    provider: 'Mistral',
    category: 'Language',
    maxTokens: 32768,
    isMultimodal: false,
    features: ['Advanced MoE', 'High Performance', 'Complex Reasoning'],
    size: '8x22B'
  },

  // ===== ANTHROPIC-STYLE MODELS =====
  {
    id: 'anthropic/claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    description: 'Balanced performance and efficiency',
    provider: 'Anthropic',
    category: 'Language',
    maxTokens: 16384,
    isMultimodal: true,
    features: ['Balanced Performance', 'Safety-Focused', 'Document Analysis'],
    size: 'Medium'
  },
  {
    id: 'anthropic/claude-3-haiku',
    name: 'Claude 3 Haiku',
    description: 'Fast and lightweight model',
    provider: 'Anthropic',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Fast Processing', 'Efficient', 'Quick Responses'],
    size: 'Small'
  },

  // ===== OTHER PROVIDERS =====
  {
    id: 'bytedance/seed-oss-36b-instruct',
    name: 'SEED OSS 36B Instruct',
    description: 'ByteDance open-source instruction model',
    provider: 'ByteDance',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Open Source', 'Instruction Following', 'Multilingual'],
    size: '36B'
  },
  {
    id: 'sarvamai/sarvam-m',
    name: 'Sarvam M',
    description: 'SarvamAI multilingual model',
    provider: 'SarvamAI',
    category: 'Language',
    maxTokens: 4096,
    isMultimodal: false,
    features: ['Multilingual', 'Indian Languages', 'Cultural Understanding'],
    size: 'Medium'
  },
  {
    id: 'moonshotai/kimi-k2-instruct',
    name: 'Kimi K2 Instruct',
    description: 'Moonshot AI instruction-tuned model',
    provider: 'MoonshotAI',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Long Context', 'Instruction Following', 'Chinese Language'],
    size: 'Large'
  },
  {
    id: 'upstage/solar-pro-preview-instruct',
    name: 'Solar Pro Preview Instruct',
    description: 'Upstage Solar model preview',
    provider: 'Upstage',
    category: 'Language',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['High Performance', 'Efficient Training', 'Multilingual'],
    size: 'Large'
  },

  // ===== SPECIALIZED MODELS =====
  {
    id: 'cohere/command-r-plus',
    name: 'Command R Plus',
    description: 'Cohere\'s advanced command model',
    provider: 'Cohere',
    category: 'Language',
    maxTokens: 16384,
    isMultimodal: false,
    features: ['Command Following', 'RAG Optimized', 'Enterprise Ready'],
    size: 'Large'
  },
  {
    id: 'huggingface/starcoder2-15b',
    name: 'StarCoder2 15B',
    description: 'Code generation specialist',
    provider: 'HuggingFace',
    category: 'Code',
    maxTokens: 8192,
    isMultimodal: false,
    features: ['Code Generation', 'Multiple Languages', 'Code Completion'],
    size: '15B'
  }
];

// Helper functions for filtering models
export const getModelsByCategory = (category) => {
  return COMPREHENSIVE_MODELS.filter(model => model.category === category);
};

export const getModelsByProvider = (provider) => {
  return COMPREHENSIVE_MODELS.filter(model => model.provider === provider);
};

export const getMultimodalModels = () => {
  return COMPREHENSIVE_MODELS.filter(model => model.isMultimodal);
};

export const getModelsBySize = (sizeCategory) => {
  const sizeMap = {
    'small': ['2B', '7B', '8B', '9B', 'Mini', 'Small'],
    'medium': ['14B', '17B', '27B', '32B', 'Medium'],
    'large': ['49B', '67B', '70B', '72B', '235B', '340B', '405B', '480B', 'Large']
  };
  
  return COMPREHENSIVE_MODELS.filter(model => 
    sizeMap[sizeCategory]?.includes(model.size)
  );
};

export const getRecommendedModels = (useCase) => {
  const recommendations = {
    'general': ['meta/llama-3.1-70b-instruct', 'qwen/qwen2.5-72b-instruct', 'mistralai/mistral-large-2411'],
    'reasoning': ['deepseek-ai/deepseek-r1', 'qwen/qwen3-235b-a22b', 'microsoft/phi-4-mini-flash-reasoning'],
    'code': ['deepseek-ai/deepseek-coder-v2-instruct', 'qwen/qwen3-coder-480b', 'huggingface/starcoder2-15b'],
    'vision': ['meta/llama-3.2-90b-vision-instruct', 'qwen/qwen2-vl-72b-instruct', 'microsoft/phi-4-multimodal-instruct'],
    'fast': ['microsoft/phi-3.5-mini-instruct', 'google/gemma-2-2b-it', 'anthropic/claude-3-haiku']
  };
  
  return COMPREHENSIVE_MODELS.filter(model => 
    recommendations[useCase]?.includes(model.id)
  );
};

export default COMPREHENSIVE_MODELS;
