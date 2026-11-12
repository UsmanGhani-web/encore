import request from 'supertest'
import app from '../src/app.js'
import User from '../src/models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { JWT_SECRET, JWT_EXPIRES_IN } from '../src/config/jwt.js'

/** Issue a JWT directly — no OTP step — for test helpers */
function signTestToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export async function registerUser({ name, email, password = 'Password123', role = 'attendee', companyName }) {
  const res = await request(app).post('/api/auth/register').send({ name, email, password, role, companyName })
  // Registration returns token directly (no OTP on register)
  return res.body // { token, user }
}

/** Create an admin user directly in DB and mint a token (bypasses OTP) */
export async function createAdmin({ email = 'admin@test.dev' } = {}) {
  const passwordHash = await bcrypt.hash('Password123', 10)
  const admin = await User.create({ name: 'Admin', email, passwordHash, role: 'admin', accountStatus: 'active' })
  const token = signTestToken(admin)
  return { user: admin, token }
}

export async function approveOrganizer(adminToken, organizerId) {
  return request(app)
    .patch(`/api/admin/users/${organizerId}/organizer-status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ organizerStatus: 'approved' })
}
