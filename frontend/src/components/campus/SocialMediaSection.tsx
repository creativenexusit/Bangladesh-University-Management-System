import React from 'react';
import {
  Facebook,
  Youtube,
  Globe,
  Linkedin,
} from 'lucide-react';

interface SocialLinkItem {
  id: string;
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SOCIAL_MEDIA_ITEMS: SocialLinkItem[] = [
  {
    id: 'facebook',
    title: 'Facebook',
    href: 'https://web.facebook.com/BangladeshUniversityBd',
    icon: Facebook,
  },
  {
    id: 'youtube',
    title: 'YouTube',
    href: 'https://www.youtube.com/@BangladeshUniversity',
    icon: Youtube,
  },
  {
    id: 'website',
    title: 'Website',
    href: 'https://bu.edu.bd/',
    icon: Globe,
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    href: 'https://www.linkedin.com/school/bangladesh-university',
    icon: Linkedin,
  },
];

export const SocialMediaSection: React.FC = () => {
  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
          Social Media
        </h2>
        <span className="text-[11px] font-medium text-slate-500">Official Channels</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {SOCIAL_MEDIA_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center justify-center py-2.5 px-1.5 sm:py-3 sm:px-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 hover:border-[#990000] hover:shadow-xs transition-all duration-200 text-center cursor-pointer"
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#990000] stroke-[1.6] mb-1 transition-transform duration-200 group-hover:scale-110" />
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-[#990000] transition-colors leading-tight truncate w-full">
                {item.title}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default SocialMediaSection;
