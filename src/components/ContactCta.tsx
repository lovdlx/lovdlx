import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE } from '../data/site';

interface ContactCtaProps {
  variant?: 'sidebar' | 'footer' | 'drawer';
  heading?: string;
  hideLabel?: boolean;
}

export function ContactCta({
  variant = 'sidebar',
  heading,
  hideLabel = false,
}: ContactCtaProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = SITE.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }, []);

  const links =
    variant === 'footer'
      ? SITE.contacts.filter((c) => c.primary)
      : SITE.contacts;

  return (
    <div className={`contact-cta contact-cta--${variant}`}>
      {!hideLabel && (
        <p className="contact-cta__label">
          {heading ? `[${heading}]` : '[CONTACT]'}
        </p>
      )}

      <div className="contact-cta__email-row">
        <a href={`mailto:${SITE.email}`} className="contact-cta__email">
          {SITE.email}
        </a>
        <button
          type="button"
          className={`contact-cta__copy ${copied ? 'is-copied' : ''}`}
          onClick={handleCopy}
          aria-label={copied ? 'Email copied' : `Copy ${SITE.email}`}
        >
          {copied ? '(copied)' : '(copy)'}
        </button>
      </div>

      <ul className="contact-cta__links">
        {links.map((contact) => (
          <li key={contact.href}>
            <a
              href={contact.href}
              target={contact.external ? '_blank' : undefined}
              rel={contact.external ? 'noopener noreferrer' : undefined}
              className="contact-cta__link"
            >
              {contact.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
