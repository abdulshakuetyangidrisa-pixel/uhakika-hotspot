import net from "net";
import { env } from "../config/env";

const privateIPv4Ranges = [
  /^10\./,
  /^127\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./
];

export const isPrivateHost = (host: string): boolean => {
  const normalized = host.trim().toLowerCase();
  if (["localhost", "::1"].includes(normalized)) return true;
  if (net.isIP(normalized) === 4) {
    return privateIPv4Ranges.some((rx) => rx.test(normalized));
  }
  return false;
};

export const assertPublicRouterHostInProduction = (host: string): void => {
  const allowPrivate = env.MIKROTIK_ALLOW_PRIVATE_HOST_IN_PRODUCTION === "true";
  if (env.NODE_ENV === "production" && !allowPrivate && isPrivateHost(host)) {
    throw new Error("Private/local router hosts are blocked in production.");
  }
};
