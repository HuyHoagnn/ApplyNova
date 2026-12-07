'use client';

import { CvData } from '@/lib/types';

interface CvPreviewA4Props {
  title: string;
  targetPosition: string;
  skills: string[];
  data: CvData;
  templateId: 'minimal-pro' | 'modern-emerald';
}

export function CvPreviewA4({ targetPosition, skills, data, templateId }: CvPreviewA4Props) {
  const isEmerald = templateId === 'modern-emerald';

  return (
    <div
      className="print-a4 mx-auto w-full max-w-[210mm] min-h-[297mm] rounded border border-slate-200 bg-white p-8 text-slate-900 sm:p-10"
      style={{ aspectRatio: '210 / 297' }}
    >
      {/* Header */}
      <div className={`border-b pb-5 ${isEmerald ? 'border-emerald-600' : 'border-slate-300'}`}>
        <h1 className={`text-2xl font-bold tracking-tight ${isEmerald ? 'text-emerald-700' : 'text-slate-900'}`}>
          {data.fullName || 'Họ và tên ứng viên'}
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600">
          {targetPosition || 'Vị trí ứng tuyển'}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
          {data.email && <span>{data.email}</span>}
          {data.phone && <span>• {data.phone}</span>}
          {data.location && <span>• {data.location}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <section className="mt-5">
          <h2
            className={`text-xs font-bold uppercase tracking-wider ${
              isEmerald ? 'text-emerald-700' : 'text-slate-800'
            }`}
          >
            Giới thiệu bản thân
          </h2>
          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
            {data.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mt-5">
          <h2
            className={`text-xs font-bold uppercase tracking-wider ${
              isEmerald ? 'text-emerald-700' : 'text-slate-800'
            }`}
          >
            Kỹ năng chuyên môn
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  isEmerald
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {data.experiences.length > 0 && (
        <section className="mt-5">
          <h2
            className={`text-xs font-bold uppercase tracking-wider ${
              isEmerald ? 'text-emerald-700' : 'text-slate-800'
            }`}
          >
            Kinh nghiệm làm việc
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {data.experiences.map((exp, idx) => (
              <div key={idx}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-900">
                    {exp.position || 'Chức danh'} — <span className="font-normal text-slate-600">{exp.company || 'Công ty'}</span>
                  </h3>
                  <span className="shrink-0 text-[11px] text-slate-500">{exp.period}</span>
                </div>
                {exp.description && (
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <section className="mt-5">
          <h2
            className={`text-xs font-bold uppercase tracking-wider ${
              isEmerald ? 'text-emerald-700' : 'text-slate-800'
            }`}
          >
            Học vấn
          </h2>
          <div className="mt-2 space-y-2">
            {data.education.map((edu, idx) => (
              <div key={idx} className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-900">{edu.school || 'Trường học'}</span>
                  {edu.degree && <span className="text-xs text-slate-600"> — {edu.degree}</span>}
                </div>
                <span className="shrink-0 text-[11px] text-slate-500">{edu.period}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
