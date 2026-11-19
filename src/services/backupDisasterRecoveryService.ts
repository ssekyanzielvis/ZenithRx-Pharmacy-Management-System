import type {BackupDRPolicy,BackupSnapshot,DRRestoreDrill,DRReplicationNode,DRIncidentRunbook,BackupType,StorageTier,DrillType} from '../types/backupDrTypes';
// Legacy database rows and RPCs record metadata, not independently verified backup artifacts.
// Fail closed until an authenticated backup executor and evidence verifier are integrated.
const unavailable=()=>new Error('Backup automation is not connected. No backup or restore has been verified. Use the approved operations runbook and provider evidence.');
export class BackupDisasterRecoveryService {
 static async getActivePolicy():Promise<BackupDRPolicy>{throw unavailable();}
 static async getSnapshots():Promise<BackupSnapshot[]>{throw unavailable();}
 static async getRestoreDrills():Promise<DRRestoreDrill[]>{throw unavailable();}
 static async getReplicationNodes():Promise<DRReplicationNode[]>{throw unavailable();}
 static async getRunbooks():Promise<DRIncidentRunbook[]>{throw unavailable();}
 static async triggerBackup(_type?:BackupType,_tier?:StorageTier):Promise<BackupSnapshot>{throw unavailable();}
 static async runRestoreDrill(_id:string,_type?:DrillType):Promise<DRRestoreDrill>{throw unavailable();}
}
