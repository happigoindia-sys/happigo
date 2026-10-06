import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const nano = customAlphabet(alphabet, 8);

export function bookingPublicId() {
  return `PV-${nano()}`;
}

export function holdToken() {
  return `hld_${nano()}${nano()}`;
}
