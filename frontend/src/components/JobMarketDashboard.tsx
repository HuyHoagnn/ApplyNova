'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, Bot } from 'lucide-react';

const LATEST_JOBS = [
  {
    id: 1,
    logo: 'MISA',
    logoColor: 'text-blue-600',
    title: 'Nhân Viên Kinh Doanh / Tư Vấn / Sale / Telesales (Cross-sell)',
    company: 'Công ty Cổ phần MISA',
    location: 'Hà Nội',
  },
  {
    id: 2,
    logo: 'FPT',
    logoColor: 'text-orange-600',
    title: 'Chuyên Viên Tư Vấn Giải Pháp Chuyển Đổi Số Doanh Nghiệp',
    company: 'FPT Software',
    location: 'Hà Nội',
  },
  {
    id: 3,
    logo: 'VNG',
    logoColor: 'text-red-600',
    title: 'Senior Product & Performance Marketing (3 Năm Kinh Nghiệm)',
    company: 'VNG Corporation',
    location: 'TP. Hồ Chí Minh',
  },
];

const DEMAND_BY_INDUSTRY = [
  { label: 'Kinh doanh / Bán...', value: 9200, color: '#00E676', barBg: 'from-[#00E676]/40 to-[#00E676]/5' },
  { label: 'Hành chính / Văn...', value: 5800, color: '#3B82F6', barBg: 'from-[#3B82F6]/40 to-[#3B82F6]/5' },
  { label: 'Dịch vụ khách hà...', value: 5100, color: '#F59E0B', barBg: 'from-[#F59E0B]/40 to-[#F59E0B]/5' },
  { label: 'Marketing / Truyề...', value: 4800, color: '#22D3EE', barBg: 'from-[#22D3EE]/40 to-[#22D3EE]/5' },
  { label: 'Tư vấn', value: 4600, color: '#FACC15', barBg: 'from-[#FACC15]/40 to-[#FACC15]/5' },
];

const DEMAND_BY_LOCATION = [
  { label: 'Hà Nội', value: 8900, color: '#00E676', barBg: 'from-[#00E676]/40 to-[#00E676]/5' },
  { label: 'TP. Hồ Chí Minh', value: 8400, color: '#3B82F6', barBg: 'from-[#3B82F6]/40 to-[#3B82F6]/5' },
  { label: 'Đà Nẵng', value: 4200, color: '#F59E0B', barBg: 'from-[#F59E0B]/40 to-[#F59E0B]/5' },
  { label: 'Bình Dương', value: 3100, color: '#22D3EE', barBg: 'from-[#22D3EE]/40 to-[#22D3EE]/5' },
  { label: 'Hải Phòng', value: 2600, color: '#FACC15', barBg: 'from-[#FACC15]/40 to-[#FACC15]/5' },
];

