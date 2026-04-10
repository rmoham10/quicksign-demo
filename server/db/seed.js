// Run this ONCE after `npm install` to create a fresh admin account:
//   node db/seed.js
const bcrypt = require('bcryptjs');
const fs     = require('path');
const path   = require('path');

const DATA = path.join(__dirname, 'data.json');

async function seed() {
  const hash = await bcrypt.hash('Admin1234!', 12);
  const data = {
    users: [{
      id: 1,
      full_name: 'Demo Admin',
      email: 'admin@quicksign.com',
      password_hash: hash,
      phone: '+10000000000',
      role: 'Admin',
      tier: 'standard',
      email_verified: 1,
      phone_verified: 1,
      created_at: new Date().toISOString(),
    }],
    email_verifications: [],
    phone_verifications: [],
    _nextId: { users: 2, email_verifications: 1, phone_verifications: 1 }
  };
  require('fs').writeFileSync(DATA, JSON.stringify(data, null, 2));
  console.log('✅ Seeded admin@quicksign.com / Admin1234!');
}
seed();
