import type { StaffPermission, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError, ErrorCode } from "@/lib/errors";
import type { AuthUser } from "@/lib/auth/session";

export async function assertVenueAccess(
  user: AuthUser,
  venueId: string,
  permission?: StaffPermission,
) {
  if (user.role === "PLATFORM_ADMIN") return { kind: "admin" as const };
  const venue = await prisma.venue.findUnique({ where: { id: venueId } });
  if (!venue) throw new AppError(ErrorCode.VENUE_NOT_FOUND, 404);
  if (user.role === "VENUE_OWNER" && venue.ownerId === user.id) {
    return { kind: "owner" as const, venue };
  }
  if (user.role === "VENUE_STAFF") {
    const staff = await prisma.venueStaff.findUnique({
      where: { venueId_userId: { venueId, userId: user.id } },
      include: { permissions: true },
    });
    if (!staff?.isActive) throw new AppError(ErrorCode.FORBIDDEN, 403);
    if (permission && !staff.permissions.some((p) => p.permission === permission)) {
      throw new AppError(ErrorCode.FORBIDDEN, 403);
    }
    return { kind: "staff" as const, venue, staff };
  }
  throw new AppError(ErrorCode.FORBIDDEN, 403);
}

export function canRole(user: AuthUser, roles: UserRole[]) {
  return roles.includes(user.role);
}
