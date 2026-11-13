'use client';

import React from 'react';
import { useAuth, AuthModalReason } from '@/context/AuthContext';

export interface ExternalActionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  reason?: AuthModalReason;
  venueName?: string;
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * ExternalActionLink
 * Professional guarded link that allows unauthenticated guests to see destinations,
 * verified portals, and rates, but intercepts when they attempt to navigate to an official portal
 * or complete a booking, presenting the high-converting AuthModal.
 */
export default function ExternalActionLink({
  href,
  reason = 'official_page',
  venueName,
  subtitle,
  children,
  onClick,
  target = '_blank',
  rel = 'noopener noreferrer',
  ...rest
}: ExternalActionLinkProps) {
  const { user, openAuthModal } = useAuth();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!user) {
      e.preventDefault();
      openAuthModal({
        reason,
        venueName,
        targetUrl: href,
        subtitle,
        onSuccess: () => {
          if (target === '_blank') {
            window.open(href, '_blank', 'noopener,noreferrer');
          } else {
            window.location.href = href;
          }
        },
      });
      return;
    }

    if (onClick) {
      onClick(e);
    }
  };

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
