import { Lambda } from 'aws-sdk';

import { invoke } from '@adapters/lambdaAdapter';
import { GroupMemberWithPassphrase } from '@mytypes/admin';
import {
  AdminVerificationEmailPayload,
  AdminWelcomeEmailPayload,
  LambdaRecord,
  MailConfig,
  MembersWelcomeEmailPayload,
} from './types/email';

export async function sendEmails(
  records: LambdaRecord[],
): Promise<Lambda.InvocationResponse> {
  return invoke({
    FunctionName: process.env.SEND_EMAIL_FUNCTION ?? 'sendEmail-dev',
    Payload: JSON.stringify({ Records: records }),
  });
}

export const buildMembersWelcomeEmail = (
  payload: MembersWelcomeEmailPayload,
  mailConfig: MailConfig,
): LambdaRecord => ({
  emailType: 'MEMBERS_WELCOME',
  mailConfig,
  payload,
});

export const buildAdminWelcomeEmail = (
  payload: AdminWelcomeEmailPayload,
  mailConfig: MailConfig,
): LambdaRecord => ({
  emailType: 'ADMIN_WELCOME',
  mailConfig,
  payload,
});

export const buildAdminVerificationEmail = (
  payload: AdminVerificationEmailPayload,
  mailConfig: MailConfig,
): LambdaRecord => ({
  emailType: 'ADMIN_VERIFICATION',
  mailConfig,
  payload,
});
