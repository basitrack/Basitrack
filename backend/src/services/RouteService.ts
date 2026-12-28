import Student from '../models/Student';
import User from '../models/User';
import Route from '../models/Route';
import { AppError } from '../utils/AppError';

export class RouteService {
  private static async assertOwnSchool(school: string, students?: string[], driver?: string | null) {
    const ids = [...new Set((students || []).map(String))];
    if (ids.length && await Student.countDocuments({ _id: { $in: ids }, school }) !== ids.length) {
      throw new AppError(403, 'ACCESS_DENIED');
    }
    if (driver && !await User.exists({ _id: driver, school, role: 'driver' })) {
      throw new AppError(403, 'ACCESS_DENIED');
    }
  }

  static async createRoute(schoolId: string, data: {
    name: string;
    students?: string[];
    polyline?: string;
    driver?: string | null;
    estimatedDuration?: number | null;
  }) {
    const { name, students, polyline, driver, estimatedDuration } = data;

    if (!name) {
      throw new AppError(400, 'VALIDATION_ERROR');
    }

    await this.assertOwnSchool(schoolId, students, driver);

    return Route.create({
      school: schoolId,
      name,
      students: students || [],
      polyline: polyline || '',
      driver: driver || null,
      estimatedDuration: estimatedDuration || null
    });
  }

  static async listRoutes(schoolId: string) {
    return Route.find({ school: schoolId, isActive: true })
      .populate('driver', 'name username')
      .populate('students', 'name location') // Populate students to show on map
      .sort({ createdAt: -1 });
  }

  static async updateRoute(schoolId: string, id: string, data: {
    name?: string;
    students?: string[];
    polyline?: string;
    driver?: string | null;
    estimatedDuration?: number | null;
  }) {
    const route = await Route.findOne({ _id: id, school: schoolId });
    if (!route) {
      throw new AppError(404, 'ROUTE_NOT_FOUND');
    }

    const { name, students, polyline, driver, estimatedDuration } = data;
    await this.assertOwnSchool(schoolId, students, driver);
    if (name !== undefined) route.name = name;
    if (students !== undefined) route.students = students as any;
    if (polyline !== undefined) route.polyline = polyline;
    if (driver !== undefined) route.driver = driver as any;
    if (estimatedDuration !== undefined) route.estimatedDuration = estimatedDuration;

    await route.save();
    return route;
  }

  static async removeRoute(schoolId: string, id: string) {
    const route = await Route.findOne({ _id: id, school: schoolId });
    if (!route) {
      throw new AppError(404, 'ROUTE_NOT_FOUND');
    }

    route.isActive = false;
    await route.save();
    return route;
  }
}
