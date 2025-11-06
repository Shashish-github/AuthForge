// MongoDB initialization script for Docker
db = db.getSiblingDB('authforge');

// Create application user
db.createUser({
  user: 'authforge-user',
  pwd: 'authforge-password',
  roles: [
    {
      role: 'readWrite',
      db: 'authforge'
    }
  ]
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.posts.createIndex({ author: 1 });
db.posts.createIndex({ status: 1 });
db.posts.createIndex({ createdAt: -1 });
db.comments.createIndex({ post: 1 });
db.comments.createIndex({ author: 1 });
db.auditlogs.createIndex({ user: 1 });
db.auditlogs.createIndex({ timestamp: -1 });
db.auditlogs.createIndex({ action: 1 });

print('MongoDB initialization completed successfully!');