import AuditLog from '../models/AuditLog.js'

export async function recordAudit({ actor, action, entityType, entityId, metadata }) {
  return AuditLog.create({ actor, action, entityType, entityId: entityId ?? null, metadata: metadata ?? {} })
}
