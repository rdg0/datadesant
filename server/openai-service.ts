import OpenAI from "openai";
import { z } from "zod";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is required");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Schema for validating OpenAI response
const AnalysisResponseSchema = z.object({
  sentiment: z.enum(['positive', 'negative', 'neutral']),
  confidence: z.number().min(0).max(1),
  topics: z.array(z.string()),
  entities: z.array(z.object({
    name: z.string(),
    type: z.string(),
    location: z.string().optional()
  })),
  sarcasm_score: z.number().min(0).max(1)
});

export interface AnalysisResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  topics: string[];
  entities: {name: string, type: string, location?: string}[];
  sarcasm_score: number;
}

export async function analyzeReview(text: string): Promise<AnalysisResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Вы - эксперт по анализу отзывов клиентов CDEK. Проанализируйте отзыв и определите:
1. Тональность: 'positive', 'negative', 'neutral'
2. Уверенность в анализе (0.0-1.0)
3. Категории/темы (из: "Доставка", "ПВЗ", "Сотрудники", "Упаковка", "Приложение", "Тарифы", "Трекинг")
4. Именованные сущности (ПВЗ, сотрудники, места)
5. Уровень сарказма (0.0-1.0)

Отвечайте ТОЛЬКО в JSON формате:`
        },
        {
          role: "user", 
          content: `Отзыв клиента: "${text}"

Верните JSON с полями:
{
  "sentiment": "positive|negative|neutral",
  "confidence": 0.95,
  "topics": ["Доставка", "ПВЗ"],
  "entities": [{"name": "ПВЗ №123", "type": "pvz", "location": "Москва"}],
  "sarcasm_score": 0.1
}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const rawResult = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate with zod schema
    const validatedResult = AnalysisResponseSchema.safeParse(rawResult);
    
    if (validatedResult.success) {
      return validatedResult.data;
    } else {
      console.warn('OpenAI response validation failed:', validatedResult.error);
      throw new Error('Invalid response format from OpenAI');
    }
  } catch (error) {
    console.error('OpenAI analysis failed:', error);
    
    // Fallback basic analysis
    const words = text.toLowerCase();
    const positiveWords = ['хорошо', 'отлично', 'быстро', 'качество', 'доволен', 'спасибо'];
    const negativeWords = ['плохо', 'медленно', 'проблема', 'жалуюсь', 'ужасно', 'недоволен'];
    
    const positiveCount = positiveWords.filter(word => words.includes(word)).length;
    const negativeCount = negativeWords.filter(word => words.includes(word)).length;
    
    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (positiveCount > negativeCount) sentiment = 'positive';
    else if (negativeCount > positiveCount) sentiment = 'negative';
    
    return {
      sentiment,
      confidence: 0.6,
      topics: ['Общее'],
      entities: [],
      sarcasm_score: 0.0
    };
  }
}