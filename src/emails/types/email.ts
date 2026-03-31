export type EmailType =
  | 'ADMIN_VERIFICATION'
  | 'MEMBERS_WELCOME'
  | 'ADMIN_WELCOME';

export interface AdminVerificationEmailPayload {
  adminName: string;
  groupName: string;
  email: string;
  verificationLink: string;
}

export interface MembersWelcomeEmailPayload {
  members: Member[];
}

export interface Member {
  memberName: string;
  groupName: string;
  secretPassphrase: string;
  email: string;
}

export interface AdminWelcomeEmailPayload {
  adminName: string;
  groupName: string;
  secretPassphrase: string;
  email: string;
}

export type LambdaRecord =
  | {
      emailType: 'ADMIN_VERIFICATION';
      mailConfig: MailConfig;
      payload: AdminVerificationEmailPayload;
    }
  | {
      emailType: 'MEMBERS_WELCOME';
      mailConfig: MailConfig;
      payload: MembersWelcomeEmailPayload;
    }
  | {
      emailType: 'ADMIN_WELCOME';
      mailConfig: MailConfig;
      payload: AdminWelcomeEmailPayload;
    };

export interface MailConfig {
  from: string;
  reply_to: string;
  subject: string;
}
