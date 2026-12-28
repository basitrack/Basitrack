// Sample data for localhost. Adds nothing if any user already exists.
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import School from './models/School';
import User from './models/User';
import Student from './models/Student';
import Bus from './models/Bus';
import { encrypt } from './utils/crypto';

const run = async () => {
  const uri = process.env.MONGO_URI || '';
  if (process.env.NODE_ENV === 'production' || !uri.includes('127.0.0.1')) throw new Error('seed-local only runs on this computer');
  await mongoose.connect(uri);
  if (await User.exists({})) return mongoose.disconnect();

  const password = await bcrypt.hash('basitrack123', 10);
  const school = await School.create({ name: 'Sample Primary School', schoolId: 'SCH-0001', location: { coordinates: [36.8172, -1.2864] } });
  const user = (username: string, role: string, phone: string) => User.create({
    username, role, phone, password, name: username, email: `${username}@basitrack.test`,
    school: role === 'superadmin' ? null : school._id
  });
  await user('owner', 'superadmin', '0700000000');
  await user('schooladmin', 'schooladmin', '0700000001');
  const driver = await user('driver', 'driver', '0700000002');
  const parent = await user('parent', 'parent', '0712000001');
  const bus = await Bus.create({ school: school._id, busId: 'KDA-001A', capacity: 33, driver: driver._id });

  const kids: [string, number, number][] = [['Amani Otieno', 36.8065, -1.2921], ['Baraka Mwangi', 36.8000, -1.2870], ['Zawadi Njeri', 36.8100, -1.2790]];
  for (const [i, [name, lng, lat]] of kids.entries()) {
    await Student.create({
      name, normalizedName: name.toLowerCase(), studentId: `S2600000${i + 1}`, school: school._id,
      nationalId: encrypt(`ADM${i + 1}`), dob: new Date('2016-01-15'), guardianPhone: `071200000${i + 1}`,
      location: { coordinates: [lng, lat] }, assignedBus: bus._id, parentId: i === 0 ? parent._id : null
    });
  }
  console.log('Sample data added.');
  await mongoose.disconnect();
};
run().catch((e) => { console.error(e.message); process.exit(1); });
