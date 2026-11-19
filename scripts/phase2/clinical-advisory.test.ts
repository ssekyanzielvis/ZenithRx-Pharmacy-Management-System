import assert from 'node:assert/strict';
import {SafetyInvariantEngine} from '../../src/services/safetyInvariantService';
import {clinicalEvaluationService} from '../../src/services/clinicalEvaluationService';
// A successful lookup or absent heuristic match must never mean clinical clearance.
assert.equal(SafetyInvariantEngine.checkMaxDailyDose('Unknown medicine',1).passed,false);
assert.equal(SafetyInvariantEngine.checkMaxDailyDose('Paracetamol',1).passed,false);
assert.equal(SafetyInvariantEngine.checkAllergyCrossSensitivity('Unknown','Unknown',[]).passed,false);
const advisory=clinicalEvaluationService.evaluatePrescriptionSafety(['Unknown medicine']);
assert.equal(advisory.hasAlerts,true);
assert.match(advisory.alerts[0].headline,/Unvalidated/);
assert.equal(clinicalEvaluationService.getProfileByNameOrPhone('Known patient'),undefined);
assert.deepEqual(clinicalEvaluationService.getAllProfiles(),[]);
assert.throws(()=>clinicalEvaluationService.saveProfile({} as any),/verified patient profile/);
assert.throws(()=>clinicalEvaluationService.recordPharmacistDecision({action:'approved_safe'} as any),/Browser decisions cannot authorize/);
console.log('PASS clinical heuristics cannot clear unknown or familiar medicines, infer patient identity, or save browser decisions');
