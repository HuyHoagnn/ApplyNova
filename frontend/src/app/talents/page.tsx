'use client';

import { useEffect, useState } from 'react';
import { Search, Eye, Send, UserCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { CvRecord } from '@/lib/types';
import { CvPreviewA4 } from '@/components/CvPreviewA4';
import { useAuth } from '@/lib/auth-context';

export default function TalentsPage() {
  const { user } = useAuth();
  const [talents, setTalents] = useState<CvRecord[]>([]);
  const [selected, setSelected] = useState<CvRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [minExp, setMinExp] = useState('0');

  const [offeredPosition, setOfferedPosition] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [inviteStatus, setInviteStatus] = useState('');

  const fetchTalents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (skill.trim()) params.set('skill', skill.trim());
      if (Number(minExp) > 0) params.set('minExp', minExp);
      const data = await apiFetch<{ talents: CvRecord[] }>(`/talents?${params.toString()}`);
      setTalents(data.talents);
      if (data.talents.length > 0 && !selected) {
        setSelected(data.talents[0]);
      }
    } catch {
      setTalents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTalents();
  }, []);

  const handleSelectTalent = async (cv: CvRecord) => {
    setSelected(cv);
    setInviteStatus('');
    try {
      await apiFetch(`/talents/${cv.id}`);
    } catch {
      // ignore view count error
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSending(true);
    setInviteStatus('');
    try {
      await apiFetch('/connections', {
        method: 'POST',
        body: JSON.stringify({
          candidate_id: selected.user_id,
          cv_id: selected.id,
          offered_position: offeredPosition,
          message,
        }),
      });
      setInviteStatus('Đã gửi lời mời kết nối tới ứng viên!');
      setMessage('');
      setOfferedPosition('');
    } catch (err: any) {
      setInviteStatus(err.message || 'Lỗi gửi lời mời');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchTalents()}
            placeholder="Tìm vị trí, tên ứng viên..."
            className="w-full rounded-md border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <input
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          placeholder="Kỹ năng (VD: React)"
          className="w-40 rounded-md border border-slate-200 px-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
        <select
          value={minExp}
          onChange={(e) => setMinExp(e.target.value)}
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700"
        >
          <option value="0">Kinh nghiệm: Tất cả</option>
          <option value="1">Từ 1 năm</option>
          <option value="2">Từ 2 năm</option>
          <option value="3">Từ 3 năm</option>
          <option value="5">Từ 5 năm</option>
        </select>
        <button
          onClick={fetchTalents}
          className="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Lọc ứng viên
        </button>
      </div>

      {/* Split Screen 35% / 65% */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white p-4" />
            ))
          ) : talents.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Chưa có CV công khai nào phù hợp.
            </div>
          ) : (
            talents.map((cv) => {
              const active = selected?.id === cv.id;
              const skills = Array.isArray(cv.skills) ? cv.skills : [];
              return (
                <button
                  key={cv.id}
                  onClick={() => handleSelectTalent(cv)}
                  className={`w-full rounded-lg border p-4 text-left transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{cv.full_name || cv.cv_data?.fullName}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Eye className="h-3 w-3" /> {cv.view_count}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-emerald-700">{cv.target_position || cv.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{cv.experience_years} năm kinh nghiệm</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {skills.slice(0, 4).map((s, idx) => (
                      <span key={idx} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8">
          {selected ? (
            <div className="space-y-4">
              {user?.role === 'RECRUITER' && (
                <form
                  onSubmit={handleSendInvite}
                  className="rounded-lg border border-slate-200 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <UserCheck className="h-4 w-4 text-emerald-600" />
                    Mời ứng viên kết nối phỏng vấn
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Vị trí mời ứng tuyển (VD: Senior React)"
                      value={offeredPosition}
                      onChange={(e) => setOfferedPosition(e.target.value)}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {sending ? 'Đang gửi...' : 'Gửi lời mời kết nối'}
                    </button>
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Lời nhắn tới ứng viên (mức lương dự kiến, quyền lợi, thời gian trao đổi)..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  {inviteStatus && <p className="text-sm font-medium text-emerald-700">{inviteStatus}</p>}
                </form>
              )}

              <CvPreviewA4
                title={selected.title}
                targetPosition={selected.target_position}
                skills={Array.isArray(selected.skills) ? selected.skills : []}
                data={selected.cv_data}
                templateId={selected.template_id || 'minimal-pro'}
              />
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Chọn một hồ sơ ứng viên bên trái để xem chi tiết CV.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
