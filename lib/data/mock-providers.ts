import type { Provider } from '@/types';
import { SPECIALTY_ALIASES, SPECIALTY_FALLBACK } from '@/lib/schemas';

export const MOCK_PROVIDERS: Provider[] = [
  // Cardiology
  {
    id: 'card-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    rating: 4.9,
    yearsExperience: 15,
    nextAvailable: '2024-02-15',
    acceptingNewPatients: true,
    distance: '2.3 miles',
  },
  {
    id: 'card-002',
    name: 'Dr. Michael Rodriguez',
    specialty: 'Cardiology',
    rating: 4.8,
    yearsExperience: 12,
    nextAvailable: '2024-02-18',
    acceptingNewPatients: true,
    distance: '4.1 miles',
  },

  // Orthopedics
  {
    id: 'ortho-001',
    name: 'Dr. Emily Johnson',
    specialty: 'Orthopedics',
    rating: 4.7,
    yearsExperience: 10,
    nextAvailable: '2024-02-14',
    acceptingNewPatients: true,
    distance: '1.8 miles',
  },
  {
    id: 'ortho-002',
    name: 'Dr. James Park',
    specialty: 'Orthopedics',
    rating: 4.9,
    yearsExperience: 18,
    nextAvailable: '2024-02-20',
    acceptingNewPatients: false,
    distance: '3.5 miles',
  },

  // General Practitioner
  {
    id: 'gp-001',
    name: 'Dr. Lisa Thompson',
    specialty: 'General Practitioner',
    rating: 4.6,
    yearsExperience: 8,
    nextAvailable: '2024-02-12',
    acceptingNewPatients: true,
    distance: '0.9 miles',
  },
  {
    id: 'gp-002',
    name: 'Dr. Robert Kim',
    specialty: 'General Practitioner',
    rating: 4.8,
    yearsExperience: 14,
    nextAvailable: '2024-02-13',
    acceptingNewPatients: true,
    distance: '1.2 miles',
  },
  {
    id: 'gp-003',
    name: 'Dr. Jennifer Martinez',
    specialty: 'General Practitioner',
    rating: 4.7,
    yearsExperience: 11,
    nextAvailable: '2024-02-11',
    acceptingNewPatients: true,
    distance: '2.1 miles',
  },

  // Dermatology
  {
    id: 'derm-001',
    name: 'Dr. Amanda Williams',
    specialty: 'Dermatology',
    rating: 4.9,
    yearsExperience: 11,
    nextAvailable: '2024-02-16',
    acceptingNewPatients: true,
    distance: '2.7 miles',
  },
  {
    id: 'derm-002',
    name: 'Dr. Christopher Lee',
    specialty: 'Dermatology',
    rating: 4.6,
    yearsExperience: 7,
    nextAvailable: '2024-02-14',
    acceptingNewPatients: true,
    distance: '3.9 miles',
  },

  // Neurology
  {
    id: 'neuro-001',
    name: 'Dr. David Martinez',
    specialty: 'Neurology',
    rating: 4.8,
    yearsExperience: 16,
    nextAvailable: '2024-02-19',
    acceptingNewPatients: true,
    distance: '5.2 miles',
  },
  {
    id: 'neuro-002',
    name: 'Dr. Rachel Goldman',
    specialty: 'Neurology',
    rating: 4.9,
    yearsExperience: 13,
    nextAvailable: '2024-02-17',
    acceptingNewPatients: true,
    distance: '4.3 miles',
  },

  // Gastroenterology
  {
    id: 'gastro-001',
    name: 'Dr. Thomas Anderson',
    specialty: 'Gastroenterology',
    rating: 4.7,
    yearsExperience: 14,
    nextAvailable: '2024-02-16',
    acceptingNewPatients: true,
    distance: '3.6 miles',
  },
  {
    id: 'gastro-002',
    name: 'Dr. Patricia Nguyen',
    specialty: 'Gastroenterology',
    rating: 4.8,
    yearsExperience: 9,
    nextAvailable: '2024-02-15',
    acceptingNewPatients: true,
    distance: '2.8 miles',
  },

  // Emergency Medicine
  {
    id: 'er-001',
    name: "St. Mary's Emergency Room",
    specialty: 'Emergency Medicine',
    rating: 4.5,
    yearsExperience: 25,
    nextAvailable: 'Immediate',
    acceptingNewPatients: true,
    distance: '3.1 miles',
  },
  {
    id: 'er-002',
    name: 'City General Hospital ER',
    specialty: 'Emergency Medicine',
    rating: 4.4,
    yearsExperience: 30,
    nextAvailable: 'Immediate',
    acceptingNewPatients: true,
    distance: '4.7 miles',
  },

  // Psychiatry
  {
    id: 'psych-001',
    name: 'Dr. Karen Foster',
    specialty: 'Psychiatry',
    rating: 4.8,
    yearsExperience: 12,
    nextAvailable: '2024-02-14',
    acceptingNewPatients: true,
    distance: '2.4 miles',
  },

  // Ophthalmology
  {
    id: 'opthal-001',
    name: 'Dr. Brian Cooper',
    specialty: 'Ophthalmology',
    rating: 4.7,
    yearsExperience: 15,
    nextAvailable: '2024-02-13',
    acceptingNewPatients: true,
    distance: '3.2 miles',
  },

  // Otolaryngology (ENT)
  {
    id: 'ent-001',
    name: 'Dr. Susan Taylor',
    specialty: 'Otolaryngology',
    rating: 4.8,
    yearsExperience: 14,
    nextAvailable: '2024-02-15',
    acceptingNewPatients: true,
    distance: '3.8 miles',
  },
];

/**
 * Find providers by specialty with fuzzy matching and fallback logic
 */
export function findProvidersBySpecialty(specialty: string): Provider[] {
  // Normalize the input specialty
  const lowerSpecialty = specialty.toLowerCase().trim();

  // Try alias mapping first
  const normalizedSpecialty = SPECIALTY_ALIASES[lowerSpecialty] || specialty;

  // Exact match (case-insensitive)
  let providers = MOCK_PROVIDERS.filter(
    (p) => p.specialty.toLowerCase() === normalizedSpecialty.toLowerCase()
  );

  // If no exact match, try partial match
  if (providers.length === 0) {
    providers = MOCK_PROVIDERS.filter((p) =>
      p.specialty.toLowerCase().includes(lowerSpecialty)
    );
  }

  // Fallback to General Practitioner if no matches found
  if (providers.length === 0) {
    const fallbackSpecialty =
      SPECIALTY_FALLBACK[lowerSpecialty] || 'General Practitioner';
    providers = MOCK_PROVIDERS.filter(
      (p) => p.specialty === fallbackSpecialty
    );
  }

  // Sort by rating (descending), then by next available date (ascending)
  return providers.sort((a, b) => {
    // Rating comparison (higher rating first)
    if (b.rating !== a.rating) {
      return b.rating - a.rating;
    }

    // Date comparison (earlier date first)
    if (a.nextAvailable === 'Immediate') return -1;
    if (b.nextAvailable === 'Immediate') return 1;

    return (
      new Date(a.nextAvailable).getTime() -
      new Date(b.nextAvailable).getTime()
    );
  });
}

/**
 * Find a specific provider by ID
 */
export function findProviderById(id: string): Provider | undefined {
  return MOCK_PROVIDERS.find((p) => p.id === id);
}

/**
 * Get all unique specialties
 */
export function getAllSpecialties(): string[] {
  return Array.from(new Set(MOCK_PROVIDERS.map((p) => p.specialty))).sort();
}
