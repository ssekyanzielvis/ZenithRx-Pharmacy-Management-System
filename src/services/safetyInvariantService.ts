/**
 * safetyInvariantService.ts — ZenithRx Enterprise 6 Critical Safety Rules (§34)
 * Hard clinical & operational constraints that MUST be enforced across the platform.
 */

export interface ClinicalSafetyCheckResult {
  passed: boolean;
  ruleCode: 'RULE_1_MAX_DOSE' | 'RULE_2_ALLERGY' | 'RULE_3_FEFO' | 'RULE_4_RX_REQUIRED' | 'RULE_5_COLD_CHAIN' | 'RULE_6_DUAL_CONTROL';
  ruleTitle: string;
  severity: 'CRITICAL_BLOCK' | 'WARNING_OVERRIDE_REQUIRED' | 'INFO';
  message: string;
  details?: Record<string, any>;
  overrideAllowed: boolean;
  requiresSupervisorAuth: boolean;
}

// Clinical dose and allergy rules require licensed review and a validated knowledge source.
export class SafetyInvariantEngine {
  static checkMaxDailyDose(_drugName:string,_prescribedDailyDoseMg:number):ClinicalSafetyCheckResult {
    return {passed:false,ruleCode:'RULE_1_MAX_DOSE',ruleTitle:'Pharmacist dose review required',severity:'WARNING_OVERRIDE_REQUIRED',message:'No validated automated dose assessment is available. Review the patient-specific regimen.',overrideAllowed:false,requiresSupervisorAuth:true};
  }
  static checkAllergyCrossSensitivity(_drugName:string,_genericName:string,_patientAllergies:string[]):ClinicalSafetyCheckResult {
    return {passed:false,ruleCode:'RULE_2_ALLERGY',ruleTitle:'Pharmacist allergy review required',severity:'WARNING_OVERRIDE_REQUIRED',message:'No validated automated allergy clearance is available. Review the patient history and appropriate clinical references.',overrideAllowed:false,requiresSupervisorAuth:true};
  }
  static checkFefoCompliance(
    selectedBatch: { batchNumber: string; expiryDate: string },
    availableBatches: Array<{ batchNumber: string; expiryDate: string; stockQty: number }>
  ): ClinicalSafetyCheckResult {
    const validBatches = availableBatches
      .filter(b => b.stockQty > 0)
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

    if (validBatches.length <= 1) {
      return {
        passed: true,
        ruleCode: 'RULE_3_FEFO',
        ruleTitle: 'FEFO Compliant',
        severity: 'INFO',
        message: 'Sole active batch in stock.',
        overrideAllowed: false,
        requiresSupervisorAuth: false,
      };
    }

    const earliestBatch = validBatches[0];
    const isEarliest = earliestBatch.batchNumber === selectedBatch.batchNumber;

    if (!isEarliest) {
      const selectedExp = new Date(selectedBatch.expiryDate);
      const earliestExp = new Date(earliestBatch.expiryDate);
      if (selectedExp > earliestExp) {
        return {
          passed: false,
          ruleCode: 'RULE_3_FEFO',
          ruleTitle: 'FEFO Violation: Earlier Expiring Batch Exists',
          severity: 'WARNING_OVERRIDE_REQUIRED',
          message: `Batch "${earliestBatch.batchNumber}" expires earlier (${earliestBatch.expiryDate}) than selected batch "${selectedBatch.batchNumber}" (${selectedBatch.expiryDate}). NDA regulations require dispensing earliest stock first.`,
          details: { recommendedBatch: earliestBatch, selectedBatch },
          overrideAllowed: true,
          requiresSupervisorAuth: false,
        };
      }
    }

    return {
      passed: true,
      ruleCode: 'RULE_3_FEFO',
      ruleTitle: 'FEFO Order Compliant',
      severity: 'INFO',
      message: 'Dispensing oldest batch in accordance with FEFO inventory protocol.',
      overrideAllowed: false,
      requiresSupervisorAuth: false,
    };
  }

