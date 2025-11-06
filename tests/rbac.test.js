const { hasPermission, getRolePermissions, getRoles } = require('../config/permissions');

describe('AuthForge Permission System', () => {
  describe('hasPermission function', () => {
    it('should allow admin to perform any action', () => {
      expect(hasPermission('admin', 'users', 'create')).toBe(true);
      expect(hasPermission('admin', 'users', 'read')).toBe(true);
      expect(hasPermission('admin', 'users', 'update')).toBe(true);
      expect(hasPermission('admin', 'users', 'delete')).toBe(true);
      expect(hasPermission('admin', 'posts', 'manage')).toBe(true);
    });

    it('should allow editor to create and read posts', () => {
      expect(hasPermission('editor', 'posts', 'create')).toBe(true);
      expect(hasPermission('editor', 'posts', 'read')).toBe(true);
      expect(hasPermission('editor', 'posts', 'update')).toBe(true);
      expect(hasPermission('editor', 'posts', 'delete')).toBe(true);
    });

    it('should not allow editor to manage users', () => {
      expect(hasPermission('editor', 'users', 'create')).toBe(false);
      expect(hasPermission('editor', 'users', 'update')).toBe(false);
      expect(hasPermission('editor', 'users', 'delete')).toBe(false);
      expect(hasPermission('editor', 'users', 'manage')).toBe(false);
    });

    it('should allow viewer to read posts and create comments', () => {
      expect(hasPermission('viewer', 'posts', 'read')).toBe(true);
      expect(hasPermission('viewer', 'comments', 'read')).toBe(true);
      expect(hasPermission('viewer', 'comments', 'create')).toBe(true);
    });

    it('should not allow viewer to create or modify posts', () => {
      expect(hasPermission('viewer', 'posts', 'create')).toBe(false);
      expect(hasPermission('viewer', 'posts', 'update')).toBe(false);
      expect(hasPermission('viewer', 'posts', 'delete')).toBe(false);
    });

    it('should deny access for non-existent role', () => {
      expect(hasPermission('nonexistent', 'posts', 'read')).toBe(false);
    });

    it('should deny access for non-existent resource', () => {
      expect(hasPermission('admin', 'nonexistent', 'read')).toBe(false);
    });
  });

  describe('getRoles function', () => {
    it('should return all available roles', () => {
      const roles = getRoles();
      expect(roles).toContain('admin');
      expect(roles).toContain('editor');
      expect(roles).toContain('viewer');
      expect(roles.length).toBe(3);
    });
  });

  describe('getRolePermissions function', () => {
    it('should return all permissions for admin role', () => {
      const permissions = getRolePermissions('admin');
      expect(permissions.length).toBeGreaterThan(0);
      expect(permissions.some(p => p.resource === 'users' && p.action === 'manage')).toBe(true);
      expect(permissions.some(p => p.resource === 'posts' && p.action === 'manage')).toBe(true);
    });

    it('should return limited permissions for viewer role', () => {
      const permissions = getRolePermissions('viewer');
      expect(permissions.length).toBeGreaterThan(0);
      expect(permissions.some(p => p.resource === 'posts' && p.action === 'read')).toBe(true);
      expect(permissions.some(p => p.resource === 'users' && p.action === 'manage')).toBe(false);
    });

    it('should return empty array for non-existent role', () => {
      const permissions = getRolePermissions('nonexistent');
      expect(permissions).toEqual([]);
    });
  });
});