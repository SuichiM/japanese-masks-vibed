# FEAT-001: Image Preview After Upload

**Status**: In Progress  
**Priority**: Medium  
**Assigned**: AI Assistant  
**Created**: 2025-11-04  
**Updated**: 2025-11-04

---

## 📋 Problem Statement

Currently, when users upload an image via file selection, the application immediately shows the face alignment guide overlay. This provides no opportunity for users to preview and verify the uploaded image before proceeding to the alignment step.

**Current Flow**:

```
Upload File → Face Alignment Guide → Confirm → Next Step
```

**User Pain Points**:

- No clean preview of uploaded image
- Cannot verify correct file was selected before committing
- Inconsistent with modern photo app UX patterns
- May proceed with wrong image if file picker showed incorrect preview

---

## 🎯 Proposed Solution

Add a dedicated preview screen between file upload and face alignment guide that allows users to:

1. See their uploaded image clearly (without overlays)
2. Confirm they want to use this image
3. Cancel and reselect if needed
4. Then proceed to face alignment guide

**New Flow**:

```
Upload File → Clean Preview → Face Alignment Guide → Confirm → Next Step
```

**Note**: Camera capture flow remains unchanged (already has appropriate preview via live video feed).

---

## 🏗️ Implementation Plan

### Phase 1: State Management Updates

**File**: `src/components/ImageUploader.tsx`

**New State Variables**:

```typescript
const [previewImage, setPreviewImage] = useState<string | null>(null);
const [showPreview, setShowPreview] = useState(false);
```

**State Flow**:

```
Upload → setPreviewImage() + setShowPreview(true)
  ↓
Preview Screen (new)
  ↓
User confirms → setGuideImage() + setShowGuide(true)
  ↓
Guide Screen (existing)
  ↓
User confirms → onImageSelect(guideImage)
```

---

### Phase 2: Update File Upload Handler

**Function**: `handleFileSelect`

**Current Implementation**:

```typescript
reader.onload = async (event) => {
  const imageUrl = event.target?.result as string;
  const img = await loadImage(imageUrl);
  const resized = resizeImage(img, 1920, 1080);

  setGuideImage(resized); // Goes directly to guide
  setShowGuide(true);
};
```

**New Implementation**:

```typescript
reader.onload = async (event) => {
  const imageUrl = event.target?.result as string;
  const img = await loadImage(imageUrl);
  const resized = resizeImage(img, 1920, 1080);

  setPreviewImage(resized); // Show preview first
  setShowPreview(true);
};
```

---

### Phase 3: Create Handler Functions

**New Functions**:

```typescript
/**
 * Proceed from preview to face alignment guide
 */
const proceedToGuide = () => {
  if (previewImage) {
    setGuideImage(previewImage);
    setShowPreview(false);
    setShowGuide(true);
  }
};

/**
 * Cancel preview and return to upload options
 */
const cancelPreview = () => {
  setPreviewImage(null);
  setShowPreview(false);

  // Reset file input to allow re-selecting same file
  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }
};
```

---

### Phase 4: Add Preview UI Component

**Location**: Inside `ImageUploader` return statement, before guide section

**Component Structure**:

```tsx
{
  showPreview && previewImage && (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
      {/* Preview Image */}
      <img
        src={previewImage}
        alt="Preview of uploaded photo"
        className="w-full rounded-xl border-4 border-japanese-red shadow-2xl object-contain"
        style={{ maxHeight: "70vh" }}
      />

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          className={cn(
            "px-8 py-3 text-lg font-bold",
            "bg-japanese-red hover:bg-japanese-darkRed",
            "text-white rounded-xl transition-all duration-300",
            "shadow-lg hover:shadow-xl"
          )}
          onClick={proceedToGuide}
        >
          ✓ Use This Photo
        </button>
        <button
          className={cn(
            "px-8 py-3 text-lg",
            "bg-japanese-lightGray hover:bg-gray-600",
            "text-white rounded-xl transition-all duration-300"
          )}
          onClick={cancelPreview}
        >
          ✕ Choose Different Photo
        </button>
      </div>
    </div>
  );
}
```

**Design Rationale**:

- `object-contain`: Preserves aspect ratio, no cropping
- `maxHeight: 70vh`: Ensures image fits on screen without scrolling
- Consistent border styling with existing components
- Button styling matches existing pattern (primary red, secondary gray)

