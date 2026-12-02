# Phase 2 schema inventory

Generated from isolated PostgreSQL after complete migration replay. Auth platform contract shims are used; this is not a deployed Supabase project. Contains schema metadata only.

173 tables; 2639 constraints; 504 indexes; 615 policies; 24 security-definer routines.

## Tables and RLS

| Table | RLS | Policies |
|---|---|---|
| adherence_logs | true | 4 |
| adherence_schedules | true | 4 |
| admin_pharmacy_messages | true | 4 |
| adr_reports | true | 4 |
| assistive_ocr_prescriptions | true | 5 |
| audit_logs | true | 4 |
| backup_dr_policies | true | 4 |
| backup_snapshots | true | 4 |
| batch_audit_trail | true | 4 |
| batch_bin_allocations | true | 4 |
| batch_recall_patient_ledger | true | 4 |
| branch_storage_locations | true | 4 |
| capacity_alerts | true | 4 |
| certified_pharmacies | true | 4 |
| claim_items | true | 4 |
| claims | true | 4 |
| clinical_authorization_audit | true | 0 |
| clinical_authorizations | true | 1 |
| clinical_decision_evaluations | true | 4 |
| clinical_events | true | 1 |
| clinical_interaction_rules | true | 4 |
| clinical_interventions | true | 1 |
| clinical_review_audit_log | true | 5 |
| clinical_safety_analytics | true | 4 |
| collaborator_grants | true | 4 |
| collaborator_invitation_events | true | 0 |
| collaborator_invitations | true | 0 |
| controlled_dispensing_register | true | 4 |
| controlled_stock_reconciliation | true | 4 |
| controlled_substance_master | true | 4 |
| customer_support_attachments | true | 4 |
| customer_support_responses | true | 4 |
| customer_support_tickets | true | 4 |
| customers | true | 5 |
| data_retention_policies | true | 4 |
| digital_sales_receipts | true | 4 |
| dr_incident_runbooks | true | 4 |
| dr_replication_nodes | true | 4 |
| dr_restore_drills | true | 4 |
| drug_batches | true | 4 |
| drugs | true | 4 |
| expiry_alerts | true | 4 |
| export_job_items | true | 4 |
| export_jobs | true | 4 |
| file_versions | true | 4 |
| files | true | 4 |
| financial_cash_drawer_sessions | true | 4 |
| financial_daily_channel_reconciliations | true | 4 |
| financial_operating_expenses | true | 4 |
| financial_petty_cash_movements | true | 4 |
| financial_profitability_snapshots | true | 4 |
| general_ledger_journal | true | 4 |
| health_education_articles | true | 4 |
| insurance_providers | true | 4 |
| inventory_velocity_metrics | true | 4 |
| invoice_sequences | true | 4 |
| ip_security_quarantine | true | 4 |
| master_medicines_v2 | true | 4 |
| medicine_knowledge_entries | true | 5 |
| medicine_returns | true | 4 |
| mfa_factors | true | 4 |
| nda_compliance_checks | true | 4 |
| nda_registered_pharmacies | true | 5 |
| notification_inbox_items | true | 4 |
| notifications | true | 4 |
| p2p_goods_received_items | true | 4 |
| p2p_goods_received_notes | true | 4 |
| p2p_invoice_matching_records | true | 4 |
| p2p_match_disputes | true | 4 |
| p2p_matching_tolerance_config | true | 4 |
| p2p_payment_vouchers | true | 4 |
| p2p_purchase_order_items | true | 4 |
| p2p_purchase_orders | true | 4 |
| p2p_purchase_requisition_items | true | 4 |
| p2p_purchase_requisitions | true | 4 |
| p2p_quality_inspections | true | 4 |
| p2p_supplier_invoice_line_items | true | 4 |
| p2p_supplier_invoices | true | 4 |
| p2p_three_way_match_line_details | true | 4 |
| p2p_three_way_match_sessions | true | 4 |
| partial_dispensing_events | true | 4 |
| password_security_policies | true | 4 |
| patient_accounts | true | 0 |
| patient_ai_conversations | true | 4 |
| patient_ai_messages | true | 4 |
| patient_allergies | true | 4 |
| patient_commands | true | 0 |
| patient_consents | true | 4 |
| patient_inbox | true | 0 |
| patient_medication_profiles | true | 5 |
| patient_online_orders | true | 4 |
| patient_order_items | true | 4 |
| patient_orders | true | 4 |
| patient_phi_access_logs | true | 4 |
| patient_portal_events | true | 0 |
| patient_portal_settings | true | 0 |
| patient_prescriptions | true | 4 |
| patient_privacy_requests | true | 4 |
| patient_profiles | true | 4 |
| patient_recovery_requests | true | 0 |
| patient_refill_eligibility_records | true | 4 |
| patient_rx_submissions | true | 0 |
| patient_subject_bindings | true | 0 |
| payment_channels | true | 4 |
| payment_reconciliation_log | true | 4 |
| payments | true | 4 |
| permissions | true | 4 |
| pharmacist_clinical_interventions | true | 5 |
| pharmacy_batches | true | 4 |
| pharmacy_branches | true | 4 |
| pharmacy_operational_metrics | true | 4 |
| pharmacy_operational_schedules | true | 4 |
| pharmacy_operations | true | 2 |
| pharmacy_queue_categories | true | 5 |
| pharmacy_queue_tickets | true | 4 |
| pharmacy_services | true | 5 |
| plan_enforcement_events | true | 4 |
| pos_cash_sessions | true | 1 |
| pos_financial_entries | true | 1 |
| pos_patient_credit_accounts | true | 4 |
| pos_payment_intents | true | 1 |
| pos_provider_events | true | 0 |
| pos_refunds | true | 1 |
| pos_sales_transaction_items | true | 4 |
| pos_sales_transactions | true | 4 |
| pos_transaction_items | true | 4 |
| pos_transactions | true | 4 |
| prescription_ai_decision_audits | true | 5 |
| prescription_amendments | true | 4 |
| prescription_items | true | 5 |
| prescription_items_v2 | true | 4 |
| prescription_substitutions | true | 4 |
| prescriptions | true | 5 |
| prescriptions_v2 | true | 4 |
| purchase_order_items | true | 4 |
| purchase_orders | true | 4 |
| recall_branch_holdings | true | 4 |
| recall_dispensing_audit | true | 4 |
| recall_incidents | true | 4 |
| role_permissions | true | 4 |
| roles | true | 4 |
| scanned_barcode_events | true | 4 |
| security_threat_events | true | 4 |
| sessions | true | 4 |
| stock_adjustments | true | 4 |
| stock_locations | true | 1 |
| stock_lot_movements | true | 1 |
| stock_lots | true | 1 |
| stock_movements | true | 4 |
| stock_receipt_lines | true | 1 |
| stock_receipts | true | 1 |
| stock_reservations | true | 4 |
| stock_suppliers | true | 1 |
| stock_transfer_audit_logs | true | 4 |
| stock_transfer_items | true | 4 |
| stock_transfer_requests | true | 4 |
| stock_velocity_forecasts | true | 4 |
| stock_waitlists | true | 4 |
| stocktake_count_items | true | 4 |
| stocktake_sessions | true | 4 |
| storage_shelves_and_bins | true | 4 |
| subscription_payments | true | 4 |
| suppliers | true | 4 |
| system_notifications | true | 4 |
| teleconsultations | true | 4 |
| tenant_branches | true | 4 |
| tenant_capacity_snapshots | true | 4 |
| tenants | true | 4 |
| user_active_sessions | true | 4 |
| user_mfa_settings | true | 4 |
| user_password_history | true | 4 |
| user_roles | true | 4 |
| users | true | 4 |

## Constraints awaiting historical-data validation

- pos_transaction_items.sale_item_tenant_drug: `FOREIGN KEY (drug_id, tenant_id) REFERENCES drugs(id, tenant_id) NOT VALID`
- pos_transaction_items.sale_item_tenant_parent: `FOREIGN KEY (transaction_id, tenant_id) REFERENCES pos_transactions(id, tenant_id) NOT VALID`
- prescription_items.rx_dispensed_bounds: `CHECK ((dispensed_qty <= quantity)) NOT VALID`
- prescription_items.rx_item_tenant_drug: `FOREIGN KEY (drug_id, tenant_id) REFERENCES drugs(id, tenant_id) NOT VALID`
- prescription_items.rx_item_tenant_parent: `FOREIGN KEY (prescription_id, tenant_id) REFERENCES prescriptions(id, tenant_id) NOT VALID`
- prescriptions.prescription_patient_tenant: `FOREIGN KEY (customer_id, tenant_id) REFERENCES customers(id, tenant_id) NOT VALID`
- purchase_orders.po_stock_supplier: `FOREIGN KEY (stock_supplier_id, tenant_id) REFERENCES stock_suppliers(id, tenant_id) NOT VALID`
- stock_movements.movement_tenant_drug: `FOREIGN KEY (drug_id, tenant_id) REFERENCES drugs(id, tenant_id) NOT VALID`

## Index definitions

