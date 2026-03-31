import { Heading as BaseHeading } from '@react-email/components';
import { theme } from '../theme';

export const Heading = ({ children }: { children: React.ReactNode }) => (
  <BaseHeading
    style={{
      textAlign: 'center',
      color: theme.colors.text,
      fontFamily: theme.font.serif,
    }}
  >
    {children}
  </BaseHeading>
);
