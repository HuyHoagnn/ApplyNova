'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Briefcase, FileText, Building2, CheckCircle2, ChevronRight } from 'lucide-react';
import { JobMarketDashboard } from '@/components/JobMarketDashboard';

const DEMO_JOBS = [
  {
    id: 1,
    title: 'Frontend Developer (Next.js / TypeScript)',
    company: 'Công ty Cổ phần Công nghệ FinTech Việt',
    logoText: 'FTV',
    logoBg: 'bg-gradient-to-br from-emerald-500 to-teal-700 text-white',
    salary: '20 - 30 triệu',
    location: 'Hà Nội',
    tag: 'HOT',
  },
  {
    id: 2,
    title: 'Backend Node.js / Express Developer',
    company: 'VNG Digital Business',
    logoText: 'VNG',
    logoBg: 'bg-gradient-to-br from-orange-500 to-red-600 text-white',
    salary: '25 - 38 triệu',
    location: 'TP. Hồ Chí Minh',
    tag: 'MỚI',
  },
  {
    id: 3,
    title: 'UI/UX Designer (Product SaaS)',
    company: 'Base.vn Enterprise',
    logoText: 'Base',
    logoBg: 'bg-gradient-to-br from-indigo-500 to-violet-700 text-white',
    salary: '18 - 25 triệu',
    location: 'Hà Nội',
    tag: 'HOT',
  },
  {
    id: 4,
    title: 'Full-stack Developer (React + MySQL)',
    company: 'KiotViet Software',
    logoText: 'KV',
    logoBg: 'bg-gradient-to-br from-sky-500 to-blue-700 text-white',
    salary: '22 - 35 triệu',
    location: 'TP. Hồ Chí Minh',
    tag: 'MỚI',
  },
  {
    id: 5,
    title: 'QA / Tester (Automation)',
    company: 'FPT Software',
    logoText: 'FPT',
    logoBg: 'bg-gradient-to-br from-orange-500 to-blue-600 text-white',
    salary: '15 - 22 triệu',
    location: 'Đà Nẵng',
    tag: '',
  },
  {
    id: 6,
    title: 'Business Analyst (BA)',
    company: 'Momo E-Wallet',
    logoText: 'MoMo',
    logoBg: 'bg-gradient-to-br from-pink-600 to-rose-500 text-white',
    salary: '20 - 28 triệu',
    location: 'TP. Hồ Chí Minh',
    tag: 'HOT',
  },
];

