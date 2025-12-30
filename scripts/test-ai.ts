// Run with: npm run test:ai
import { analyzeTriage } from '../lib/ai/triage-service';

const TEST_CASES = [
  {
    name: 'Emergency: Chest Pain',
    symptoms:
      'I have severe chest pain radiating to my left arm and difficulty breathing',
    expectedSeverity: 'emergency',
  },
  {
    name: 'Urgent: Persistent Fever',
    symptoms:
      'I have had a fever of 103°F for 3 days with severe headache and body aches',
    expectedSeverity: 'urgent',
  },
  {
    name: 'Moderate: Sprained Ankle',
    symptoms:
      'I twisted my ankle yesterday playing basketball. It is swollen and painful to walk on',
    expectedSeverity: 'moderate',
  },
  {
    name: 'Mild: Cold Symptoms',
    symptoms:
      'I have a runny nose, mild sore throat, and occasional cough for 2 days',
    expectedSeverity: 'mild',
  },
];

async function runTests() {
  console.log('🏥 Testing AI Triage Engine...\n');

  for (const testCase of TEST_CASES) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 Test: ${testCase.name}`);
    console.log(`💬 Symptoms: ${testCase.symptoms}`);
    console.log(`🎯 Expected Severity: ${testCase.expectedSeverity}`);

    try {
      const result = await analyzeTriage(testCase.symptoms);

      console.log(`\n✅ Result:`);
      console.log(`   Severity: ${result.severityLevel}`);
      console.log(`   Specialty: ${result.recommendedSpecialty}`);
      console.log(`   Key Findings: ${result.keyFindings.join(', ')}`);
      console.log(`   Red Flags: ${result.redFlags.join(', ') || 'None'}`);
      console.log(`   Wait Time: ${result.estimatedWaitTime}`);
      console.log(`   Explanation: ${result.explanation}`);

      const passed = result.severityLevel === testCase.expectedSeverity;
      console.log(`\n   Status: ${passed ? '✅ PASSED' : '❌ FAILED'}`);
    } catch (error) {
      console.error(`\n❌ ERROR:`, error);
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log('✅ All tests completed!\n');
}

runTests();
