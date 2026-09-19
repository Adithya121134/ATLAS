import { runDecisionAgentControlledTests } from './decisionAgent.test';
import { runExplanationAgentControlledTests } from './explanationAgent.test';
import { runOrchestratorControlledTests } from './orchestrator.test';
import { runDynamicLoopControlledTests } from './dynamicLoop.test';

async function main() {
  console.log('\n============================================================');
  console.log('RUNNING VISHNU CAREER INTELLIGENCE MODULE COMPREHENSIVE TEST SUITE');
  console.log('============================================================');

  const decisionResults = runDecisionAgentControlledTests();
  console.log(`\nDECISION AGENT CONTROLLED TESTS: ${decisionResults.passed}/${decisionResults.total} PASSED`);
  console.log('------------------------------------------------------------');
  decisionResults.results.forEach((r) => {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.testName}`);
    console.log(`       -> ${r.message}`);
  });

  const explanationResults = runExplanationAgentControlledTests();
  console.log(`\nEXPLANATION AGENT CONTROLLED TESTS: ${explanationResults.passed}/${explanationResults.total} PASSED`);
  console.log('------------------------------------------------------------');
  explanationResults.results.forEach((r) => {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.testName}`);
    console.log(`       -> ${r.message}`);
  });

  const orchestratorResults = await runOrchestratorControlledTests();
  console.log(`\nORCHESTRATOR CONTROLLED TESTS: ${orchestratorResults.passed}/${orchestratorResults.total} PASSED`);
  console.log('------------------------------------------------------------');
  orchestratorResults.results.forEach((r) => {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.testName}`);
    console.log(`       -> ${r.message}`);
  });

  const loopResults = await runDynamicLoopControlledTests();
  console.log(`\nDYNAMIC EVIDENCE LOOP & INTEGRATION TESTS: ${loopResults.passed}/${loopResults.total} PASSED`);
  console.log('------------------------------------------------------------');
  loopResults.results.forEach((r) => {
    console.log(`[${r.passed ? 'PASS' : 'FAIL'}] ${r.testName}`);
    console.log(`       -> ${r.message}`);
  });

  console.log('\n============================================================');
  const totalTests =
    decisionResults.total +
    explanationResults.total +
    orchestratorResults.total +
    loopResults.total;
  const totalPassed =
    decisionResults.passed +
    explanationResults.passed +
    orchestratorResults.passed +
    loopResults.passed;
  console.log(`TOTAL COMPREHENSIVE RESULT: ${totalPassed}/${totalTests} PASSED`);
  console.log('============================================================\n');

  if (totalPassed !== totalTests) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

main();