```sql
CREATE UNIQUE INDEX adherence_logs_pkey ON public.adherence_logs USING btree (id);
CREATE UNIQUE INDEX adherence_operation_once ON public.adherence_logs USING btree (patient_id, operation_id) WHERE (operation_id IS NOT NULL);
CREATE INDEX idx_adherence_logs_patient ON public.adherence_logs USING btree (patient_id, scheduled_time DESC);
CREATE UNIQUE INDEX adherence_schedules_pkey ON public.adherence_schedules USING btree (id);
CREATE INDEX idx_adherence_patient ON public.adherence_schedules USING btree (patient_id, is_active);
CREATE UNIQUE INDEX admin_pharmacy_messages_pkey ON public.admin_pharmacy_messages USING btree (id);
CREATE INDEX idx_admin_pharmacy_msgs_tenant ON public.admin_pharmacy_messages USING btree (tenant_id, thread_id, created_at DESC);
CREATE INDEX idx_admin_pharmacy_msgs_thread ON public.admin_pharmacy_messages USING btree (thread_id, created_at);
CREATE UNIQUE INDEX adr_reports_pkey ON public.adr_reports USING btree (id);
CREATE INDEX idx_adr_reports_drug ON public.adr_reports USING btree (drug_name);
CREATE INDEX idx_adr_reports_severity ON public.adr_reports USING btree (severity);
CREATE UNIQUE INDEX assistive_ocr_prescriptions_pkey ON public.assistive_ocr_prescriptions USING btree (id);
CREATE UNIQUE INDEX assistive_ocr_prescriptions_queue_number_key ON public.assistive_ocr_prescriptions USING btree (queue_number);
CREATE INDEX idx_ocr_prescriptions_patient ON public.assistive_ocr_prescriptions USING btree (patient_name, patient_phone);
CREATE INDEX idx_ocr_prescriptions_tenant_status ON public.assistive_ocr_prescriptions USING btree (tenant_id, decision_status);
CREATE UNIQUE INDEX audit_logs_pkey ON public.audit_logs USING btree (id);
CREATE INDEX idx_audit_entity ON public.audit_logs USING btree (entity_type, entity_id);
CREATE INDEX idx_audit_logs_tenant_timestamp ON public.audit_logs USING btree (tenant_id, created_at DESC, action);
CREATE INDEX idx_audit_logs_user_action ON public.audit_logs USING btree (tenant_id, performed_by, action, created_at DESC);
CREATE INDEX idx_audit_performed_by ON public.audit_logs USING btree (performed_by);
CREATE INDEX idx_audit_tenant_created ON public.audit_logs USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX backup_dr_policies_pkey ON public.backup_dr_policies USING btree (id);
CREATE UNIQUE INDEX backup_snapshots_pkey ON public.backup_snapshots USING btree (id);
CREATE UNIQUE INDEX backup_snapshots_snapshot_tag_key ON public.backup_snapshots USING btree (snapshot_tag);
CREATE INDEX idx_backup_snapshots_status ON public.backup_snapshots USING btree (status, started_at DESC);
CREATE INDEX idx_backup_snapshots_tier ON public.backup_snapshots USING btree (storage_tier);
CREATE UNIQUE INDEX batch_audit_trail_pkey ON public.batch_audit_trail USING btree (id);
CREATE UNIQUE INDEX batch_bin_allocations_pkey ON public.batch_bin_allocations USING btree (id);
CREATE INDEX idx_batch_bin_med ON public.batch_bin_allocations USING btree (medicine_id, batch_number);
CREATE UNIQUE INDEX uq_bin_batch ON public.batch_bin_allocations USING btree (bin_id, medicine_id, batch_number);
CREATE UNIQUE INDEX batch_recall_patient_ledger_pkey ON public.batch_recall_patient_ledger USING btree (id);
CREATE UNIQUE INDEX branch_storage_locations_pkey ON public.branch_storage_locations USING btree (id);
CREATE UNIQUE INDEX uq_branch_location_code ON public.branch_storage_locations USING btree (branch_id, location_code);
CREATE UNIQUE INDEX capacity_alerts_pkey ON public.capacity_alerts USING btree (id);
CREATE INDEX idx_capacity_alerts_tenant ON public.capacity_alerts USING btree (tenant_id, status);
CREATE UNIQUE INDEX certified_pharmacies_contact_email_key ON public.certified_pharmacies USING btree (contact_email);
CREATE UNIQUE INDEX certified_pharmacies_nda_license_no_key ON public.certified_pharmacies USING btree (nda_license_no);
CREATE UNIQUE INDEX certified_pharmacies_pkey ON public.certified_pharmacies USING btree (id);
CREATE INDEX idx_certified_pharmacies_email ON public.certified_pharmacies USING btree (contact_email);
CREATE INDEX idx_certified_pharmacies_nda ON public.certified_pharmacies USING btree (nda_license_no);
CREATE INDEX idx_certified_pharmacies_status ON public.certified_pharmacies USING btree (approval_status);
CREATE UNIQUE INDEX claim_items_pkey ON public.claim_items USING btree (id);
CREATE UNIQUE INDEX claims_pkey ON public.claims USING btree (id);
CREATE UNIQUE INDEX clinical_authorization_audit_pkey ON public.clinical_authorization_audit USING btree (id);
CREATE UNIQUE INDEX clinical_authorizations_pkey ON public.clinical_authorizations USING btree (tenant_id, user_id);
CREATE UNIQUE INDEX clinical_decision_evaluations_pkey ON public.clinical_decision_evaluations USING btree (id);
CREATE UNIQUE INDEX clinical_events_pkey ON public.clinical_events USING btree (id);
CREATE INDEX clinical_events_rx ON public.clinical_events USING btree (tenant_id, prescription_id, created_at);
CREATE UNIQUE INDEX clinical_events_tenant_id_operation_id_key ON public.clinical_events USING btree (tenant_id, operation_id);
CREATE UNIQUE INDEX clinical_interaction_rules_pkey ON public.clinical_interaction_rules USING btree (id);
CREATE INDEX idx_clinical_rules_agent ON public.clinical_interaction_rules USING btree (primary_agent_generic);
CREATE INDEX clinical_interventions_open ON public.clinical_interventions USING btree (tenant_id, prescription_id) WHERE (resolved_at IS NULL);
CREATE UNIQUE INDEX clinical_interventions_pkey ON public.clinical_interventions USING btree (id);
CREATE UNIQUE INDEX clinical_review_audit_log_pkey ON public.clinical_review_audit_log USING btree (id);
CREATE INDEX idx_clinical_audit_rx ON public.clinical_review_audit_log USING btree (prescription_id);
CREATE UNIQUE INDEX clinical_safety_analytics_pkey ON public.clinical_safety_analytics USING btree (id);
CREATE UNIQUE INDEX collaborator_grants_pkey ON public.collaborator_grants USING btree (id);
CREATE INDEX collaborator_invitation_events_invitation_idx ON public.collaborator_invitation_events USING btree (invitation_id, occurred_at DESC);
CREATE UNIQUE INDEX collaborator_invitation_events_pkey ON public.collaborator_invitation_events USING btree (id);
CREATE UNIQUE INDEX collaborator_invitations_current_email_uq ON public.collaborator_invitations USING btree (lower(email)) WHERE (status = ANY (ARRAY['INVITATION_PENDING'::text, 'ACCEPTING'::text, 'ACTIVE'::text, 'SUSPENDED'::text]));
CREATE INDEX collaborator_invitations_expiry_idx ON public.collaborator_invitations USING btree (invitation_expires_at) WHERE (status = 'INVITATION_PENDING'::text);
CREATE UNIQUE INDEX collaborator_invitations_pkey ON public.collaborator_invitations USING btree (id);
CREATE INDEX collaborator_invitations_tenant_status_idx ON public.collaborator_invitations USING btree (tenant_id, status, created_at DESC);
CREATE UNIQUE INDEX collaborator_invitations_token_hash_key ON public.collaborator_invitations USING btree (token_hash);
CREATE INDEX collaborator_invitations_user_idx ON public.collaborator_invitations USING btree (user_id) WHERE (user_id IS NOT NULL);
CREATE UNIQUE INDEX controlled_dispensing_register_pkey ON public.controlled_dispensing_register USING btree (id);
CREATE UNIQUE INDEX controlled_dispensing_register_sequential_reg_number_key ON public.controlled_dispensing_register USING btree (sequential_reg_number);
CREATE INDEX idx_controlled_reg_batch ON public.controlled_dispensing_register USING btree (batch_number);
CREATE INDEX idx_controlled_reg_patient ON public.controlled_dispensing_register USING btree (patient_id_number);
CREATE INDEX idx_controlled_reg_prescriber ON public.controlled_dispensing_register USING btree (prescriber_council_reg_no);
CREATE INDEX idx_controlled_reg_seq ON public.controlled_dispensing_register USING btree (sequential_reg_number);
CREATE UNIQUE INDEX controlled_stock_reconciliation_pkey ON public.controlled_stock_reconciliation USING btree (id);
CREATE UNIQUE INDEX controlled_stock_reconciliation_reconciliation_number_key ON public.controlled_stock_reconciliation USING btree (reconciliation_number);
CREATE INDEX idx_controlled_recon_batch ON public.controlled_stock_reconciliation USING btree (batch_number);
CREATE INDEX idx_controlled_recon_status ON public.controlled_stock_reconciliation USING btree (reconciliation_status);
CREATE UNIQUE INDEX controlled_substance_master_pkey ON public.controlled_substance_master USING btree (id);
CREATE UNIQUE INDEX customer_support_attachments_pkey ON public.customer_support_attachments USING btree (id);
CREATE UNIQUE INDEX customer_support_responses_pkey ON public.customer_support_responses USING btree (id);
CREATE UNIQUE INDEX customer_support_tickets_pkey ON public.customer_support_tickets USING btree (id);
CREATE UNIQUE INDEX customer_support_tickets_ticket_number_key ON public.customer_support_tickets USING btree (ticket_number);
CREATE INDEX idx_support_tickets_category ON public.customer_support_tickets USING btree (category);
CREATE INDEX idx_support_tickets_patient ON public.customer_support_tickets USING btree (patient_phone, patient_id);
CREATE INDEX idx_support_tickets_priority_sla ON public.customer_support_tickets USING btree (priority, sla_deadline);
CREATE INDEX idx_support_tickets_tenant ON public.customer_support_tickets USING btree (tenant_id, status);
CREATE UNIQUE INDEX customers_id_tenant ON public.customers USING btree (id, tenant_id);
CREATE UNIQUE INDEX customers_pkey ON public.customers USING btree (id);
CREATE INDEX idx_customers_name ON public.customers USING btree (tenant_id, name);
CREATE INDEX idx_customers_phone ON public.customers USING btree (tenant_id, phone);
CREATE INDEX idx_customers_tenant_id ON public.customers USING btree (tenant_id);
CREATE UNIQUE INDEX data_retention_policies_category_key ON public.data_retention_policies USING btree (category);
CREATE UNIQUE INDEX data_retention_policies_pkey ON public.data_retention_policies USING btree (id);
CREATE INDEX idx_data_retention_cat ON public.data_retention_policies USING btree (category);
CREATE UNIQUE INDEX digital_sales_receipts_pkey ON public.digital_sales_receipts USING btree (id);
CREATE UNIQUE INDEX digital_sales_receipts_receipt_number_key ON public.digital_sales_receipts USING btree (receipt_number);
CREATE INDEX idx_digital_receipts_customer ON public.digital_sales_receipts USING btree (customer_name, customer_phone);
CREATE INDEX idx_digital_receipts_date ON public.digital_sales_receipts USING btree (receipt_timestamp);
CREATE INDEX idx_digital_receipts_tenant_num ON public.digital_sales_receipts USING btree (tenant_id, receipt_number);
CREATE UNIQUE INDEX dr_incident_runbooks_pkey ON public.dr_incident_runbooks USING btree (id);
CREATE UNIQUE INDEX dr_incident_runbooks_runbook_code_key ON public.dr_incident_runbooks USING btree (runbook_code);
CREATE UNIQUE INDEX dr_replication_nodes_node_name_key ON public.dr_replication_nodes USING btree (node_name);
CREATE UNIQUE INDEX dr_replication_nodes_pkey ON public.dr_replication_nodes USING btree (id);
CREATE INDEX idx_dr_replication_nodes_health ON public.dr_replication_nodes USING btree (health_status, is_failover_ready);
CREATE UNIQUE INDEX dr_restore_drills_drill_code_key ON public.dr_restore_drills USING btree (drill_code);
CREATE UNIQUE INDEX dr_restore_drills_pkey ON public.dr_restore_drills USING btree (id);
CREATE INDEX idx_dr_restore_drills_verdict ON public.dr_restore_drills USING btree (verdict, started_at DESC);
CREATE UNIQUE INDEX drug_batches_pkey ON public.drug_batches USING btree (id);
CREATE UNIQUE INDEX drugs_id_tenant ON public.drugs USING btree (id, tenant_id);
CREATE UNIQUE INDEX drugs_pkey ON public.drugs USING btree (id);
CREATE INDEX idx_drugs_barcode ON public.drugs USING btree (tenant_id, barcode);
CREATE INDEX idx_drugs_category ON public.drugs USING btree (tenant_id, category);
CREATE INDEX idx_drugs_expiry_date ON public.drugs USING btree (tenant_id, expiry_date);
CREATE INDEX idx_drugs_generic_trgm ON public.drugs USING gin (generic_name gin_trgm_ops);
CREATE INDEX idx_drugs_name_trgm ON public.drugs USING gin (brand_name gin_trgm_ops);
CREATE INDEX idx_drugs_stock_qty ON public.drugs USING btree (tenant_id, stock_qty);
CREATE INDEX idx_drugs_tenant_barcode ON public.drugs USING btree (tenant_id, barcode);
CREATE INDEX idx_drugs_tenant_category_stock ON public.drugs USING btree (tenant_id, category, stock_qty);
CREATE INDEX idx_drugs_tenant_expiry_fefo ON public.drugs USING btree (tenant_id, expiry_date, stock_qty DESC);
CREATE INDEX idx_drugs_tenant_id ON public.drugs USING btree (tenant_id);
CREATE UNIQUE INDEX expiry_alerts_pkey ON public.expiry_alerts USING btree (id);
CREATE UNIQUE INDEX export_job_items_pkey ON public.export_job_items USING btree (id);
CREATE UNIQUE INDEX export_jobs_pkey ON public.export_jobs USING btree (id);
CREATE INDEX idx_export_jobs_status ON public.export_jobs USING btree (status);
CREATE INDEX idx_export_jobs_tenant ON public.export_jobs USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX file_versions_pkey ON public.file_versions USING btree (id);
CREATE UNIQUE INDEX files_pkey ON public.files USING btree (id);
CREATE UNIQUE INDEX files_r2_key_key ON public.files USING btree (r2_key);
CREATE INDEX idx_files_r2_key ON public.files USING btree (r2_key);
CREATE INDEX idx_files_reference ON public.files USING btree (reference_type, reference_id);
CREATE INDEX idx_files_status ON public.files USING btree (tenant_id, status);
CREATE INDEX idx_files_tenant_id ON public.files USING btree (tenant_id);
CREATE UNIQUE INDEX financial_cash_drawer_sessions_pkey ON public.financial_cash_drawer_sessions USING btree (id);
CREATE UNIQUE INDEX financial_cash_drawer_sessions_session_number_key ON public.financial_cash_drawer_sessions USING btree (session_number);
CREATE INDEX idx_fin_cash_session ON public.financial_cash_drawer_sessions USING btree (tenant_id, opened_at DESC);
CREATE UNIQUE INDEX financial_daily_channel_reconciliations_pkey ON public.financial_daily_channel_reconciliations USING btree (id);
CREATE INDEX idx_fin_recon ON public.financial_daily_channel_reconciliations USING btree (tenant_id, reconciliation_date DESC);
CREATE UNIQUE INDEX financial_operating_expenses_expense_voucher_no_key ON public.financial_operating_expenses USING btree (expense_voucher_no);
CREATE UNIQUE INDEX financial_operating_expenses_pkey ON public.financial_operating_expenses USING btree (id);
CREATE INDEX idx_fin_opex ON public.financial_operating_expenses USING btree (tenant_id, expense_date DESC);
CREATE UNIQUE INDEX financial_petty_cash_movements_pkey ON public.financial_petty_cash_movements USING btree (id);
CREATE UNIQUE INDEX financial_petty_cash_movements_voucher_number_key ON public.financial_petty_cash_movements USING btree (voucher_number);
CREATE UNIQUE INDEX financial_profitability_snapshots_pkey ON public.financial_profitability_snapshots USING btree (id);
CREATE UNIQUE INDEX general_ledger_journal_pkey ON public.general_ledger_journal USING btree (id);
CREATE INDEX idx_gl_journal_account ON public.general_ledger_journal USING btree (account_code, entry_date DESC);
CREATE INDEX idx_gl_journal_payment ON public.general_ledger_journal USING btree (payment_id, entry_date DESC);
CREATE INDEX idx_gl_journal_reference ON public.general_ledger_journal USING btree (reference_number);
CREATE INDEX idx_gl_journal_tenant ON public.general_ledger_journal USING btree (tenant_id, entry_date DESC);
CREATE UNIQUE INDEX health_education_articles_pkey ON public.health_education_articles USING btree (id);
CREATE INDEX idx_health_articles_cat ON public.health_education_articles USING btree (category, is_published);
CREATE INDEX idx_insurance_tenant ON public.insurance_providers USING btree (tenant_id);
CREATE UNIQUE INDEX insurance_providers_pkey ON public.insurance_providers USING btree (id);
CREATE UNIQUE INDEX inventory_velocity_metrics_pkey ON public.inventory_velocity_metrics USING btree (id);
CREATE UNIQUE INDEX invoice_sequences_pkey ON public.invoice_sequences USING btree (fiscal_year);
CREATE INDEX idx_ip_quarantine_ip ON public.ip_security_quarantine USING btree (ip_address, is_quarantined);
CREATE UNIQUE INDEX ip_security_quarantine_ip_address_key ON public.ip_security_quarantine USING btree (ip_address);
CREATE UNIQUE INDEX ip_security_quarantine_pkey ON public.ip_security_quarantine USING btree (id);
CREATE INDEX idx_med_atc_code ON public.master_medicines_v2 USING btree (atc_classification_code);
CREATE INDEX idx_med_brand_name ON public.master_medicines_v2 USING btree (brand_name);
CREATE INDEX idx_med_dosage_form ON public.master_medicines_v2 USING btree (dosage_form);
CREATE INDEX idx_med_highlights ON public.master_medicines_v2 USING gin (highlights);
CREATE INDEX idx_med_inn_name ON public.master_medicines_v2 USING btree (generic_inn_name);
CREATE INDEX idx_med_lifecycle ON public.master_medicines_v2 USING btree (status);
CREATE INDEX idx_med_rx_status ON public.master_medicines_v2 USING btree (prescription_status);
CREATE INDEX idx_med_storage ON public.master_medicines_v2 USING btree (storage_temperature);
CREATE UNIQUE INDEX master_medicines_v2_nda_registration_number_key ON public.master_medicines_v2 USING btree (nda_registration_number);
CREATE UNIQUE INDEX master_medicines_v2_pkey ON public.master_medicines_v2 USING btree (id);
CREATE INDEX idx_medicine_knowledge_class ON public.medicine_knowledge_entries USING btree (therapeutic_class);
CREATE INDEX idx_medicine_knowledge_generic ON public.medicine_knowledge_entries USING btree (generic_name);
CREATE UNIQUE INDEX medicine_knowledge_entries_pkey ON public.medicine_knowledge_entries USING btree (id);
CREATE INDEX idx_ret_batch ON public.medicine_returns USING btree (batch_number);
CREATE INDEX idx_ret_disposition ON public.medicine_returns USING btree (disposition);
CREATE INDEX idx_ret_drug ON public.medicine_returns USING btree (drug_id);
CREATE INDEX idx_ret_reason ON public.medicine_returns USING btree (reason);
CREATE INDEX idx_ret_ref ON public.medicine_returns USING btree (return_reference_number);
CREATE INDEX idx_ret_status ON public.medicine_returns USING btree (status);
CREATE INDEX idx_ret_supplier ON public.medicine_returns USING btree (supplier_name);
CREATE INDEX idx_ret_type ON public.medicine_returns USING btree (return_type);
CREATE UNIQUE INDEX medicine_returns_pkey ON public.medicine_returns USING btree (id);
CREATE UNIQUE INDEX medicine_returns_return_reference_number_key ON public.medicine_returns USING btree (return_reference_number);
CREATE UNIQUE INDEX mfa_factors_pkey ON public.mfa_factors USING btree (id);
CREATE UNIQUE INDEX idx_mv_daily_sales_pk ON public.mv_daily_pharmacy_sales_summary USING btree (tenant_id, sales_day);
CREATE UNIQUE INDEX idx_mv_stock_health_pk ON public.mv_drug_stock_health_summary USING btree (tenant_id);
CREATE INDEX idx_nda_compliance_tenant ON public.nda_compliance_checks USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX nda_compliance_checks_pkey ON public.nda_compliance_checks USING btree (id);
CREATE UNIQUE INDEX nda_registered_pharmacies_license_no_key ON public.nda_registered_pharmacies USING btree (license_no);
CREATE UNIQUE INDEX nda_registered_pharmacies_pkey ON public.nda_registered_pharmacies USING btree (id);
CREATE INDEX idx_notifications_category ON public.notification_inbox_items USING btree (category);
CREATE INDEX idx_notifications_recipient ON public.notification_inbox_items USING btree (recipient_phone, recipient_id, is_read);
CREATE INDEX idx_notifications_tenant_staff ON public.notification_inbox_items USING btree (tenant_id, recipient_type, is_read);
CREATE UNIQUE INDEX notification_inbox_items_pkey ON public.notification_inbox_items USING btree (id);
CREATE UNIQUE INDEX notifications_pkey ON public.notifications USING btree (id);
CREATE UNIQUE INDEX p2p_goods_received_items_pkey ON public.p2p_goods_received_items USING btree (id);
CREATE INDEX idx_p2p_grn_po ON public.p2p_goods_received_notes USING btree (purchase_order_id);
CREATE UNIQUE INDEX p2p_goods_received_notes_grn_number_key ON public.p2p_goods_received_notes USING btree (grn_number);
CREATE UNIQUE INDEX p2p_goods_received_notes_pkey ON public.p2p_goods_received_notes USING btree (id);
CREATE INDEX idx_p2p_match_inv ON public.p2p_invoice_matching_records USING btree (invoice_id);
CREATE UNIQUE INDEX p2p_invoice_matching_records_match_reference_key ON public.p2p_invoice_matching_records USING btree (match_reference);
CREATE UNIQUE INDEX p2p_invoice_matching_records_pkey ON public.p2p_invoice_matching_records USING btree (id);
CREATE INDEX idx_p2p_dispute_session ON public.p2p_match_disputes USING btree (match_session_id);
CREATE INDEX idx_p2p_dispute_tenant ON public.p2p_match_disputes USING btree (tenant_id, status);
CREATE UNIQUE INDEX p2p_match_disputes_dispute_reference_key ON public.p2p_match_disputes USING btree (dispute_reference);
CREATE UNIQUE INDEX p2p_match_disputes_pkey ON public.p2p_match_disputes USING btree (id);
CREATE UNIQUE INDEX p2p_matching_tolerance_config_pkey ON public.p2p_matching_tolerance_config USING btree (id);
CREATE UNIQUE INDEX p2p_matching_tolerance_config_tenant_id_key ON public.p2p_matching_tolerance_config USING btree (tenant_id);
CREATE INDEX idx_p2p_pay_inv ON public.p2p_payment_vouchers USING btree (invoice_id);
CREATE UNIQUE INDEX p2p_payment_vouchers_pkey ON public.p2p_payment_vouchers USING btree (id);
CREATE UNIQUE INDEX p2p_payment_vouchers_voucher_number_key ON public.p2p_payment_vouchers USING btree (voucher_number);
CREATE UNIQUE INDEX p2p_purchase_order_items_pkey ON public.p2p_purchase_order_items USING btree (id);
CREATE INDEX idx_p2p_po_tenant ON public.p2p_purchase_orders USING btree (tenant_id, status);
CREATE UNIQUE INDEX p2p_purchase_orders_pkey ON public.p2p_purchase_orders USING btree (id);
CREATE UNIQUE INDEX p2p_purchase_orders_po_number_key ON public.p2p_purchase_orders USING btree (po_number);
CREATE UNIQUE INDEX p2p_purchase_requisition_items_pkey ON public.p2p_purchase_requisition_items USING btree (id);
CREATE INDEX idx_p2p_pr_tenant ON public.p2p_purchase_requisitions USING btree (tenant_id, status);
CREATE UNIQUE INDEX p2p_purchase_requisitions_pkey ON public.p2p_purchase_requisitions USING btree (id);
CREATE UNIQUE INDEX p2p_purchase_requisitions_pr_number_key ON public.p2p_purchase_requisitions USING btree (pr_number);
CREATE INDEX idx_p2p_qc_grn ON public.p2p_quality_inspections USING btree (grn_id);
CREATE UNIQUE INDEX p2p_quality_inspections_pkey ON public.p2p_quality_inspections USING btree (id);
CREATE UNIQUE INDEX p2p_quality_inspections_qc_number_key ON public.p2p_quality_inspections USING btree (qc_number);
CREATE INDEX idx_p2p_inv_line_items ON public.p2p_supplier_invoice_line_items USING btree (invoice_id);
CREATE UNIQUE INDEX p2p_supplier_invoice_line_items_pkey ON public.p2p_supplier_invoice_line_items USING btree (id);
CREATE INDEX idx_p2p_inv_po ON public.p2p_supplier_invoices USING btree (purchase_order_id);
CREATE UNIQUE INDEX p2p_supplier_invoices_pkey ON public.p2p_supplier_invoices USING btree (id);
CREATE INDEX idx_p2p_match_line_session ON public.p2p_three_way_match_line_details USING btree (match_session_id);
CREATE UNIQUE INDEX p2p_three_way_match_line_details_pkey ON public.p2p_three_way_match_line_details USING btree (id);
CREATE INDEX idx_p2p_match_session_inv ON public.p2p_three_way_match_sessions USING btree (invoice_id);
CREATE INDEX idx_p2p_match_session_po ON public.p2p_three_way_match_sessions USING btree (purchase_order_id);
CREATE UNIQUE INDEX p2p_three_way_match_sessions_match_session_reference_key ON public.p2p_three_way_match_sessions USING btree (match_session_reference);
CREATE UNIQUE INDEX p2p_three_way_match_sessions_pkey ON public.p2p_three_way_match_sessions USING btree (id);
CREATE INDEX idx_rx_partial_dispense ON public.partial_dispensing_events USING btree (prescription_id);
CREATE UNIQUE INDEX partial_dispensing_events_pkey ON public.partial_dispensing_events USING btree (id);
CREATE UNIQUE INDEX password_security_policies_pkey ON public.password_security_policies USING btree (id);
CREATE UNIQUE INDEX patient_accounts_email_key ON public.patient_accounts USING btree (email);
CREATE UNIQUE INDEX patient_accounts_patient_id_key ON public.patient_accounts USING btree (patient_id);
CREATE UNIQUE INDEX patient_accounts_phone_key ON public.patient_accounts USING btree (phone);
CREATE UNIQUE INDEX patient_accounts_pkey ON public.patient_accounts USING btree (subject);
CREATE INDEX idx_ai_conv_patient ON public.patient_ai_conversations USING btree (patient_id, created_at DESC);
CREATE UNIQUE INDEX patient_ai_conversations_pkey ON public.patient_ai_conversations USING btree (id);
CREATE INDEX idx_ai_messages_conv ON public.patient_ai_messages USING btree (conversation_id, created_at);
CREATE UNIQUE INDEX patient_ai_messages_pkey ON public.patient_ai_messages USING btree (id);
CREATE UNIQUE INDEX patient_allergies_pkey ON public.patient_allergies USING btree (id);
CREATE UNIQUE INDEX patient_commands_pkey ON public.patient_commands USING btree (patient_id, request_id);
CREATE INDEX idx_patient_consents_patient ON public.patient_consents USING btree (patient_id, consent_category);
CREATE UNIQUE INDEX patient_consents_pkey ON public.patient_consents USING btree (id);
CREATE UNIQUE INDEX uq_patient_consent_category ON public.patient_consents USING btree (patient_id, consent_category);
CREATE UNIQUE INDEX patient_inbox_event_key_key ON public.patient_inbox USING btree (event_key);
CREATE UNIQUE INDEX patient_inbox_pkey ON public.patient_inbox USING btree (id);
CREATE INDEX patient_inbox_recipient ON public.patient_inbox USING btree (patient_id, created_at);
CREATE INDEX idx_patient_med_prof_patient ON public.patient_medication_profiles USING btree (patient_id);
CREATE INDEX idx_patient_med_prof_tenant ON public.patient_medication_profiles USING btree (tenant_id);
CREATE UNIQUE INDEX patient_medication_profiles_patient_id_key ON public.patient_medication_profiles USING btree (patient_id);
CREATE UNIQUE INDEX patient_medication_profiles_pkey ON public.patient_medication_profiles USING btree (id);
CREATE INDEX idx_patient_orders_otp ON public.patient_online_orders USING btree (delivery_otp);
CREATE INDEX idx_patient_orders_status ON public.patient_online_orders USING btree (order_status);
CREATE INDEX idx_patient_orders_tenant ON public.patient_online_orders USING btree (tenant_id);
CREATE UNIQUE INDEX patient_online_orders_order_number_key ON public.patient_online_orders USING btree (order_number);
CREATE UNIQUE INDEX patient_online_orders_pkey ON public.patient_online_orders USING btree (id);
CREATE INDEX idx_patient_order_items_order ON public.patient_order_items USING btree (order_id);
CREATE UNIQUE INDEX patient_order_items_pkey ON public.patient_order_items USING btree (id);
CREATE INDEX idx_patient_orders_patient ON public.patient_orders USING btree (patient_id, created_at DESC);
CREATE INDEX idx_patient_orders_pharmacy ON public.patient_orders USING btree (pharmacy_id, fulfillment_status);
CREATE UNIQUE INDEX patient_orders_order_number_key ON public.patient_orders USING btree (order_number);
CREATE UNIQUE INDEX patient_orders_pkey ON public.patient_orders USING btree (id);
CREATE UNIQUE INDEX patient_orders_portal_sale_id_key ON public.patient_orders USING btree (portal_sale_id);
CREATE INDEX idx_patient_phi_access_patient ON public.patient_phi_access_logs USING btree (patient_id, accessed_at DESC);
CREATE UNIQUE INDEX patient_phi_access_logs_access_code_key ON public.patient_phi_access_logs USING btree (access_code);
CREATE UNIQUE INDEX patient_phi_access_logs_pkey ON public.patient_phi_access_logs USING btree (id);
CREATE UNIQUE INDEX patient_portal_events_pkey ON public.patient_portal_events USING btree (id);
CREATE UNIQUE INDEX patient_portal_settings_pkey ON public.patient_portal_settings USING btree (tenant_id);
CREATE INDEX idx_patient_rx_patient ON public.patient_prescriptions USING btree (patient_id, created_at DESC);
CREATE INDEX idx_patient_rx_pharmacy ON public.patient_prescriptions USING btree (pharmacy_id, status);
CREATE UNIQUE INDEX patient_prescriptions_pkey ON public.patient_prescriptions USING btree (id);
CREATE UNIQUE INDEX patient_privacy_requests_pkey ON public.patient_privacy_requests USING btree (id);
CREATE UNIQUE INDEX patient_privacy_requests_request_code_key ON public.patient_privacy_requests USING btree (request_code);
CREATE INDEX idx_patient_profiles_auth ON public.patient_profiles USING btree (auth_user_id);
CREATE INDEX idx_patient_profiles_phone ON public.patient_profiles USING btree (phone);
CREATE UNIQUE INDEX patient_profiles_auth_user_id_key ON public.patient_profiles USING btree (auth_user_id);
CREATE UNIQUE INDEX patient_profiles_phone_key ON public.patient_profiles USING btree (phone);
CREATE UNIQUE INDEX patient_profiles_pkey ON public.patient_profiles USING btree (id);
CREATE UNIQUE INDEX patient_recovery_requests_pkey ON public.patient_recovery_requests USING btree (id);
CREATE UNIQUE INDEX patient_recovery_requests_token_hash_key ON public.patient_recovery_requests USING btree (token_hash);
CREATE INDEX idx_refill_eligibility_depletion_date ON public.patient_refill_eligibility_records USING btree (estimated_depletion_date);
CREATE INDEX idx_refill_eligibility_review_status ON public.patient_refill_eligibility_records USING btree (pharmacist_review_status);
CREATE INDEX idx_refill_eligibility_tenant_patient ON public.patient_refill_eligibility_records USING btree (tenant_id, patient_id);
CREATE UNIQUE INDEX patient_refill_eligibility_records_pkey ON public.patient_refill_eligibility_records USING btree (id);
CREATE INDEX patient_rx_queue ON public.patient_rx_submissions USING btree (pharmacy_id, status);
CREATE UNIQUE INDEX patient_rx_submissions_file_id_key ON public.patient_rx_submissions USING btree (file_id);
CREATE UNIQUE INDEX patient_rx_submissions_pkey ON public.patient_rx_submissions USING btree (id);
CREATE UNIQUE INDEX patient_subject_bindings_patient_id_key ON public.patient_subject_bindings USING btree (patient_id);
CREATE UNIQUE INDEX patient_subject_bindings_pkey ON public.patient_subject_bindings USING btree (subject);
CREATE UNIQUE INDEX payment_channels_pkey ON public.payment_channels USING btree (code);
CREATE INDEX idx_recon_log_payment ON public.payment_reconciliation_log USING btree (payment_id, created_at DESC);
CREATE INDEX idx_recon_log_suspicious ON public.payment_reconciliation_log USING btree (is_suspicious, created_at DESC) WHERE (is_suspicious = true);
CREATE UNIQUE INDEX payment_reconciliation_log_pkey ON public.payment_reconciliation_log USING btree (id);
CREATE UNIQUE INDEX payments_pkey ON public.payments USING btree (id);
CREATE UNIQUE INDEX permissions_pkey ON public.permissions USING btree (id);
CREATE INDEX idx_pci_grade ON public.pharmacist_clinical_interventions USING btree (significance_grade);
CREATE INDEX idx_pci_patient ON public.pharmacist_clinical_interventions USING btree (patient_id);
CREATE INDEX idx_pci_reason ON public.pharmacist_clinical_interventions USING btree (reason_category);
CREATE INDEX idx_pci_ref ON public.pharmacist_clinical_interventions USING btree (intervention_reference_no);
CREATE INDEX idx_pci_rx ON public.pharmacist_clinical_interventions USING btree (prescription_id);
CREATE INDEX idx_pci_timestamp ON public.pharmacist_clinical_interventions USING btree ("timestamp" DESC);
CREATE UNIQUE INDEX pharmacist_clinical_interventions_intervention_reference_no_key ON public.pharmacist_clinical_interventions USING btree (intervention_reference_no);
CREATE UNIQUE INDEX pharmacist_clinical_interventions_pkey ON public.pharmacist_clinical_interventions USING btree (id);
CREATE INDEX idx_batch_drug_id ON public.pharmacy_batches USING btree (drug_id);
CREATE INDEX idx_batch_expiry ON public.pharmacy_batches USING btree (expiry_date);
CREATE INDEX idx_batch_grn ON public.pharmacy_batches USING btree (goods_received_note_number);
CREATE INDEX idx_batch_num ON public.pharmacy_batches USING btree (batch_number);
CREATE INDEX idx_batch_po ON public.pharmacy_batches USING btree (purchase_order_number);
CREATE INDEX idx_batch_recall ON public.pharmacy_batches USING btree (recall_status);
CREATE INDEX idx_batch_status ON public.pharmacy_batches USING btree (batch_status);
CREATE INDEX idx_batch_storage ON public.pharmacy_batches USING btree (storage_location);
CREATE UNIQUE INDEX pharmacy_batches_pkey ON public.pharmacy_batches USING btree (id);
CREATE UNIQUE INDEX pharmacy_branches_branch_code_key ON public.pharmacy_branches USING btree (branch_code);
CREATE UNIQUE INDEX pharmacy_branches_pkey ON public.pharmacy_branches USING btree (id);
CREATE UNIQUE INDEX pharmacy_operational_metrics_pkey ON public.pharmacy_operational_metrics USING btree (id);
CREATE INDEX idx_pharmacy_schedules_district_24h ON public.pharmacy_operational_schedules USING btree (district, is_24_hours_emergency, is_temporarily_closed);
CREATE UNIQUE INDEX pharmacy_operational_schedules_pharmacy_id_key ON public.pharmacy_operational_schedules USING btree (pharmacy_id);
CREATE UNIQUE INDEX pharmacy_operational_schedules_pkey ON public.pharmacy_operational_schedules USING btree (id);
CREATE INDEX pharmacy_operations_created ON public.pharmacy_operations USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX pharmacy_operations_pkey ON public.pharmacy_operations USING btree (tenant_id, request_id);
CREATE UNIQUE INDEX pharmacy_queue_categories_pkey ON public.pharmacy_queue_categories USING btree (id);
CREATE INDEX idx_queue_tickets_number ON public.pharmacy_queue_tickets USING btree (ticket_number);
CREATE INDEX idx_queue_tickets_tenant_status ON public.pharmacy_queue_tickets USING btree (tenant_id, queue_date, ticket_status);
CREATE UNIQUE INDEX pharmacy_queue_tickets_pkey ON public.pharmacy_queue_tickets USING btree (id);
CREATE INDEX idx_pharmacy_services_category ON public.pharmacy_services USING btree (service_category, is_enabled);
CREATE INDEX idx_pharmacy_services_lookup ON public.pharmacy_services USING btree (service_code, is_enabled);
CREATE INDEX idx_pharmacy_services_pharmacy ON public.pharmacy_services USING btree (pharmacy_id);
CREATE UNIQUE INDEX pharmacy_services_pkey ON public.pharmacy_services USING btree (id);
CREATE UNIQUE INDEX uq_pharmacy_service ON public.pharmacy_services USING btree (pharmacy_id, service_code);
CREATE INDEX idx_plan_enforcement_tenant ON public.plan_enforcement_events USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX plan_enforcement_events_pkey ON public.plan_enforcement_events USING btree (id);
CREATE UNIQUE INDEX pos_cash_sessions_id_tenant_id_key ON public.pos_cash_sessions USING btree (id, tenant_id);
CREATE UNIQUE INDEX pos_cash_sessions_pkey ON public.pos_cash_sessions USING btree (id);
CREATE UNIQUE INDEX pos_one_open_drawer ON public.pos_cash_sessions USING btree (tenant_id, actor_id) WHERE (closed_at IS NULL);
CREATE INDEX pos_finance_period ON public.pos_financial_entries USING btree (tenant_id, created_at);
CREATE INDEX pos_finance_session ON public.pos_financial_entries USING btree (session_id);
CREATE UNIQUE INDEX pos_financial_entries_pkey ON public.pos_financial_entries USING btree (id);
CREATE UNIQUE INDEX pos_financial_entries_tenant_id_operation_id_key ON public.pos_financial_entries USING btree (tenant_id, operation_id);
CREATE UNIQUE INDEX pos_patient_credit_accounts_pkey ON public.pos_patient_credit_accounts USING btree (id);
CREATE UNIQUE INDEX pos_payment_intents_id_tenant_id_key ON public.pos_payment_intents USING btree (id, tenant_id);
CREATE UNIQUE INDEX pos_payment_intents_pkey ON public.pos_payment_intents USING btree (id);
CREATE UNIQUE INDEX pos_payment_intents_provider_reference_key ON public.pos_payment_intents USING btree (provider_reference);
CREATE UNIQUE INDEX pos_payment_intents_provider_transaction_id_key ON public.pos_payment_intents USING btree (provider_transaction_id);
CREATE UNIQUE INDEX pos_provider_events_event_key_key ON public.pos_provider_events USING btree (event_key);
CREATE UNIQUE INDEX pos_provider_events_pkey ON public.pos_provider_events USING btree (id);
CREATE UNIQUE INDEX pos_refunds_id_tenant_id_key ON public.pos_refunds USING btree (id, tenant_id);
CREATE UNIQUE INDEX pos_refunds_intent_id_key ON public.pos_refunds USING btree (intent_id);
CREATE UNIQUE INDEX pos_refunds_pkey ON public.pos_refunds USING btree (id);
CREATE UNIQUE INDEX pos_refunds_provider_refund_id_key ON public.pos_refunds USING btree (provider_refund_id);
CREATE UNIQUE INDEX pos_refunds_sale_id_key ON public.pos_refunds USING btree (sale_id);
CREATE INDEX idx_pos_items_drug ON public.pos_sales_transaction_items USING btree (drug_id, batch_number);
CREATE INDEX idx_pos_items_tx ON public.pos_sales_transaction_items USING btree (transaction_id);
CREATE UNIQUE INDEX pos_sales_transaction_items_pkey ON public.pos_sales_transaction_items USING btree (id);
CREATE INDEX idx_pos_tx_patient ON public.pos_sales_transactions USING btree (patient_id);
CREATE INDEX idx_pos_tx_receipt ON public.pos_sales_transactions USING btree (receipt_no);
CREATE INDEX idx_pos_tx_status ON public.pos_sales_transactions USING btree (status);
CREATE INDEX idx_pos_tx_tenant ON public.pos_sales_transactions USING btree (tenant_id, created_at DESC);
CREATE UNIQUE INDEX pos_sales_transactions_pkey ON public.pos_sales_transactions USING btree (id);
CREATE UNIQUE INDEX pos_sales_transactions_receipt_no_key ON public.pos_sales_transactions USING btree (receipt_no);
CREATE INDEX idx_pos_items_transaction ON public.pos_transaction_items USING btree (transaction_id);
CREATE UNIQUE INDEX pos_transaction_items_pkey ON public.pos_transaction_items USING btree (id);
CREATE INDEX idx_pos_payment_method ON public.pos_transactions USING btree (tenant_id, payment_method);
CREATE UNIQUE INDEX idx_pos_receipt_per_tenant ON public.pos_transactions USING btree (tenant_id, receipt_no);
CREATE INDEX idx_pos_tenant_created ON public.pos_transactions USING btree (tenant_id, created_at DESC);
CREATE INDEX idx_pos_transactions_tenant_date ON public.pos_transactions USING btree (tenant_id, created_at DESC);
CREATE INDEX idx_pos_transactions_tenant_payment_method ON public.pos_transactions USING btree (tenant_id, payment_method, created_at DESC);
CREATE INDEX idx_pos_transactions_tenant_receipt ON public.pos_transactions USING btree (tenant_id, receipt_no);
CREATE UNIQUE INDEX pos_operation_once ON public.pos_transactions USING btree (tenant_id, operation_id) WHERE (operation_id IS NOT NULL);
CREATE UNIQUE INDEX pos_transactions_id_tenant ON public.pos_transactions USING btree (id, tenant_id);
CREATE UNIQUE INDEX pos_transactions_pkey ON public.pos_transactions USING btree (id);
CREATE UNIQUE INDEX prescription_ai_decision_audits_pkey ON public.prescription_ai_decision_audits USING btree (id);
CREATE INDEX idx_rx_amendments ON public.prescription_amendments USING btree (prescription_id);
CREATE UNIQUE INDEX prescription_amendments_pkey ON public.prescription_amendments USING btree (id);
CREATE INDEX idx_prescription_items_drug ON public.prescription_items USING btree (drug_id);
CREATE INDEX idx_prescription_items_prescription ON public.prescription_items USING btree (prescription_id);
CREATE UNIQUE INDEX prescription_items_pkey ON public.prescription_items USING btree (id);
CREATE UNIQUE INDEX prescription_items_v2_pkey ON public.prescription_items_v2 USING btree (id);
CREATE INDEX idx_prescription_substitutions_patient ON public.prescription_substitutions USING btree (patient_id);
CREATE INDEX idx_prescription_substitutions_rx ON public.prescription_substitutions USING btree (prescription_id);
CREATE INDEX idx_prescription_substitutions_status ON public.prescription_substitutions USING btree (status, created_at DESC);
CREATE UNIQUE INDEX prescription_substitutions_pkey ON public.prescription_substitutions USING btree (id);
CREATE UNIQUE INDEX prescription_substitutions_substitution_code_key ON public.prescription_substitutions USING btree (substitution_code);
CREATE INDEX idx_prescriptions_date ON public.prescriptions USING btree (tenant_id, date DESC);
CREATE INDEX idx_prescriptions_patient_name ON public.prescriptions USING btree (tenant_id, patient_name);
CREATE UNIQUE INDEX idx_prescriptions_rx_number ON public.prescriptions USING btree (tenant_id, rx_number);
CREATE INDEX idx_prescriptions_tenant_patient_name ON public.prescriptions USING btree (tenant_id, patient_name, created_at DESC);
CREATE INDEX idx_prescriptions_tenant_rx_number ON public.prescriptions USING btree (tenant_id, rx_number);
CREATE INDEX idx_prescriptions_tenant_status ON public.prescriptions USING btree (tenant_id, status);
CREATE INDEX idx_prescriptions_tenant_status_created ON public.prescriptions USING btree (tenant_id, status, created_at DESC);
CREATE UNIQUE INDEX prescriptions_id_tenant ON public.prescriptions USING btree (id, tenant_id);
CREATE UNIQUE INDEX prescriptions_pkey ON public.prescriptions USING btree (id);
CREATE INDEX idx_rx_lifecycle_number ON public.prescriptions_v2 USING btree (rx_number);
CREATE INDEX idx_rx_lifecycle_patient ON public.prescriptions_v2 USING btree (patient_name);
CREATE INDEX idx_rx_lifecycle_status ON public.prescriptions_v2 USING btree (status);
CREATE UNIQUE INDEX prescriptions_v2_pkey ON public.prescriptions_v2 USING btree (id);
CREATE UNIQUE INDEX prescriptions_v2_rx_number_key ON public.prescriptions_v2 USING btree (rx_number);
CREATE INDEX idx_po_items_order ON public.purchase_order_items USING btree (purchase_order_id);
CREATE UNIQUE INDEX purchase_order_items_pkey ON public.purchase_order_items USING btree (id);
CREATE UNIQUE INDEX idx_po_number_per_tenant ON public.purchase_orders USING btree (tenant_id, po_number);
CREATE INDEX idx_po_tenant_status ON public.purchase_orders USING btree (tenant_id, status);
CREATE UNIQUE INDEX purchase_orders_id_tenant ON public.purchase_orders USING btree (id, tenant_id);
CREATE UNIQUE INDEX purchase_orders_pkey ON public.purchase_orders USING btree (id);
CREATE INDEX idx_rec_holdings_inc ON public.recall_branch_holdings USING btree (recall_incident_id);
CREATE UNIQUE INDEX recall_branch_holdings_pkey ON public.recall_branch_holdings USING btree (id);
CREATE INDEX idx_rec_disp_inc ON public.recall_dispensing_audit USING btree (recall_incident_id);
CREATE INDEX idx_rec_disp_patient ON public.recall_dispensing_audit USING btree (patient_id);
CREATE UNIQUE INDEX recall_dispensing_audit_pkey ON public.recall_dispensing_audit USING btree (id);
CREATE INDEX idx_rec_batch ON public.recall_incidents USING btree (target_batch_number);
CREATE INDEX idx_rec_case ON public.recall_incidents USING btree (recall_case_number);
CREATE INDEX idx_rec_status ON public.recall_incidents USING btree (status);
CREATE UNIQUE INDEX recall_incidents_pkey ON public.recall_incidents USING btree (id);
CREATE UNIQUE INDEX recall_incidents_recall_case_number_key ON public.recall_incidents USING btree (recall_case_number);
CREATE UNIQUE INDEX role_permissions_pkey ON public.role_permissions USING btree (role_id, permission_id);
CREATE UNIQUE INDEX roles_pkey ON public.roles USING btree (id);
CREATE UNIQUE INDEX scanned_barcode_events_pkey ON public.scanned_barcode_events USING btree (id);
CREATE INDEX idx_security_threat_events_severity ON public.security_threat_events USING btree (severity, created_at DESC);
CREATE UNIQUE INDEX security_threat_events_event_code_key ON public.security_threat_events USING btree (event_code);
CREATE UNIQUE INDEX security_threat_events_pkey ON public.security_threat_events USING btree (id);
CREATE UNIQUE INDEX sessions_pkey ON public.sessions USING btree (id);
CREATE UNIQUE INDEX sessions_token_hash_key ON public.sessions USING btree (token_hash);
CREATE INDEX idx_adj_batch ON public.stock_adjustments USING btree (batch_number);
CREATE INDEX idx_adj_drug ON public.stock_adjustments USING btree (drug_id);
CREATE INDEX idx_adj_reason ON public.stock_adjustments USING btree (reason);
CREATE INDEX idx_adj_status ON public.stock_adjustments USING btree (status);
CREATE INDEX idx_adj_stocktake ON public.stock_adjustments USING btree (stocktake_session_id);
CREATE UNIQUE INDEX stock_adjustments_adjustment_number_key ON public.stock_adjustments USING btree (adjustment_number);
CREATE UNIQUE INDEX stock_adjustments_pkey ON public.stock_adjustments USING btree (id);
CREATE UNIQUE INDEX stock_locations_id_tenant_id_key ON public.stock_locations USING btree (id, tenant_id);
CREATE UNIQUE INDEX stock_locations_pkey ON public.stock_locations USING btree (id);
CREATE UNIQUE INDEX stock_locations_tenant_id_name_key ON public.stock_locations USING btree (tenant_id, name);
CREATE INDEX stock_lot_movements_operation ON public.stock_lot_movements USING btree (tenant_id, operation_id);
CREATE UNIQUE INDEX stock_lot_movements_pkey ON public.stock_lot_movements USING btree (id);
CREATE INDEX stock_lots_fefo ON public.stock_lots USING btree (tenant_id, drug_id, expiry_date, id) WHERE ((state = 'available'::text) AND (quantity > 0));
CREATE UNIQUE INDEX stock_lots_id_tenant_id_key ON public.stock_lots USING btree (id, tenant_id);
CREATE UNIQUE INDEX stock_lots_pkey ON public.stock_lots USING btree (id);
CREATE UNIQUE INDEX stock_lots_tenant_id_drug_id_batch_number_location_id_key ON public.stock_lots USING btree (tenant_id, drug_id, batch_number, location_id);
CREATE INDEX idx_stock_movements_created ON public.stock_movements USING btree (tenant_id, created_at DESC);
CREATE INDEX idx_stock_movements_drug_id ON public.stock_movements USING btree (drug_id);
CREATE INDEX idx_stock_movements_tenant_id ON public.stock_movements USING btree (tenant_id);
CREATE UNIQUE INDEX stock_movements_pkey ON public.stock_movements USING btree (id);
CREATE UNIQUE INDEX stock_receipt_lines_pkey ON public.stock_receipt_lines USING btree (id);
CREATE UNIQUE INDEX stock_receipts_pkey ON public.stock_receipts USING btree (id);
CREATE UNIQUE INDEX stock_receipts_tenant_id_supplier_id_reference_key ON public.stock_receipts USING btree (tenant_id, supplier_id, reference);
CREATE INDEX idx_stock_res_patient ON public.stock_reservations USING btree (patient_phone, status);
CREATE INDEX idx_stock_res_status ON public.stock_reservations USING btree (status, hold_expires_at);
CREATE UNIQUE INDEX stock_reservations_pkey ON public.stock_reservations USING btree (id);
CREATE UNIQUE INDEX stock_suppliers_id_tenant_id_key ON public.stock_suppliers USING btree (id, tenant_id);
CREATE UNIQUE INDEX stock_suppliers_pkey ON public.stock_suppliers USING btree (id);
CREATE UNIQUE INDEX stock_suppliers_tenant_id_reference_key ON public.stock_suppliers USING btree (tenant_id, reference);
CREATE UNIQUE INDEX stock_transfer_audit_logs_pkey ON public.stock_transfer_audit_logs USING btree (id);
CREATE UNIQUE INDEX stock_transfer_items_pkey ON public.stock_transfer_items USING btree (id);
CREATE INDEX idx_stock_transfers_dest ON public.stock_transfer_requests USING btree (destination_branch_id);
CREATE INDEX idx_stock_transfers_source ON public.stock_transfer_requests USING btree (source_branch_id);
CREATE INDEX idx_stock_transfers_status ON public.stock_transfer_requests USING btree (status, requested_at DESC);
CREATE UNIQUE INDEX stock_transfer_requests_pkey ON public.stock_transfer_requests USING btree (id);
CREATE UNIQUE INDEX stock_transfer_requests_transfer_number_key ON public.stock_transfer_requests USING btree (transfer_number);
CREATE INDEX idx_stock_forecast_risk ON public.stock_velocity_forecasts USING btree (tenant_id, forecast_risk_level);
CREATE UNIQUE INDEX stock_velocity_forecasts_pkey ON public.stock_velocity_forecasts USING btree (id);
CREATE INDEX idx_stock_wait_drug ON public.stock_waitlists USING btree (pharmacy_id, drug_id, status);
CREATE UNIQUE INDEX stock_waitlists_pkey ON public.stock_waitlists USING btree (id);
CREATE INDEX idx_stk_items_session ON public.stocktake_count_items USING btree (stocktake_session_id);
CREATE UNIQUE INDEX stocktake_count_items_pkey ON public.stocktake_count_items USING btree (id);
CREATE INDEX idx_stk_scope ON public.stocktake_sessions USING btree (scope_type);
CREATE INDEX idx_stk_status ON public.stocktake_sessions USING btree (status);
CREATE UNIQUE INDEX stocktake_sessions_pkey ON public.stocktake_sessions USING btree (id);
CREATE UNIQUE INDEX stocktake_sessions_stocktake_number_key ON public.stocktake_sessions USING btree (stocktake_number);
CREATE INDEX idx_storage_bins_fullcode ON public.storage_shelves_and_bins USING btree (full_bin_code);
CREATE UNIQUE INDEX storage_shelves_and_bins_full_bin_code_key ON public.storage_shelves_and_bins USING btree (full_bin_code);
CREATE UNIQUE INDEX storage_shelves_and_bins_pkey ON public.storage_shelves_and_bins USING btree (id);
CREATE INDEX idx_sub_payments_channel ON public.subscription_payments USING btree (payment_channel, paid_at DESC);
CREATE INDEX idx_sub_payments_invoice ON public.subscription_payments USING btree (invoice_number);
CREATE INDEX idx_sub_payments_period ON public.subscription_payments USING btree (period_start, period_end, tenant_id);
CREATE INDEX idx_sub_payments_status ON public.subscription_payments USING btree (payment_status, paid_at DESC);
CREATE INDEX idx_sub_payments_tenant ON public.subscription_payments USING btree (tenant_id, paid_at DESC);
CREATE UNIQUE INDEX subscription_payments_fiscal_receipt_number_key ON public.subscription_payments USING btree (fiscal_receipt_number);
CREATE UNIQUE INDEX subscription_payments_invoice_number_key ON public.subscription_payments USING btree (invoice_number);
CREATE UNIQUE INDEX subscription_payments_pkey ON public.subscription_payments USING btree (id);
CREATE UNIQUE INDEX suppliers_pkey ON public.suppliers USING btree (id);
CREATE INDEX idx_system_notifications_recipient ON public.system_notifications USING btree (recipient_user_id, is_read);
CREATE INDEX idx_system_notifications_tenant ON public.system_notifications USING btree (tenant_id, is_read, created_at DESC);
CREATE UNIQUE INDEX system_notifications_pkey ON public.system_notifications USING btree (id);
CREATE INDEX idx_teleconsult_patient ON public.teleconsultations USING btree (patient_id, scheduled_at DESC);
CREATE INDEX idx_teleconsult_status ON public.teleconsultations USING btree (pharmacy_id, status);
CREATE UNIQUE INDEX teleconsultations_pkey ON public.teleconsultations USING btree (id);
CREATE UNIQUE INDEX tenant_branches_pkey ON public.tenant_branches USING btree (id);
CREATE INDEX idx_tenant_capacity_tenant ON public.tenant_capacity_snapshots USING btree (tenant_id, recorded_at DESC);
CREATE UNIQUE INDEX tenant_capacity_snapshots_pkey ON public.tenant_capacity_snapshots USING btree (id);
CREATE INDEX idx_tenants_billing_status ON public.tenants USING btree (billing_status);
CREATE INDEX idx_tenants_slug ON public.tenants USING btree (slug);
CREATE UNIQUE INDEX tenants_pkey ON public.tenants USING btree (id);
CREATE UNIQUE INDEX tenants_slug_key ON public.tenants USING btree (slug);
CREATE INDEX idx_user_active_sessions_user ON public.user_active_sessions USING btree (user_id, is_revoked);
CREATE UNIQUE INDEX user_active_sessions_pkey ON public.user_active_sessions USING btree (id);
CREATE UNIQUE INDEX user_active_sessions_session_token_hash_key ON public.user_active_sessions USING btree (session_token_hash);
CREATE UNIQUE INDEX uq_user_mfa_user_id ON public.user_mfa_settings USING btree (user_id);
CREATE UNIQUE INDEX user_mfa_settings_pkey ON public.user_mfa_settings USING btree (id);
CREATE UNIQUE INDEX user_password_history_pkey ON public.user_password_history USING btree (id);
CREATE UNIQUE INDEX user_roles_pkey ON public.user_roles USING btree (user_id, role_id, tenant_id);
CREATE INDEX idx_users_email ON public.users USING btree (email);
CREATE INDEX idx_users_engineer_id ON public.users USING btree (engineer_id);
CREATE INDEX idx_users_rank_role ON public.users USING btree (rank_role);
CREATE INDEX idx_users_role ON public.users USING btree (rank_role);
CREATE INDEX idx_users_tenant ON public.users USING btree (tenant_id);
CREATE INDEX idx_users_tenant_id ON public.users USING btree (tenant_id);
CREATE UNIQUE INDEX users_pkey ON public.users USING btree (id);
```

