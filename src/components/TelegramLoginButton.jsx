'use client';

import { useEffect, useId, useMemo } from 'react';

/**
 * Renders Telegram Login Widget and returns Telegram auth payload.
 * Telegram provides the HMAC `hash` and other fields; backend validates it.
 */
export default function TelegramLoginButton({
  botUsername,
  onAuth,
  size = 'large',
  radius = 12,
  requestAccess = 'write',
  className = '',
}) {
  const reactId = useId();
  const containerId = useMemo(() => `tg-login-${reactId.replace(/:/g, '')}`, [reactId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!botUsername) return;
    if (!containerId) return;

    window.__karvoTelegramOnAuth = (user) => {
      onAuth?.(user);
    };

    const container = document.getElementById(containerId);
    if (!container) return;

    // Clear previous widget (Fast Refresh / re-render).
    container.innerHTML = '';

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.setAttribute('data-telegram-login', botUsername);
    script.setAttribute('data-size', size);
    script.setAttribute('data-radius', String(radius));
    script.setAttribute('data-request-access', requestAccess);
    script.setAttribute('data-onauth', '__karvoTelegramOnAuth(user)');

    container.appendChild(script);

    return () => {
      // keep global callback; harmless
    };
  }, [botUsername, containerId, onAuth, radius, requestAccess, size]);

  return <div id={containerId} className={className} />;
}

