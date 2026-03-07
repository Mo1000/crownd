/**
 * Enum for audit log action types
 */
export enum AuditActionEnum {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LOGIN = "login",
  LOGOUT = "logout",
  APPROVE = "approve",
  REJECT = "reject",
  SUSPEND = "suspend",
  ACTIVATE = "activate",
  PAYMENT = "payment",
  REFUND = "refund",
  EXPORT = "export",
  OTHER = "other",
}

/**
 * Enum for audit log entity types
 */
export enum AuditEntityEnum {
  USER = "user",
  EVENT = "event",
  CATEGORY = "category",
  NOMINEE = "nominee",
  VOTE = "vote",
  CREDIT_TRANSACTION = "credit_transaction",
  VOTE_TRANSACTION = "vote_transaction",
  ORGANIZER = "organizer",
  SYSTEM = "system",
}
