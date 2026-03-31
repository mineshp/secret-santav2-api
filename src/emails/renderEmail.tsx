import { render } from '@react-email/render';

import { AdminWelcomeEmail } from './templates/AdminWelcome';
import { AdminVerificationEmail } from './templates/AdminVerification';
import { MemberWelcomeEmail } from './templates/MemberWelcome';

import { EmailType } from './types/email';

export const renderEmail = (emailType: EmailType, payload: any) => {
  switch (emailType) {
    case 'ADMIN_VERIFICATION':
      return render(<AdminVerificationEmail {...payload} />);

    case 'MEMBERS_WELCOME':
      return render(<MemberWelcomeEmail {...payload} />);

    case 'ADMIN_WELCOME':
      return render(<AdminWelcomeEmail {...payload} />);

    default:
      throw new Error(`Unsupported email type: ${emailType}`);
  }
};
