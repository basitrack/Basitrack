import { Router, Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Student from '../models/Student';
import Bus from '../models/Bus';
import { runSeed, unlinkedStudent } from '../seed-demo';
import { demoReset } from '../middleware/demoGuard';

const router = Router();

const DEMO_ACCOUNTS: Record<string, { username: string; name: string; role: string; roleAr: string }> = {
  superadmin: {
    username: 'superadmin',
    name: 'System owner',
    role: 'superadmin',
    roleAr: 'System owner (Super Admin)'
  },
  schooladmin: {
    username: 's_admin',
    name: 'Demo school admin',
    role: 'schooladmin',
    roleAr: 'School Admin'
  },
  driver: {
    username: 'driver01',
    name: 'Demo driver',
    role: 'driver',
    roleAr: 'Bus Driver'
  },
  parent: {
    username: 'parent001',
    name: 'Demo parent',
    role: 'parent',
    roleAr: 'Parent'
  }
};

const isDemoEnabled = (): boolean =>
  process.env.DEMO_MODE === 'true';

/**
 * GET /api/demo/credentials
 */
router.get('/credentials', (_req: Request, res: Response): void => {
  if (!isDemoEnabled()) {
    res.status(403).json({
      success: false,
      errorCode: 'DEMO_DISABLED',
      message: 'Demo mode is not enabled here.'
    });
    return;
  }
  res.json({
    success: true,
    data: {
      accounts: DEMO_ACCOUNTS,
      defaultPassword: 'Aa1234'
    }
  });
});

/**
 * GET /api/demo/health
 */
router.get('/health', async (_req: Request, res: Response): Promise<void> => {
  if (!isDemoEnabled()) {
    res.status(403).json({ success: false, errorCode: 'DEMO_DISABLED' });
    return;
  }
  try {
    const [superAdmin, schoolAdmin, driver, parent, busCount, studentCount, assignedStudentCount] = await Promise.all([
      User.findOne({ username: 'superadmin', isActive: true }).lean(),
      User.findOne({ username: 's_admin', isActive: true }).lean(),
      User.findOne({ username: 'driver01', isActive: true }).lean(),
      User.findOne({ username: 'parent001', isActive: true }).lean(),
      Bus.countDocuments({ isActive: true }),
      Student.countDocuments({ isActive: true }),
      Student.countDocuments({ assignedBus: { $ne: null } })
    ]);

    const checks = {
      superadminExists: !!superAdmin,
      schooladminExists: !!schoolAdmin,
      driverExists: !!driver,
      parentExists: !!parent,
      busesReady: busCount >= 1,
      studentsReady: studentCount >= 20,
      studentsAssigned: assignedStudentCount > 0
    };

    const healthy = Object.values(checks).every(Boolean);

    res.json({
      success: true,
      healthy,
      checks,
      stats: {
        buses: busCount,
        students: studentCount,
        assignedStudents: assignedStudentCount
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      healthy: false,
      error: error.message
    });
  }
});

/**
 * POST /api/demo/unlinked-student
 * ID and birth date of a child nobody claimed, so visitors can finish the linking steps.
 */
router.post('/unlinked-student', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  if (!isDemoEnabled()) {
    res.status(403).json({ success: false, errorCode: 'DEMO_DISABLED' });
    return;
  }
  try {
    res.json({ success: true, ...(await unlinkedStudent()) });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/demo/reset
 */
router.post('/reset', async (_req: Request, res: Response): Promise<void> => {
  if (!isDemoEnabled()) {
    res.status(403).json({
      success: false,
      errorCode: 'DEMO_DISABLED',
      message: 'Data reset is available only in demo mode.'
    });
    return;
  }

  try {
    // Two visitors pressing reset together share one run
    await (demoReset.current ??= runSeed().finally(() => { demoReset.current = null; }));
    res.json({
      success: true,
      message: 'Demo data has been reset.'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Could not reset the data',
      error: error.message
    });
  }
});

export default router;
