import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Home,
  Search,
  MapPin,
  Phone,
  Clock,
  Trash2,
  Plus,
  User as UserIcon,
  Tag,
} from 'lucide-react';
import {
  CampusPostType,
  useDeleteCampusPostMutation,
  useGetCampusPostsQuery,
} from '../../../features/campus/campusApi';
import { useAppSelector } from '../../../app/hooks';
import { useToast } from '../../common/Toast';

interface JobsHostelBoardPageViewProps {
  type: CampusPostType;
  onBack?: () => void;
}

export const JobsHostelBoardPageView: React.FC<JobsHostelBoardPageViewProps> = ({
  type,
  onBack,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useGetCampusPostsQuery({
    type,
    search: search.trim() || undefined,
  });
  const [deletePost, { isLoading: isDeleting }] = useDeleteCampusPostMutation();

  const posts = data?.posts || [];
  const isJob = type === 'JOB';
  const handleBack = onBack || (() => navigate('/'));

  const canDeletePost = (authorId: string) => {
    if (!isAuthenticated || !user) return false;
    if (user._id && authorId === user._id) return true;
    if (user.role === 'CENTRAL_ADMIN' || user.role === 'DEPT_ADMIN') return true;
    if (user.departmentRole === 'HEAD' || user.departmentRole === 'COORDINATOR') return true;
    return false;
  };

  const getDaysRemaining = (expiresAt: string) => {
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await deletePost(id).unwrap();
      showToast('Listing deleted successfully.', 'success');
    } catch (err: any) {
      showToast(err?.data?.message || 'Permission denied', 'error');
    }
  };

  const handleOpenProfilePost = () => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }
    if (user.role === 'TEACHER') navigate('/teacher/profile');
    else if (user.role === 'STUDENT') navigate('/student/profile');
    else navigate('/profile');
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col pb-24">
      {/* Sticky Header + Search */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
                title="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  {isJob ? (
                    <Briefcase className="w-4 h-4 text-[#990000]" />
                  ) : (
                    <Home className="w-4 h-4 text-[#990000]" />
                  )}
                  <span>{isJob ? 'Campus Jobs & Internships' : 'Campus Hostel & Seat Board'}</span>
                </h1>
              </div>
            </div>

            <button
              onClick={handleOpenProfilePost}
              className="px-3 py-1.5 rounded-lg bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Post</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isJob
                  ? 'Search jobs by title, company, skills...'
                  : 'Search hostels by area, rent, facilities...'
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-4xl mx-auto px-4 py-5 space-y-4 flex-1">

        {/* Listings */}
        {isLoading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Loading {isJob ? 'job' : 'hostel'} listings...
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">
              No active {isJob ? 'job' : 'hostel'} listings found
            </p>
            <p className="text-xs text-slate-500">
              Students &amp; teachers can post {isJob ? 'jobs' : 'hostel seats'} directly from their
              Profile page.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {posts.map((post) => (
              <div
                key={post._id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 hover:border-[#990000]/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {post.title}
                    </h3>
                    {canDeletePost(post.authorId) && (
                      <button
                        onClick={() => handleDelete(post._id)}
                        disabled={isDeleting}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer shrink-0"
                        title="Delete (Author / Admin / Dept Head / Coordinator)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="flex items-center gap-1 font-medium text-slate-800">
                      <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                      {post.locationOrOrg}
                    </span>
                    {post.compensationOrRent && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                        <Tag className="w-3 h-3" />
                        {post.compensationOrRent}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {post.description}
                  </p>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex items-center gap-1 truncate">
                      <UserIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{post.authorName}</span>
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-slate-800 truncate">
                      <Phone className="w-3 h-3 text-[#990000] shrink-0" />
                      <span className="truncate">{post.contactInfo}</span>
                    </span>
                  </div>

                  <span className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0 font-medium">
                    <Clock className="w-3 h-3" />
                    {getDaysRemaining(post.expiresAt)}d left
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default JobsHostelBoardPageView;
