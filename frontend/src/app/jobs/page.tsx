'use client';

import { useEffect, useState } from 'react';
import { Search, MapPin, Briefcase, Building2, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { CvRecord, Job } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [workType, setWorkType] = useState('');

  const [myCvs, setMyCvs] = useState<CvRecord[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<number | ''>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [applyMsg, setApplyMsg] = useState('');
  const [applyError, setApplyError] = useState('');
  const [applying, setApplying] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (workType) params.set('work_type', workType);
      const data = await apiFetch<{ jobs: Job[] }>(`/jobs?${params.toString()}`);
      setJobs(data.jobs);
      if (data.jobs.length > 0 && !selectedJob) {
        const urlJobId =
          typeof window !== 'undefined'
            ? Number(new URLSearchParams(window.location.search).get('jobId'))
            : 0;
        const matched = urlJobId ? data.jobs.find((j) => j.id === urlJobId) : null;
        setSelectedJob(matched || data.jobs[0]);
      }
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workType]);

  useEffect(() => {
    if (user?.role === 'CANDIDATE') {
      apiFetch<{ cvs: CvRecord[] }>('/cvs')
        .then((d) => {
          setMyCvs(d.cvs);
          if (d.cvs.length > 0) setSelectedCvId(d.cvs[0].id);
        })
        .catch(() => {});
    }
  }, [user]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob || !selectedCvId) return;
    if (!consentAccepted) {
      setApplyError('Vui lòng đồng ý xử lý dữ liệu cá nhân theo chính sách để tiếp tục.');
      return;
    }
    setApplying(true);
    setApplyMsg('');
    setApplyError('');
    try {
      const res = await apiFetch<{ application_code?: string; message?: string }>('/applications', {
        method: 'POST',
        body: JSON.stringify({
          job_id: selectedJob.id,
          cv_id: Number(selectedCvId),
          cover_letter: coverLetter,
          consent_accepted: consentAccepted,
        }),
      });
      setApplyMsg(
        res.application_code
          ? `Nộp hồ sơ thành công! Mã hồ sơ: ${res.application_code} (Trạng thái: Mới)`
          : res.message || 'Ứng tuyển thành công!'
      );
      setCoverLetter('');
      setConsentAccepted(false);
    } catch (err: any) {
      setApplyError(err.message || 'Không thể ứng tuyển');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
            placeholder="Tìm chức danh, công ty, kỹ năng..."
            className="w-full rounded-md border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={workType}
          onChange={(e) => setWorkType(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
        >
          <option value="">Tất cả hình thức</option>
          <option value="ONSITE">Onsite</option>
          <option value="HYBRID">Hybrid</option>
          <option value="REMOTE">Remote</option>
        </select>
        <button
          onClick={fetchJobs}
          className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Tìm kiếm
        </button>
      </div>

      {/* Split-Screen 35% / 65% */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List (4 cols) */}
        <div className="space-y-3 lg:col-span-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white p-4" />
            ))
          ) : jobs.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Chưa có tin tuyển dụng phù hợp.
            </div>
          ) : (
            jobs.map((job) => {
              const active = selectedJob?.id === job.id;
              return (
                <button
                  key={job.id}
                  onClick={() => {
                    setSelectedJob(job);
                    setApplyMsg('');
                  }}
                  className={`w-full rounded-lg border p-4 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {job.work_type}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Building2 className="h-3.5 w-3.5" />
                    {job.company_name}
                    {job.is_verified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location || 'Toàn quốc'}
                    </span>
                    <span className="font-medium text-emerald-700">
                      {job.salary_min && job.salary_max
                        ? `${job.salary_min} - ${job.salary_max} ${job.currency}`
                        : 'Thỏa thuận'}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Sticky Detail (8 cols) */}
        <div className="lg:col-span-8">
          {selectedJob ? (
            <div className="sticky top-20 rounded-lg border border-slate-200 bg-white p-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{selectedJob.title}</h2>
                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {selectedJob.company_name} • {selectedJob.location || 'Toàn quốc'} ({selectedJob.work_type})
                    </p>
                  </div>
                  <span className="rounded-md bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                    {selectedJob.salary_min && selectedJob.salary_max
                      ? `${selectedJob.salary_min} - ${selectedJob.salary_max} ${selectedJob.currency}`
                      : 'Lương thỏa thuận'}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-700">
                <div>
                  <h3 className="font-semibold text-slate-900">Mô tả công việc</h3>
                  <p className="mt-1.5 whitespace-pre-line">{selectedJob.description}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Yêu cầu ứng viên</h3>
                  <p className="mt-1.5 whitespace-pre-line">{selectedJob.requirements}</p>
                </div>
              </div>

              {/* Apply Box */}
              <div className="mt-6 border-t border-slate-200 pt-5">
                {user?.role === 'CANDIDATE' ? (
                  myCvs.length > 0 ? (
                    <form onSubmit={handleApply} className="space-y-3">
                      <h3 className="text-sm font-semibold text-slate-900">Ứng tuyển nhanh</h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <select
                          value={selectedCvId}
                          onChange={(e) => setSelectedCvId(Number(e.target.value))}
                          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {myCvs.map((cv) => (
                            <option key={cv.id} value={cv.id}>
                              {cv.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          disabled={applying}
                          className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Briefcase className="h-4 w-4" />
                          {applying ? 'Đang nộp...' : 'Nộp CV ngay'}
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Thư giới thiệu (Cover letter - không bắt buộc)..."
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                      />
                      <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentAccepted}
                          onChange={(e) => {
                            setConsentAccepted(e.target.checked);
                            if (e.target.checked) setApplyError('');
                          }}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                        />
                        <span>
                          Tôi đồng ý xử lý dữ liệu cá nhân theo chính sách bảo mật (Nghị định 13/2023/NĐ-CP) để phục vụ quy trình tuyển dụng.
                        </span>
                      </label>
                      {applyError && <p className="text-sm font-medium text-red-600">{applyError}</p>}
                      {applyMsg && <p className="text-sm font-medium text-emerald-700">{applyMsg}</p>}
                    </form>
                  ) : (
                    <p className="text-sm text-slate-600">
                      Bạn chưa có CV nào. Hãy vào mục <strong>Tạo CV</strong> để tạo hồ sơ trước khi ứng tuyển.
                    </p>
                  )
                ) : (
                  <p className="text-sm text-slate-500">
                    Đăng nhập bằng tài khoản <strong>Ứng viên</strong> để nộp CV vào vị trí này.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Chọn một tin tuyển dụng bên trái để xem chi tiết.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
