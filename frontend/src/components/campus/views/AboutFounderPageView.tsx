import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Globe,
  GraduationCap,
  Heart,
  Landmark,
  Shield,
} from 'lucide-react';

interface AboutFounderPageViewProps {
  onBack?: () => void;
}

const BIO_SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    icon: Landmark,
    paragraphs: [
      'Quazi Azher Ali, a distinguished educationist, social worker, and former secretary, was the founder and first honorary Vice-Chancellor of Bangladesh University, and the founding Chairman of Mohammadpur Preparatory School and College. He also founded numerous other educational institutions.',
    ],
  },
  {
    id: 'early-life',
    title: 'Early Life & Education',
    icon: GraduationCap,
    paragraphs: [
      'Born in 1931 in Syed Mohalla village of Bagerhat district, he completed his Honours and Master’s from the University of Dhaka and began his teaching career in 1956.',
      'He later earned Master’s degrees from the University of Cambridge (England) and Harvard University (USA), reflecting a lifelong commitment to academic excellence.',
    ],
  },
  {
    id: 'civil-service',
    title: 'Civil Service Career',
    icon: Briefcase,
    paragraphs: [
      'In 1958, he joined the Pakistan Civil Service (CSP) and subsequently served in key positions under the Government of Bangladesh.',
      'He served as Secretary to six ministries, Additional Secretary to the Economic Relations Division, Member of the Planning Commission, and Director General of Bangladesh Rural Development Academy (BARD). He also held leadership roles in the Power Development Board, Trading Corporation of Bangladesh, Tea Board and Tea Research Institute, and the Bangladesh Agricultural Development Corporation.',
      'His administrative journey included serving as Chairman of Narayanganj Municipality, Deputy Commissioner of the greater Rangpur and Comilla districts, Additional Deputy Commissioner of Dhaka, and Sub-Divisional Officer (SDO) of Rajbari.',
      'Additionally, he chaired the Chittagong Development Authority (CDA) and the Rajshahi Development Authority (RDA), guiding critical urban development initiatives.',
    ],
  },
  {
    id: 'international',
    title: 'International Representation',
    icon: Globe,
    paragraphs: [
      'He represented Bangladesh internationally as a Director of the Asian Development Bank (ADB), extending his contributions beyond national boundaries.',
    ],
  },
  {
    id: 'patriotism',
    title: 'Patriotism & Public Engagement',
    icon: Shield,
    paragraphs: [
      'From his student life, he was a conscious and patriotic citizen. He actively participated in the Pakistan Movement, the Language Movement, and the 1970 general elections. During the Liberation War of Bangladesh, he played an important role in supporting the freedom struggle.',
    ],
  },
  {
    id: 'writings',
    title: 'Scholarship & Writings',
    icon: BookOpen,
    paragraphs: [
      'Alongside public service, he nurtured a deep passion for education and literature. His autobiographical work “Tinkal” and 35 other books in Bangla and English have been published. He was also a regular contributor of essays and articles to various newspapers and journals.',
    ],
  },
  {
    id: 'educational',
    title: 'Educational Contributions',
    icon: Award,
    paragraphs: [
      'He played a remarkable role in expanding education in Bangladesh. He founded the Bangladesh Institute of Administration and Management (BIAM) and established Mohammadpur Preparatory High School, which later won the “Best School Award” twice. He served as its Chairman for 35 years.',
      'Beyond Dhaka, he established numerous institutions across Chittagong, Bogura, Rangpur, Narayanganj, Pabna, Gaibandha, Madaripur, and Bagerhat, remembered for his dedication, hard work, and farsightedness in promoting education.',
    ],
  },
  {
    id: 'legacy',
    title: 'Later Years & Legacy',
    icon: Heart,
    paragraphs: [
      'After retiring from government service, he served as a member of Bangladesh Medical College and as Vice President of the Heart Foundation. His character embodied integrity, humanity, patriotism, and a strong sense of duty.',
      'In Bangladesh’s administrative and educational fields, Quazi Azher Ali remains a shining example. His life, work, and ideals continue to inspire generations.',
    ],
  },
];

export const AboutFounderPageView: React.FC<AboutFounderPageViewProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const handleBack = onBack || (() => navigate('/'));

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col pb-24">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                About Bangladesh University
              </h1>
              <p className="text-[11px] text-slate-500">
                Founder &amp; First Vice-Chancellor
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="w-full max-w-4xl mx-auto px-4 py-6 space-y-5 flex-1">
        {/* Hero Tribute Card */}
        <section className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#990000] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-36 sm:w-44 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs">
            <img
              src="/quazi_azher_ali.jpg"
              alt="Quazi Azher Ali - Founder & First Vice-Chancellor, Bangladesh University"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="space-y-3 text-center sm:text-left">
            <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-50 text-[#990000] border border-red-200">
              Honourable Founder of Bangladesh University
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Quazi Azher Ali
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#990000]">
              Founder &amp; First Vice-Chancellor
            </p>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
              Distinguished Educationist • Former Secretary • Social Worker • Author
            </p>
          </div>
        </section>

        {/* Biography Sections */}
        <div className="space-y-4">
          {BIO_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.id}
                className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-[#990000] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {section.title}
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default AboutFounderPageView;
