'use client';

import { useState } from 'react';
import { Printer, Save, Plus, Trash2, Globe, Lock } from 'lucide-react';
import { CvPreviewA4 } from '@/components/CvPreviewA4';
import { CvData } from '@/lib/types';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CvBuilderPage() {
  const { user } = useAuth();
  const [title, setTitle] = useState('Frontend Developer (Next.js / TypeScript)');
  const [targetPosition, setTargetPosition] = useState('Frontend Developer');
  const [experienceYears, setExperienceYears] = useState(2);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(['React', 'Next.js', 'TypeScript', 'Tailwind CSS']);
  const [templateId, setTemplateId] = useState<'minimal-pro' | 'modern-emerald'>('minimal-pro');
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [cvData, setCvData] = useState<CvData>({
    fullName: user?.full_name || 'Nguyễn Văn A',
    email: user?.email || 'nguyenvana@example.com',
    phone: '0901 234 567',
    location: 'TP. Hồ Chí Minh',
    summary: 'Lập trình viên Frontend với 2 năm kinh nghiệm xây dựng sản phẩm SaaS bằng Next.js, TypeScript và tối ưu hiệu năng giao diện.',
    experiences: [
      {
        company: 'TechCorp Vietnam',
        position: 'Frontend Developer',
        period: '03/2024 - Hiện tại',
        description: 'Phát triển hệ thống quản trị nội bộ và tối ưu Core Web Vitals trên Next.js App Router.',
      },
    ],
    education: [
      {
        school: 'Đại học Bách Khoa',
        degree: 'Kỹ sư Công nghệ Thông tin',
        period: '2019 - 2023',
      },
    ],
    projects: [],
  });

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput('');
    }
  };

  const handleSave = async () => {
    if (!user) {
      setStatusMsg('Vui lòng đăng nhập với vai trò Ứng viên để lưu CV.');
      return;
    }
    setSaving(true);
    setStatusMsg('');
    try {
      await apiFetch('/cvs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          target_position: targetPosition,
          experience_years: experienceYears,
          skills,
          cv_data: cvData,
          template_id: templateId,
          is_public: isPublic,
        }),
      });
      setStatusMsg('Đã lưu CV thành công!');
    } catch (err: any) {
      setStatusMsg(err.message || 'Lỗi khi lưu CV');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value as 'minimal-pro' | 'modern-emerald')}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
          >
            <option value="minimal-pro">Mẫu: Tối giản (Minimal Pro)</option>
            <option value="modern-emerald">Mẫu: Hiện đại (Modern Emerald)</option>
          </select>

          <button
            type="button"
            onClick={() => setIsPublic(!isPublic)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              isPublic
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            {isPublic ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {isPublic ? 'Đang bật trên Chợ CV' : 'Đang ẩn (Riêng tư)'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {statusMsg && <span className="text-sm font-medium text-emerald-700">{statusMsg}</span>}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Xuất PDF
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Đang lưu...' : 'Lưu CV'}
          </button>
        </div>
      </div>

      {/* Split Screen 45% / 55% */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Form (45% -> 5 cols) */}
        <div className="no-print space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Thông tin CV</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600">Tên hồ sơ CV</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600">Vị trí mục tiêu</label>
                <input
                  value={targetPosition}
                  onChange={(e) => setTargetPosition(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">Số năm kinh nghiệm</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Thông tin cá nhân</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Họ và tên"
                value={cvData.fullName}
                onChange={(e) => setCvData({ ...cvData, fullName: e.target.value })}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                placeholder="Email"
                value={cvData.email}
                onChange={(e) => setCvData({ ...cvData, email: e.target.value })}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                placeholder="Số điện thoại"
                value={cvData.phone}
                onChange={(e) => setCvData({ ...cvData, phone: e.target.value })}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <input
                placeholder="Địa điểm"
                value={cvData.location}
                onChange={(e) => setCvData({ ...cvData, location: e.target.value })}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Giới thiệu bản thân..."
              value={cvData.summary}
              onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Kỹ năng</h2>
            <div className="flex gap-2">
              <input
                placeholder="Thêm kỹ năng (VD: Node.js)"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={addSkill}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
              >
                Thêm
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((item) => item !== s))}
                    className="text-slate-400 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Kinh nghiệm làm việc</h2>
              <button
                type="button"
                onClick={() =>
                  setCvData({
                    ...cvData,
                    experiences: [...cvData.experiences, { company: '', position: '', period: '', description: '' }],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm
              </button>
            </div>
            {cvData.experiences.map((exp, idx) => (
              <div key={idx} className="space-y-2 rounded border border-slate-200 p-3">
                <div className="flex justify-between gap-2">
                  <input
                    placeholder="Chức danh"
                    value={exp.position}
                    onChange={(e) => {
                      const next = [...cvData.experiences];
                      next[idx].position = e.target.value;
                      setCvData({ ...cvData, experiences: next });
                    }}
                    className="flex-1 rounded border border-slate-300 px-2.5 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        experiences: cvData.experiences.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Công ty"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...cvData.experiences];
                      next[idx].company = e.target.value;
                      setCvData({ ...cvData, experiences: next });
                    }}
                    className="rounded border border-slate-300 px-2.5 py-1 text-sm"
                  />
                  <input
                    placeholder="Thời gian"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...cvData.experiences];
                      next[idx].period = e.target.value;
                      setCvData({ ...cvData, experiences: next });
                    }}
                    className="rounded border border-slate-300 px-2.5 py-1 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Mô tả công việc..."
                  value={exp.description}
                  onChange={(e) => {
                    const next = [...cvData.experiences];
                    next[idx].description = e.target.value;
                    setCvData({ ...cvData, experiences: next });
                  }}
                  className="w-full rounded border border-slate-300 px-2.5 py-1 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right A4 Preview (55% -> 7 cols) */}
        <div className="lg:col-span-7">
          <div className="sticky top-20">
            <CvPreviewA4
              title={title}
              targetPosition={targetPosition}
              skills={skills}
              data={cvData}
              templateId={templateId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
