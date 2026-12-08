'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, MapPin, Globe, CheckCircle2, X, Briefcase } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Company, Job } from '@/lib/types';

interface DemoJobItem {
  id: number;
  title: string;
  salary: string;
  location: string;
  work_type: 'ONSITE' | 'HYBRID' | 'REMOTE';
  description: string;
  requirements: string;
}

const DEMO_COMPANIES: Company[] = [
  {
    id: 101,
    recruiter_id: 1,
    name: 'FPT Software',
    website: 'https://fptsoftware.com',
    location: 'Hà Nội',
    company_size: '1000+ nhân viên',
    description: 'Doanh nghiệp xuất khẩu phần mềm và chuyển đổi số hàng đầu Việt Nam.',
    is_verified: true,
    open_jobs_count: 2,
  },
  {
    id: 102,
    recruiter_id: 2,
    name: 'VNG Corporation',
    website: 'https://vng.com.vn',
    location: 'TP. Hồ Chí Minh',
    company_size: '1000+ nhân viên',
    description: 'Công ty công nghệ hàng đầu với hệ sinh thái Zalo, Zing, Cloud và Game.',
    is_verified: true,
    open_jobs_count: 2,
  },
  {
    id: 103,
    recruiter_id: 3,
    name: 'MoMo (M_Service)',
    website: 'https://momo.vn',
    location: 'TP. Hồ Chí Minh',
    company_size: '500-1000 nhân viên',
    description: 'Siêu ứng dụng thanh toán số và tài chính cá nhân hàng đầu tại Việt Nam.',
    is_verified: true,
    open_jobs_count: 2,
  },
  {
    id: 104,
    recruiter_id: 4,
    name: 'KiotViet Software',
    website: 'https://kiotviet.vn',
    location: 'Hà Nội',
    company_size: '500-1000 nhân viên',
    description: 'Nền tảng quản lý bán hàng phổ biến nhất cho doanh nghiệp vừa và nhỏ.',
    is_verified: true,
    open_jobs_count: 1,
  },
  {
    id: 105,
    recruiter_id: 5,
    name: 'Base.vn Enterprise',
    website: 'https://base.vn',
    location: 'Hà Nội',
    company_size: '200-500 nhân viên',
    description: 'Nền tảng quản trị doanh nghiệp toàn diện SaaS hàng đầu Việt Nam.',
    is_verified: true,
    open_jobs_count: 1,
  },
  {
    id: 106,
    recruiter_id: 6,
    name: 'Shopee Vietnam',
    website: 'https://shopee.vn',
    location: 'TP. Hồ Chí Minh',
    company_size: '1000+ nhân viên',
    description: 'Nền tảng thương mại điện tử hàng đầu Đông Nam Á và Đài Loan.',
    is_verified: true,
    open_jobs_count: 1,
  },
];

