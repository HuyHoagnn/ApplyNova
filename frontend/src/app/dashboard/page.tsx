'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Lock, Eye, Plus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { CvRecord, Job } from '@/lib/types';

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Mới',
  VIEWED: 'Lọt sàng lọc',
  INTERVIEW: 'Phỏng vấn',
  OFFERED: 'Đề xuất nhận',
  REJECTED: 'Từ chối',
};

const formatAppCode = (id: number) => `APP${String(id).padStart(3, '0')}`;

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [cvs, setCvs] = useState<CvRecord[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);

  // Recruiter states
  const [companyName, setCompanyName] = useState('');
  const [companyLocation, setCompanyLocation] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [companyDesc, setCompanyDesc] = useState('');
  const [companyMsg, setCompanyMsg] = useState('');

  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [jobApplications, setJobApplications] = useState<any[]>([]);
  const [jobTitle, setJobTitle] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobWorkType, setJobWorkType] = useState<'ONSITE' | 'HYBRID' | 'REMOTE'>('ONSITE');
  const [jobDesc, setJobDesc] = useState('');
  const [jobReq, setJobReq] = useState('');
  const [jobMsg, setJobMsg] = useState('');

  const loadData = async () => {
    if (!user) return;
    if (user.role === 'CANDIDATE') {
      const [cvRes, appRes, connRes] = await Promise.all([
        apiFetch<{ cvs: CvRecord[] }>('/cvs').catch(() => ({ cvs: [] })),
        apiFetch<{ applications: any[] }>('/my-applications').catch(() => ({ applications: [] })),
        apiFetch<{ connections: any[] }>('/connections').catch(() => ({ connections: [] })),
      ]);
      setCvs(cvRes.cvs);
      setApplications(appRes.applications);
      setConnections(connRes.connections);
    } else if (user.role === 'RECRUITER') {
      const [compRes, jobsRes, connRes] = await Promise.all([
        apiFetch<{ company: any }>('/my-company').catch(() => ({ company: null })),
        apiFetch<{ jobs: Job[] }>('/my-jobs').catch(() => ({ jobs: [] })),
        apiFetch<{ connections: any[] }>('/connections').catch(() => ({ connections: [] })),
      ]);
      if (compRes.company) {
        setCompanyName(compRes.company.name || '');
        setCompanyLocation(compRes.company.location || '');
        setCompanySize(compRes.company.company_size || '');
        setCompanyDesc(compRes.company.description || '');
      }
      setMyJobs(jobsRes.jobs);
      setConnections(connRes.connections);
      if (jobsRes.jobs.length > 0) {
        const targetId = selectedJobId ?? jobsRes.jobs[0].id;
        setSelectedJobId(targetId);
        const appRes = await apiFetch<{ applications: any[] }>(`/jobs/${targetId}/applications`).catch(() => ({
          applications: [],
        }));
        setJobApplications(appRes.applications);
      }
    }
  };

  const loadJobApplications = async (jobId: number) => {
    setSelectedJobId(jobId);
    const appRes = await apiFetch<{ applications: any[] }>(`/jobs/${jobId}/applications`).catch(() => ({
      applications: [],
    }));
    setJobApplications(appRes.applications);
  };

  const updateAppStatus = async (appId: number, status: string) => {
    await apiFetch(`/applications/${appId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (selectedJobId) {
      await loadJobApplications(selectedJobId);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const toggleCvPublic = async (cv: CvRecord) => {
    await apiFetch(`/cvs/${cv.id}`, {
      method: 'PUT',
      body: JSON.stringify({ is_public: !cv.is_public }),
    });
    loadData();
  };

  const respondConnection = async (id: number, status: 'ACCEPTED' | 'DECLINED') => {
    await apiFetch(`/connections/${id}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompanyMsg('');
    try {
      await apiFetch('/my-company', {
        method: 'PUT',
        body: JSON.stringify({
          name: companyName,
          location: companyLocation,
          company_size: companySize,
          description: companyDesc,
        }),
      });
      setCompanyMsg('Đã lưu hồ sơ công ty!');
    } catch (err: any) {
      setCompanyMsg(err.message || 'Lỗi lưu hồ sơ công ty');
    }
  };

  const createJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setJobMsg('');
    try {
      await apiFetch('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: jobTitle,
          location: jobLocation,
          work_type: jobWorkType,
          description: jobDesc,
          requirements: jobReq,
        }),
      });
      setJobMsg('Đăng tin tuyển dụng thành công!');
      setJobTitle('');
      setJobDesc('');
      setJobReq('');
      loadData();
    } catch (err: any) {
      setJobMsg(err.message || 'Lỗi đăng tin');
    }
  };

  if (authLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Đang tải...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-slate-600">Vui lòng đăng nhập để truy cập bảng điều khiển.</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bảng điều khiển</h1>
          <p className="text-sm text-slate-600">
            Xin chào, <strong>{user.full_name}</strong> ({user.role === 'RECRUITER' ? 'Nhà tuyển dụng' : 'Ứng viên'})
          </p>
        </div>
        {user.role === 'CANDIDATE' && (
          <Link
            href="/cv-builder"
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Tạo CV mới
          </Link>
        )}
      </div>

      {user.role === 'CANDIDATE' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* My CVs */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">CV của tôi ({cvs.length})</h2>
            <div className="mt-4 space-y-3">
              {cvs.length === 0 ? (
                <p className="text-sm text-slate-500">Bạn chưa tạo CV nào.</p>
              ) : (
                cvs.map((cv) => (
                  <div key={cv.id} className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                    <div>
                      <p className="font-medium text-slate-900">{cv.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" /> {cv.view_count} lượt xem
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => toggleCvPublic(cv)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                        cv.is_public
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {cv.is_public ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      {cv.is_public ? 'Công khai' : 'Riêng tư'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Incoming Connections */}
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">Lời mời từ Nhà tuyển dụng ({connections.length})</h2>
            <div className="mt-4 space-y-3">
              {connections.length === 0 ? (
                <p className="text-sm text-slate-500">Chưa có lời mời kết nối nào.</p>
              ) : (
                connections.map((c) => (
                  <div key={c.id} className="rounded-md border border-slate-200 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">{c.offered_position || 'Mời phỏng vấn'}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Từ: {c.company_name || c.recruiter_name}</p>
                    <p className="text-xs text-slate-700">{c.message}</p>
                    {c.status === 'SENT' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => respondConnection(c.id, 'ACCEPTED')}
                          className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
                        >
                          Chấp nhận
                        </button>
                        <button
                          onClick={() => respondConnection(c.id, 'DECLINED')}
                          className="rounded border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600"
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* My Applications */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2">
            <h2 className="text-base font-semibold text-slate-900">Lịch sử ứng tuyển ({applications.length})</h2>
            <div className="mt-4 space-y-2">
              {applications.length === 0 ? (
                <p className="text-sm text-slate-500">Bạn chưa ứng tuyển công việc nào.</p>
              ) : (
                applications.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-md border border-slate-200 p-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {formatAppCode(a.id)}
                        </span>
                        <p className="font-medium text-slate-900">{a.job_title}</p>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{a.company_name} • {a.work_type}</p>
                    </div>
                    <span className="rounded bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      {STATUS_LABELS[a.status] || a.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Company Profile */}
          <form onSubmit={saveCompany} className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Hồ sơ công ty</h2>
            <input
              required
              placeholder="Tên công ty"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Địa điểm"
                value={companyLocation}
                onChange={(e) => setCompanyLocation(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                placeholder="Quy mô (VD: 50-100 nhân viên)"
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Giới thiệu công ty..."
              value={companyDesc}
              onChange={(e) => setCompanyDesc(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-700">{companyMsg}</span>
              <button type="submit" className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white">
                Lưu công ty
              </button>
            </div>
          </form>

          {/* Post a Job */}
          <form onSubmit={createJob} className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Đăng tin tuyển dụng mới</h2>
            <input
              required
              placeholder="Tiêu đề vị trí (VD: Backend Node.js)"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Địa điểm"
                value={jobLocation}
                onChange={(e) => setJobLocation(e.target.value)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <select
                value={jobWorkType}
                onChange={(e) => setJobWorkType(e.target.value as any)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value="ONSITE">Onsite</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Mô tả công việc..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Yêu cầu ứng viên..."
              value={jobReq}
              onChange={(e) => setJobReq(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-700">{jobMsg}</span>
              <button type="submit" className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white">
                Đăng tin
              </button>
            </div>
          </form>

          {/* My Jobs & Recruiter Application Dashboard (Hình 2.6) */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Tin tuyển dụng đã đăng ({myJobs.length})</h2>
              <div className="mt-3 space-y-2">
                {myJobs.length === 0 ? (
                  <p className="text-sm text-slate-500">Chưa có tin tuyển dụng nào.</p>
                ) : (
                  myJobs.map((j) => (
                    <div
                      key={j.id}
                      onClick={() => loadJobApplications(j.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-md border p-3 transition-colors ${
                        selectedJobId === j.id
                          ? 'border-emerald-600 bg-emerald-50/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-slate-900">{j.title}</p>
                        <p className="text-xs text-slate-500">
                          {j.location || 'Toàn quốc'} • {j.work_type} • {j.application_count || 0} hồ sơ
                        </p>
                      </div>
                      <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {j.status === 'OPEN' ? 'Đang mở' : 'Đã đóng'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {selectedJobId && (
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Dashboard hồ sơ ứng tuyển (Theo vị trí đang chọn)
                  </h3>
                  <span className="text-xs text-slate-500">
                    Phân quyền: Recruiter chỉ thấy hồ sơ vị trí được phân công
                  </span>
                </div>

                {/* 4 thẻ KPI giống Wireframe Hình 2.6 */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-center">
                    <p className="text-xl font-bold text-slate-900">{jobApplications.length}</p>
                    <p className="text-xs text-slate-600">Tổng hồ sơ</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-center">
                    <p className="text-xl font-bold text-amber-600">
                      {jobApplications.filter((a) => a.status === 'PENDING').length}
                    </p>
                    <p className="text-xs text-slate-600">Chờ sàng lọc</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-center">
                    <p className="text-xl font-bold text-emerald-600">
                      {jobApplications.filter((a) => a.status === 'VIEWED').length}
                    </p>
                    <p className="text-xs text-slate-600">Lọt sàng lọc</p>
                  </div>
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-center">
                    <p className="text-xl font-bold text-blue-600">
                      {jobApplications.filter((a) => a.status === 'INTERVIEW' || a.status === 'OFFERED').length}
                    </p>
                    <p className="text-xs text-slate-600">Phỏng vấn / Đề xuất</p>
                  </div>
                </div>

                {/* Bảng danh sách hồ sơ */}
                {jobApplications.length === 0 ? (
                  <p className="text-sm text-slate-500">Chưa có ứng viên nào nộp hồ sơ cho vị trí này.</p>
                ) : (
                  <div className="overflow-x-auto rounded-md border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-600">
                        <tr>
                          <th className="px-3 py-2">Mã hồ sơ</th>
                          <th className="px-3 py-2">Ứng viên</th>
                          <th className="px-3 py-2">Email</th>
                          <th className="px-3 py-2">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {jobApplications.map((app) => (
                          <tr key={app.id}>
                            <td className="px-3 py-2 font-mono text-xs font-semibold text-slate-700">
                              {formatAppCode(app.id)}
                            </td>
                            <td className="px-3 py-2 font-medium text-slate-900">{app.candidate_name}</td>
                            <td className="px-3 py-2 text-slate-600">{app.candidate_email}</td>
                            <td className="px-3 py-2">
                              <select
                                value={app.status}
                                onChange={(e) => updateAppStatus(app.id, e.target.value)}
                                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                              >
                                {Object.entries(STATUS_LABELS).map(([val, label]) => (
                                  <option key={val} value={val}>
                                    {label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
