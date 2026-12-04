import React, { useState } from 'react';
import { Briefcase, Home, Plus, Trash2, Clock, MapPin, Phone, Tag, Loader2 } from 'lucide-react';
import {
  CampusPostType,
  useCreateCampusPostMutation,
  useDeleteCampusPostMutation,
  useGetMyCampusPostsQuery,
} from '../../features/campus/campusApi';
import { useToast } from '../common/Toast';

export const ProfileJobsHostelManager: React.FC = () => {
  const { showToast } = useToast();
  const { data: myPostsData, isLoading: isLoadingPosts } = useGetMyCampusPostsQuery();
  const [createPost, { isLoading: isCreating }] = useCreateCampusPostMutation();
  const [deletePost, { isLoading: isDeleting }] = useDeleteCampusPostMutation();

  const [postType, setPostType] = useState<CampusPostType>('JOB');
  const [title, setTitle] = useState('');
  const [locationOrOrg, setLocationOrOrg] = useState('');
  const [compensationOrRent, setCompensationOrRent] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');

  const myPosts = myPostsData?.posts || [];

  const getDaysRemaining = (expiresAt: string) => {
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !locationOrOrg.trim() || !contactInfo.trim() || !description.trim()) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await createPost({
        type: postType,
        title: title.trim(),
        locationOrOrg: locationOrOrg.trim(),
        compensationOrRent: compensationOrRent.trim() || undefined,
        contactInfo: contactInfo.trim(),
        description: description.trim(),
        tags,
      }).unwrap();

      showToast(
        `${postType === 'JOB' ? 'Job' : 'Hostel'} post published! It will auto-delete after 7 days.`,
        'success'
      );
      setTitle('');
      setLocationOrOrg('');
      setCompensationOrRent('');
      setContactInfo('');
      setTagsInput('');
      setDescription('');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to publish post', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePost(id).unwrap();
      showToast('Post deleted successfully.', 'success');
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to delete post', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Post Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Post a Job or Hostel Listing
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 self-start sm:self-auto">
            <Clock className="w-3.5 h-3.5" />
            7-Day Auto Expiry
          </span>
        </div>

        {/* Type Switcher */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPostType('JOB')}
            className={`py-2.5 px-4 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${postType === 'JOB'
              ? 'bg-[#990000] text-white border-[#990000] shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Job / Internship</span>
          </button>
          <button
            type="button"
            onClick={() => setPostType('HOSTEL')}
            className={`py-2.5 px-4 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${postType === 'HOSTEL'
              ? 'bg-[#990000] text-white border-[#990000] shadow-xs'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
          >
            <Home className="w-4 h-4" />
            <span>Hostel / Seat</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {postType === 'JOB' ? 'Job Title *' : 'Hostel / Room Title *'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  postType === 'JOB'
                    ? 'e.g., Junior Frontend Developer (Part-time)'
                    : 'e.g., 1 Single Seat Available Near Adabor'
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {postType === 'JOB' ? 'Company / Organization *' : 'Area / Address *'}
              </label>
              <input
                type="text"
                value={locationOrOrg}
                onChange={(e) => setLocationOrOrg(e.target.value)}
                placeholder={
                  postType === 'JOB' ? 'e.g., Creative Nexus IT' : 'e.g., Mohammadpur, Road 4'
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {postType === 'JOB' ? 'Salary / Stipend (Optional)' : 'Monthly Rent (Optional)'}
              </label>
              <input
                type="text"
                value={compensationOrRent}
                onChange={(e) => setCompensationOrRent(e.target.value)}
                placeholder={postType === 'JOB' ? 'e.g., 15,000 BDT/month' : 'e.g., 3,500 BDT/seat'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Phone / Email / Apply Link *
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="e.g., 017XXXXXXXX or hr@company.com"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tags (Comma separated, optional)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={
                postType === 'JOB' ? 'Remote, Part-time, React' : 'Male, Wi-Fi, Meal Included'
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                postType === 'JOB'
                  ? 'Responsibilities, requirements, and how to apply...'
                  : 'Room facilities, distance from campus, rules...'
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#990000] focus:border-[#990000]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isCreating}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#990000] hover:bg-[#7a0000] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Publish {postType === 'JOB' ? 'Job' : 'Hostel'} Post</span>
          </button>
        </form>
      </div>

      {/* My Active Posts */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-3">
        <h4 className="text-sm font-bold text-slate-900">
          My Active Posts ({myPosts.length})
        </h4>

        {isLoadingPosts ? (
          <div className="text-xs text-slate-500 py-4">Loading your posts...</div>
        ) : myPosts.length === 0 ? (
          <div className="text-xs text-slate-500 py-4 bg-slate-50 rounded-lg text-center border border-dashed border-slate-200">
            You have no active Job or Hostel posts yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {myPosts.map((post) => (
              <div
                key={post._id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${post.type === 'JOB'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                    >
                      {post.type}
                    </span>
                    <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Expires in {getDaysRemaining(post.expiresAt)}d
                    </span>
                  </div>
                  <h5 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {post.title}
                  </h5>
                  <div className="flex items-center gap-3 text-[11px] text-slate-600 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {post.locationOrOrg}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {post.contactInfo}
                    </span>
                    {post.compensationOrRent && (
                      <span className="flex items-center gap-1 font-semibold text-slate-800">
                        <Tag className="w-3 h-3" /> {post.compensationOrRent}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleDelete(post._id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors shrink-0 cursor-pointer"
                  title="Delete Post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileJobsHostelManager;
