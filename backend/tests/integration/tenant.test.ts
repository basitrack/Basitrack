import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import '../../src/models/User';
import School from '../../src/models/School';
import Student from '../../src/models/Student';
import { RouteService } from '../../src/services/RouteService';

it('one school cannot attach another school\'s child to a route', async () => {
  const server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
  const a = await School.create({ name: 'A', schoolId: 'A' });
  const b = await School.create({ name: 'B', schoolId: 'B' });
  const child = await Student.create({ name: 'B child', studentId: 'S1', school: b._id, nationalId: 'x', dob: new Date(), normalizedName: 'b' });
  await expect(RouteService.createRoute(String(a._id), { name: 'r', students: [String(child._id)] })).rejects.toThrow();
  await mongoose.disconnect();
  await server.stop();
}, 60000);
