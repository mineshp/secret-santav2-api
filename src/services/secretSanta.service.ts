import { SecretSantaMember } from '@mytypes/admin';
import {
  GetSecretSantaRequestInput,
  SetSecretSantaRevealedRequestInput,
} from '@mytypes/secretSanta';
import {
  getSecretSantaByKey,
  getSecretSantaRevealedFlagRepo,
  setSecretSantaRevealedFlagRepo,
} from '@repositories/secretSanta.repository';

import { HttpError } from '../errors/HttpError';

export async function getMySecretSanta(
  input: GetSecretSantaRequestInput,
): Promise<SecretSantaMember> {
  const member = await getSecretSantaByKey(input.groupID, input.memberName);

  if (!member) {
    throw new HttpError(
      404,
      `Member ${input.memberName} not found for group ${input.groupID}`,
    );
  }

  return member;
}

export async function setSecretSantaRevealedFlag(
  input: SetSecretSantaRevealedRequestInput,
): Promise<void> {
  try {
    await setSecretSantaRevealedFlagRepo(input.groupID, input.memberName);
  } catch (err: unknown) {
    if (err instanceof Error) {
      throw new HttpError(
        404,
        `Member ${input.memberName} not found for group ${input.groupID}`,
      );
    }

    throw err;
  }
}

export async function getSecretSantaRevealedFlag(
  input: GetSecretSantaRequestInput,
): Promise<boolean> {
  const hasSecretSantaBeenRevealed = await getSecretSantaRevealedFlagRepo(
    input.groupID,
    input.memberName,
  );

  if (!hasSecretSantaBeenRevealed) {
    throw new HttpError(
      404,
      `Member ${input.memberName} not found for group ${input.groupID}`,
    );
  }

  return hasSecretSantaBeenRevealed.revealedStatus;
}
