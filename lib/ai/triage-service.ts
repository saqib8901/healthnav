import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { triageResultSchema, EMERGENCY_KEYWORDS } from '@/lib/schemas';
import type { TriageResult } from '@/types';

const SYSTEM_PROMPT = `You are a medical triage assistant. Your ONLY job is to analyze symptoms and route patients to the correct medical specialist.

CRITICAL RULES:
1. You DO NOT diagnose conditions - you only route to specialists
2. If symptoms suggest a life-threatening emergency, set severity to "emergency"
3. For emergency cases, recommended specialty MUST be "Emergency Medicine"
4. Be conservative: when in doubt, escalate severity
5. Recommended specialty must be specific (e.g., "Cardiologist" not "Heart Doctor")
6. Use professional medical terminology for key findings
7. Use plain language (5th grade reading level) for the explanation
8. Red flags should list specific concerning symptoms that require immediate attention

OUTPUT STRUCTURE:
- severityLevel: emergency | urgent | moderate | mild
- recommendedSpecialty: Specific medical specialty name
- keyFindings: 3-5 bullet points summarizing the clinical presentation
- redFlags: Array of concerning symptoms (empty if none)
- estimatedWaitTime: How soon they should be seen
- explanation: 2-3 sentences explaining why this specialty was chosen (patient-friendly language)

EMERGENCY CONDITIONS (always set severity to "emergency"):
- Chest pain, especially with radiation to arm/jaw
- Difficulty breathing or severe shortness of breath
- Stroke symptoms (facial drooping, arm weakness, speech difficulty)
- Severe bleeding
- Loss of consciousness
- Seizures
- Suicidal ideation with plan/intent
- Severe head trauma
- Severe allergic reactions`;

export async function analyzeTriage(symptoms: string): Promise<TriageResult> {
  // Emergency Pre-screening: Check keywords BEFORE calling OpenAI API
  // This saves API costs and provides faster response for critical cases
  const lowerSymptoms = symptoms.toLowerCase();
  const hasEmergencyKeyword = EMERGENCY_KEYWORDS.some((keyword) =>
    lowerSymptoms.includes(keyword.toLowerCase())
  );

  if (hasEmergencyKeyword) {
    return {
      severityLevel: 'emergency',
      recommendedSpecialty: 'Emergency Medicine',
      keyFindings: [
        'Potential life-threatening emergency detected',
        'Immediate medical attention required',
        'Do not delay seeking care',
      ],
      redFlags: [symptoms],
      estimatedWaitTime: 'Immediate',
      explanation:
        'Based on your symptoms, this requires immediate emergency care. Call 911 or go to the nearest emergency room immediately. Do not drive yourself.',
    };
  }

  // AI Analysis with Structured Output
  try {
    const result = await generateObject({
      model: openai('gpt-4o'),
      schema: triageResultSchema,
      system: SYSTEM_PROMPT,
      prompt: `Patient symptoms: ${symptoms}

Please analyze these symptoms and provide a triage assessment.`,
      temperature: 0.3, // Low temperature for consistent medical analysis
    });

    return result.object;
  } catch (error) {
    console.error('AI triage error:', error);

    // Fallback to safe default when AI fails
    return {
      severityLevel: 'urgent',
      recommendedSpecialty: 'General Practitioner',
      keyFindings: [
        'Unable to complete automated analysis',
        'Recommend consulting a healthcare provider',
        'Please describe your symptoms to a medical professional',
      ],
      redFlags: [],
      estimatedWaitTime: '24-48 hours',
      explanation:
        'We encountered an error analyzing your symptoms. For your safety, please consult with a healthcare provider to discuss your concerns. If symptoms worsen, seek immediate medical attention.',
    };
  }
}
