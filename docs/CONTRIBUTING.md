# Contributing Guide

## Feature, Bug, and Hotfix Nomenclature

This project follows GitHub-aligned workflows for tracking and implementing changes. All work items are documented and numbered for clear tracking.

---

## 📋 Work Item Types

### 🌟 Features (FEAT)

**Purpose**: New functionality or enhancements to existing features  
**Prefix**: `FEAT-XXX`  
**Branch naming**: `feature/XXX-short-description`  
**Example**: `FEAT-001`, `feature/001-image-preview-after-upload`

**Criteria for Features**:

- Adds new user-facing functionality
- Enhances existing capabilities
- Requires multiple code changes across components
- Should be documented in `/docs/features/XXX-feature-name.md`

**Feature Document Structure**:

```
docs/features/XXX-feature-name.md
├── Problem Statement
├── Proposed Solution
├── Implementation Plan
├── Technical Details
├── Testing Checklist
└── Rollout Plan
```

---

### 🐛 Bugs (BUG)

**Purpose**: Fixing broken functionality or incorrect behavior  
**Prefix**: `BUG-XXX`  
**Branch naming**: `bugfix/XXX-short-description`  
**Example**: `BUG-001`, `bugfix/001-camera-permission-error`

**Criteria for Bugs**:

- Existing feature is broken or not working as intended
- Error messages or console errors
- Performance issues affecting UX
- Cross-browser compatibility issues

**Bug Document Structure**:

```
docs/bugs/XXX-bug-name.md
├── Bug Description
├── Steps to Reproduce
├── Expected Behavior
├── Actual Behavior
├── Root Cause Analysis
└── Fix Implementation
```

---

### 🔥 Hotfixes (HOTFIX)

**Purpose**: Critical production issues requiring immediate fix  
**Prefix**: `HOTFIX-XXX`  
**Branch naming**: `hotfix/XXX-short-description`  
**Example**: `HOTFIX-001`, `hotfix/001-image-upload-crash`

**Criteria for Hotfixes**:

- Application is broken or unusable
- Data loss or security vulnerability
- Affects majority of users
- Requires immediate deployment

**Hotfix Process**:

1. Create hotfix branch from `main`
2. Implement minimal fix
3. Test thoroughly
4. Deploy immediately
5. Document in `/docs/hotfixes/XXX-hotfix-name.md`
6. Create follow-up ticket for comprehensive fix if needed

---

## 📝 Work Item Numbering

- **Sequential numbering** starting from `001`
- **Separate sequences** for each type (FEAT-001, BUG-001, HOTFIX-001)
- Numbers are **never reused**
- Track in `/docs/WORK_ITEMS.md` (auto-generated log)

---

## 🔄 Workflow

### For Features

1. **Document First**

   ```bash
   # Create feature document
   docs/features/XXX-feature-name.md
   ```

2. **Create Branch**

   ```bash
   git checkout -b feature/XXX-short-description
   ```

3. **Implement**

   - Follow implementation plan in feature doc
   - Write tests
   - Update relevant documentation

4. **Commit Messages**

   ```
   FEAT-XXX: Brief description

   - Detailed change 1
   - Detailed change 2

   Closes #XXX (if GitHub issue exists)
   ```

5. **Pull Request**
   - Title: `FEAT-XXX: Feature Name`
   - Link to feature document
   - Include testing checklist
   - Request review

### For Bugs

1. **Document Bug**

   ```bash
   # Create bug document
   docs/bugs/XXX-bug-name.md
   ```

2. **Create Branch**

   ```bash
   git checkout -b bugfix/XXX-short-description
   ```

3. **Fix & Test**

   - Verify bug reproduction steps
   - Implement fix
   - Verify fix resolves issue
   - Add regression test if applicable

4. **Commit Messages**

   ```
   BUG-XXX: Brief description of fix

   - What was broken
   - How it was fixed
   - How to verify

   Fixes #XXX (if GitHub issue exists)
   ```

5. **Pull Request**
   - Title: `BUG-XXX: Bug Fix Name`
   - Link to bug document
   - Include before/after behavior

### For Hotfixes

1. **Create Hotfix Branch**

   ```bash
   git checkout main
   git checkout -b hotfix/XXX-short-description
   ```

2. **Minimal Fix**

   - Address immediate issue only
   - Avoid scope creep
   - Document temporary workarounds

3. **Fast-Track Review**

   - Deploy ASAP
   - Document in `/docs/hotfixes/`

4. **Follow-Up**
   - Create FEAT or BUG ticket for comprehensive fix
   - Schedule technical debt cleanup

---

## 📂 Documentation Structure

```
docs/
├── CONTRIBUTING.md          # This file
├── WORK_ITEMS.md            # Auto-generated log of all work items
├── features/
│   ├── 001-feature-name.md
│   ├── 002-another-feature.md
│   └── ...
├── bugs/
│   ├── 001-bug-name.md
│   ├── 002-another-bug.md
│   └── ...
└── hotfixes/
    ├── 001-hotfix-name.md
    └── ...
```

---

## 🏷️ GitHub Integration

### Labels

- `feat` - Feature work
- `bug` - Bug fix
- `hotfix` - Critical hotfix
- `docs` - Documentation only
- `refactor` - Code refactoring
- `test` - Test additions/fixes
- `chore` - Build/tooling changes

### Milestones

Group related work items into milestones (e.g., "v1.0", "Q1 2025")

### Projects

Use GitHub Projects to track work item status:

- **Backlog**: Documented but not started
- **In Progress**: Currently being implemented
- **In Review**: PR open, awaiting review
- **Done**: Merged and deployed

---

## 🧪 Testing Requirements

### For Features

- [ ] Unit tests for new functions/utilities
- [ ] Integration tests for component interactions
- [ ] Manual testing on Chrome, Firefox, Safari
- [ ] Mobile testing (iOS Safari, Chrome Android)
- [ ] Accessibility testing (keyboard navigation, screen readers)

### For Bugs

- [ ] Verify bug reproduction steps
- [ ] Verify fix resolves issue
- [ ] Add regression test to prevent recurrence
- [ ] Test related functionality not broken

### For Hotfixes

- [ ] Verify critical issue resolved
- [ ] Smoke test entire application
- [ ] Monitor production after deployment

---

## 📊 Definition of Done

A work item is considered "done" when:

- [ ] Code implemented and follows project conventions
- [ ] Tests written and passing
- [ ] Documentation updated (README, component docs, etc.)
- [ ] PR reviewed and approved
- [ ] Merged to main branch
- [ ] Deployed to production (if applicable)
- [ ] Work item document updated with final notes

---

## 🎯 Best Practices

1. **Document before coding** - Write the plan, then implement
2. **Keep scope focused** - One feature/bug per work item
3. **Test thoroughly** - Don't skip testing checklist
4. **Update docs** - Keep documentation in sync with code
5. **Small commits** - Atomic, well-described commits
6. **Review carefully** - Review your own PR before requesting review
7. **Clean up** - Delete branches after merge

---

## 🔗 Related Documents

- [README.md](../README.md) - Project overview
- [.github/copilot-instructions.md](../.github/copilot-instructions.md) - AI coding guidelines
- [docs/features/](./features/) - Feature documentation
- [docs/bugs/](./bugs/) - Bug documentation
- [docs/hotfixes/](./hotfixes/) - Hotfix documentation

---

## 📞 Questions?

If you have questions about this workflow, consult:

1. This contributing guide
2. Existing feature/bug documents as examples
3. Project maintainers
