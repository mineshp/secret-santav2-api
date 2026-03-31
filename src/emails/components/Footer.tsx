import { Section, Text, Link } from '@react-email/components';
import { theme } from '../theme';

export const Footer = () => (
  <Section
    style={{
      backgroundColor: theme.colors.background,
      marginTop: '30px',
      padding: '20px',
      textAlign: 'center',
      fontFamily: theme.font.sans,
    }}
  >
    {/* Divider */}
    <hr
      style={{
        border: 'none',
        borderTop: '1px solid #e5e5e5',
        marginBottom: '20px',
      }}
    />

    {/* Brand */}
    <Text
      style={{
        margin: 0,
        fontSize: '14px',
        color: theme.colors.text,
      }}
    >
      🎄 Secret Santa by <strong>MineshDesigns</strong>
    </Text>

    {/* Help / fallback */}
    <Text
      style={{
        margin: '8px 0',
        fontSize: '12px',
        color: '#888',
      }}
    >
      Need help? Visit{' '}
      <Link
        href="http://secretsanta.mineshdesigns.co.uk"
        style={{ color: theme.colors.primary }}
      >
        secretsanta.mineshdesigns.co.uk
      </Link>
    </Text>

    {/* Small print */}
    <Text
      style={{
        marginTop: '12px',
        fontSize: '11px',
        color: '#aaa',
      }}
    >
      You’re receiving this email because you were added to a Secret Santa
      group.
    </Text>

    <Text
      style={{
        marginTop: '8px',
        fontSize: '11px',
        color: '#aaa',
      }}
    >
      Happy Gifting!
    </Text>

    {/* Copyright */}
    <Text
      style={{
        marginTop: '8px',
        fontSize: '11px',
        color: '#aaa',
      }}
    >
      © {new Date().getFullYear()} MineshDesigns
    </Text>
  </Section>
);
