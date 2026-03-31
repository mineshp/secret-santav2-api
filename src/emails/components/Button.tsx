import { Button as BaseButton } from '@react-email/components';
import { theme } from '../theme';

export const Button = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => (
  <BaseButton
    href={href}
    style={{
      backgroundColor: theme.colors.primary,
      color: theme.colors.tertiaryLight,
      padding: '14px 24px',
      fontSize: '14px',
      fontWeight: 600,
      textDecoration: 'none',
      display: 'inline-block',
      borderRadius: '36px',
      textAlign: 'center',
      lineHeight: '20px',
    }}
  >
    {children}
  </BaseButton>
);