---

### Phase 5: Update Conditional Rendering

**Current Conditions**:

```typescript
{!showGuide && !isCapturing && (
  // Upload buttons
)}
```

**Updated Conditions**:

```typescript
{!showPreview && !showGuide && !isCapturing && (
  // Upload buttons
)}
```

**Complete Rendering Order**:

1. `!showPreview && !showGuide && !isCapturing` → Upload/Camera buttons
2. `isCapturing` → Camera video feed
3. `showPreview && previewImage` → Clean image preview (NEW)
4. `showGuide && guideImage` → Face alignment guide

---

## 🔍 Technical Details

### File Changes Required

| File                | Changes                                    | Lines Affected (approx)  |
| ------------------- | ------------------------------------------ | ------------------------ |
| `ImageUploader.tsx` | Add state, handlers, UI, update conditions | ~50 lines added/modified |

### Dependencies

- No new dependencies required
- Uses existing utilities (`cn`, `loadImage`, `resizeImage`)
- Leverages existing state patterns

### Performance Considerations

- Image already resized in `handleFileSelect` (max 1920x1080)
- Preview uses same base64 string (no re-encoding)
- `object-contain` maintains performance vs `object-cover`
- Mobile: `maxHeight: 70vh` prevents memory issues on small devices

### Accessibility

- Add descriptive `alt` text: "Preview of uploaded photo"
- Buttons have clear labels with icons
- Keyboard navigation works (native button elements)
- Screen readers announce state changes

### Browser Compatibility

- `object-contain`: Supported all modern browsers
- base64 images: Universal support
- CSS Grid/Flexbox: IE11+ (not a concern for WebGL app)

---

## 🧪 Testing Checklist

### Functional Testing

- [ ] **Upload small image** (< 1MB)

  - Preview appears immediately
  - Image displays correctly
  - Both buttons work

- [ ] **Upload large image** (5-10MB)

  - Shows loading state (if implemented)
  - Resizes correctly
  - No lag or freeze

- [ ] **Portrait orientation** image

  - Image fits within viewport
  - No unwanted cropping
  - Aspect ratio maintained

- [ ] **Landscape orientation** image

  - Image fits within viewport
  - No unwanted cropping
  - Aspect ratio maintained

- [ ] **Square image**

  - Displays correctly
  - Centered properly

- [ ] **Click "Use This Photo"**

  - Transitions to guide screen
  - Image carries over correctly
  - Guide overlay renders properly

- [ ] **Click "Choose Different Photo"**

  - Returns to upload buttons
  - Preview clears
  - Can upload new file

- [ ] **Upload → cancel → upload same file**
  - File input triggers again
  - Preview shows correctly

### Edge Cases

- [ ] **Very large image** (20MB+)

  - Handles gracefully (may be slow)
  - Doesn't crash

- [ ] **Corrupt image file**

  - Error handling works
  - User sees appropriate message

- [ ] **Non-image file** (PDF, etc.)

  - File picker blocks (due to `accept="image/*"`)

- [ ] **Camera capture still works**
  - Goes directly to guide (no preview step)
  - Existing flow unaffected

### Responsive Testing

- [ ] **Mobile portrait** (375x667)

  - Image scales appropriately
  - Buttons stack vertically if needed
  - Touch targets adequate

- [ ] **Mobile landscape** (667x375)

  - Image fits in viewport
  - Buttons accessible

- [ ] **Tablet** (768x1024)

  - Layout optimal
  - Touch-friendly

- [ ] **Desktop** (1920x1080+)
  - Image doesn't exceed reasonable size
  - Centered properly

### Browser Testing

- [ ] **Chrome** (latest)
- [ ] **Firefox** (latest)
- [ ] **Safari** (latest)
- [ ] **Edge** (latest)
- [ ] **iOS Safari** (mobile)
- [ ] **Chrome Android** (mobile)

### Accessibility Testing

- [ ] **Keyboard navigation**

  - Can tab to buttons
  - Enter/Space activates buttons

- [ ] **Screen reader**

  - Alt text announced
  - Button labels clear

- [ ] **High contrast mode**
  - UI remains visible

---

## 🚀 Rollout Plan

### Phase 1: Implementation (Day 1)

- Add state variables
- Update handlers
- Create UI component
- Update conditional rendering

