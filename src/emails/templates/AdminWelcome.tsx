import { Footer } from '@email/components/Footer';
import { Button } from '../components/Button';
import { BulletList } from '../components/BulletList';
import { LoginDetailsCard } from '@email/components/LoginDetailsCard';
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Text,
  Img,
} from '@react-email/components';
import React from 'react';
import { capitaliseFirstLetter } from '@email/utils';
import { Layout } from '@email/components/Layout';
import { theme } from '@email/theme';

interface AdminSecretSantaEmailProps {
  adminName: string;
  groupName: string;
  secretPassphrase: string;
}

export const AdminWelcomeEmail: React.FC<AdminSecretSantaEmailProps> = ({
  adminName,
  groupName,
  secretPassphrase,
}) => {
  return (
    <Layout preview="Manage your Secret Santa group 🎄">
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
          Welcome to the <strong>{capitaliseFirstLetter(groupName)}</strong>{' '}
          Secret Santa 🎅🎁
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

      <Section>
        <Text
          style={{
            textAlign: 'center',
            fontSize: '24px',
            color: theme.colors.tertiary,
          }}
        >
          <em>Manage your Secret Santa group</em>
        </Text>
      </Section>

      {/* Features Section */}
      <BulletList
        heading="As the admin, you can:"
        items={[
          '🎄 Add Participants',
          '🚫 Set Exclusions',
          '🎁 Start the Draw',
          '✉️ Notify Participants',
        ]}
      />

      <BulletList
        heading="After the draw, you can:"
        items={[
          '👀 Reveal your own Secret Santa',
          '📝 Add your wishlist',
          '🎁 See your secret santa’s wishlist',
        ]}
      />

      {/* Credentials Section */}
      <LoginDetailsCard
        memberName={adminName}
        groupName={groupName}
        secretPassphrase={secretPassphrase}
      />

      {/* CTA Section */}

      <Section style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button
          href={`https://secretsanta.mineshdesigns.co.uk/login?code=${secretPassphrase}`}
        >
          🎁 View Your Secret Santa
        </Button>
        <Text style={{ fontSize: '12px', color: '#888', textAlign: 'center' }}>
          This will open in the app if you have it installed.
        </Text>
      </Section>

      <Footer />
      {/* Footer */}
    </Layout>
  );
};