export function JobMarketDashboard() {
  const [filterMode, setFilterMode] = useState<'industry' | 'location'>('industry');
  const bars = filterMode === 'industry' ? DEMAND_BY_INDUSTRY : DEMAND_BY_LOCATION;

  const todayStr = new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#071E22] via-[#0B3B2E] to-[#0D6E3E] p-5 text-white shadow-lg sm:p-6">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">
            Thị trường việc làm hôm nay{' '}
            <span className="text-[#00E676]">{todayStr}</span>
          </h2>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
            Dữ liệu tổng hợp ApplyNova
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Cột trái: AI Mascot + Việc làm mới nhất */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            {/* Minh họa AI nhỏ gọn */}
            <div className="relative flex items-center gap-4 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00E676] to-emerald-700 text-slate-950 shadow-lg shadow-emerald-500/20">
                <Bot className="h-8 w-8" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">ApplyNova AI Insights</p>
                <p className="mt-0.5 text-xs text-emerald-100/80">
                  Cập nhật biến động tuyển dụng &amp; nhu cầu nhân sự theo thời gian thực.
                </p>
              </div>
            </div>

            {/* Việc làm mới nhất */}
            <div>
              <h3 className="mb-2.5 text-sm font-bold text-white">Việc làm mới nhất</h3>
              <div className="space-y-2.5">
                {LATEST_JOBS.map((job) => (
                  <Link
                    key={job.id}
                    href={`/jobs?jobId=${job.id}`}
                    className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5 transition-colors hover:border-[#00E676]/60 hover:bg-white/10"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold shadow-sm ${job.logoColor}`}
                    >
                      {job.logo}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white group-hover:text-[#00E676]">
                        {job.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-emerald-100/75">{job.company}</p>
                      <p className="mt-0.5 text-[11px] text-emerald-200/60">{job.location}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Cột phải: 3 KPI + 2 Biểu đồ */}
          <div className="flex flex-col gap-4 lg:col-span-8">
            {/* 3 Thẻ số liệu */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xl font-extrabold text-white sm:text-2xl">2.719</p>
                <p className="mt-1 text-xs text-emerald-100/80">Việc làm mới 24h gần nhất</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xl font-extrabold text-white sm:text-2xl">35.484</p>
                <p className="mt-1 text-xs text-emerald-100/80">Việc làm đang tuyển</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xl font-extrabold text-white sm:text-2xl">13.339</p>
                <p className="mt-1 text-xs text-emerald-100/80">Công ty đang tuyển</p>
              </div>
            </div>

            {/* 2 Biểu đồ */}
            <div className="grid flex-1 gap-4 md:grid-cols-2">
              {/* Biểu đồ 1: Tăng trưởng cơ hội việc làm */}
              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00E676]/20 text-[#00E676]">
                    <TrendingUp className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-sm font-bold text-white">Tăng trưởng cơ hội việc làm</h3>
                </div>

                <div className="relative h-44 w-full">
                  <svg viewBox="0 0 320 150" className="h-full w-full overflow-visible">
                    {/* Grid lines + Y labels */}
                    {[
                      { y: 15, label: '44.000' },
                      { y: 40, label: '41.000' },
                      { y: 65, label: '39.000' },
                      { y: 90, label: '37.000' },
                      { y: 115, label: '34.000' },
                    ].map((row) => (
                      <g key={row.label}>
                        <line
                          x1="42"
                          y1={row.y}
                          x2="310"
                          y2={row.y}
                          stroke="rgba(255,255,255,0.1)"
                          strokeDasharray="3 3"
                        />
                        <text x="0" y={row.y + 3} fill="rgba(255,255,255,0.65)" fontSize="9">
                          {row.label}
                        </text>
                      </g>
                    ))}

                    {/* Area gradient */}
                    <defs>
                      <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00E676" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#00E676" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    <path
                      d="M 48 52 C 68 42, 76 18, 92 26 C 108 34, 118 68, 134 58 C 150 48, 160 36, 176 44 C 192 52, 200 76, 216 68 C 232 60, 240 105, 256 96 C 272 87, 284 72, 306 106 L 306 118 L 48 118 Z"
                      fill="url(#growthGrad)"
                    />
                    <path
                      d="M 48 52 C 68 42, 76 18, 92 26 C 108 34, 118 68, 134 58 C 150 48, 160 36, 176 44 C 192 52, 200 76, 216 68 C 232 60, 240 105, 256 96 C 272 87, 284 72, 306 106"
                      fill="none"
                      stroke="#00E676"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* X labels */}
                    {[
                      { x: 48, label: '08/11' },
                      { x: 98, label: '14/11' },
                      { x: 150, label: '20/11' },
                      { x: 202, label: '26/11' },
                      { x: 254, label: '02/12' },
                      { x: 294, label: '08/12' },
                    ].map((col) => (
                      <text key={col.label} x={col.x} y="138" fill="rgba(255,255,255,0.65)" fontSize="9">
                        {col.label}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Biểu đồ 2: Nhu cầu tuyển dụng theo ngành nghề / khu vực */}
              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00E676]/20 text-[#00E676]">
                      <TrendingUp className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-bold text-white">Nhu cầu tuyển dụng theo</h3>
                  </div>
                  <select
                    value={filterMode}
                    onChange={(e) => setFilterMode(e.target.value as 'industry' | 'location')}
                    className="rounded-md border border-emerald-400/30 bg-[#0B3B2E] px-2 py-1 text-xs font-medium text-emerald-200 focus:outline-none"
                  >
                    <option value="industry">Ngành nghề</option>
                    <option value="location">Khu vực</option>
                  </select>
                </div>

                {/* Cột biểu đồ */}
                <div className="flex h-36 items-end justify-between gap-2.5 border-b border-white/10 px-2 pb-1 pt-2">
                  {bars.map((bar) => {
                    const heightPct = Math.round((bar.value / 10000) * 100);
                    return (
                      <div key={bar.label} className="group flex h-full flex-1 flex-col items-center justify-end">
                        <span className="mb-1 text-[10px] font-semibold text-white/80">
                          {(bar.value / 1000).toFixed(1)}k
                        </span>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-sm bg-gradient-to-b ${bar.barBg} relative transition-all`}
                        >
                          <div
                            style={{ backgroundColor: bar.color }}
                            className="h-1.5 w-full rounded-t-sm"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Chú thích */}
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-emerald-100/80">
                  {bars.map((bar) => (
                    <span key={bar.label} className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: bar.color }}
                        className="inline-block h-1.5 w-3 rounded-full"
                      />
                      {bar.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
