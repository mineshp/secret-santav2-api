export interface SecretSantaGroup {
  groupID: string;
  memberName: string;
}

export interface GroupMemberWithPassphrase {
  memberName: string;
  secretPassphrase: string;
  email: string;
}

export interface GroupSummary {
  groupName: string;
  count: number;
}

export interface GroupMemberInput {
  memberName: string;
  email?: string;
}

export interface SecretSantaMember {
  memberName: string;
  email: string;
  groupID: string;
  secretSanta?: string;
  createdAt: string;
  giftIdeas: string[];
  exclusions: string[];
  admin: boolean;
  lastLoggedIn?: string;
  giftIdeasLastUpdated?: string;
  exclusionsLastUpdated?: string;
  emailSentLastUpdated?: string;
}

type MemberStatus = 'PENDING' | 'VERIFIED' | 'AUTO_VERIFIED';

export interface SecretSantaMemberWithAuth {
  memberName: string;
  email: string;
  groupID: string;
  secretPassphrase: string;
  secretSanta?: string;
  createdAt: string;
  giftIdeas: string[];
  exclusions: string[];
  admin: boolean;
  accountStatus: MemberStatus;
  lastLoggedIn?: string;
  giftIdeasLastUpdated?: string;
  exclusionsLastUpdated?: string;
  emailSentLastUpdated?: string;
}

export interface GroupMemberWithAuthAndToken extends SecretSantaGroup {
  email: string;
  verificationToken: string;
  verificationExpires: string;
}

export interface SecretSantaMemberInfo {
  memberName: string;
  email: string;
  groupID: string;
  secretSanta?: string;
  admin: boolean;
  lastLoggedIn?: string;
  giftIdeasLastUpdated?: string;
  exclusionsLastUpdated?: string;
  emailSentLastUpdated?: string;
}

export interface SetupGroupParams {
  groupID: string;
}
export interface SetupGroupPayload {
  secretSantagroupID: SecretSantaMember[];
}

export interface NewGroupCreatedResponse {
  memberName: string;
  email: string;
  groupID: string;
}

// VAlidated

export interface Member {
  memberName: string;
  email: string;
  admin?: boolean;
}
