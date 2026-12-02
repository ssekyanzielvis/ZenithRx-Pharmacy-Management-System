import React from 'react';
export const AdminPrescriptionOCRQueue:React.FC=()=> <section className="p-6 space-y-3"><h2>Prescription OCR review</h2><p>OCR creates unverified suggestions only. Use the pharmacy prescription workbench for pending records and a licensed pharmacist review.</p><p>The legacy browser queue is retired. Patient portal uploads are not connected to a durable pharmacy inbox; do not treat local queue entries as submitted or approved prescriptions.</p></section>;
export default AdminPrescriptionOCRQueue;
