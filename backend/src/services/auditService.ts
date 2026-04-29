import { prisma } from "../config/prisma";

export const logAudit = async (args: {
  adminId?: string;
  action: string;
  entity: string;
  entityId?: string;
  success?: boolean;
  message?: string;
  payload?: unknown;
}) => {
  await prisma.auditLog.create({
    data: {
      adminId: args.adminId,
      action: args.action,
      entity: args.entity,
      entityId: args.entityId,
      success: args.success ?? true,
      message: args.message,
      payload: (args.payload as object | undefined) ?? undefined
    }
  });
};