const DEMO_COMPANIES = [
  {
    name: 'FPT Software',
    industry: 'Công nghệ thông tin',
    jobs: 24,
    logoText: 'FPT',
    logoBg: 'bg-gradient-to-br from-orange-500 to-blue-600 text-white',
  },
  {
    name: 'VNG Corporation',
    industry: 'Internet / Game / Cloud',
    jobs: 18,
    logoText: 'VNG',
    logoBg: 'bg-gradient-to-br from-orange-500 to-red-600 text-white',
  },
  {
    name: 'MoMo (M_Service)',
    industry: 'Fintech / Thanh toán',
    jobs: 12,
    logoText: 'MoMo',
    logoBg: 'bg-gradient-to-br from-pink-600 to-rose-500 text-white',
  },
  {
    name: 'KiotViet',
    industry: 'Phần mềm quản lý',
    jobs: 9,
    logoText: 'KV',
    logoBg: 'bg-gradient-to-br from-sky-500 to-blue-700 text-white',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (location) params.set('location', location);
    router.push(`/jobs?${params.toString()}`);
  };

  return (
    <div className="bg-[#F4F5F5]">
      {/* TopCV Hero Search Section */}
      <section className="bg-gradient-to-r from-[#083A27] via-[#0B4B32] to-[#083A27] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold sm:text-3xl">
              Tìm việc làm nhanh 24h, việc làm mới nhất trên toàn quốc.
            </h1>
            <p className="mt-2 text-sm text-emerald-100">
              Tiếp cận 40,000+ tin tuyển dụng việc làm mỗi ngày từ hàng nghìn doanh nghiệp uy tín tại Việt Nam
            </p>
          </div>

          {/* Search Bar 1:1 TopCV */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-6 flex max-w-4xl flex-col gap-2 rounded-lg bg-white p-2 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Vị trí tuyển dụng, tên công ty..."
                className="w-full rounded-md py-2 pl-10 pr-3 text-sm text-slate-900 focus:outline-none"
              />
            </div>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <div className="relative sm:w-48">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-md bg-white py-2 pl-9 pr-3 text-sm text-slate-700 focus:outline-none"
              >
                <option value="">Tất cả địa điểm</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
              </select>
            </div>

            <button
              type="submit"
              className="rounded-md bg-[#00B14F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#009643]"
            >
              Tìm kiếm
            </button>
          </form>

          {/* Quick Stats */}
          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-6 text-xs text-emerald-100">
            <span>Việc làm mới 24h: <strong className="text-white">2,450+</strong></span>
            <span>Việc làm đang tuyển: <strong className="text-white">41,200+</strong></span>
            <span>Công ty đang tuyển: <strong className="text-white">12,800+</strong></span>
          </div>
        </div>
      </section>

      {/* Thị trường việc làm hôm nay */}
      <JobMarketDashboard />

      {/* Việc làm tốt nhất */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="border-l-4 border-[#00B14F] pl-3 text-xl font-bold text-slate-900">
            Việc làm tốt nhất
          </h2>
          <Link href="/jobs" className="flex items-center gap-1 text-sm font-semibold text-[#00B14F] hover:underline">
            Xem tất cả <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_JOBS.map((job) => (
            <Link
              key={job.id}
              href={`/jobs?jobId=${job.id}`}
              className="group flex gap-3 rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-[#00B14F]"
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tracking-tight shadow-sm ${job.logoBg}`}
              >
                {job.logoText}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-[#00B14F]">
                    {job.title}
                  </h3>
                  {job.tag && (
                    <span className="shrink-0 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                      {job.tag}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500">{job.company}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#E5F7ED] px-2 py-0.5 text-[11px] font-semibold text-[#00B14F]">
                    {job.salary}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                    {job.location}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Banner Tạo CV & Chợ CV */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-6">
            <div>
              <span className="rounded bg-[#E5F7ED] px-2 py-0.5 text-xs font-semibold text-[#00B14F]">
                Công cụ miễn phí
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Tạo CV chuẩn ApplyNova</h3>
              <p className="mt-1 text-sm text-slate-600">
                Chỉnh sửa trực tiếp, xem trước bản A4 và xuất PDF chỉ trong 1 phút.
              </p>
              <Link
                href="/cv-builder"
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#00B14F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009643]"
              >
                <FileText className="h-4 w-4" /> Tạo CV ngay
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-6">
            <div>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                Dành cho Nhà tuyển dụng
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Chợ CV — Tìm ứng viên chủ động</h3>
              <p className="mt-1 text-sm text-slate-600">
                Lọc hồ sơ ứng viên đang bật tìm việc theo kỹ năng và gửi lời mời phỏng vấn.
              </p>
              <Link
                href="/talents"
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#00B14F] px-4 py-2 text-sm font-semibold text-[#00B14F] hover:bg-[#E5F7ED]"
              >
                Khám phá Chợ CV
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Top Công ty hàng đầu */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="border-l-4 border-[#00B14F] pl-3 text-xl font-bold text-slate-900">
            Top Công ty hàng đầu
          </h2>
          <Link href="/companies" className="flex items-center gap-1 text-sm font-semibold text-[#00B14F] hover:underline">
            Xem tất cả <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_COMPANIES.map((c) => (
            <Link
              key={c.name}
              href="/companies"
              className="rounded-lg border border-slate-200 bg-white p-4 text-center transition-colors hover:border-[#00B14F]"
            >
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-sm font-extrabold tracking-tight shadow-sm ${c.logoBg}`}
              >
                {c.logoText}
              </div>
              <h3 className="mt-3 flex items-center justify-center gap-1 text-sm font-bold text-slate-900">
                {c.name}
                <CheckCircle2 className="h-3.5 w-3.5 text-[#00B14F]" />
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">{c.industry}</p>
              <span className="mt-2 inline-block rounded bg-[#E5F7ED] px-2.5 py-0.5 text-xs font-semibold text-[#00B14F]">
                {c.jobs} việc làm
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
