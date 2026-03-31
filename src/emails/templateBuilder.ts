// import buildAdminVerificationEmail from './email/templates/adminVerification';
import buildMemberLoginEmail from './templates/secretSantaMemberWelcomeEmail';
// import buildAdminLoginEmail from './email/templates/adminLogin';

export const templateMap = {
  // ADMIN_VERIFICATION: buildAdminVerificationEmail,
  MEMBERS_WELCOME: buildMemberLoginEmail,
  // ADMIN_WELCOME: buildAdminLoginEmail,
};
