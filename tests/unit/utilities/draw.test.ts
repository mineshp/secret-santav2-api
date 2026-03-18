import { SecretSantaMember } from '@mytypes/admin';
import {
  generateDraw,
  getListOfNames,
  remove,
} from '../../../src/utilities/draw';

describe('Utilities > Draw', () => {
  const secretSantaGroupMembersInfo: SecretSantaMember[] = [
    {
      memberName: 'testUser1',
      email: 'testUser1@example.com',
      groupID: 'testGroup',
      createdAt: new Date().toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
    },
    {
      memberName: 'testUser2',
      email: 'testUser2@example.com',
      groupID: 'testGroup',
      createdAt: new Date().toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
    },
    {
      memberName: 'testUser3',
      email: 'testUser3@example.com',
      groupID: 'testGroup',
      createdAt: new Date().toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
    },
  ];
  describe('getListOfNames', () => {
    test('should return list of names from the secret santa data', () => {
      expect(getListOfNames(secretSantaGroupMembersInfo)).toEqual([
        'testUser1',
        'testUser2',
        'testUser3',
      ]);
    });
  });

  describe('remove', () => {
    test('should remove name from list', () => {
      const names = ['testUser1', 'testUser2', 'testUser3'];
      expect(remove('testUser2', names)).toEqual(['testUser1', 'testUser3']);
    });
  });

  describe('generateDraw', () => {
    test('should successfully generate draw', () => {
      const namesInHat = ['testUser1', 'testUser2'];

      expect(
        generateDraw(namesInHat, namesInHat, secretSantaGroupMembersInfo),
      ).toEqual([
        { memberName: 'testUser1', secretSanta: 'testUser2' },
        { memberName: 'testUser2', secretSanta: 'testUser1' },
      ]);
    });
  });
});
