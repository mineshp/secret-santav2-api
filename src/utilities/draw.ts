import { SecretSantaMember } from '@mytypes/admin';

export interface DrawResult {
  memberName: string;
  secretSanta: string;
}

const getListOfNames = (secretSantaData: SecretSantaMember[]): string[] =>
  secretSantaData.reduce(
    (acc: string[], member) => [...acc, member.memberName],
    [],
  );

const remove = (name: string, list: string[]): string[] =>
  list.filter((i) => i !== name);

const getRandomName = (list: string[]): string =>
  list[Math.floor(Math.random() * list.length)];

const pickAName = (
  memberName: string,
  namesList: string[],
  exclusions?: string[],
): string => {
  const filteredList = remove(memberName, namesList);

  let filteredListIncExclusions: string[] = [];
  if (exclusions && exclusions.length) {
    filteredListIncExclusions = filteredList.filter(
      (name) => !exclusions.includes(name),
    );
  }

  return exclusions && exclusions.length
    ? getRandomName(filteredListIncExclusions)
    : getRandomName(filteredList);
};

const generateDraw = (
  namesInHat: string[],
  listRemaining: string[],
  secretSantaGroupMembersInfo: SecretSantaMember[],
  retry = 0,
): DrawResult[] => {
  if (retry > 10) {
    throw new Error('Draw not possible');
  }
  const result = namesInHat.reduce((acc: DrawResult[], memberName) => {
    const member = secretSantaGroupMembersInfo.find(
      (member) => member.memberName === memberName,
    );
    const hasExclusions = member ? member.exclusions : undefined;
    const secretSanta = pickAName(memberName, listRemaining, hasExclusions);
    // eslint-disable-next-line no-param-reassign
    listRemaining = remove(secretSanta, listRemaining);
    return [...acc, { memberName, secretSanta }];
  }, []);

  if (result.some(({ secretSanta }) => !secretSanta)) {
    console.log('Retrying draw due to unassigned secret santa...');
    return generateDraw(
      namesInHat,
      Object.assign([], namesInHat),
      secretSantaGroupMembersInfo,
      retry + 1,
    );
  }

  return result;
};

export { getListOfNames, remove, generateDraw };
