import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request: NextRequest) {
  try {
    const { role, difficulty, questionCount } = await request.json();

    const headerApiKey = request.headers.get('x-gemini-api-key');
    const apiKey = headerApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured. Please add it in Settings or .env.local file.' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const difficultyDescriptions: Record<string, string> = {
      beginner: 'entry-level, fundamental concepts, basic understanding',
      intermediate: 'mid-level, practical application, problem-solving scenarios',
      advanced: 'senior-level, complex system design, architectural decisions, deep expertise',
    };

    const prompt = `You are an expert technical interviewer. Generate exactly ${questionCount} interview questions for a ${role.title} position at ${difficultyDescriptions[difficulty]} difficulty level.

The candidate should be tested on these topics: ${role.topics.join(', ')}.

IMPORTANT: Return ONLY a valid JSON array with no additional text, markdown, or code blocks. Each object must have:
- "id": sequential number starting from 1
- "text": the interview question (clear, professional, thought-provoking)
- "category": which topic area this question covers
- "difficulty": "${difficulty}"

Make questions progressively harder. Include a mix of:
- Conceptual understanding questions
- Practical scenario-based questions
- Problem-solving questions
${difficulty === 'advanced' ? '- System design questions\n- Architecture decision questions' : ''}

Example format:
[{"id":1,"text":"Question here?","category":"Topic","difficulty":"${difficulty}"}]`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse the JSON from the response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to parse questions from AI response');
    }

    const questions = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('Error generating questions:', error);
    return NextResponse.json(
      { error: 'Failed to generate questions. Please check your API key and try again.' },
      { status: 500 }
    );
  }
}
