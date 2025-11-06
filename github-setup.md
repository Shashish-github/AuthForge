# GitHub Setup Commands

After creating your repository on GitHub, run these commands:

```bash
# Add your GitHub repository as remote origin
git remote add origin https://github.com/YOUR_USERNAME/authforge.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Alternative: Using SSH (if you have SSH keys set up)

```bash
git remote add origin git@github.com:YOUR_USERNAME/authforge.git
git branch -M main
git push -u origin main
```

## Verify the Push

After pushing, you can verify by running:
```bash
git remote -v
```

This should show your GitHub repository URL.