## Policies

```json
[
  {
    "tablename": "adherence_logs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('adherence_logs'::text))",
    "with_check": null
  },
  {
    "tablename": "adherence_logs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('adherence_logs'::text))"
  },
  {
    "tablename": "adherence_logs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "adherence_logs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('adherence_logs'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('adherence_logs'::text))"
  },
  {
    "tablename": "adherence_schedules",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('adherence_schedules'::text))",
    "with_check": null
  },
  {
    "tablename": "adherence_schedules",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('adherence_schedules'::text))"
  },
  {
    "tablename": "adherence_schedules",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "adherence_schedules",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('adherence_schedules'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('adherence_schedules'::text))"
  },
  {
    "tablename": "admin_pharmacy_messages",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('admin_pharmacy_messages'::text))",
    "with_check": null
  },
  {
    "tablename": "admin_pharmacy_messages",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('admin_pharmacy_messages'::text))"
  },
  {
    "tablename": "admin_pharmacy_messages",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "admin_pharmacy_messages",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('admin_pharmacy_messages'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('admin_pharmacy_messages'::text))"
  },
  {
    "tablename": "adr_reports",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('adr_reports'::text))",
    "with_check": null
  },
  {
    "tablename": "adr_reports",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('adr_reports'::text))"
  },
  {
    "tablename": "adr_reports",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "adr_reports",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('adr_reports'::text))",
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('adr_reports'::text))"
  },
  {
    "tablename": "assistive_ocr_prescriptions",
    "policyname": "phase4_clinical_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "assistive_ocr_prescriptions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('assistive_ocr_prescriptions'::text))",
    "with_check": null
  },
  {
    "tablename": "assistive_ocr_prescriptions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('assistive_ocr_prescriptions'::text))"
  },
  {
    "tablename": "assistive_ocr_prescriptions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "assistive_ocr_prescriptions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('assistive_ocr_prescriptions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('assistive_ocr_prescriptions'::text))"
  },
  {
    "tablename": "audit_logs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('audit_logs'::text))",
    "with_check": null
  },
  {
    "tablename": "audit_logs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('audit_logs'::text))"
  },
  {
    "tablename": "audit_logs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "audit_logs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('audit_logs'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('audit_logs'::text))"
  },
  {
    "tablename": "backup_dr_policies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('backup_dr_policies'::text))",
    "with_check": null
  },
  {
    "tablename": "backup_dr_policies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('backup_dr_policies'::text))"
  },
  {
    "tablename": "backup_dr_policies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "backup_dr_policies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('backup_dr_policies'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('backup_dr_policies'::text))"
  },
  {
    "tablename": "backup_snapshots",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('backup_snapshots'::text))",
    "with_check": null
  },
  {
    "tablename": "backup_snapshots",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('backup_snapshots'::text))"
  },
  {
    "tablename": "backup_snapshots",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "backup_snapshots",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('backup_snapshots'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('backup_snapshots'::text))"
  },
  {
    "tablename": "batch_audit_trail",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_audit_trail'::text))",
    "with_check": null
  },
  {
    "tablename": "batch_audit_trail",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_audit_trail'::text))"
  },
  {
    "tablename": "batch_audit_trail",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "batch_audit_trail",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_audit_trail'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_audit_trail'::text))"
  },
  {
    "tablename": "batch_bin_allocations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_bin_allocations'::text))",
    "with_check": null
  },
  {
    "tablename": "batch_bin_allocations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_bin_allocations'::text))"
  },
  {
    "tablename": "batch_bin_allocations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "batch_bin_allocations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_bin_allocations'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_bin_allocations'::text))"
  },
  {
    "tablename": "batch_recall_patient_ledger",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_recall_patient_ledger'::text))",
    "with_check": null
  },
  {
    "tablename": "batch_recall_patient_ledger",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_recall_patient_ledger'::text))"
  },
  {
    "tablename": "batch_recall_patient_ledger",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "batch_recall_patient_ledger",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('batch_recall_patient_ledger'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('batch_recall_patient_ledger'::text))"
  },
  {
    "tablename": "branch_storage_locations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('branch_storage_locations'::text))",
    "with_check": null
  },
  {
    "tablename": "branch_storage_locations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('branch_storage_locations'::text))"
  },
  {
    "tablename": "branch_storage_locations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "branch_storage_locations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('branch_storage_locations'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('branch_storage_locations'::text))"
  },
  {
    "tablename": "capacity_alerts",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('capacity_alerts'::text))",
    "with_check": null
  },
  {
    "tablename": "capacity_alerts",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('capacity_alerts'::text))"
  },
  {
    "tablename": "capacity_alerts",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "capacity_alerts",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('capacity_alerts'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('capacity_alerts'::text))"
  },
  {
    "tablename": "certified_pharmacies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('certified_pharmacies'::text))",
    "with_check": null
  },
  {
    "tablename": "certified_pharmacies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('certified_pharmacies'::text))"
  },
  {
    "tablename": "certified_pharmacies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (id = get_tenant_id()))",
    "with_check": null
  },
  {
    "tablename": "certified_pharmacies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('certified_pharmacies'::text))",
    "with_check": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('certified_pharmacies'::text))"
  },
  {
    "tablename": "claim_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claim_items'::text))",
    "with_check": null
  },
  {
    "tablename": "claim_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claim_items'::text))"
  },
  {
    "tablename": "claim_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "claim_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claim_items'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claim_items'::text))"
  },
  {
    "tablename": "claims",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claims'::text))",
    "with_check": null
  },
  {
    "tablename": "claims",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claims'::text))"
  },
  {
    "tablename": "claims",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "claims",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claims'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('claims'::text))"
  },
  {
    "tablename": "clinical_authorizations",
    "policyname": "own_clinical_authorization",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND (user_id = auth.uid()))",
    "with_check": null
  },
  {
    "tablename": "clinical_decision_evaluations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_decision_evaluations'::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_decision_evaluations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_decision_evaluations'::text))"
  },
  {
    "tablename": "clinical_decision_evaluations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_decision_evaluations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_decision_evaluations'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_decision_evaluations'::text))"
  },
  {
    "tablename": "clinical_events",
    "policyname": "tenant_clinical_events",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND zenithrx_clinical_reader())",
    "with_check": null
  },
  {
    "tablename": "clinical_interaction_rules",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('clinical_interaction_rules'::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_interaction_rules",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('clinical_interaction_rules'::text))"
  },
  {
    "tablename": "clinical_interaction_rules",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "clinical_interaction_rules",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('clinical_interaction_rules'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('clinical_interaction_rules'::text))"
  },
  {
    "tablename": "clinical_interventions",
    "policyname": "tenant_clinical_interventions",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND zenithrx_clinical_reader())",
    "with_check": null
  },
  {
    "tablename": "clinical_review_audit_log",
    "policyname": "phase4_clinical_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "clinical_review_audit_log",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_review_audit_log'::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_review_audit_log",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_review_audit_log'::text))"
  },
  {
    "tablename": "clinical_review_audit_log",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_review_audit_log",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_review_audit_log'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_review_audit_log'::text))"
  },
  {
    "tablename": "clinical_safety_analytics",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_safety_analytics'::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_safety_analytics",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_safety_analytics'::text))"
  },
  {
    "tablename": "clinical_safety_analytics",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "clinical_safety_analytics",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_safety_analytics'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('clinical_safety_analytics'::text))"
  },
  {
    "tablename": "collaborator_grants",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('collaborator_grants'::text))",
    "with_check": null
  },
  {
    "tablename": "collaborator_grants",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('collaborator_grants'::text))"
  },
  {
    "tablename": "collaborator_grants",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "collaborator_grants",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('collaborator_grants'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('collaborator_grants'::text))"
  },
  {
    "tablename": "controlled_dispensing_register",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_dispensing_register'::text))",
    "with_check": null
  },
  {
    "tablename": "controlled_dispensing_register",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_dispensing_register'::text))"
  },
  {
    "tablename": "controlled_dispensing_register",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "controlled_dispensing_register",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_dispensing_register'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_dispensing_register'::text))"
  },
  {
    "tablename": "controlled_stock_reconciliation",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_stock_reconciliation'::text))",
    "with_check": null
  },
  {
    "tablename": "controlled_stock_reconciliation",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_stock_reconciliation'::text))"
  },
  {
    "tablename": "controlled_stock_reconciliation",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "controlled_stock_reconciliation",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_stock_reconciliation'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('controlled_stock_reconciliation'::text))"
  },
  {
    "tablename": "controlled_substance_master",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('controlled_substance_master'::text))",
    "with_check": null
  },
  {
    "tablename": "controlled_substance_master",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('controlled_substance_master'::text))"
  },
  {
    "tablename": "controlled_substance_master",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "controlled_substance_master",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('controlled_substance_master'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('controlled_substance_master'::text))"
  },
  {
    "tablename": "customer_support_attachments",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('customer_support_attachments'::text))",
    "with_check": null
  },
  {
    "tablename": "customer_support_attachments",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('customer_support_attachments'::text))"
  },
  {
    "tablename": "customer_support_attachments",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "customer_support_attachments",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('customer_support_attachments'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('customer_support_attachments'::text))"
  },
  {
    "tablename": "customer_support_responses",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('customer_support_responses'::text))",
    "with_check": null
  },
  {
    "tablename": "customer_support_responses",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('customer_support_responses'::text))"
  },
  {
    "tablename": "customer_support_responses",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "customer_support_responses",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('customer_support_responses'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('customer_support_responses'::text))"
  },
  {
    "tablename": "customer_support_tickets",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customer_support_tickets'::text))",
    "with_check": null
  },
  {
    "tablename": "customer_support_tickets",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customer_support_tickets'::text))"
  },
  {
    "tablename": "customer_support_tickets",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "customer_support_tickets",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customer_support_tickets'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customer_support_tickets'::text))"
  },
  {
    "tablename": "customers",
    "policyname": "clinical_profile_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "customers",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customers'::text))",
    "with_check": null
  },
  {
    "tablename": "customers",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customers'::text))"
  },
  {
    "tablename": "customers",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "customers",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customers'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('customers'::text))"
  },
  {
    "tablename": "data_retention_policies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('data_retention_policies'::text))",
    "with_check": null
  },
  {
    "tablename": "data_retention_policies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('data_retention_policies'::text))"
  },
  {
    "tablename": "data_retention_policies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "data_retention_policies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('data_retention_policies'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('data_retention_policies'::text))"
  },
  {
    "tablename": "digital_sales_receipts",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('digital_sales_receipts'::text))",
    "with_check": null
  },
  {
    "tablename": "digital_sales_receipts",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('digital_sales_receipts'::text))"
  },
  {
    "tablename": "digital_sales_receipts",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "digital_sales_receipts",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('digital_sales_receipts'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('digital_sales_receipts'::text))"
  },
  {
    "tablename": "dr_incident_runbooks",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_incident_runbooks'::text))",
    "with_check": null
  },
  {
    "tablename": "dr_incident_runbooks",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_incident_runbooks'::text))"
  },
  {
    "tablename": "dr_incident_runbooks",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "dr_incident_runbooks",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_incident_runbooks'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_incident_runbooks'::text))"
  },
  {
    "tablename": "dr_replication_nodes",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_replication_nodes'::text))",
    "with_check": null
  },
  {
    "tablename": "dr_replication_nodes",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_replication_nodes'::text))"
  },
  {
    "tablename": "dr_replication_nodes",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "dr_replication_nodes",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_replication_nodes'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_replication_nodes'::text))"
  },
  {
    "tablename": "dr_restore_drills",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_restore_drills'::text))",
    "with_check": null
  },
  {
    "tablename": "dr_restore_drills",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_restore_drills'::text))"
  },
  {
    "tablename": "dr_restore_drills",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "dr_restore_drills",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('dr_restore_drills'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('dr_restore_drills'::text))"
  },
  {
    "tablename": "drug_batches",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drug_batches'::text))",
    "with_check": null
  },
  {
    "tablename": "drug_batches",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drug_batches'::text))"
  },
  {
    "tablename": "drug_batches",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "drug_batches",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drug_batches'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drug_batches'::text))"
  },
  {
    "tablename": "drugs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drugs'::text))",
    "with_check": null
  },
  {
    "tablename": "drugs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drugs'::text))"
  },
  {
    "tablename": "drugs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "drugs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drugs'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('drugs'::text))"
  },
  {
    "tablename": "expiry_alerts",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('expiry_alerts'::text))",
    "with_check": null
  },
  {
    "tablename": "expiry_alerts",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('expiry_alerts'::text))"
  },
  {
    "tablename": "expiry_alerts",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "expiry_alerts",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('expiry_alerts'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('expiry_alerts'::text))"
  },
  {
    "tablename": "export_job_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM export_jobs parent\n  WHERE ((parent.id = export_job_items.export_job_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('export_job_items'::text))",
    "with_check": null
  },
  {
    "tablename": "export_job_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM export_jobs parent\n  WHERE ((parent.id = export_job_items.export_job_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('export_job_items'::text))"
  },
  {
    "tablename": "export_job_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (EXISTS ( SELECT 1\n   FROM export_jobs parent\n  WHERE ((parent.id = export_job_items.export_job_id) AND (parent.tenant_id = get_tenant_id())))))",
    "with_check": null
  },
  {
    "tablename": "export_job_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM export_jobs parent\n  WHERE ((parent.id = export_job_items.export_job_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('export_job_items'::text))",
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM export_jobs parent\n  WHERE ((parent.id = export_job_items.export_job_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('export_job_items'::text))"
  },
  {
    "tablename": "export_jobs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('export_jobs'::text))",
    "with_check": null
  },
  {
    "tablename": "export_jobs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('export_jobs'::text))"
  },
  {
    "tablename": "export_jobs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "export_jobs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('export_jobs'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('export_jobs'::text))"
  },
  {
    "tablename": "file_versions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM files parent\n  WHERE ((parent.id = file_versions.file_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('file_versions'::text))",
    "with_check": null
  },
  {
    "tablename": "file_versions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM files parent\n  WHERE ((parent.id = file_versions.file_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('file_versions'::text))"
  },
  {
    "tablename": "file_versions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (EXISTS ( SELECT 1\n   FROM files parent\n  WHERE ((parent.id = file_versions.file_id) AND (parent.tenant_id = get_tenant_id())))))",
    "with_check": null
  },
  {
    "tablename": "file_versions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM files parent\n  WHERE ((parent.id = file_versions.file_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('file_versions'::text))",
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM files parent\n  WHERE ((parent.id = file_versions.file_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('file_versions'::text))"
  },
  {
    "tablename": "files",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('files'::text))",
    "with_check": null
  },
  {
    "tablename": "files",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('files'::text))"
  },
  {
    "tablename": "files",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id = get_tenant_id()) AND ((r2_key !~~ 'patient/%'::text) OR (((zenithrx_grant() ->> 'rank_role'::text) = ANY (ARRAY['Pharmacy Owner'::text, 'Supervising Pharmacist'::text])) AND (EXISTS ( SELECT 1\n   FROM clinical_authorizations c\n  WHERE ((c.tenant_id = files.tenant_id) AND (c.user_id = auth.uid()) AND (c.status = 'active'::text) AND (c.expires_on >= CURRENT_DATE))))))))",
    "with_check": null
  },
  {
    "tablename": "files",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('files'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('files'::text))"
  },
  {
    "tablename": "financial_cash_drawer_sessions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_cash_drawer_sessions'::text))",
    "with_check": null
  },
  {
    "tablename": "financial_cash_drawer_sessions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_cash_drawer_sessions'::text))"
  },
  {
    "tablename": "financial_cash_drawer_sessions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "financial_cash_drawer_sessions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_cash_drawer_sessions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_cash_drawer_sessions'::text))"
  },
  {
    "tablename": "financial_daily_channel_reconciliations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_daily_channel_reconciliations'::text))",
    "with_check": null
  },
  {
    "tablename": "financial_daily_channel_reconciliations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_daily_channel_reconciliations'::text))"
  },
  {
    "tablename": "financial_daily_channel_reconciliations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "financial_daily_channel_reconciliations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_daily_channel_reconciliations'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_daily_channel_reconciliations'::text))"
  },
  {
    "tablename": "financial_operating_expenses",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_operating_expenses'::text))",
    "with_check": null
  },
  {
    "tablename": "financial_operating_expenses",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_operating_expenses'::text))"
  },
  {
    "tablename": "financial_operating_expenses",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "financial_operating_expenses",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_operating_expenses'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_operating_expenses'::text))"
  },
  {
    "tablename": "financial_petty_cash_movements",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_petty_cash_movements'::text))",
    "with_check": null
  },
  {
    "tablename": "financial_petty_cash_movements",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_petty_cash_movements'::text))"
  },
  {
    "tablename": "financial_petty_cash_movements",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "financial_petty_cash_movements",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_petty_cash_movements'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_petty_cash_movements'::text))"
  },
  {
    "tablename": "financial_profitability_snapshots",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_profitability_snapshots'::text))",
    "with_check": null
  },
  {
    "tablename": "financial_profitability_snapshots",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_profitability_snapshots'::text))"
  },
  {
    "tablename": "financial_profitability_snapshots",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "financial_profitability_snapshots",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_profitability_snapshots'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('financial_profitability_snapshots'::text))"
  },
  {
    "tablename": "general_ledger_journal",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('general_ledger_journal'::text))",
    "with_check": null
  },
  {
    "tablename": "general_ledger_journal",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('general_ledger_journal'::text))"
  },
  {
    "tablename": "general_ledger_journal",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "general_ledger_journal",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('general_ledger_journal'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('general_ledger_journal'::text))"
  },
  {
    "tablename": "health_education_articles",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('health_education_articles'::text))",
    "with_check": null
  },
  {
    "tablename": "health_education_articles",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('health_education_articles'::text))"
  },
  {
    "tablename": "health_education_articles",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "health_education_articles",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('health_education_articles'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('health_education_articles'::text))"
  },
  {
    "tablename": "insurance_providers",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('insurance_providers'::text))",
    "with_check": null
  },
  {
    "tablename": "insurance_providers",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('insurance_providers'::text))"
  },
  {
    "tablename": "insurance_providers",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "insurance_providers",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('insurance_providers'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('insurance_providers'::text))"
  },
  {
    "tablename": "inventory_velocity_metrics",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('inventory_velocity_metrics'::text))",
    "with_check": null
  },
  {
    "tablename": "inventory_velocity_metrics",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('inventory_velocity_metrics'::text))"
  },
  {
    "tablename": "inventory_velocity_metrics",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "inventory_velocity_metrics",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('inventory_velocity_metrics'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('inventory_velocity_metrics'::text))"
  },
  {
    "tablename": "invoice_sequences",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('invoice_sequences'::text))",
    "with_check": null
  },
  {
    "tablename": "invoice_sequences",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('invoice_sequences'::text))"
  },
  {
    "tablename": "invoice_sequences",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "invoice_sequences",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('invoice_sequences'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('invoice_sequences'::text))"
  },
  {
    "tablename": "ip_security_quarantine",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('ip_security_quarantine'::text))",
    "with_check": null
  },
  {
    "tablename": "ip_security_quarantine",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('ip_security_quarantine'::text))"
  },
  {
    "tablename": "ip_security_quarantine",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "ip_security_quarantine",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('ip_security_quarantine'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('ip_security_quarantine'::text))"
  },
  {
    "tablename": "master_medicines_v2",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('master_medicines_v2'::text))",
    "with_check": null
  },
  {
    "tablename": "master_medicines_v2",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('master_medicines_v2'::text))"
  },
  {
    "tablename": "master_medicines_v2",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "master_medicines_v2",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('master_medicines_v2'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('master_medicines_v2'::text))"
  },
  {
    "tablename": "medicine_knowledge_entries",
    "policyname": "published_reference_read",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "true",
    "with_check": null
  },
  {
    "tablename": "medicine_knowledge_entries",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_knowledge_entries'::text))",
    "with_check": null
  },
  {
    "tablename": "medicine_knowledge_entries",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_knowledge_entries'::text))"
  },
  {
    "tablename": "medicine_knowledge_entries",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(zenithrx_grant() IS NOT NULL)",
    "with_check": null
  },
  {
    "tablename": "medicine_knowledge_entries",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_knowledge_entries'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_knowledge_entries'::text))"
  },
  {
    "tablename": "medicine_returns",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_returns'::text))",
    "with_check": null
  },
  {
    "tablename": "medicine_returns",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_returns'::text))"
  },
  {
    "tablename": "medicine_returns",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "medicine_returns",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_returns'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('medicine_returns'::text))"
  },
  {
    "tablename": "mfa_factors",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('mfa_factors'::text))",
    "with_check": null
  },
  {
    "tablename": "mfa_factors",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('mfa_factors'::text))"
  },
  {
    "tablename": "mfa_factors",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "mfa_factors",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('mfa_factors'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('mfa_factors'::text))"
  },
  {
    "tablename": "nda_compliance_checks",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('nda_compliance_checks'::text))",
    "with_check": null
  },
  {
    "tablename": "nda_compliance_checks",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('nda_compliance_checks'::text))"
  },
  {
    "tablename": "nda_compliance_checks",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "nda_compliance_checks",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('nda_compliance_checks'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('nda_compliance_checks'::text))"
  },
  {
    "tablename": "nda_registered_pharmacies",
    "policyname": "published_reference_read",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "true",
    "with_check": null
  },
  {
    "tablename": "nda_registered_pharmacies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('nda_registered_pharmacies'::text))",
    "with_check": null
  },
  {
    "tablename": "nda_registered_pharmacies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('nda_registered_pharmacies'::text))"
  },
  {
    "tablename": "nda_registered_pharmacies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(zenithrx_grant() IS NOT NULL)",
    "with_check": null
  },
  {
    "tablename": "nda_registered_pharmacies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('nda_registered_pharmacies'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('nda_registered_pharmacies'::text))"
  },
  {
    "tablename": "notification_inbox_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notification_inbox_items'::text))",
    "with_check": null
  },
  {
    "tablename": "notification_inbox_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notification_inbox_items'::text))"
  },
  {
    "tablename": "notification_inbox_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "notification_inbox_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notification_inbox_items'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notification_inbox_items'::text))"
  },
  {
    "tablename": "notifications",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notifications'::text))",
    "with_check": null
  },
  {
    "tablename": "notifications",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notifications'::text))"
  },
  {
    "tablename": "notifications",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "notifications",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notifications'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('notifications'::text))"
  },
  {
    "tablename": "p2p_goods_received_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_goods_received_items'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_goods_received_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_goods_received_items'::text))"
  },
  {
    "tablename": "p2p_goods_received_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "p2p_goods_received_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_goods_received_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_goods_received_items'::text))"
  },
  {
    "tablename": "p2p_goods_received_notes",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_goods_received_notes'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_goods_received_notes",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_goods_received_notes'::text))"
  },
  {
    "tablename": "p2p_goods_received_notes",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_goods_received_notes",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_goods_received_notes'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_goods_received_notes'::text))"
  },
  {
    "tablename": "p2p_invoice_matching_records",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_invoice_matching_records'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_invoice_matching_records",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_invoice_matching_records'::text))"
  },
  {
    "tablename": "p2p_invoice_matching_records",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_invoice_matching_records",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_invoice_matching_records'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_invoice_matching_records'::text))"
  },
  {
    "tablename": "p2p_match_disputes",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_match_disputes'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_match_disputes",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_match_disputes'::text))"
  },
  {
    "tablename": "p2p_match_disputes",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_match_disputes",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_match_disputes'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_match_disputes'::text))"
  },
  {
    "tablename": "p2p_matching_tolerance_config",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_matching_tolerance_config'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_matching_tolerance_config",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_matching_tolerance_config'::text))"
  },
  {
    "tablename": "p2p_matching_tolerance_config",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_matching_tolerance_config",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_matching_tolerance_config'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_matching_tolerance_config'::text))"
  },
  {
    "tablename": "p2p_payment_vouchers",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_payment_vouchers'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_payment_vouchers",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_payment_vouchers'::text))"
  },
  {
    "tablename": "p2p_payment_vouchers",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_payment_vouchers",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_payment_vouchers'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_payment_vouchers'::text))"
  },
  {
    "tablename": "p2p_purchase_order_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_order_items'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_order_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_order_items'::text))"
  },
  {
    "tablename": "p2p_purchase_order_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_order_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_order_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_order_items'::text))"
  },
  {
    "tablename": "p2p_purchase_orders",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_orders'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_orders",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_orders'::text))"
  },
  {
    "tablename": "p2p_purchase_orders",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_orders",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_orders'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_orders'::text))"
  },
  {
    "tablename": "p2p_purchase_requisition_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_requisition_items'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_requisition_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_requisition_items'::text))"
  },
  {
    "tablename": "p2p_purchase_requisition_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_requisition_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_requisition_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_purchase_requisition_items'::text))"
  },
  {
    "tablename": "p2p_purchase_requisitions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_requisitions'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_requisitions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_requisitions'::text))"
  },
  {
    "tablename": "p2p_purchase_requisitions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_purchase_requisitions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_requisitions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_purchase_requisitions'::text))"
  },
  {
    "tablename": "p2p_quality_inspections",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_quality_inspections'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_quality_inspections",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_quality_inspections'::text))"
  },
  {
    "tablename": "p2p_quality_inspections",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_quality_inspections",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_quality_inspections'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_quality_inspections'::text))"
  },
  {
    "tablename": "p2p_supplier_invoice_line_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_supplier_invoice_line_items'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_supplier_invoice_line_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_supplier_invoice_line_items'::text))"
  },
  {
    "tablename": "p2p_supplier_invoice_line_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "p2p_supplier_invoice_line_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_supplier_invoice_line_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_supplier_invoice_line_items'::text))"
  },
  {
    "tablename": "p2p_supplier_invoices",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_supplier_invoices'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_supplier_invoices",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_supplier_invoices'::text))"
  },
  {
    "tablename": "p2p_supplier_invoices",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_supplier_invoices",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_supplier_invoices'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_supplier_invoices'::text))"
  },
  {
    "tablename": "p2p_three_way_match_line_details",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_three_way_match_line_details'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_three_way_match_line_details",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_three_way_match_line_details'::text))"
  },
  {
    "tablename": "p2p_three_way_match_line_details",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "p2p_three_way_match_line_details",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('p2p_three_way_match_line_details'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('p2p_three_way_match_line_details'::text))"
  },
  {
    "tablename": "p2p_three_way_match_sessions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_three_way_match_sessions'::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_three_way_match_sessions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_three_way_match_sessions'::text))"
  },
  {
    "tablename": "p2p_three_way_match_sessions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "p2p_three_way_match_sessions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_three_way_match_sessions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('p2p_three_way_match_sessions'::text))"
  },
  {
    "tablename": "partial_dispensing_events",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('partial_dispensing_events'::text))",
    "with_check": null
  },
  {
    "tablename": "partial_dispensing_events",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('partial_dispensing_events'::text))"
  },
  {
    "tablename": "partial_dispensing_events",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "partial_dispensing_events",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('partial_dispensing_events'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('partial_dispensing_events'::text))"
  },
  {
    "tablename": "password_security_policies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('password_security_policies'::text))",
    "with_check": null
  },
  {
    "tablename": "password_security_policies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('password_security_policies'::text))"
  },
  {
    "tablename": "password_security_policies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "password_security_policies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('password_security_policies'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('password_security_policies'::text))"
  },
  {
    "tablename": "patient_ai_conversations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_ai_conversations'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_ai_conversations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_ai_conversations'::text))"
  },
  {
    "tablename": "patient_ai_conversations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_ai_conversations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_ai_conversations'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_ai_conversations'::text))"
  },
  {
    "tablename": "patient_ai_messages",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_ai_messages'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_ai_messages",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_ai_messages'::text))"
  },
  {
    "tablename": "patient_ai_messages",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_ai_messages",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_ai_messages'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_ai_messages'::text))"
  },
  {
    "tablename": "patient_allergies",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_allergies'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_allergies",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_allergies'::text))"
  },
  {
    "tablename": "patient_allergies",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_allergies",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_allergies'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_allergies'::text))"
  },
  {
    "tablename": "patient_consents",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_consents'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_consents",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_consents'::text))"
  },
  {
    "tablename": "patient_consents",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_consents",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_consents'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_consents'::text))"
  },
  {
    "tablename": "patient_medication_profiles",
    "policyname": "phase4_clinical_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "patient_medication_profiles",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_medication_profiles'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_medication_profiles",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_medication_profiles'::text))"
  },
  {
    "tablename": "patient_medication_profiles",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_medication_profiles",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_medication_profiles'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_medication_profiles'::text))"
  },
  {
    "tablename": "patient_online_orders",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_online_orders'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_online_orders",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_online_orders'::text))"
  },
  {
    "tablename": "patient_online_orders",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_online_orders",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_online_orders'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_online_orders'::text))"
  },
  {
    "tablename": "patient_order_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_order_items'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_order_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_order_items'::text))"
  },
  {
    "tablename": "patient_order_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_order_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_order_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_order_items'::text))"
  },
  {
    "tablename": "patient_orders",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_orders'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_orders",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_orders'::text))"
  },
  {
    "tablename": "patient_orders",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_orders",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_orders'::text))",
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_orders'::text))"
  },
  {
    "tablename": "patient_phi_access_logs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_phi_access_logs'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_phi_access_logs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_phi_access_logs'::text))"
  },
  {
    "tablename": "patient_phi_access_logs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_phi_access_logs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_phi_access_logs'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_phi_access_logs'::text))"
  },
  {
    "tablename": "patient_prescriptions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_prescriptions'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_prescriptions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_prescriptions'::text))"
  },
  {
    "tablename": "patient_prescriptions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_prescriptions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_prescriptions'::text))",
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_prescriptions'::text))"
  },
  {
    "tablename": "patient_privacy_requests",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_privacy_requests'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_privacy_requests",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_privacy_requests'::text))"
  },
  {
    "tablename": "patient_privacy_requests",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_privacy_requests",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_privacy_requests'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_privacy_requests'::text))"
  },
  {
    "tablename": "patient_profiles",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_profiles'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_profiles",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_profiles'::text))"
  },
  {
    "tablename": "patient_profiles",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "patient_profiles",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('patient_profiles'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('patient_profiles'::text))"
  },
  {
    "tablename": "patient_refill_eligibility_records",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_refill_eligibility_records'::text))",
    "with_check": null
  },
  {
    "tablename": "patient_refill_eligibility_records",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_refill_eligibility_records'::text))"
  },
  {
    "tablename": "patient_refill_eligibility_records",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "patient_refill_eligibility_records",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_refill_eligibility_records'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('patient_refill_eligibility_records'::text))"
  },
  {
    "tablename": "payment_channels",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('payment_channels'::text))",
    "with_check": null
  },
  {
    "tablename": "payment_channels",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('payment_channels'::text))"
  },
  {
    "tablename": "payment_channels",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "payment_channels",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('payment_channels'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('payment_channels'::text))"
  },
  {
    "tablename": "payment_reconciliation_log",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('payment_reconciliation_log'::text))",
    "with_check": null
  },
  {
    "tablename": "payment_reconciliation_log",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('payment_reconciliation_log'::text))"
  },
  {
    "tablename": "payment_reconciliation_log",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "payment_reconciliation_log",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('payment_reconciliation_log'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('payment_reconciliation_log'::text))"
  },
  {
    "tablename": "payments",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('payments'::text))",
    "with_check": null
  },
  {
    "tablename": "payments",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('payments'::text))"
  },
  {
    "tablename": "payments",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "payments",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('payments'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('payments'::text))"
  },
  {
    "tablename": "permissions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('permissions'::text))",
    "with_check": null
  },
  {
    "tablename": "permissions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('permissions'::text))"
  },
  {
    "tablename": "permissions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(zenithrx_grant() IS NOT NULL)",
    "with_check": null
  },
  {
    "tablename": "permissions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('permissions'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('permissions'::text))"
  },
  {
    "tablename": "pharmacist_clinical_interventions",
    "policyname": "phase4_clinical_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "pharmacist_clinical_interventions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacist_clinical_interventions'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacist_clinical_interventions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacist_clinical_interventions'::text))"
  },
  {
    "tablename": "pharmacist_clinical_interventions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacist_clinical_interventions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacist_clinical_interventions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacist_clinical_interventions'::text))"
  },
  {
    "tablename": "pharmacy_batches",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_batches'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_batches",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_batches'::text))"
  },
  {
    "tablename": "pharmacy_batches",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_batches",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_batches'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_batches'::text))"
  },
  {
    "tablename": "pharmacy_branches",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('pharmacy_branches'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_branches",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('pharmacy_branches'::text))"
  },
  {
    "tablename": "pharmacy_branches",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "pharmacy_branches",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('pharmacy_branches'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('pharmacy_branches'::text))"
  },
  {
    "tablename": "pharmacy_operational_metrics",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_metrics'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_operational_metrics",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_metrics'::text))"
  },
  {
    "tablename": "pharmacy_operational_metrics",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_operational_metrics",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_metrics'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_metrics'::text))"
  },
  {
    "tablename": "pharmacy_operational_schedules",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_schedules'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_operational_schedules",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_schedules'::text))"
  },
  {
    "tablename": "pharmacy_operational_schedules",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_operational_schedules",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_schedules'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_operational_schedules'::text))"
  },
  {
    "tablename": "pharmacy_operations",
    "policyname": "operation_actor_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(actor_id = auth.uid())",
    "with_check": null
  },
  {
    "tablename": "pharmacy_operations",
    "policyname": "own_operations",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_categories",
    "policyname": "published_reference_read",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "true",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_categories",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_categories'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_categories",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_categories'::text))"
  },
  {
    "tablename": "pharmacy_queue_categories",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(zenithrx_grant() IS NOT NULL)",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_categories",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_categories'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_categories'::text))"
  },
  {
    "tablename": "pharmacy_queue_tickets",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_tickets'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_tickets",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_tickets'::text))"
  },
  {
    "tablename": "pharmacy_queue_tickets",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_queue_tickets",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_tickets'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_queue_tickets'::text))"
  },
  {
    "tablename": "pharmacy_services",
    "policyname": "published_services_read",
    "roles": "{anon,authenticated}",
    "cmd": "SELECT",
    "qual": "(is_enabled = true)",
    "with_check": null
  },
  {
    "tablename": "pharmacy_services",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_services'::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_services",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_services'::text))"
  },
  {
    "tablename": "pharmacy_services",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pharmacy_services",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_services'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pharmacy_services'::text))"
  },
  {
    "tablename": "plan_enforcement_events",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('plan_enforcement_events'::text))",
    "with_check": null
  },
  {
    "tablename": "plan_enforcement_events",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('plan_enforcement_events'::text))"
  },
  {
    "tablename": "plan_enforcement_events",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "plan_enforcement_events",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('plan_enforcement_events'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('plan_enforcement_events'::text))"
  },
  {
    "tablename": "pos_cash_sessions",
    "policyname": "finance_tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND ((zenithrx_grant() ->> 'role'::text) = 'staff'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_financial_entries",
    "policyname": "finance_tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND ((zenithrx_grant() ->> 'role'::text) = 'staff'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_patient_credit_accounts",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_patient_credit_accounts'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_patient_credit_accounts",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_patient_credit_accounts'::text))"
  },
  {
    "tablename": "pos_patient_credit_accounts",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pos_patient_credit_accounts",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_patient_credit_accounts'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_patient_credit_accounts'::text))"
  },
  {
    "tablename": "pos_payment_intents",
    "policyname": "finance_tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND ((zenithrx_grant() ->> 'role'::text) = 'staff'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_refunds",
    "policyname": "finance_tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "((tenant_id = get_tenant_id()) AND ((zenithrx_grant() ->> 'role'::text) = 'staff'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_sales_transaction_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('pos_sales_transaction_items'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_sales_transaction_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('pos_sales_transaction_items'::text))"
  },
  {
    "tablename": "pos_sales_transaction_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "pos_sales_transaction_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('pos_sales_transaction_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('pos_sales_transaction_items'::text))"
  },
  {
    "tablename": "pos_sales_transactions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_sales_transactions'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_sales_transactions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_sales_transactions'::text))"
  },
  {
    "tablename": "pos_sales_transactions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pos_sales_transactions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_sales_transactions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_sales_transactions'::text))"
  },
  {
    "tablename": "pos_transaction_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transaction_items'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_transaction_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transaction_items'::text))"
  },
  {
    "tablename": "pos_transaction_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pos_transaction_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transaction_items'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transaction_items'::text))"
  },
  {
    "tablename": "pos_transactions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transactions'::text))",
    "with_check": null
  },
  {
    "tablename": "pos_transactions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transactions'::text))"
  },
  {
    "tablename": "pos_transactions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "pos_transactions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transactions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('pos_transactions'::text))"
  },
  {
    "tablename": "prescription_ai_decision_audits",
    "policyname": "phase4_clinical_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "prescription_ai_decision_audits",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_ai_decision_audits'::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_ai_decision_audits",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_ai_decision_audits'::text))"
  },
  {
    "tablename": "prescription_ai_decision_audits",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_ai_decision_audits",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_ai_decision_audits'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_ai_decision_audits'::text))"
  },
  {
    "tablename": "prescription_amendments",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_amendments'::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_amendments",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_amendments'::text))"
  },
  {
    "tablename": "prescription_amendments",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "prescription_amendments",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_amendments'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_amendments'::text))"
  },
  {
    "tablename": "prescription_items",
    "policyname": "clinical_rx_items_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "prescription_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_items'::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_items'::text))"
  },
  {
    "tablename": "prescription_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_items'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescription_items'::text))"
  },
  {
    "tablename": "prescription_items_v2",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_items_v2'::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_items_v2",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_items_v2'::text))"
  },
  {
    "tablename": "prescription_items_v2",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "prescription_items_v2",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_items_v2'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_items_v2'::text))"
  },
  {
    "tablename": "prescription_substitutions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_substitutions'::text))",
    "with_check": null
  },
  {
    "tablename": "prescription_substitutions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_substitutions'::text))"
  },
  {
    "tablename": "prescription_substitutions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "prescription_substitutions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('prescription_substitutions'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('prescription_substitutions'::text))"
  },
  {
    "tablename": "prescriptions",
    "policyname": "clinical_rx_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "zenithrx_clinical_reader()",
    "with_check": null
  },
  {
    "tablename": "prescriptions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions'::text))",
    "with_check": null
  },
  {
    "tablename": "prescriptions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions'::text))"
  },
  {
    "tablename": "prescriptions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "prescriptions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions'::text))"
  },
  {
    "tablename": "prescriptions_v2",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions_v2'::text))",
    "with_check": null
  },
  {
    "tablename": "prescriptions_v2",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions_v2'::text))"
  },
  {
    "tablename": "prescriptions_v2",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "prescriptions_v2",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions_v2'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('prescriptions_v2'::text))"
  },
  {
    "tablename": "purchase_order_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM purchase_orders parent\n  WHERE ((parent.id = purchase_order_items.purchase_order_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('purchase_order_items'::text))",
    "with_check": null
  },
  {
    "tablename": "purchase_order_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM purchase_orders parent\n  WHERE ((parent.id = purchase_order_items.purchase_order_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('purchase_order_items'::text))"
  },
  {
    "tablename": "purchase_order_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (EXISTS ( SELECT 1\n   FROM purchase_orders parent\n  WHERE ((parent.id = purchase_order_items.purchase_order_id) AND (parent.tenant_id = get_tenant_id())))))",
    "with_check": null
  },
  {
    "tablename": "purchase_order_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM purchase_orders parent\n  WHERE ((parent.id = purchase_order_items.purchase_order_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('purchase_order_items'::text))",
    "with_check": "((is_super_admin() OR (EXISTS ( SELECT 1\n   FROM purchase_orders parent\n  WHERE ((parent.id = purchase_order_items.purchase_order_id) AND (parent.tenant_id = get_tenant_id()))))) AND zenithrx_can_write('purchase_order_items'::text))"
  },
  {
    "tablename": "purchase_orders",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('purchase_orders'::text))",
    "with_check": null
  },
  {
    "tablename": "purchase_orders",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('purchase_orders'::text))"
  },
  {
    "tablename": "purchase_orders",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "purchase_orders",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('purchase_orders'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('purchase_orders'::text))"
  },
  {
    "tablename": "recall_branch_holdings",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_branch_holdings'::text))",
    "with_check": null
  },
  {
    "tablename": "recall_branch_holdings",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_branch_holdings'::text))"
  },
  {
    "tablename": "recall_branch_holdings",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "recall_branch_holdings",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_branch_holdings'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_branch_holdings'::text))"
  },
  {
    "tablename": "recall_dispensing_audit",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_dispensing_audit'::text))",
    "with_check": null
  },
  {
    "tablename": "recall_dispensing_audit",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_dispensing_audit'::text))"
  },
  {
    "tablename": "recall_dispensing_audit",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "recall_dispensing_audit",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_dispensing_audit'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('recall_dispensing_audit'::text))"
  },
  {
    "tablename": "recall_incidents",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('recall_incidents'::text))",
    "with_check": null
  },
  {
    "tablename": "recall_incidents",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('recall_incidents'::text))"
  },
  {
    "tablename": "recall_incidents",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "recall_incidents",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('recall_incidents'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('recall_incidents'::text))"
  },
  {
    "tablename": "role_permissions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('role_permissions'::text))",
    "with_check": null
  },
  {
    "tablename": "role_permissions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('role_permissions'::text))"
  },
  {
    "tablename": "role_permissions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "role_permissions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('role_permissions'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('role_permissions'::text))"
  },
  {
    "tablename": "roles",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('roles'::text))",
    "with_check": null
  },
  {
    "tablename": "roles",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('roles'::text))"
  },
  {
    "tablename": "roles",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "roles",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('roles'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('roles'::text))"
  },
  {
    "tablename": "scanned_barcode_events",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('scanned_barcode_events'::text))",
    "with_check": null
  },
  {
    "tablename": "scanned_barcode_events",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('scanned_barcode_events'::text))"
  },
  {
    "tablename": "scanned_barcode_events",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "scanned_barcode_events",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('scanned_barcode_events'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('scanned_barcode_events'::text))"
  },
  {
    "tablename": "security_threat_events",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('security_threat_events'::text))",
    "with_check": null
  },
  {
    "tablename": "security_threat_events",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('security_threat_events'::text))"
  },
  {
    "tablename": "security_threat_events",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "security_threat_events",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('security_threat_events'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('security_threat_events'::text))"
  },
  {
    "tablename": "sessions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('sessions'::text))",
    "with_check": null
  },
  {
    "tablename": "sessions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('sessions'::text))"
  },
  {
    "tablename": "sessions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "sessions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('sessions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('sessions'::text))"
  },
  {
    "tablename": "stock_adjustments",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_adjustments'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_adjustments",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_adjustments'::text))"
  },
  {
    "tablename": "stock_adjustments",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stock_adjustments",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_adjustments'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_adjustments'::text))"
  },
  {
    "tablename": "stock_locations",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_lot_movements",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_lots",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_movements",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_movements'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_movements",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_movements'::text))"
  },
  {
    "tablename": "stock_movements",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stock_movements",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_movements'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_movements'::text))"
  },
  {
    "tablename": "stock_receipt_lines",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_receipts",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_reservations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_reservations'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_reservations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_reservations'::text))"
  },
  {
    "tablename": "stock_reservations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stock_reservations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_reservations'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_reservations'::text))"
  },
  {
    "tablename": "stock_suppliers",
    "policyname": "tenant_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(tenant_id = get_tenant_id())",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_audit_logs",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_audit_logs'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_audit_logs",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_audit_logs'::text))"
  },
  {
    "tablename": "stock_transfer_audit_logs",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_audit_logs",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_audit_logs'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_audit_logs'::text))"
  },
  {
    "tablename": "stock_transfer_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_items'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_items'::text))"
  },
  {
    "tablename": "stock_transfer_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_items'::text))"
  },
  {
    "tablename": "stock_transfer_requests",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_requests'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_requests",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_requests'::text))"
  },
  {
    "tablename": "stock_transfer_requests",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "stock_transfer_requests",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stock_transfer_requests'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('stock_transfer_requests'::text))"
  },
  {
    "tablename": "stock_velocity_forecasts",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_velocity_forecasts'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_velocity_forecasts",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_velocity_forecasts'::text))"
  },
  {
    "tablename": "stock_velocity_forecasts",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stock_velocity_forecasts",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_velocity_forecasts'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_velocity_forecasts'::text))"
  },
  {
    "tablename": "stock_waitlists",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_waitlists'::text))",
    "with_check": null
  },
  {
    "tablename": "stock_waitlists",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_waitlists'::text))"
  },
  {
    "tablename": "stock_waitlists",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stock_waitlists",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_waitlists'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stock_waitlists'::text))"
  },
  {
    "tablename": "stocktake_count_items",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stocktake_count_items'::text))",
    "with_check": null
  },
  {
    "tablename": "stocktake_count_items",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('stocktake_count_items'::text))"
  },
  {
    "tablename": "stocktake_count_items",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "stocktake_count_items",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('stocktake_count_items'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('stocktake_count_items'::text))"
  },
  {
    "tablename": "stocktake_sessions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stocktake_sessions'::text))",
    "with_check": null
  },
  {
    "tablename": "stocktake_sessions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stocktake_sessions'::text))"
  },
  {
    "tablename": "stocktake_sessions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "stocktake_sessions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stocktake_sessions'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('stocktake_sessions'::text))"
  },
  {
    "tablename": "storage_shelves_and_bins",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('storage_shelves_and_bins'::text))",
    "with_check": null
  },
  {
    "tablename": "storage_shelves_and_bins",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('storage_shelves_and_bins'::text))"
  },
  {
    "tablename": "storage_shelves_and_bins",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "storage_shelves_and_bins",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('storage_shelves_and_bins'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('storage_shelves_and_bins'::text))"
  },
  {
    "tablename": "subscription_payments",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('subscription_payments'::text))",
    "with_check": null
  },
  {
    "tablename": "subscription_payments",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('subscription_payments'::text))"
  },
  {
    "tablename": "subscription_payments",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "subscription_payments",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('subscription_payments'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('subscription_payments'::text))"
  },
  {
    "tablename": "suppliers",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('suppliers'::text))",
    "with_check": null
  },
  {
    "tablename": "suppliers",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('suppliers'::text))"
  },
  {
    "tablename": "suppliers",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "suppliers",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('suppliers'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('suppliers'::text))"
  },
  {
    "tablename": "system_notifications",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('system_notifications'::text))",
    "with_check": null
  },
  {
    "tablename": "system_notifications",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('system_notifications'::text))"
  },
  {
    "tablename": "system_notifications",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "system_notifications",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('system_notifications'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('system_notifications'::text))"
  },
  {
    "tablename": "teleconsultations",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('teleconsultations'::text))",
    "with_check": null
  },
  {
    "tablename": "teleconsultations",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('teleconsultations'::text))"
  },
  {
    "tablename": "teleconsultations",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "teleconsultations",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('teleconsultations'::text))",
    "with_check": "((is_super_admin() OR ((pharmacy_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('teleconsultations'::text))"
  },
  {
    "tablename": "tenant_branches",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_branches'::text))",
    "with_check": null
  },
  {
    "tablename": "tenant_branches",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_branches'::text))"
  },
  {
    "tablename": "tenant_branches",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "tenant_branches",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_branches'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_branches'::text))"
  },
  {
    "tablename": "tenant_capacity_snapshots",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_capacity_snapshots'::text))",
    "with_check": null
  },
  {
    "tablename": "tenant_capacity_snapshots",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_capacity_snapshots'::text))"
  },
  {
    "tablename": "tenant_capacity_snapshots",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "tenant_capacity_snapshots",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_capacity_snapshots'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('tenant_capacity_snapshots'::text))"
  },
  {
    "tablename": "tenants",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('tenants'::text))",
    "with_check": null
  },
  {
    "tablename": "tenants",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('tenants'::text))"
  },
  {
    "tablename": "tenants",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (id = get_tenant_id()))",
    "with_check": null
  },
  {
    "tablename": "tenants",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('tenants'::text))",
    "with_check": "((is_super_admin() OR (id = get_tenant_id())) AND zenithrx_can_write('tenants'::text))"
  },
  {
    "tablename": "user_active_sessions",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_active_sessions'::text))",
    "with_check": null
  },
  {
    "tablename": "user_active_sessions",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_active_sessions'::text))"
  },
  {
    "tablename": "user_active_sessions",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "user_active_sessions",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_active_sessions'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_active_sessions'::text))"
  },
  {
    "tablename": "user_mfa_settings",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_mfa_settings'::text))",
    "with_check": null
  },
  {
    "tablename": "user_mfa_settings",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_mfa_settings'::text))"
  },
  {
    "tablename": "user_mfa_settings",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "user_mfa_settings",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_mfa_settings'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_mfa_settings'::text))"
  },
  {
    "tablename": "user_password_history",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_password_history'::text))",
    "with_check": null
  },
  {
    "tablename": "user_password_history",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_password_history'::text))"
  },
  {
    "tablename": "user_password_history",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "is_super_admin()",
    "with_check": null
  },
  {
    "tablename": "user_password_history",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "(is_super_admin() AND zenithrx_can_write('user_password_history'::text))",
    "with_check": "(is_super_admin() AND zenithrx_can_write('user_password_history'::text))"
  },
  {
    "tablename": "user_roles",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('user_roles'::text))",
    "with_check": null
  },
  {
    "tablename": "user_roles",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('user_roles'::text))"
  },
  {
    "tablename": "user_roles",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text))",
    "with_check": null
  },
  {
    "tablename": "user_roles",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('user_roles'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('user_roles'::text))"
  },
  {
    "tablename": "users",
    "policyname": "verified_delete",
    "roles": "{authenticated}",
    "cmd": "DELETE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('users'::text))",
    "with_check": null
  },
  {
    "tablename": "users",
    "policyname": "verified_insert",
    "roles": "{authenticated}",
    "cmd": "INSERT",
    "qual": null,
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('users'::text))"
  },
  {
    "tablename": "users",
    "policyname": "verified_read",
    "roles": "{authenticated}",
    "cmd": "SELECT",
    "qual": "(is_super_admin() OR (id = auth.uid()) OR (tenant_id = get_tenant_id()))",
    "with_check": null
  },
  {
    "tablename": "users",
    "policyname": "verified_update",
    "roles": "{authenticated}",
    "cmd": "UPDATE",
    "qual": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('users'::text))",
    "with_check": "((is_super_admin() OR ((tenant_id)::text = (get_tenant_id())::text)) AND zenithrx_can_write('users'::text))"
  }
]
```

