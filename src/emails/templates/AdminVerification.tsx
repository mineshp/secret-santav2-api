import { Footer } from '@email/components/Footer';
import { Button } from '../components/Button';
import { BulletList } from '../components/BulletList';
import { Section, Text, Img } from '@react-email/components';
import React from 'react';
import { capitaliseFirstLetter } from '@email/utils';
import { Layout } from '@email/components/Layout';
import { theme } from '@email/theme';

interface AdminVerificationEmailProps {
  adminName: string;
  groupName: string;
  verificationLink: string;
}

export const AdminVerificationEmail: React.FC<AdminVerificationEmailProps> = ({
  adminName,
  groupName,
  verificationLink,
}) => {
  return (
    <Layout preview="Verify your email to get started 🎄">
      {/* Header */}
      <Section style={{ textAlign: 'center', paddingBottom: '20px' }}>
        <Text
          style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: theme.colors.secondary,
            margin: '0',
          }}
        >
          Hi {capitaliseFirstLetter(adminName)}!
        </Text>

        <Text style={{ fontSize: '16px', color: '#555555', marginTop: '8px' }}>
          You're almost ready to set up your{' '}
          <strong>{capitaliseFirstLetter(groupName)}</strong> Secret Santa 🎅🎁
        </Text>
      </Section>

      {/* Image */}
      <Section>
        <Img
          src="http://secretsanta.mineshdesigns.co.uk/static/media/email-img.jpg"
          alt="Secret Santa"
          style={{ width: '100%' }}
        />
      </Section>

      {/* Main message */}
      <Section>
        <Text
          style={{
            textAlign: 'center',
            fontSize: '24px',
            color: theme.colors.tertiary,
          }}
        >
          <em>Verify your email to continue</em>
        </Text>

        <Text style={{ textAlign: 'center', color: '#555', marginTop: '10px' }}>
          You are receiving this email, because you signed up as an
          administrator for Secret Santa. Click the button below to confirm your
          email address and activate your Secret Santa group.
        </Text>
      </Section>

      {/* What happens next */}
      <BulletList
        heading="Once verified, you’ll be able to:"
        items={[
          '🎄 Add participants to your group',
          '🚫 Set exclusions',
          '🎁 Run the Secret Santa draw',
          '✉️ Send login details to everyone',
        ]}
      />

      {/* CTA */}
      <Section style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button href={verificationLink}>✅ Verify Email & Get Started</Button>

        <Text style={{ fontSize: '12px', color: '#888', marginTop: '10px' }}>
          This link will activate your account and let you start managing your
          group.
        </Text>
      </Section>

      {/* Fallback link */}
      <Section style={{ marginTop: '20px' }}>
        <Text style={{ fontSize: '12px', color: '#999', textAlign: 'center' }}>
          If the button doesn’t work, copy and paste this link into your
          browser:
        </Text>
        <Text
          style={{
            fontSize: '12px',
            color: theme.colors.secondary,
            textAlign: 'center',
            wordBreak: 'break-all',
          }}
        >
          {verificationLink}
        </Text>
      </Section>

      <Footer />
    </Layout>
  );
};