### Phase 2: Testing (Day 1-2)

- Run through testing checklist
- Fix any bugs found
- Test on multiple devices

### Phase 3: Documentation (Day 2)

- Update copilot instructions
- Add inline code comments
- Update README if needed

### Phase 4: Deployment

- Merge to main branch
- Deploy to production
- Monitor for issues

---

## ⚠️ Edge Cases & Considerations

### 1. File Input Reset

**Issue**: Browser file inputs don't trigger change event if same file selected twice  
**Solution**: Clear `fileInputRef.current.value` in `cancelPreview()`

### 2. Memory Management

**Issue**: Base64 strings are memory-intensive  
**Solution**: Already handled by resize logic (max 1920x1080, JPEG 92%)

### 3. Slow Devices

**Issue**: Large image processing may freeze UI  
**Solution**: Consider adding loading spinner in future enhancement

### 4. EXIF Orientation

**Issue**: Some images may appear rotated  
**Solution**: Not in scope for this feature, track as separate bug if occurs

### 5. Mobile Viewport

**Issue**: Large images may overflow on small screens  
**Solution**: `maxHeight: 70vh` + `object-contain` handles this

---

## 📊 Success Metrics

### User Experience

- Users can clearly see uploaded image before proceeding
- Reduced accidental progression with wrong image
- Improved confidence in upload step

### Technical

- No performance degradation
- No new bugs introduced
- Camera flow remains unaffected

### Code Quality

- Clean, maintainable code
- Follows existing patterns
- Well-documented

---

## 🔮 Future Enhancements

These are **NOT** in scope for FEAT-001 but documented for future consideration:

### FEAT-002: Image Rotation in Preview

- Add rotate buttons (90° CW/CCW)
- Handle EXIF orientation automatically

### FEAT-003: Image Crop in Preview

- Allow user to crop before proceeding
- Maintain face-centered cropping

### FEAT-004: Loading Indicators

- Show spinner during image processing
- Progress bar for large uploads

### FEAT-005: Image Filters Preview

- Apply filters (B&W, sepia, etc.)
- Preview before mask selection

### FEAT-006: Drag & Drop Upload

- Add drop zone to upload area
- Visual feedback during drag

---

## 📝 Implementation Notes

### Commit Strategy

```bash
# Commit 1: Add state and handlers
git commit -m "FEAT-001: Add preview state management to ImageUploader"

# Commit 2: Add UI component
git commit -m "FEAT-001: Create preview screen UI component"

# Commit 3: Update conditional rendering
git commit -m "FEAT-001: Update render logic for preview flow"

# Commit 4: Testing and refinements
git commit -m "FEAT-001: Add edge case handling and tests"
```

### Code Review Checklist

- [ ] State management follows React best practices
- [ ] No console errors or warnings
- [ ] TypeScript types correct
- [ ] Tailwind classes used correctly
- [ ] Consistent with existing code style
- [ ] No performance regressions
- [ ] Responsive design works
- [ ] Accessibility standards met

---

## 🔗 Related Documents

- [docs/CONTRIBUTING.md](../CONTRIBUTING.md) - Contributing guidelines
- [.github/copilot-instructions.md](../../.github/copilot-instructions.md) - AI coding instructions
- [src/components/ImageUploader.tsx](../../src/components/ImageUploader.tsx) - Component file

---

## ✅ Definition of Done

- [x] Feature document created and reviewed
- [ ] Code implemented
- [ ] Tests passing
- [ ] Documentation updated
- [ ] PR created and reviewed
- [ ] Merged to main
- [ ] Deployed to production
- [ ] Post-deployment verification complete

---

## 📞 Questions & Decisions

### Q1: Should preview step also apply to camera capture?

**Decision**: No. Camera capture has live video feed which serves as preview. Adding another step would be redundant and harm UX.

### Q2: Should we add a loading spinner?

**Decision**: Not in initial implementation. Track as future enhancement if users report perceived slowness.

### Q3: What if user uploads non-portrait image?

**Decision**: Allow it. `object-contain` will display it correctly. Face alignment guide may look odd, but user can proceed or cancel.

### Q4: Should we validate aspect ratio?

**Decision**: No. Keep it flexible. Users may want to use non-portrait photos creatively.

---

**Last Updated**: 2025-11-04  
**Next Review**: After implementation testing