## Privileged routines

```json
[
  {
    "proname": "audit_clinical_authorization",
    "arguments": "",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "audit_collaborator_invitation_change",
    "arguments": "",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog, public"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "execute_restore_verification_drill",
    "arguments": "p_snapshot_id uuid, p_drill_type drill_type_enum, p_conducted_by uuid",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "fn_process_subscription_payment",
    "arguments": "p_tenant_id uuid, p_tenant_name text, p_package_tier text, p_billing_cycle text, p_gross_amount_ugx bigint, p_payment_channel text, p_provider_reference text, p_payment_phone text, p_onboarding_source text, p_processed_by_user_id text, p_processed_by_user_name text, p_notes text",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "handle_new_auth_user",
    "arguments": "",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "log_phi_access_event",
    "arguments": "p_patient_id character varying, p_accessor_user_id uuid, p_accessor_name character varying, p_accessor_role character varying, p_accessor_license character varying, p_branch_name character varying, p_purpose phi_access_purpose_enum, p_record_type character varying, p_record_ref character varying, p_is_break_glass boolean, p_break_glass_reason text, p_ip character varying",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "record_and_evaluate_failed_login",
    "arguments": "p_ip character varying, p_email character varying",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "refresh_performance_materialized_views",
    "arguments": "",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "revoke_all_user_sessions",
    "arguments": "p_user_id uuid, p_reason text",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "set_patient_consent",
    "arguments": "p_patient_id character varying, p_category consent_category_enum, p_status consent_status_enum, p_channel character varying, p_captured_by uuid, p_ip character varying, p_sig_hash character varying",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "trigger_on_demand_backup",
    "arguments": "p_backup_type backup_type_enum, p_storage_tier storage_tier_enum, p_initiated_by uuid",
    "security_definer": true,
    "settings": null,
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_commit_operation",
    "arguments": "p_tenant uuid, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,authenticated=X/postgres}"
  },
  {
    "proname": "zenithrx_commit_operation_phase3",
    "arguments": "p_tenant uuid, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "zenithrx_commit_operation_phase4",
    "arguments": "p_tenant uuid, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "zenithrx_grant",
    "arguments": "",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_import_patient_account",
    "arguments": "p_subject text, p_patient uuid, p_profile jsonb, p_hash text, p_review text",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_catalog",
    "arguments": "p_tenant uuid, p_search text",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_command",
    "arguments": "p_subject text, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_command_phase2",
    "arguments": "p_subject text, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_identity",
    "arguments": "p_action text, p_subject text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_sale_reversal",
    "arguments": "",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres}"
  },
  {
    "proname": "zenithrx_patient_staff_command",
    "arguments": "p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,authenticated=X/postgres}"
  },
  {
    "proname": "zenithrx_provider_event",
    "arguments": "p_id uuid, p_action text, p_event jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,service_role=X/postgres}"
  },
  {
    "proname": "zenithrx_stock_command",
    "arguments": "p_tenant uuid, p_key uuid, p_kind text, p_payload jsonb",
    "security_definer": true,
    "settings": [
      "search_path=pg_catalog"
    ],
    "privileges": "{postgres=X/postgres,authenticated=X/postgres}"
  }
]
```
