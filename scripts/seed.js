const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const AuditLog = require('../models/AuditLog');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/authforge')
  .then(() => console.log('MongoDB Connected for seeding'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// Sample data with secure passwords
const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'Editor User',
    email: 'editor@example.com',
    password: 'editor123',
    role: 'editor'
  },
  {
    name: 'Viewer User',
    email: 'viewer@example.com',
    password: 'viewer123',
    role: 'viewer'
  },
  {
    name: 'John Editor',
    email: 'john.editor@example.com',
    password: 'john123',
    role: 'editor'
  },
  {
    name: 'Jane Viewer',
    email: 'jane.viewer@example.com',
    password: 'jane123',
    role: 'viewer'
  }
];

const posts = [
  {
    title: 'Welcome to AuthForge',
    content: 'This comprehensive Role-Based Access Control system demonstrates fine-grained permissions management. Admin users have full access to all resources, while editors can manage their own content and viewers have read-only access to published content.',
    status: 'published',
    tags: ['authforge', 'security', 'admin']
  },
  {
    title: 'Security Best Practices',
    content: 'This post covers important security considerations including JWT token management, input validation, audit logging, and proper error handling. These practices ensure our application remains secure and compliant.',
    status: 'published',
    tags: ['security', 'best-practices', 'jwt']
  },
  {
    title: 'Draft: Upcoming Features',
    content: 'This draft post outlines upcoming features including enhanced reporting, role customization, and advanced audit capabilities. Only admins and the author can see this draft.',
    status: 'draft',
    tags: ['features', 'roadmap', 'draft']
  },
  {
    title: 'Editor Guidelines',
    content: 'Guidelines for editors on content creation, review processes, and collaboration workflows. Editors can create, edit, and manage their own posts while following these established guidelines.',
    status: 'published',
    tags: ['guidelines', 'editor', 'workflow']
  },
  {
    title: 'My Personal Blog Post',
    content: 'This is a personal blog post created by an editor. It demonstrates how editors can create and manage their own content while following the platform guidelines.',
    status: 'published',
    tags: ['personal', 'blog', 'editor']
  },
  {
    title: 'Work in Progress',
    content: 'This is a work-in-progress post that is still being drafted. Only the author and admins can see this content until it is published.',
    status: 'draft',
    tags: ['wip', 'draft', 'personal']
  },
  {
    title: 'Archived Content Example',
    content: 'This post demonstrates archived content. Archived posts are no longer active but are preserved for historical purposes.',
    status: 'archived',
    tags: ['archived', 'example', 'historical']
  }
];

const comments = [
  {
    content: 'Great introduction to AuthForge! The security features look comprehensive.'
  },
  {
    content: 'Thanks for sharing these security best practices. Very helpful for our implementation.'
  },
  {
    content: 'Looking forward to the upcoming features mentioned in the roadmap.'
  },
  {
    content: 'These editor guidelines are clear and easy to follow.'
  },
  {
    content: 'Nice personal touch to this blog post!'
  },
  {
    content: 'The audit logging feature is particularly impressive.'
  },
  {
    content: 'How does the role-based filtering work in practice?'
  },
  {
    content: 'The JWT implementation looks solid and secure.'
  },
  {
    content: 'Great work on the comprehensive permission matrix!'
  },
  {
    content: 'The input validation and sanitization features are well implemented.'
  }
];

// Seed data
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Post.deleteMany();
    await Comment.deleteMany();
    await AuditLog.deleteMany();
    
    console.log('Data cleared');
    
    // Create users
    const createdUsers = await User.create(users);
    console.log(`${createdUsers.length} users created`);
    
    // Display created user credentials
    console.log('\n=== SEEDED USER CREDENTIALS ===');
    createdUsers.forEach(user => {
      const originalUser = users.find(u => u.email === user.email);
      console.log(`${user.role.toUpperCase()}: ${user.email} / ${originalUser.password}`);
    });
    console.log('================================\n');
    
    // Create posts with varied authors
    const postsToCreate = [
      { ...posts[0], author: createdUsers[0]._id, lastModifiedBy: createdUsers[0]._id }, // Admin
      { ...posts[1], author: createdUsers[0]._id, lastModifiedBy: createdUsers[0]._id }, // Admin
      { ...posts[2], author: createdUsers[0]._id, lastModifiedBy: createdUsers[0]._id }, // Admin
      { ...posts[3], author: createdUsers[1]._id, lastModifiedBy: createdUsers[1]._id }, // Editor
      { ...posts[4], author: createdUsers[3]._id, lastModifiedBy: createdUsers[3]._id }, // John Editor
      { ...posts[5], author: createdUsers[3]._id, lastModifiedBy: createdUsers[3]._id }, // John Editor
      { ...posts[6], author: createdUsers[0]._id, lastModifiedBy: createdUsers[0]._id }  // Admin
    ];
    
    const createdPosts = await Post.create(postsToCreate);
    console.log(`${createdPosts.length} posts created`);
    
    // Create comments from different users on different posts
    const commentsToCreate = [
      { ...comments[0], author: createdUsers[0]._id, post: createdPosts[0]._id }, // Admin on Welcome post
      { ...comments[1], author: createdUsers[1]._id, post: createdPosts[1]._id }, // Editor on Security post
      { ...comments[2], author: createdUsers[2]._id, post: createdPosts[0]._id }, // Viewer on Welcome post
      { ...comments[3], author: createdUsers[4]._id, post: createdPosts[3]._id }, // Jane on Editor Guidelines
      { ...comments[4], author: createdUsers[2]._id, post: createdPosts[4]._id }, // Viewer on Personal Blog
      { ...comments[5], author: createdUsers[1]._id, post: createdPosts[1]._id }, // Editor on Security post
      { ...comments[6], author: createdUsers[4]._id, post: createdPosts[0]._id }, // Jane on Welcome post
      { ...comments[7], author: createdUsers[3]._id, post: createdPosts[1]._id }, // John on Security post
      { ...comments[8], author: createdUsers[2]._id, post: createdPosts[3]._id }, // Viewer on Guidelines
      { ...comments[9], author: createdUsers[0]._id, post: createdPosts[4]._id }  // Admin on Personal Blog
    ];
    
    const createdComments = await Comment.create(commentsToCreate);
    console.log(`${createdComments.length} comments created`);
    
    // Create some sample audit logs
    const sampleAuditLogs = [
      {
        user: createdUsers[0]._id,
        action: 'login',
        resource: 'user',
        details: { loginMethod: 'email' },
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      },
      {
        user: createdUsers[1]._id,
        action: 'create',
        resource: 'post',
        resourceId: createdPosts[3]._id,
        details: { title: posts[3].title },
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
      },
      {
        user: createdUsers[2]._id,
        action: 'read',
        resource: 'posts',
        details: { count: 5 },
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
      }
    ];
    
    const createdAuditLogs = await AuditLog.create(sampleAuditLogs);
    console.log(`${createdAuditLogs.length} audit log entries created`);
    
    console.log('\n✅ Data seeded successfully!');
    console.log('\n🚀 You can now start the application with: npm run dev');
    console.log('📊 Admin dashboard available at: http://localhost:3000/admin');
    console.log('🔐 Use the credentials above to test different role permissions\n');
    
    process.exit();
  } catch (err) {
    console.error('❌ Error seeding data:', err);
    process.exit(1);
  }
};

seedData();