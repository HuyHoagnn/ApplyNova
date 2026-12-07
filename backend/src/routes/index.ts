import { Router } from 'express';
import { verifyToken, requireRole } from '../middlewares/auth';
import * as authCtrl from '../controllers/authController';
import * as cvCtrl from '../controllers/cvController';
import * as companyCtrl from '../controllers/companyController';
import * as jobCtrl from '../controllers/jobController';
import * as appCtrl from '../controllers/applicationController';
import * as connCtrl from '../controllers/connectionController';

const router = Router();

// Auth
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.post('/auth/logout', authCtrl.logout);
router.get('/auth/me', verifyToken, authCtrl.getMe);

// Public Talent Marketplace (Chợ CV)
router.get('/talents', cvCtrl.getPublicTalents);
router.get('/talents/:id', cvCtrl.getPublicCvById);

// Candidate CVs
router.get('/cvs', verifyToken, requireRole('CANDIDATE'), cvCtrl.getMyCvs);
router.post('/cvs', verifyToken, requireRole('CANDIDATE'), cvCtrl.createCv);
router.put('/cvs/:id', verifyToken, requireRole('CANDIDATE'), cvCtrl.updateCv);
router.delete('/cvs/:id', verifyToken, requireRole('CANDIDATE'), cvCtrl.deleteCv);

// Companies
router.get('/companies', companyCtrl.listCompanies);
router.get('/companies/:id', companyCtrl.getCompanyById);
router.get('/my-company', verifyToken, requireRole('RECRUITER'), companyCtrl.getMyCompany);
router.put('/my-company', verifyToken, requireRole('RECRUITER'), companyCtrl.upsertMyCompany);

// Jobs
router.get('/jobs', jobCtrl.listOpenJobs);
router.get('/jobs/:id', jobCtrl.getJobById);
router.get('/my-jobs', verifyToken, requireRole('RECRUITER'), jobCtrl.getMyCompanyJobs);
router.post('/jobs', verifyToken, requireRole('RECRUITER'), jobCtrl.createJob);
router.patch('/jobs/:id/status', verifyToken, requireRole('RECRUITER'), jobCtrl.updateJobStatus);

// Applications
router.post('/applications', verifyToken, requireRole('CANDIDATE'), appCtrl.applyToJob);
router.get('/my-applications', verifyToken, requireRole('CANDIDATE'), appCtrl.getMyApplications);
router.get('/jobs/:jobId/applications', verifyToken, requireRole('RECRUITER'), appCtrl.getJobApplications);
router.patch('/applications/:id/status', verifyToken, requireRole('RECRUITER'), appCtrl.updateApplicationStatus);

// Talent Connections (Chợ CV)
router.post('/connections', verifyToken, requireRole('RECRUITER'), connCtrl.sendConnection);
router.get('/connections', verifyToken, connCtrl.getMyConnections);
router.patch('/connections/:id/respond', verifyToken, requireRole('CANDIDATE'), connCtrl.respondConnection);

export default router;
