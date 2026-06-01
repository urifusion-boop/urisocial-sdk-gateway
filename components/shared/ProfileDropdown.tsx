'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, Key, Shield, Settings, LogOut, Copy, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppSelector, useAppDispatch } from '@/lib/store/hooks';
import { logout as logoutAction } from '@/lib/store/auth-slice';

interface ProfileDropdownProps {
  /**
   * Size variant for the avatar and text
   */
  size?: 'sm' | 'md';
  /**
   * Whether to show the chevron icon
   */
  showChevron?: boolean;
  /**
   * Alignment of the dropdown menu
   */
  align?: 'start' | 'center' | 'end';
}

export function ProfileDropdown({
  size = 'md',
  showChevron = true,
  align = 'end'
}: ProfileDropdownProps) {
  const { developer } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const getInitials = () => {
    if (developer?.first_name && developer?.last_name) {
      return `${developer.first_name[0]}${developer.last_name[0]}`.toUpperCase();
    }
    return developer?.email?.[0]?.toUpperCase() || 'U';
  };

  const getDisplayName = () => {
    if (developer?.first_name || developer?.last_name) {
      return `${developer?.first_name || ''} ${developer?.last_name || ''}`.trim();
    }
    return developer?.email?.split('@')[0] || 'User';
  };

  const handleCopyEmail = () => {
    if (developer?.email) {
      navigator.clipboard.writeText(developer.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const logout = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com'}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    dispatch(logoutAction());
    router.push('/login');
  };

  if (!developer) {
    return null;
  }

  const avatarSize = size === 'sm' ? 'w-8 h-8 md:w-9 md:h-9' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-xs md:text-sm' : 'text-sm';
  const emailSize = size === 'sm' ? 'text-[10px] md:text-xs' : 'text-xs';
  const chevronSize = size === 'sm' ? 'w-3 h-3 md:w-4 md:h-4' : 'w-4 h-4';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 md:gap-3 px-2 md:px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0 [&[data-state=open]]:outline-none [&[data-state=open]]:ring-0">
          <div
            className={`flex items-center justify-center ${avatarSize} rounded-full text-white font-bold ${size === 'sm' ? 'text-xs md:text-sm' : 'text-sm'}`}
            style={{ backgroundColor: '#CD1B78' }}
          >
            {getInitials()}
          </div>
          <div className="text-left hidden md:block max-w-[120px]">
            <div className={`${textSize} font-semibold text-gray-900 truncate`}>
              {getDisplayName()}
            </div>
            <div className={`${emailSize} text-gray-500 truncate`}>
              {developer.email}
            </div>
          </div>
          {showChevron && (
            <ChevronDown className={`${chevronSize} text-gray-500 hidden md:block`} />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        className="w-56 md:w-64 bg-white border border-gray-200 shadow-xl rounded-xl p-2 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0 ring-0"
        sideOffset={8}
      >
        <DropdownMenuLabel className="px-3 py-2.5 bg-gray-50 rounded-lg mb-2">
          <div className="flex flex-col">
            <span className="font-semibold text-gray-900 text-sm">
              {getDisplayName()}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-500 font-normal truncate">
                {developer.email}
              </span>
              <button
                onClick={handleCopyEmail}
                className="text-gray-400 hover:text-pink-600 transition-colors flex-shrink-0"
              >
                {copied ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-2 bg-gray-200" />
        <DropdownMenuItem asChild className="rounded-lg cursor-pointer hover:bg-gray-100 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0">
          <Link href="/dashboard" className="flex items-center px-3 py-2 text-gray-700 font-medium text-sm">
            <LayoutDashboard className="mr-3 h-4 w-4" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-lg cursor-pointer hover:bg-gray-100 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0">
          <Link href="/dashboard/keys" className="flex items-center px-3 py-2 text-gray-700 font-medium text-sm">
            <Key className="mr-3 h-4 w-4" />
            API Keys
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-lg cursor-pointer hover:bg-gray-100 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0">
          <Link href="/dashboard/security" className="flex items-center px-3 py-2 text-gray-700 font-medium text-sm">
            <Shield className="mr-3 h-4 w-4" />
            Security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="rounded-lg cursor-pointer hover:bg-gray-100 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0">
          <Link href="/dashboard/settings" className="flex items-center px-3 py-2 text-gray-700 font-medium text-sm">
            <Settings className="mr-3 h-4 w-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-2 bg-gray-200" />
        <DropdownMenuItem
          onClick={logout}
          className="rounded-lg cursor-pointer hover:bg-red-50 transition-colors text-red-600 font-medium focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus:ring-0"
        >
          <div className="flex items-center px-3 py-2 w-full text-sm">
            <LogOut className="mr-3 h-4 w-4" />
            Log out
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
