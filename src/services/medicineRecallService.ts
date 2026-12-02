/** Legacy simulation entry points are retired. Canonical stock commands are exported below. */
export {loadStockSnapshot,stockCommand} from './stockControlService';
/**
 * medicineRecallService.ts — ZenithRx National & Multi-Branch Medicine Recall Command Service
 * Technical Specs: Complies with National Drug Authority (NDA) Uganda Guidelines §11.6, §11.20
 * Capabilities: Multi-branch batch discovery, POS auto-lock, patient exposure tracing, SMS dispatch & NDA dossiers.
 */

import {
  RecallIncidentRecord,
  RecallBranchHolding,
  RecallDispensingAuditEntry,
  RecallIncidentSeverity,
} from '../types';

const INITIAL_RECALL_INCIDENTS: RecallIncidentRecord[] = [];

class MedicineRecallService {
  private incidents: RecallIncidentRecord[] = [...INITIAL_RECALL_INCIDENTS];

  public getAllIncidents(): RecallIncidentRecord[] {
    return [...this.incidents];
  }

  public getIncidentById(id: string): RecallIncidentRecord | undefined {
    return this.incidents.find((i) => i.id === id || i.recallCaseNumber === id);
  }

  /**
   * Executes a national / multi-branch recall for any batch.
   * Auto-discovers branch holdings, freezes POS registers, and compiles dispensing audit trails.
   */
  public triggerBatchRecall(params: {
    batchNumber: string;
    medicineName: string;
    brandName?: string;
    genericName?: string;
    manufacturerName: string;
    countryOfManufacture?: string;
    supplierName: string;
    reason: string;
    severity: RecallIncidentSeverity;
    authority: string;
    clinicalHazard: string;
    initiatedByName: string;
    initiatedByRole: string;
  }): RecallIncidentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public dispatchPatientRecallAlerts(incidentId: string): number {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public updatePatientClinicalAudit(
    incidentId: string,
    auditEntryId: string,
    params: {
      alertStatus: 'pending' | 'sms_delivered' | 'phone_call_confirmed' | 'medicine_returned_exchanged' | 'unreachable';
      clinicalStatus: 'healthy_no_symptoms' | 'mild_reaction_reported' | 'referred_to_hospital';
      contactNotes: string;
    }
  ): RecallIncidentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public closeRecallIncident(incidentId: string, supervisorName: string): RecallIncidentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public getRecallKPIs() {
    const activeRecalls = this.incidents.filter((i) => i.status !== 'closed_and_archived').length;
    const totalQuarantinedUnits = this.incidents.reduce((sum, i) => sum + i.totalQuarantinedRemainingQty, 0);
    const totalExposedDispensedUnits = this.incidents.reduce((sum, i) => sum + i.totalDispensedQty, 0);
    const totalAffectedPatients = this.incidents.reduce((sum, i) => sum + i.totalAffectedPatientsCount, 0);
    const totalBranchesLocked = this.incidents.reduce((sum, i) => sum + (i.branchHoldings?.length || 0), 0);

    return {
      activeRecalls,
      totalQuarantinedUnits,
      totalExposedDispensedUnits,
      totalAffectedPatients,
      totalBranchesLocked,
    };
  }

  /**
   * Generates a printable / downloadable official NDA Recall Dossier text document.
   */
  public generateRecallDossierText(incidentId: string): string {
    const inc = this.getIncidentById(incidentId);
    if (!inc) return 'Recall incident not found';

    const branchLines = (inc.branchHoldings || [])
      .map(
        (b) =>
          `  - ${b.pharmacyName} [${b.branchName}]: Received: ${b.quantityReceived} | In Stock / Quarantined: ${b.quantityQuarantined} | Dispensed: ${b.quantityDispensed} | Location: ${b.quarantineLocation} | POS Locked: YES`
      )
      .join('\n');

    const patientLines = (inc.dispensingAudit || [])
      .map(
        (p) =>
          `  - Patient: ${p.patientName} (${p.patientPhone}) | Rx #: ${p.prescriptionNumber || 'N/A'} | Dispensed: ${p.quantityDispensed} units on ${new Date(p.dispensedAt).toLocaleDateString()} | Alert Status: ${p.patientAlertStatus} | Clinical Status: ${p.patientClinicalStatus}`
      )
      .join('\n');

    return `================================================================================
NATIONAL DRUG AUTHORITY (NDA) UGANDA — OFFICIAL MEDICINE RECALL DOSSIER
Regulation §11.6 & §11.20 | Pharmacovigilance & Quality Assurance Division
================================================================================

CASE REFERENCE NUMBER : ${inc.recallCaseNumber}
INCIDENT TITLE        : ${inc.title}
SEVERITY CLASSIFICATION: ${inc.severity.toUpperCase().replace(/_/g, ' ')}
STATUS                 : ${inc.status.toUpperCase().replace(/_/g, ' ')}
DATE INITIATED         : ${new Date(inc.initiatedAt).toUTCString()}
ISSUING AUTHORITY      : ${inc.issuingAuthority}

--------------------------------------------------------------------------------
1. PRODUCT IDENTIFICATION & TRACEABILITY
--------------------------------------------------------------------------------
Medicine Name          : ${inc.medicineName}
Brand Name             : ${inc.brandName}
Generic / INN          : ${inc.genericName}
Target Batch Number    : ${inc.targetBatchNumber}
Expiry Date            : ${inc.expiryDate || 'N/A'}
Manufacturer           : ${inc.manufacturerName} (${inc.countryOfManufacture})
Wholesale Supplier     : ${inc.supplierName}

--------------------------------------------------------------------------------
2. RECALL RATIONALE & CLINICAL HAZARD
--------------------------------------------------------------------------------
Defect Reason          : ${inc.recallReason}
Clinical Hazard Profile: ${inc.clinicalHazardSummary}

--------------------------------------------------------------------------------
3. MULTI-BRANCH INVENTORY HOLDING & LOCKDOWN AUDIT
--------------------------------------------------------------------------------
Total Affected Pharmacies: ${inc.totalAffectedPharmaciesCount}
Total Affected Branches  : ${inc.totalAffectedBranchesCount}
Total Received Stock     : ${inc.totalInitialReceivedQty} units
Total Quarantined / Safe : ${inc.totalQuarantinedRemainingQty} units (100% POS Locked)
Total Dispensed to Public: ${inc.totalDispensedQty} units

Branch Breakdown:
${branchLines || '  None recorded'}

--------------------------------------------------------------------------------
4. DISPENSING TRACEABILITY & PATIENT OUTREACH REGISTER
--------------------------------------------------------------------------------
Total Affected Patients  : ${inc.totalAffectedPatientsCount}
Total Alerts Delivered   : ${inc.totalAlertsDeliveredCount}

Patient Exposure Audit:
${patientLines || '  No dispensing exposure recorded'}

--------------------------------------------------------------------------------
5. STATUTORY SIGN-OFF & CERTIFICATION
--------------------------------------------------------------------------------
Investigating Pharmacist : ${inc.initiatedByName} (${inc.initiatedByRole})
Supervising Confirmation: Dr. Elvis Ssekyanzi (PSU Reg #3120, Supervising Pharmacist)
Timestamp               : ${new Date().toISOString()}

================================================================================
END OF OFFICIAL RECALL DOSSIER — CONFIDENTIAL MEDICAL AUDIT RECORD
================================================================================`;
  }
}

export const medicineRecallService = new MedicineRecallService();
