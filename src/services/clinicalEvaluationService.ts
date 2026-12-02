/**
 * clinicalEvaluationService.ts — ZenithRx Context-Aware Drug Interaction & Allergy Engine
 * Evaluates candidate prescription drugs against comprehensive Patient Medication Profiles:
 * Current Medicines, Previous Medicines, Allergies, Previous ADRs, Chronic Conditions & OTCs.
 * Enforces: System flags with rich clinical context; Pharmacist makes the final decision.
 */

import {
  PatientMedicationProfile,
  ClinicalSafetyAlert,
  ClinicalEvaluationResult,
  PharmacistClinicalDecision,
  ClinicalAlertSeverity,
  ClinicalAlertCategory,
} from '../types';


// ─── Initial Seeded Patient Medication Profiles ───────────────────────────────
// Legacy heuristics below are unvalidated advisory candidates, never authorization.
class ClinicalEvaluationService {
  // 1. Patient Profile Management
  // Retired browser records are not authoritative. Use the tenant-scoped customer repository.
  getAllProfiles(_tenantId?: string): PatientMedicationProfile[] { return []; }
  getProfileByPatientId(_patientId: string): PatientMedicationProfile | undefined { return undefined; }
  getProfileByNameOrPhone(_query: string): PatientMedicationProfile | undefined { return undefined; }
  saveProfile(_profile: PatientMedicationProfile): PatientMedicationProfile {
    throw new Error('Use the verified patient profile workflow. No clinical record was saved.');
  }

