# Contributing to AuthForge

First off, thank you for considering contributing to AuthForge! It's people like you that make AuthForge such a great tool.

## Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps which reproduce the problem**
- **Provide specific examples to demonstrate the steps**
- **Describe the behavior you observed after following the steps**
- **Explain which behavior you expected to see instead and why**
- **Include screenshots and animated GIFs if possible**

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Use a clear and descriptive title**
- **Provide a step-by-step description of the suggested enhancement**
- **Provide specific examples to demonstrate the steps**
- **Describe the current behavior and explain which behavior you expected to see instead**
- **Explain why this enhancement would be useful**

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. If you've changed APIs, update the documentation
4. Ensure the test suite passes
5. Make sure your code lints
6. Issue that pull request!

## Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/authforge.git
   cd authforge
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client && npm install && cd ..
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development servers**
   ```bash
   npm run dev
   ```

## Coding Standards

- Use meaningful variable and function names
- Write comments for complex logic
- Follow the existing code style
- Use TypeScript where applicable
- Write tests for new features
- Update documentation for API changes

## Testing

- Run the full test suite: `npm test`
- Run tests in watch mode: `npm run test:watch`
- Generate coverage report: `npm run test:coverage`

## Documentation

- Update README.md if you change functionality
- Update API documentation for endpoint changes
- Add JSDoc comments for new functions
- Update deployment guides if needed

## Commit Messages

Use clear and meaningful commit messages:

- `feat: add user profile management`
- `fix: resolve authentication token expiry issue`
- `docs: update API documentation`
- `test: add unit tests for user controller`
- `refactor: improve error handling middleware`

## Questions?

Don't hesitate to ask questions by creating an issue with the "question" label.

Thank you for contributing! 🎉