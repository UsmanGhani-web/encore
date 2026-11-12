import bcrypt from 'bcryptjs'

// bcrypt is a maintained, memory-hard-ish adaptive hashing function approved by
// the brief. Cost 12 ≈ 250ms/hash on modern hardware — strong enough for
// interactive logins without hurting the credential rate-limiter's throughput.
export const BCRYPT_ROUNDS = 12

export function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}