const DEMO_JOBS_BY_COMPANY: Record<number, DemoJobItem[]> = {
  101: [
    {
      id: 1001,
      title: 'Full-stack Developer (React + Node.js)',
      salary: '25 - 40 triệu VND',
      location: 'Hà Nội',
      work_type: 'HYBRID',
      description: 'Tham gia phát triển hệ thống quản trị doanh nghiệp cho khách hàng Nhật Bản và Âu Mỹ.',
      requirements: 'Có từ 2 năm kinh nghiệm React, Node.js, SQL và làm việc theo quy trình Agile.',
    },
    {
      id: 1002,
      title: 'QA / Automation Tester',
      salary: '15 - 24 triệu VND',
      location: 'Đà Nẵng',
      work_type: 'ONSITE',
      description: 'Viết test case, thực hiện kiểm thử tự động với Playwright/Selenium.',
      requirements: 'Tư duy logic tốt, có kinh nghiệm kiểm thử web/API.',
    },
  ],
  102: [
    {
      id: 1003,
      title: 'Backend Go / Node.js Engineer',
      salary: '28 - 45 triệu VND',
      location: 'TP. Hồ Chí Minh',
      work_type: 'ONSITE',
      description: 'Xây dựng hệ thống microservices chịu tải cao cho hàng triệu người dùng.',
      requirements: 'Thành thạo Go hoặc Node.js, MySQL, Redis, Kafka.',
    },
    {
      id: 1004,
      title: 'Product UI/UX Designer',
      salary: '18 - 28 triệu VND',
      location: 'TP. Hồ Chí Minh',
      work_type: 'HYBRID',
      description: 'Thiết kế wireframe, prototype trên Figma và xây dựng Design System.',
      requirements: 'Có portfolio sản phẩm thực tế, thành thạo Figma.',
    },
  ],
  103: [
    {
      id: 1005,
      title: 'Frontend Developer (Next.js / TypeScript)',
      salary: '22 - 35 triệu VND',
      location: 'TP. Hồ Chí Minh',
      work_type: 'HYBRID',
      description: 'Phát triển các mini-app và cổng quản trị đối tác trên nền tảng MoMo.',
      requirements: 'Nắm vững React, Next.js, TypeScript và tối ưu hiệu năng web.',
    },
    {
      id: 1006,
      title: 'Business Analyst (Fintech)',
      salary: '20 - 32 triệu VND',
      location: 'TP. Hồ Chí Minh',
      work_type: 'ONSITE',
      description: 'Phân tích nghiệp vụ thanh toán, viết tài liệu SRS và phối hợp với đội kỹ thuật.',
      requirements: 'Có kinh nghiệm làm BA trong lĩnh vực Fintech/E-commerce.',
    },
  ],
  104: [
    {
      id: 1007,
      title: 'ReactJS Developer',
      salary: '18 - 28 triệu VND',
      location: 'Hà Nội',
      work_type: 'ONSITE',
      description: 'Phát triển giao diện phần mềm quản lý bán hàng KiotViet.',
      requirements: 'Từ 1.5 năm kinh nghiệm ReactJS, Redux/Zustand.',
    },
  ],
  105: [
    {
      id: 1008,
      title: 'Product Manager (B2B SaaS)',
      salary: '30 - 45 triệu VND',
      location: 'Hà Nội',
      work_type: 'HYBRID',
      description: 'Định hướng roadmap sản phẩm và làm việc trực tiếp với khách hàng doanh nghiệp.',
      requirements: 'Có ít nhất 2 năm kinh nghiệm làm PM sản phẩm SaaS.',
    },
  ],
  106: [
    {
      id: 1009,
      title: 'Software Engineer (Frontend / Web)',
      salary: '25 - 42 triệu VND',
      location: 'TP. Hồ Chí Minh',
      work_type: 'HYBRID',
      description: 'Xây dựng và tối ưu các trang sự kiện thương mại điện tử lưu lượng truy cập lớn.',
      requirements: 'Thành thạo JavaScript/TypeScript, React, hiểu biết sâu về trình duyệt.',
    },
  ],
};

interface CompanyVisual {
  cover: string;
  logoText: string;
  logoBg: string;
}

const COMPANY_VISUALS: Record<string, CompanyVisual> = {
  'fpt software': {
    cover: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    logoText: 'FPT',
    logoBg: 'bg-gradient-to-br from-orange-500 to-blue-600 text-white',
  },
  'vng corporation': {
    cover: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
    logoText: 'VNG',
    logoBg: 'bg-gradient-to-br from-orange-500 to-red-600 text-white',
  },
  'momo (m_service)': {
    cover: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80',
    logoText: 'MoMo',
    logoBg: 'bg-gradient-to-br from-pink-600 to-rose-500 text-white',
  },
  'công ty cổ phần công nghệ fintech việt': {
    cover: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80',
    logoText: 'FTV',
    logoBg: 'bg-gradient-to-br from-emerald-500 to-teal-700 text-white',
  },
  'kiotviet software': {
    cover: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    logoText: 'KV',
    logoBg: 'bg-gradient-to-br from-sky-500 to-blue-700 text-white',
  },
  'base.vn enterprise': {
    cover: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
    logoText: 'Base',
    logoBg: 'bg-gradient-to-br from-indigo-500 to-violet-700 text-white',
  },
  'shopee vietnam': {
    cover: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
    logoText: 'SP',
    logoBg: 'bg-gradient-to-br from-orange-500 to-red-500 text-white',
  },
};

const FALLBACK_COVERS = [
  'https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',
];

