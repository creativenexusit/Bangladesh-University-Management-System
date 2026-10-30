import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware.js';

export const requireRoles = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to roles [${allowedRoles.join(', ')}]`,
      });
      return;
    }

    next();
  };
};

export const requireDepartmentScope = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  // Central Super Admin has access across all departments
  if (req.user.role === 'CENTRAL_ADMIN') {
    return next();
  }

  // Coordinator / Head must match target department
  const targetDeptId = req.params.departmentId || req.body.departmentId || req.query.departmentId;
  if (
    targetDeptId &&
    req.user.departmentId &&
    req.user.departmentId.toString() !== targetDeptId.toString()
  ) {
    res.status(403).json({
      success: false,
      message: 'Forbidden: You can only manage your own assigned department.',
    });
    return;
  }

  next();
};
