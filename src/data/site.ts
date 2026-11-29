export interface ContactLink {
  label: string;
  href: string;
  external?: boolean;
  primary?: boolean;
}

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  bioLines: string[];
  availability: string;
  email: string;
  contacts: ContactLink[];
  visualDiaryLabel: string;
}

export const SITE: SiteConfig = {
  name: 'SEMYON SHVETSOV',
  title: 'SEMYON SHVETSOV — Art Direction & Design',
  description:
    'Editorial portfolio of Semyon Shvetsov — Brand & Visual Designer specializing in Art Direction, Visual Identity, and Packaging.',
  bioLines: ['Brand & Visual Designer.', 'Art Direction & Packaging.'],
  availability: 'Available for projects',
  email: 'cvteau17@gmail.com',
  contacts: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/semyon-shvetsov/',
      external: true,
      primary: true,
    },
    {
      label: 'Telegram',
      href: 'https://t.me/hss_hss_as',
      external: true,
      primary: true,
    },
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/lovdeluxe_/',
      external: true,
    },
    {
      label: 'SoundCloud',
      href: 'https://soundcloud.com/lovdlx',
      external: true,
    },
  ],
  visualDiaryLabel: 'Visual Diary',
};
