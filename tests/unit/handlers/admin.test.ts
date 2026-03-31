import request from 'supertest';
process.env.JWT_SECRET = 'testSecret'; // Set before importing app
import app from '../../../src/app';
import jwt from 'jsonwebtoken';
import {
  initiateDraw,
  setupGroup,
  removeGroup,
  sendEmailToMember,
  sendEmailToAllMembers,
  getMembersFromGroup,
  removeGroupMember,
} from '@services/admin.service';
import { HttpError } from '../../../src/errors/HttpError';

jest.mock('@services/admin.service', () => ({
  initiateDraw: jest.fn(),
  setupGroup: jest.fn(),
  removeGroup: jest.fn(),
  removeGroupMember: jest.fn(),
  sendEmailToMember: jest.fn(),
  sendEmailToAllMembers: jest.fn(),
  getMembersFromGroup: jest.fn(),
}));

const mockAdminUser = {
  memberName: 'testUser',
  email: 'test@test.com',
  admin: true,
  groupID: 'testGroup',
};

const mockNonAdminUser = {
  memberName: 'testUser',
  email: 'test@test.com',
  admin: false,
  groupID: 'testGroup',
};

const nonAdminTestToken = jwt.sign(mockNonAdminUser, process.env.JWT_SECRET);
const adminTestToken = jwt.sign(mockAdminUser, process.env.JWT_SECRET);
describe('Admin API', () => {
  describe('drawNames', () => {
    beforeEach(() => {
      (initiateDraw as jest.Mock).mockResolvedValue(true);
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('GET /api/admin/draw/:groupID should return 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .get('/api/admin/draw/testGroup')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('GET /api/admin/draw/:groupID should return 200 success if draw generation was successful', async () => {
      const response = await request(app.callback())
        .get('/api/admin/draw/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
    });

    test('GET /api/admin/draw/:groupID should throw a 400 Bad Request if draw generation fails', async () => {
      (initiateDraw as jest.Mock).mockResolvedValueOnce(false);

      const response = await request(app.callback())
        .get('/api/admin/draw/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: 'Draw failed, please try again!',
      });
    });
  });

  describe('setupGroup', () => {
    beforeEach(() => {
      (setupGroup as jest.Mock).mockResolvedValue([
        {
          memberName: 'Alice',
          email: 'test@example.com',
          groupID: 'testGroup',
        },
        {
          memberName: 'Riaan',
          email: 'riaan@example.com',
          groupID: 'testGroup',
        },
      ]);
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('POST /api/admin/setup/:groupID should return 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .post('/api/admin/setup/testGroup')
        .set('Authorization', `Bearer ${nonAdminTestToken}`)
        .send([
          {
            memberName: 'Alice',
            email: 'test@example.com',
          },
        ]);

      expect(response.status).toBe(401);
    });

    test('POST /api/admin/setup/:groupID should throw a 400 error if only one member added to group', async () => {
      (setupGroup as jest.Mock).mockRejectedValueOnce(
        new HttpError(
          400,
          'Unable to create a group with less than two members.',
        ),
      );

      const response = await request(app.callback())
        .post('/api/admin/setup/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`)
        .send([
          {
            memberName: 'Alice',
            email: 'test@example.com',
          },
        ]);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: 'Unable to create a group with less than two members.',
      });
    });

    test('POST /api/admin/setup/:groupID should setup the group', async () => {
      const response = await request(app.callback())
        .post('/api/admin/setup/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`)
        .send([
          {
            memberName: 'Alice',
            email: 'test@example.com',
          },
          { memberName: 'Riaan', email: 'riaan@example.com', admin: true },
        ]);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        {
          memberName: 'Alice',
          email: 'test@example.com',
          groupID: 'testGroup',
        },
        {
          memberName: 'Riaan',
          email: 'riaan@example.com',
          groupID: 'testGroup',
        },
      ]);
    });
  });

  describe('removeGroup', () => {
    beforeEach(() => {
      (removeGroup as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('DELETE /api/admin/:groupID should throw 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .delete('/api/admin/testGroup')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('DELETE /api/admin/:groupID should throw 404 not found if an admin user attempts to remove a group with no members', async () => {
      (removeGroup as jest.Mock).mockRejectedValueOnce(
        new HttpError(404, 'No members found for group testGroup'),
      );

      const response = await request(app.callback())
        .delete('/api/admin/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        message: 'No members found for group testGroup',
      });
    });

    test('DELETE /api/admin/:groupID should remove the group for admin user', async () => {
      const response = await request(app.callback())
        .delete('/api/admin/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
    });

    test('DELETE /api/admin/:groupID?ignoreAdmin=true should remove the group for admin user with ignore admin query string', async () => {
      const response = await request(app.callback())
        .delete('/api/admin/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`)
        .query({ ignoreAdmin: 'true' });

      expect(response.status).toBe(200);
    });
  });

  describe('removeGroupMember', () => {
    beforeEach(() => {
      (removeGroupMember as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('DELETE /api/admin/:groupID/:memberName should throw 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .delete('/api/admin/testGroup/testUser')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('DELETE /api/admin/:groupID/:memberName should throw 404 not found if an admin user attempts to remove a member that does not exist', async () => {
      (removeGroupMember as jest.Mock).mockRejectedValueOnce(
        new HttpError(404, 'Member unknownUser not found for group testGroup'),
      );

      const response = await request(app.callback())
        .delete('/api/admin/testGroup/unknownUser')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        message: 'Member unknownUser not found for group testGroup',
      });
    });

    test('DELETE /api/admin/:groupID/:memberName should throw 403 if attempting to remove an admin member', async () => {
      (removeGroupMember as jest.Mock).mockRejectedValueOnce(
        new HttpError(
          403,
          'Member testAdminUser is an admin for group testGroup, unable to remove admin members from group.',
        ),
      );

      const response = await request(app.callback())
        .delete('/api/admin/testGroup/testAdminUser')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        message:
          'Member testAdminUser is an admin for group testGroup, unable to remove admin members from group.',
      });
    });

    test('DELETE /api/admin/:groupID/:memberName should successfully remove non admin member by admin user', async () => {
      const response = await request(app.callback())
        .delete('/api/admin/testGroup/test2User')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('sendSecretSantaEmailToMembers', () => {
    beforeEach(() => {
      (sendEmailToAllMembers as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('GET /api/admin/sendEmail/:groupID should return 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('GET /api/admin/sendEmail/:groupID should throw 404 if no members are found', async () => {
      (sendEmailToAllMembers as jest.Mock).mockRejectedValueOnce(
        new HttpError(404, 'No members found for group testGroup'),
      );

      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        message: 'No members found for group testGroup',
      });
    });

    test('GET /api/admin/sendEmail/:groupID should send emails to all members in the group for admin user', async () => {
      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('sendSecretSantaEmailToMember', () => {
    const member = {
      memberName: 'testUser',
      secretPassphrase: 'holly',
      email: 'test@example.com',
    };

    beforeEach(() => {
      (sendEmailToMember as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('GET /api/admin/sendEmail/:groupID/:memberName should throw 401 not authorised error if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup/testUser')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('GET /api/admin/sendEmail/:groupID/:memberName should throw 404 member not found error if member provided is not in group', async () => {
      (sendEmailToMember as jest.Mock).mockRejectedValueOnce(
        new HttpError(404, 'Member someMember not found for group testGroup'),
      );

      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup/someMember')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        message: 'Member someMember not found for group testGroup',
      });
    });

    test('GET /api/admin/sendEmail/:groupID/:memberName should send email to the member in the group for admin user', async () => {
      const response = await request(app.callback())
        .get('/api/admin/sendEmail/testGroup/testUser')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('getMembersFromGroup', () => {
    const mockMembersInGroup = [
      {
        memberName: 'Alice',
        email: 'alice@example.com',
        admin: false,
        drawn: false,
      },
      {
        memberName: 'Riaan',
        email: 'riaan@example.com',
        admin: false,
        drawn: false,
      },
      {
        memberName: 'testUser',
        email: 'testuser@example.com',
        admin: false,
        drawn: false,
      },
    ];

    beforeEach(() => {
      (getMembersFromGroup as jest.Mock).mockResolvedValue(mockMembersInGroup);
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('GET /api/admin/:groupID should return 401 if a non admin user attempts to access', async () => {
      const response = await request(app.callback())
        .get('/api/admin/testGroup')
        .set('Authorization', `Bearer ${nonAdminTestToken}`);

      expect(response.status).toBe(401);
    });

    test('GET /api/admin/:groupID should throw 404 if no members are found in the group', async () => {
      (getMembersFromGroup as jest.Mock).mockRejectedValue(
        new HttpError(404, 'No members found for group testGroup'),
      );
      const response = await request(app.callback())
        .get('/api/admin/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        message: 'No members found for group testGroup',
      });
    });

    test('GET /api/admin/:groupID should return members in the group for admin user', async () => {
      const response = await request(app.callback())
        .get('/api/admin/testGroup')
        .set('Authorization', `Bearer ${adminTestToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockMembersInGroup);
    });
  });
});