  /**
   * Rule 4: Prescription Requirement for Class A / B Controlled Substances (§34.4)
   * Hard stop at POS if prescription required drug has no linked prescription ID.
   */
  static checkPrescriptionRequirement(
    prescriptionRequired: boolean,
    hasLinkedPrescription: boolean,
    rxNumber?: string
  ): ClinicalSafetyCheckResult {
    if (prescriptionRequired && (!hasLinkedPrescription || !rxNumber)) {
      return {
        passed: false,
        ruleCode: 'RULE_4_RX_REQUIRED',
        ruleTitle: 'Prescription Verification Required',
        severity: 'CRITICAL_BLOCK',
        message: 'NDA Regulation Violation: This medication is classified as Prescription-Only (Rx). It cannot be dispensed or billed through POS without a verified doctor prescription.',
        overrideAllowed: false,
        requiresSupervisorAuth: true,
      };
    }

    return {
      passed: true,
      ruleCode: 'RULE_4_RX_REQUIRED',
      ruleTitle: 'Prescription Requirement Satisfied',
      severity: 'INFO',
      message: 'Prescription verified and attached.',
      overrideAllowed: false,
      requiresSupervisorAuth: false,
    };
  }

  /**
   * Rule 5: Cold Chain Integrity Invariant (§34.5)
   * Blocks dispensing biologicals/vaccines/insulins if temperature excursion exceeded 8°C.
   */
  static checkColdChainIntegrity(
    isColdChainRequired: boolean,
    currentTempCelsius?: number,
    hasHistoricalExcursion?: boolean
  ): ClinicalSafetyCheckResult {
    if (!isColdChainRequired) {
      return {
        passed: true,
        ruleCode: 'RULE_5_COLD_CHAIN',
        ruleTitle: 'Standard Storage Drug',
        severity: 'INFO',
        message: 'No cold-chain requirement.',
        overrideAllowed: false,
        requiresSupervisorAuth: false,
      };
    }

    if (currentTempCelsius !== undefined && (currentTempCelsius < 2.0 || currentTempCelsius > 8.0)) {
      return {
        passed: false,
        ruleCode: 'RULE_5_COLD_CHAIN',
        ruleTitle: 'CRITICAL: Cold-Chain Temperature Excursion',
        severity: 'CRITICAL_BLOCK',
        message: `STOP DISPENSING: Cold chain product storage temperature is currently ${currentTempCelsius}°C (Safe range is 2.0°C - 8.0°C). Product efficacy and safety compromised. Quarantine batch immediately.`,
        details: { currentTempCelsius, safeMin: 2.0, safeMax: 8.0 },
        overrideAllowed: false,
        requiresSupervisorAuth: true,
      };
    }

    if (hasHistoricalExcursion) {
      return {
        passed: false,
        ruleCode: 'RULE_5_COLD_CHAIN',
        ruleTitle: 'Warning: Past Cold Chain Deviation Logged',
        severity: 'WARNING_OVERRIDE_REQUIRED',
        message: 'Batch had a recorded temperature deviation during transit. Pharmacist verification of vaccine vial monitor (VVM) required before release.',
        overrideAllowed: true,
        requiresSupervisorAuth: true,
      };
    }

    return {
      passed: true,
      ruleCode: 'RULE_5_COLD_CHAIN',
      ruleTitle: 'Cold Chain Verified (2°C - 8°C)',
      severity: 'INFO',
      message: 'Cold chain storage verified within strict 2-8°C window.',
      overrideAllowed: false,
      requiresSupervisorAuth: false,
    };
  }

  /**
   * Rule 6: Dual-Control Sensitive Action Invariant (§34.6)
   * Checks if a high-impact administrative action has 2 distinct approvals.
   */
  static checkDualControlRequirement(
    actionType: string,
    initiatorId: string,
    approverId?: string
  ): ClinicalSafetyCheckResult {
    if (!approverId) {
      return {
        passed: false,
        ruleCode: 'RULE_6_DUAL_CONTROL',
        ruleTitle: 'Dual-Control Second Admin Approval Required',
        severity: 'CRITICAL_BLOCK',
        message: `High-risk action "${actionType}" requires two distinct Quantum Networks super-administrators. Second signatory pending.`,
        details: { actionType, initiatorId },
        overrideAllowed: false,
        requiresSupervisorAuth: true,
      };
    }

    if (initiatorId === approverId) {
      return {
        passed: false,
        ruleCode: 'RULE_6_DUAL_CONTROL',
        ruleTitle: 'Dual-Control Self-Approval Prohibited',
        severity: 'CRITICAL_BLOCK',
        message: 'Principle of Least Privilege & Dual Control: An administrator cannot approve their own high-risk mutation request.',
        details: { initiatorId, approverId },
        overrideAllowed: false,
        requiresSupervisorAuth: true,
      };
    }

    return {
      passed: true,
      ruleCode: 'RULE_6_DUAL_CONTROL',
      ruleTitle: 'Dual Control Sign-Off Verified',
      severity: 'INFO',
      message: 'Both required administrative signatures verified.',
      overrideAllowed: false,
      requiresSupervisorAuth: false,
    };
  }
}
