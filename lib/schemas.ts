import { z } from 'zod';

// AI Response Schema - CRITICAL for structured output validation
export const triageResultSchema = z.object({
  severityLevel: z.enum(['emergency', 'urgent', 'moderate', 'mild']),
  recommendedSpecialty: z.string().min(1),
  keyFindings: z.array(z.string()).min(1).max(5),
  redFlags: z.array(z.string()),
  estimatedWaitTime: z.string(),
  explanation: z.string().min(50).max(500),
});

// Emergency detection keywords - checked BEFORE AI call
export const EMERGENCY_KEYWORDS = [
  'chest pain',
  'difficulty breathing',
  'can\'t breathe',
  'cannot breathe',
  'stroke',
  'severe bleeding',
  'unconscious',
  'seizure',
  'suicidal',
  'suicide',
  'severe head injury',
  'head trauma',
  'heart attack',
  'choking',
  'severe allergic reaction',
  'anaphylaxis',
  'severe burn',
  'overdose',
  'poisoning',
  'severe abdominal pain',
  'coughing blood',
  'vomiting blood',
];

// Booking form validation
export const bookingFormSchema = z.object({
  userName: z.string().min(2, 'Name must be at least 2 characters'),
  userEmail: z.string().email('Invalid email address'),
  userPhone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits (numbers only)'),
  preferredDate: z.string().refine((date) => {
    const selected = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  }, 'Date must be today or in the future'),
});

// Specialty fallback mapping for unknown specialties
export const SPECIALTY_FALLBACK: Record<string, string> = {
  'unknown': 'General Practitioner',
  'general': 'General Practitioner',
  'primary care': 'General Practitioner',
  'family medicine': 'General Practitioner',
  'internal medicine': 'General Practitioner',
};

// Specialty aliases for fuzzy matching
export const SPECIALTY_ALIASES: Record<string, string> = {
  'cardiologist': 'Cardiology',
  'heart doctor': 'Cardiology',
  'heart specialist': 'Cardiology',
  'cardiac': 'Cardiology',
  'orthopedist': 'Orthopedics',
  'bone doctor': 'Orthopedics',
  'sports medicine': 'Orthopedics',
  'orthopedic': 'Orthopedics',
  'skin doctor': 'Dermatology',
  'dermatologist': 'Dermatology',
  'derm': 'Dermatology',
  'neurologist': 'Neurology',
  'brain doctor': 'Neurology',
  'neuro': 'Neurology',
  'gp': 'General Practitioner',
  'family doctor': 'General Practitioner',
  'primary care': 'General Practitioner',
  'pcp': 'General Practitioner',
  'er': 'Emergency Medicine',
  'emergency room': 'Emergency Medicine',
  'emergency': 'Emergency Medicine',
  'urgent care': 'Urgent Care',
  'gastroenterologist': 'Gastroenterology',
  'gi doctor': 'Gastroenterology',
  'stomach doctor': 'Gastroenterology',
  'ent': 'Otolaryngology',
  'ear nose throat': 'Otolaryngology',
  'eye doctor': 'Ophthalmology',
  'ophthalmologist': 'Ophthalmology',
  'optometrist': 'Ophthalmology',
  'psychiatrist': 'Psychiatry',
  'mental health': 'Psychiatry',
  'therapist': 'Psychiatry',
};

// Symptom input validation
export const symptomInputSchema = z.object({
  symptoms: z.string()
    .min(10, 'Please provide more detailed symptoms (at least 10 characters)')
    .max(2000, 'Symptoms description is too long (max 2000 characters)'),
  userId: z.string().uuid().optional(),
});