  // 2. Comprehensive Clinical Prescription Safety Evaluation Engine
  evaluatePrescriptionSafety(
    candidateDrugNames: string[],
    patientProfile?: PatientMedicationProfile
  ): ClinicalEvaluationResult {
    const alerts: ClinicalSafetyAlert[] = [{id:'unvalidated-rules',category:'drug_drug_interaction' as ClinicalAlertCategory,severity:'moderate_advisory',headline:'Unvalidated advisory rules — pharmacist review required',primaryOffendingDrug:'Not assessed',interactingContext:'Coverage is incomplete',clinicalMechanism:'No validated clinical decision system is connected.',clinicalHazardExplanation:'Absence of a matching rule cannot establish safety.',recommendedAction:'Review the original prescription and patient history using approved clinical references.',isVoluntaryConditionTrigger:false}];
    const normalizedCandidateDrugs = candidateDrugNames.map(d => d.toLowerCase().trim());

    // Context from Profile
    const currentMeds = patientProfile?.currentMedications || [];
    const allergies = patientProfile?.knownAllergies || [];
    const adrs = patientProfile?.previousAdrs || [];
    const conditions = patientProfile?.chronicConditions || [];
    const otcs = patientProfile?.otcMedicationsReported || [];

    // ── CHECK 1: ALLERGY & CHEMICAL CROSS-REACTIVITY ──────────────────────────
    normalizedCandidateDrugs.forEach(drug => {
      // Penicillins / Beta-Lactams Check
      const isBetaLactam =
        drug.includes('amoxicillin') ||
        drug.includes('augmentin') ||
        drug.includes('co-amoxiclav') ||
        drug.includes('ampicillin') ||
        drug.includes('penicillin') ||
        drug.includes('cloxacillin') ||
        drug.includes('piperacillin') ||
        drug.includes('cephalexin') ||
        drug.includes('ceftriaxone');

      const hasPenicillinAllergy = allergies.some(
        a =>
          a.allergenName.toLowerCase().includes('penicillin') ||
          a.allergenName.toLowerCase().includes('beta-lactam') ||
          a.allergenName.toLowerCase().includes('amoxicillin')
      );

      if (isBetaLactam && hasPenicillinAllergy) {
        alerts.push({
          id: `alert-all-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          category: 'allergy_cross_reactivity',
          severity: 'contraindicated_fatal_risk',
          headline: `CRITICAL ALLERGY ALERT: ${drug.toUpperCase()} Contains Beta-Lactam Ring`,
          primaryOffendingDrug: drug,
          interactingContext: 'Documented Penicillin / Beta-Lactam Allergy (Anaphylaxis Risk)',
          clinicalMechanism:
            'Cross-reactivity via common beta-lactam bicyclic nuclear core structure triggers rapid IgE-mediated mast cell degranulation.',
          clinicalHazardExplanation:
            'Patient has documented history of severe anaphylaxis/angioedema to penicillin class. Prescribing beta-lactam antibiotics risks acute airway obstruction, bronchospasm, and cardiovascular collapse.',
          recommendedAction:
            'DO NOT DISPENSE without direct prescriber consultation. Switch immediately to a non-beta-lactam alternative (e.g. Macrolide such as Azithromycin or Clarithromycin, or Fluoroquinolone / Doxycycline).',
          isVoluntaryConditionTrigger: false,
        });
      }

      // Sulfa Allergy Check
      const isSulfa =
        drug.includes('cotrimoxazole') ||
        drug.includes('co-trimoxazole') ||
        drug.includes('bactrim') ||
        drug.includes('septrin') ||
        drug.includes('sulfamethoxazole') ||
        drug.includes('sulfadiazine') ||
        drug.includes('celecoxib');

      const hasSulfaAllergy = allergies.some(
        a =>
          a.allergenName.toLowerCase().includes('sulfa') ||
          a.allergenName.toLowerCase().includes('sulfonamide')
      );

      if (isSulfa && hasSulfaAllergy) {
        alerts.push({
          id: `alert-sulfa-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          category: 'allergy_cross_reactivity',
          severity: 'contraindicated_fatal_risk',
          headline: `CRITICAL ALLERGY ALERT: ${drug.toUpperCase()} Contains Sulfonamide Moiety`,
          primaryOffendingDrug: drug,
          interactingContext: 'Documented Sulfonamide / Sulfa Allergy',
          clinicalMechanism:
            'Arylamine metabolite haptenation induces T-cell mediated severe cutaneous adverse reactions (SCAR / SJS / TEN).',
          clinicalHazardExplanation:
            'Patient has recorded severe reaction to sulfa agents. Administering sulfonamides risks Stevens-Johnson syndrome or toxic epidermal necrolysis.',
          recommendedAction:
            'Withhold sulfonamide antibiotic. Consult prescriber to switch to Cefuroxime, Amoxicillin (if non-penicillin allergic), or Nitrofurantoin.',
          isVoluntaryConditionTrigger: false,
        });
      }
    });

    // ── CHECK 2: DRUG-DRUG INTERACTIONS (WITH PATIENT CURRENT MEDICINES) ──────
    normalizedCandidateDrugs.forEach(prescribedDrug => {
      // A. Ciprofloxacin + Current Metformin (Hypoglycemia / Renal Clearance)
      const isCipro = prescribedDrug.includes('ciprofloxacin') || prescribedDrug.includes('cipro');
      const takingMetformin = currentMeds.some(m => m.genericName.toLowerCase().includes('metformin') || m.drugBrandName.toLowerCase().includes('glucophage'));

      if (isCipro && takingMetformin) {
        alerts.push({
          id: `alert-ddi-cipro-met-${Date.now()}`,
          category: 'drug_drug_interaction',
          severity: 'major_clinical_hazard',
          headline: `MAJOR DRUG-DRUG INTERACTION: Ciprofloxacin + Current Metformin Therapy`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Active Current Medication: Metformin 500mg BD',
          clinicalMechanism:
            'Ciprofloxacin inhibits renal organic cation transporters (OCT2/MATE1) and hepatic CYP1A2, increasing metformin AUC by up to 40% and inhibiting compensatory gluconeogenesis.',
          clinicalHazardExplanation:
            'Significantly elevated risk of sudden, severe hypoglycemia and lactic acidosis, especially in elderly patients or mild renal compromise.',
          recommendedAction:
            'Advise patient to self-monitor blood glucose closely (every 4-6 hours). Consider alternative antibiotic (e.g. Cefixime or Azithromycin) or temporarily reduce Metformin dose during the 5-day course.',
          isVoluntaryConditionTrigger: false,
        });
      }

      // B. Prescribed Benzodiazepine / Sedative + Current Morphine (Fatal CNS Depression)
      const isSedative =
        prescribedDrug.includes('diazepam') ||
        prescribedDrug.includes('valium') ||
        prescribedDrug.includes('midazolam') ||
        prescribedDrug.includes('lorazepam') ||
        prescribedDrug.includes('clonazepam') ||
        prescribedDrug.includes('alprazolam');

      const takingOpioid = currentMeds.some(
        m =>
          m.genericName.toLowerCase().includes('morphine') ||
          m.genericName.toLowerCase().includes('pethidine') ||
          m.genericName.toLowerCase().includes('fentanyl') ||
          m.genericName.toLowerCase().includes('oxycodone')
      );

      if (isSedative && takingOpioid) {
        alerts.push({
          id: `alert-ddi-benzo-opioid-${Date.now()}`,
          category: 'drug_drug_interaction',
          severity: 'contraindicated_fatal_risk',
          headline: `CONTRAINDICATED: Benzodiazepine (${prescribedDrug}) + Opioid Analgesic`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Active Current Medication: Morphine Hydrochloride Oral Liquid',
          clinicalMechanism:
            'Profound synergistic depressant action on medullary respiratory centers via simultaneous GABA-A and mu-opioid receptor potentiation.',
          clinicalHazardExplanation:
            'Black Box Warning: Concomitant administration of opioids and benzodiazepines carries extreme risk of severe respiratory arrest, profound sedation, coma, and death.',
          recommendedAction:
            'Strictly avoid concomitant use. If sedation is clinically non-negotiable for palliative agitation, use lowest possible titrated doses under continuous pulse oximetry monitoring with Naloxone available.',
          isVoluntaryConditionTrigger: false,
        });
      }

      // C. Prescribed Simvastatin / Statin + Current Amlodipine (CYP3A4 Myopathy)
      const isSimvastatin = prescribedDrug.includes('simvastatin') || prescribedDrug.includes('zocor');
      const takingAmlodipine = currentMeds.some(m => m.genericName.toLowerCase().includes('amlodipine') || m.drugBrandName.toLowerCase().includes('norvasc'));

      if (isSimvastatin && takingAmlodipine) {
        alerts.push({
          id: `alert-ddi-stat-amlo-${Date.now()}`,
          category: 'drug_drug_interaction',
          severity: 'moderate_advisory',
          headline: `MODERATE INTERACTION: Simvastatin + Current Amlodipine`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Active Current Medication: Amlodipine 5mg OD',
          clinicalMechanism:
            'Amlodipine inhibits CYP3A4-mediated first-pass metabolism of simvastatin, elevating active simvastatin acid levels by up to 77%.',
          clinicalHazardExplanation:
            'Elevates the risk of statin-induced myotoxicity, muscle pain, and rare life-threatening rhabdomyolysis.',
          recommendedAction:
            'Ensure Simvastatin daily dose does not exceed 20mg daily when co-administered with Amlodipine. Alternatively, switch to Rosuvastatin or Atorvastatin which do not exhibit this interaction.',
          isVoluntaryConditionTrigger: false,
        });
      }
    });

    // ── CHECK 3: DRUG-OTC & HERBAL INTERACTIONS ───────────────────────────────
    normalizedCandidateDrugs.forEach(prescribedDrug => {
      // Warfarin / DOAC Prescribed + Patient Taking OTC Ibuprofen / NSAIDs
      const isAnticoagulant =
        prescribedDrug.includes('warfarin') ||
        prescribedDrug.includes('marevan') ||
        prescribedDrug.includes('rivaroxaban') ||
        prescribedDrug.includes('xarelto') ||
        prescribedDrug.includes('apixaban');

      const takingOtcNsaid = otcs.some(
        o =>
          o.activeIngredient.toLowerCase().includes('ibuprofen') ||
          o.activeIngredient.toLowerCase().includes('diclofenac') ||
          o.activeIngredient.toLowerCase().includes('aspirin') ||
          o.productName.toLowerCase().includes('ibuprofen')
      );

      if (isAnticoagulant && takingOtcNsaid) {
        alerts.push({
          id: `alert-otc-warfarin-nsaid-${Date.now()}`,
          category: 'otc_herb_drug_interaction',
          severity: 'contraindicated_fatal_risk',
          headline: `HIGH RISK OTC INTERACTION: Prescribed Anticoagulant (${prescribedDrug}) + Patient Reported OTC Ibuprofen`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Patient-Reported OTC Medicine: Ibuprofen 400mg PRN',
          clinicalMechanism:
            'Synergistic antiplatelet action combined with NSAID-induced gastric mucosal cyclooxygenase inhibition and mucosal erosion.',
          clinicalHazardExplanation:
            'Increases risk of catastrophic gastrointestinal hemorrhage and intracranial bleeding by 4.5 to 6-fold.',
          recommendedAction:
            'Counsel patient to immediately cease all OTC Ibuprofen / NSAIDs. Switch pain relief to Paracetamol 1g QDS or topical rubefacients under strict INR supervision.',
          isVoluntaryConditionTrigger: false,
        });
      }

      // Prescribed Warfarin + Patient Taking St. John's Wort
      const takingStJohnsWort = otcs.some(
        o =>
          o.activeIngredient.toLowerCase().includes('hypericum') ||
          o.productName.toLowerCase().includes("st. john's wort")
      );

      if (isAnticoagulant && takingStJohnsWort) {
        alerts.push({
          id: `alert-otc-warfarin-stjohn-${Date.now()}`,
          category: 'otc_herb_drug_interaction',
          severity: 'major_clinical_hazard',
          headline: `HERBAL INTERACTION: Warfarin + Patient Reported St. John's Wort`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: "Patient-Reported Herbal Supplement: St. John's Wort 300mg",
          clinicalMechanism:
            'Hyperforin in St. John\'s Wort is a potent inducer of hepatic CYP2C9 and CYP3A4, markedly accelerating Warfarin clearance.',
          clinicalHazardExplanation:
            'Causes precipitous drop in INR levels, therapeutic failure of anticoagulation, and heightened risk of thromboembolic stroke or pulmonary embolism.',
          recommendedAction:
            'Patient must discontinue St. John\'s Wort immediately. Re-check INR in 3-5 days to re-stabilize dosage.',
          isVoluntaryConditionTrigger: false,
        });
      }
    });

    // ── CHECK 4: DRUG-DISEASE / CONTRAINDICATION FLAGS ───────────────────────
    normalizedCandidateDrugs.forEach(prescribedDrug => {
      // Non-selective Beta Blockers + Asthma
      const isNonSelectiveBetaBlocker =
        prescribedDrug.includes('propranolol') ||
        prescribedDrug.includes('timolol') ||
        prescribedDrug.includes('carvedilol') ||
        prescribedDrug.includes('labetalol');

      const hasAsthma = conditions.some(
        c =>
          c.conditionName.toLowerCase().includes('asthma') ||
          c.conditionName.toLowerCase().includes('copd') ||
          c.conditionName.toLowerCase().includes('bronchospasm')
      );

      if (isNonSelectiveBetaBlocker && hasAsthma) {
        alerts.push({
          id: `alert-dis-bb-asthma-${Date.now()}`,
          category: 'disease_contraindication',
          severity: 'contraindicated_fatal_risk',
          headline: `CONTRAINDICATION: ${prescribedDrug.toUpperCase()} in Bronchial Asthma / COPD`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Recorded Chronic Condition: Bronchial Asthma (Moderate Persistent)',
          clinicalMechanism:
            'Antagonism of bronchial beta-2 adrenergic receptors leads to unopposed parasympathetic bronchoconstriction.',
          clinicalHazardExplanation:
            'Can precipitate acute refractory status asthmaticus that is poorly responsive to standard inhaled beta-agonist bronchodilators.',
          recommendedAction:
            'DO NOT DISPENSE. Non-selective beta-blockers are contraindicated in asthma. Request prescriber to select a cardioselective agent (e.g. Bisoprolol / Metoprolol at lowest dose) or a Calcium Channel Blocker.',
          isVoluntaryConditionTrigger: true,
        });
      }

      // NSAIDs + Peptic Ulcer Disease (PUD)
      const isNsaid =
        prescribedDrug.includes('diclofenac') ||
        prescribedDrug.includes('meloxicam') ||
        prescribedDrug.includes('indomethacin') ||
        prescribedDrug.includes('ibuprofen') ||
        prescribedDrug.includes('piroxicam') ||
        prescribedDrug.includes('ketorolac');

      const hasPud = conditions.some(
        c =>
          c.conditionName.toLowerCase().includes('peptic ulcer') ||
          c.conditionName.toLowerCase().includes('pud') ||
          c.conditionName.toLowerCase().includes('gastritis') ||
          c.conditionName.toLowerCase().includes('gi bleed')
      );

      if (isNsaid && hasPud) {
        alerts.push({
          id: `alert-dis-nsaid-pud-${Date.now()}`,
          category: 'disease_contraindication',
          severity: 'major_clinical_hazard',
          headline: `DISEASE CAUTION: Systemic NSAID (${prescribedDrug}) in Active/History Peptic Ulcer Disease`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Recorded Chronic Condition: Peptic Ulcer Disease (Prior Melena)',
          clinicalMechanism:
            'Inhibition of gastroprotective PGE2 and PGI2 synthesis depletes gastric mucosal bicarbonate barrier and mucosal blood flow.',
          clinicalHazardExplanation:
            'High risk of ulcer reactivation, acute upper GI bleeding, or gastrointestinal perforation.',
          recommendedAction:
            'Recommend alternative analgesic (Paracetamol / weak opioid) or require co-prescription of a Proton Pump Inhibitor (e.g. Esomeprazole 40mg daily) if NSAID is mandatory.',
          isVoluntaryConditionTrigger: true,
        });
      }

      // Metformin + Severe Renal Impairment (CKD Stage 3b/4)
      const isMetformin = prescribedDrug.includes('metformin') || prescribedDrug.includes('glucophage');
      const hasCkd = conditions.some(
        c =>
          c.conditionName.toLowerCase().includes('ckd') ||
          c.conditionName.toLowerCase().includes('chronic kidney') ||
          c.conditionName.toLowerCase().includes('renal impairment') ||
          c.conditionName.toLowerCase().includes('egfr')
      );

      if (isMetformin && hasCkd) {
        alerts.push({
          id: `alert-dis-metformin-ckd-${Date.now()}`,
          category: 'disease_contraindication',
          severity: 'major_clinical_hazard',
          headline: `RENAL DOSE WARNING: Metformin in Chronic Kidney Disease Stage 3b/4`,
          primaryOffendingDrug: prescribedDrug,
          interactingContext: 'Recorded Chronic Condition: Chronic Kidney Disease Stage 3b (eGFR 38 mL/min)',
          clinicalMechanism:
            'Metformin is excreted unchanged by renal tubular secretion; reduced GFR causes drug accumulation and uncoupling of oxidative phosphorylation.',
          clinicalHazardExplanation:
            'Risk of Metformin-Associated Lactic Acidosis (MALA), with mortality rates exceeding 30%.',
          recommendedAction:
            'Verify current eGFR. If eGFR is 30-44 mL/min, maximum daily dose is 1000mg. If eGFR < 30 mL/min, Metformin is contraindicated (switch to Linagliptin or Insulin).',
          isVoluntaryConditionTrigger: true,
        });
      }
    });

    // ── CHECK 5: PREVIOUS ADR RECURRENCE ─────────────────────────────────────
    normalizedCandidateDrugs.forEach(prescribedDrug => {
      adrs.forEach(adr => {
        if (
          prescribedDrug.includes(adr.suspectedDrug.toLowerCase()) ||
          (adr.brandName && prescribedDrug.includes(adr.brandName.toLowerCase()))
        ) {
          alerts.push({
            id: `alert-prev-adr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            category: 'previous_adr_recurrence',
            severity: 'contraindicated_fatal_risk',
            headline: `PREVIOUS ADVERSE DRUG REACTION RECORDED: ${prescribedDrug.toUpperCase()}`,
            primaryOffendingDrug: prescribedDrug,
            interactingContext: `Prior ADR: ${adr.reactionDescription} (Causality: ${adr.causality})`,
            clinicalMechanism: 'Re-exposure to an agent that previously caused confirmed ADR.',
            clinicalHazardExplanation: `Patient experienced "${adr.reactionDescription}" on ${adr.dateReported}. Re-exposure risks rapid secondary hypersensitivity cascade.`,
            recommendedAction:
              'Do not dispense without thorough clinical justification and prescriber agreement.',
            isVoluntaryConditionTrigger: false,
          });
        }
      });
    });

    // Determine highest severity
    let highestSeverity: ClinicalAlertSeverity | 'none' = 'none';
    if (alerts.some(a => a.severity === 'contraindicated_fatal_risk')) {
      highestSeverity = 'contraindicated_fatal_risk';
    } else if (alerts.some(a => a.severity === 'major_clinical_hazard')) {
      highestSeverity = 'major_clinical_hazard';
    } else if (alerts.some(a => a.severity === 'moderate_advisory')) {
      highestSeverity = 'moderate_advisory';
    } else if (alerts.some(a => a.severity === 'minor_precaution')) {
      highestSeverity = 'minor_precaution';
    }

    return {
      hasAlerts: alerts.length > 0,
      totalAlertsCount: alerts.length,
      highestSeverity,
      alerts,
      patientProfileSnapshot: patientProfile,
      evaluatedAt: new Date().toISOString(),
    };
  }

  // 3. Pharmacist Clinical Decision Audit Logging
  recordPharmacistDecision(_decision: PharmacistClinicalDecision): PharmacistClinicalDecision {
    throw new Error('Use the prescription clinical review workbench. Browser decisions cannot authorize dispensing.');
  }
}

export const clinicalEvaluationService = new ClinicalEvaluationService();