function getCompanyVisual(company: Company): CompanyVisual {
  const key = company.name.trim().toLowerCase();
  if (COMPANY_VISUALS[key]) return COMPANY_VISUALS[key];
  const initials = company.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  return {
    cover: FALLBACK_COVERS[company.id % FALLBACK_COVERS.length],
    logoText: initials || 'CO',
    logoBg: 'bg-gradient-to-br from-[#00B14F] to-emerald-700 text-white',
  };
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companyJobs, setCompanyJobs] = useState<DemoJobItem[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    apiFetch<{ companies: Company[] }>('/companies')
      .then((d) => {
        setCompanies(d.companies.length > 0 ? d.companies : DEMO_COMPANIES);
      })
      .catch(() => setCompanies(DEMO_COMPANIES))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenCompany = async (company: Company) => {
    setSelectedCompany(company);
    if (company.id >= 100 && DEMO_JOBS_BY_COMPANY[company.id]) {
      setCompanyJobs(DEMO_JOBS_BY_COMPANY[company.id]);
      return;
    }

    setLoadingDetail(true);
    try {
      const data = await apiFetch<{ company: Company; jobs: Job[] }>(`/companies/${company.id}`);
      setCompanyJobs(
        data.jobs.map((j) => ({
          id: j.id,
          title: j.title,
          salary:
            j.salary_min && j.salary_max
              ? `${j.salary_min} - ${j.salary_max} ${j.currency}`
              : 'Thỏa thuận',
          location: j.location || 'Toàn quốc',
          work_type: j.work_type,
          description: j.description,
          requirements: j.requirements,
        }))
      );
    } catch {
      setCompanyJobs([]);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="border-l-4 border-[#00B14F] pl-3 text-2xl font-bold text-slate-900">
          Danh sách Công ty hàng đầu
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ấn vào từng công ty để xem chi tiết mô tả công việc, mức lương và các vị trí đang tuyển.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg border border-slate-200 bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((c) => {
            const visual = getCompanyVisual(c);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleOpenCompany(c)}
                className="group flex w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#00B14F] hover:shadow-md"
              >
                {/* Ảnh bìa công ty */}
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src={visual.cover}
                    alt={c.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
                  <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#00B14F] shadow-sm">
                    {c.open_jobs_count || 0} việc làm
                  </span>
                </div>

                {/* Nội dung + Logo nổi */}
                <div className="relative flex flex-1 flex-col px-5 pb-5 pt-3">
                  <div className="-mt-9 mb-3 flex items-end justify-between">
                    {c.logo_url ? (
                      <img
                        src={c.logo_url}
                        alt={c.name}
                        className="h-14 w-14 rounded-xl border-2 border-white bg-white object-contain p-1 shadow-md"
                      />
                    ) : (
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 border-white text-sm font-extrabold tracking-tight shadow-md ${visual.logoBg}`}
                      >
                        {visual.logoText}
                      </div>
                    )}
                  </div>

                  <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900 group-hover:text-[#00B14F]">
                    <span className="line-clamp-1">{c.name}</span>
                    {c.is_verified && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B14F]" />}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">{c.company_size || 'Quy mô chưa cập nhật'}</p>

                  {c.description && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">{c.description}</p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-slate-500">
                    {c.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" /> {c.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1 font-semibold text-[#00B14F]">
                      <Globe className="h-3.5 w-3.5" /> Xem chi tiết
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Modal Chi tiết Công ty & Việc làm */}
      {selectedCompany && (() => {
        const modalVisual = getCompanyVisual(selectedCompany);
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="relative h-40 w-full overflow-hidden bg-slate-100">
              <img
                src={modalVisual.cover}
                alt={selectedCompany.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <button
                onClick={() => setSelectedCompany(null)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-slate-600 shadow hover:bg-white hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
            <div className="-mt-12 flex items-end gap-4 border-b border-slate-200 pb-4">
              <div
                className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-white text-base font-extrabold shadow-md ${modalVisual.logoBg}`}
              >
                {modalVisual.logoText}
              </div>
              <div className="pt-6">
                <h2 className="flex items-center gap-1.5 text-xl font-bold text-slate-900">
                  {selectedCompany.name}
                  {selectedCompany.is_verified && <CheckCircle2 className="h-5 w-5 text-[#00B14F]" />}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedCompany.location} • {selectedCompany.company_size}
                </p>
              </div>
            </div>

            {selectedCompany.description && (
              <p className="mt-4 text-sm leading-relaxed text-slate-700">{selectedCompany.description}</p>
            )}

            <div className="mt-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Briefcase className="h-4 w-4 text-[#00B14F]" />
                Vị trí đang tuyển dụng ({companyJobs.length})
              </h3>

              {loadingDetail ? (
                <p className="mt-3 text-sm text-slate-500">Đang tải danh sách việc làm...</p>
              ) : companyJobs.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Hiện chưa có tin tuyển dụng nào.</p>
              ) : (
                <div className="mt-3 space-y-4">
                  {companyJobs.map((job) => (
                    <div key={job.id} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h4 className="font-bold text-slate-900">{job.title}</h4>
                        <span className="rounded bg-[#E5F7ED] px-2.5 py-0.5 text-xs font-semibold text-[#00B14F]">
                          {job.salary}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {job.location} • Hình thức: {job.work_type}
                      </p>
                      <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                        <p>
                          <strong>Mô tả công việc:</strong> {job.description}
                        </p>
                        <p>
                          <strong>Yêu cầu:</strong> {job.requirements}
                        </p>
                      </div>
                      <div className="mt-3">
                        <Link
                          href="/jobs"
                          className="inline-block rounded-md bg-[#00B14F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#009643]"
                        >
                          Ứng tuyển ngay
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
