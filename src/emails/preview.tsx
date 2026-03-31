import { MemberWelcomeEmail } from './templates/MemberWelcome';
import { AdminWelcomeEmail } from './templates/AdminWelcome';
import { AdminVerificationEmail } from './templates/AdminVerification';

export default function Preview() {
  return (
    // <MemberWelcomeEmail
    //   memberName="minesh"
    //   groupName="jingles"
    //   drawYear={2026}
    //   secretPassphrase="berry"
    // />
    // <AdminWelcomeEmail
    //   adminName="minesh"
    //   groupName="jingles"
    //   secretPassphrase={'berry'}
    // />
    <AdminVerificationEmail
      adminName="minesh"
      groupName="jingles"
      verificationLink="https://secretsanta.mineshdesigns.co.uk/verify?token=abc123"
    />
  );
}
