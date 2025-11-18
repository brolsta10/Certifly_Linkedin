import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Verify JWT token and attach user to request
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyId: true,
        bio: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

// Check if user has required role
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: `This action requires one of these roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

// Check if user is admin
export const isAdmin = authorize('ADMIN');

// Check if user is recruiter or admin
export const isRecruiterOrAdmin = authorize('RECRUITER', 'ADMIN');

// Check if user is candidate
export const isCandidate = authorize('CANDIDATE');

// Check if user owns the resource or is admin
export const isOwnerOrAdmin = (getUserId) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (req.user.role === 'ADMIN') {
      return next();
    }

    const resourceUserId = typeof getUserId === 'function' 
      ? await getUserId(req) 
      : req.params[getUserId] || req.body[getUserId];

    if (req.user.id !== resourceUserId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    next();
  };
};

// Multi-tenant check: ensure recruiter can only access their company's data
export const checkCompanyAccess = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Admins have access to all companies
  if (req.user.role === 'ADMIN') {
    return next();
  }

  // Recruiters can only access their own company
  if (req.user.role === 'RECRUITER') {
    const companyId = req.params.companyId || req.body.companyId || req.query.companyId;
    
    if (companyId && companyId !== req.user.companyId) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'You can only access your own company data'
      });
    }
  }

  next();
};

export default {
  authenticate,
  authorize,
  isAdmin,
  isRecruiterOrAdmin,
  isCandidate,
  isOwnerOrAdmin,
  checkCompanyAccess
};
