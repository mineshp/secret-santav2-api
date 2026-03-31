import { Section, Text, Img, Row, Column } from '@react-email/components';

import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { Footer } from '../components/Footer';
import { Heading } from '../components/Heading';
import { LoginDetailsCard } from '../components/LoginDetailsCard';
import { theme } from '../theme';
import { capitaliseFirstLetter } from '@email/utils';

interface Props {
  memberName: string;
  groupName: string;
  drawYear: number;
  secretPassphrase: string;
}

export const MemberWelcomeEmail = ({
  memberName,
  groupName,
  drawYear,
  secretPassphrase,
}: Props) => {
  return (
    <Layout preview="Reveal your Secret Santa 🎁">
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
          Hi {capitaliseFirstLetter(memberName)}!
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

      {/* Intro */}
      <Section>
        <Text
          style={{
            textAlign: 'center',
            fontSize: '24px',
            color: theme.colors.tertiary,
          }}
        >
          <em>Reveal your giftee below</em>
        </Text>

        <Text
          style={{
            textAlign: 'center',
            color: theme.colors.primary,
          }}
        >
          ...see what they have added to their Wishlist!
        </Text>

        <Text style={{ textAlign: 'center', color: theme.colors.text }}>
          MineshDesigns presents the {drawYear} Secret Santa Draw for the '
          {groupName}'. Log in below to discover your giftee.
        </Text>
      </Section>

      <LoginDetailsCard
        memberName={memberName}
        groupName={groupName}
        secretPassphrase={secretPassphrase}
      />

      {/* CTA */}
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
    </Layout>
  );
};
