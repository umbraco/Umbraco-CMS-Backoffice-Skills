---
name: umbraco-test-builders
description: JsonModels.Builders for creating test data in Umbraco tests
version: 1.0.0
location: managed
allowed-tools: Read, Write, Edit, WebFetch
---

# Umbraco Test Builders

## What is it?

The builders (formerly the separate `@umbraco/json-models-builders` package, now deprecated) ship inside `@umbraco-cms/acceptance-test-helpers` and provide fluent builder classes for creating Umbraco backoffice models. These builders simplify test data creation with sensible defaults and chainable configuration methods.

## Documentation

- **Package**: `@umbraco-cms/acceptance-test-helpers` (`^19.0.0` for Umbraco 19), which re-exports every builder from the deprecated `@umbraco/json-models-builders`
- **Source**: https://github.com/umbraco/Umbraco-CMS/tree/main/tests/Umbraco.Tests.AcceptanceTest

## Related Skills

- **umbraco-testing** - Master skill for testing overview
- **umbraco-e2e-testing** - E2E testing (primary user of builders)
- **umbraco-msw-testing** - MSW testing (can use builders for mock data)

---

## Installation

```bash
npm install --save-dev @umbraco-cms/acceptance-test-helpers
```

---

## Builder Pattern

All builders follow this pattern:

```typescript
import { DocumentTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const model = new DocumentTypeBuilder()
  .withName('Article')        // Configure scalar properties
  .withAllowedAsRoot(true)    // Chain multiple configurations
  .addContainer()             // Create nested builder
    .withName('Content')
    .withType('Group')
    .done()                   // Return to parent builder
  .build();                   // Generate final object
```

### Method Types

| Method Pattern | Purpose | Returns |
|----------------|---------|---------|
| `withXxx(value)` | Set a property | `this` (for chaining) |
| `addXxx()` | Add nested builder | Child builder |
| `addXxx(value)` | Append to a list (e.g. `addSection`, `addUserGroupId`) | `this` |
| `done()` | Return to parent | Parent builder |
| `build()` | Generate final object | The model |

`build()` returns a Management API payload. Pass it to the matching API helper: `umbracoApi.documentType.create()`, `umbracoApi.document.create()`, `umbracoApi.media.create()`, `umbracoApi.dataType.save()`, `umbracoApi.user.create()`, `umbracoApi.userGroup.create()`. Each returns the new item's ID.

References between items (property → data type, document → document type, block → element type) are **IDs**, not aliases. Look them up with `getByName()` or use the ID returned by `create()`.

---

## Core Builders

### DocumentTypeBuilder

Create document types with containers (groups/tabs) and properties:

```typescript
import { DocumentTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const textstring = await umbracoApi.dataType.getByName('Textstring');
const richText = await umbracoApi.dataType.getByName('Richtext editor');
const contentGroupId = crypto.randomUUID();

const documentType = new DocumentTypeBuilder()
  .withName('Article')
  .withAlias('article')
  .withAllowedAsRoot(true)
  .withVariesByCulture(true)
  .addContainer()
    .withId(contentGroupId)
    .withName('Content')
    .withType('Group')
    .done()
  .addProperty()
    .withContainerId(contentGroupId)
    .withName('Title')
    .withAlias('title')
    .withDataTypeId(textstring.id)
    .done()
  .addProperty()
    .withContainerId(contentGroupId)
    .withName('Body')
    .withAlias('body')
    .withDataTypeId(richText.id)
    .done()
  .build();

const documentTypeId = await umbracoApi.documentType.create(documentType);
```

**Key Methods**:
- `withName(name)` / `withAlias(alias)` - Name and alias (alias defaults to `AliasHelper.toAlias(name)`)
- `withAllowedAsRoot(bool)` - Allow at content root
- `withVariesByCulture(bool)` / `withVariesBySegment(bool)` - Enable variants
- `withIsElement(bool)` - Mark as element type (for blocks)
- `withIcon(icon)`, `withDescription(text)`, `withFolderId(id)`
- `addContainer()` - Add a group or tab (`withType('Group')` / `withType('Tab')`)
- `addProperty()` - Add a property (needs `withDataTypeId`)
- `addAllowedDocumentType()` - Allowed child type (`withId(documentTypeId)`)
- `addAllowedTemplateId()` / `withDefaultTemplateId(id)` - Templates
- `addComposition()` - Composition (`withDocumentTypeId(id)`)

### DocumentBuilder

Create content items (documents):

```typescript
import { DocumentBuilder } from '@umbraco-cms/acceptance-test-helpers';

const document = new DocumentBuilder()
  .withDocumentTypeId(documentTypeId)
  .addVariant()
    .withName('My Article')
    .withCulture('en-US')
    .done()
  .addValue()
    .withAlias('title')
    .withCulture('en-US')
    .withValue('Hello World')
    .done()
  .addValue()
    .withAlias('body')
    .withCulture('en-US')
    .withValue({ markup: '<p>Article content</p>' }) // rich text value shape
    .done()
  .build();

const documentId = await umbracoApi.document.create(document);
await umbracoApi.document.publish(documentId, { publishSchedules: [{ culture: 'en-US' }] });
```

**Key Methods**:
- `withDocumentTypeId(id)` - Document type ID
- `withParentId(id)` - Parent document (omit for root)
- `withTemplateId(id)` - Template ID
- `addVariant()` - Name per culture/segment (`withName`, `withCulture`, `withSegment`)
- `addValue()` - Property value (`withAlias`, `withValue`, `withCulture`, `withSegment`); also `addBlockListValue()`, `addBlockGridValue()`, `addMediaPickerValue()`, `addURLPickerValue()`, `addImageCropperValue()`

Documents are created unpublished; call `umbracoApi.document.publish(id)` (defaults to the invariant culture).

### MediaBuilder

Create media items. File-based media reference an uploaded temporary file:

```typescript
import { MediaBuilder } from '@umbraco-cms/acceptance-test-helpers';

const imageType = await umbracoApi.mediaType.getByName('Image');
const temporaryFileId = crypto.randomUUID();
await umbracoApi.temporaryFile.create(temporaryFileId, 'photo.png', 'image/png', './fixtures/photo.png');

const media = new MediaBuilder()
  .withMediaTypeId(imageType.id)
  .addVariant()
    .withName('My Image')
    .done()
  .addValue()
    .withAlias('umbracoFile')
    .addValueData()
      .withTemporaryFileId(temporaryFileId)
      .done()
    .done()
  .build();

const mediaId = await umbracoApi.media.create(media);
```

### DataTypeBuilder

`DataTypeBuilder` is the abstract base; use one of the concrete data type builders (each sets its own editor alias):

```typescript
import { TextStringDataTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const dataType = new TextStringDataTypeBuilder()
  .withName('Short Text')
  .withMaxChars(50)
  .build();

const dataTypeId = await umbracoApi.dataType.save(dataType);
```

---

## Property Builders

Properties are added with `DocumentTypeBuilder.addProperty()` and point to a data type by ID. There are no per-editor property builders: the data type decides the editor. Validation and variance are set on the property:

```typescript
import { DocumentTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const textstring = await umbracoApi.dataType.getByName('Textstring');
const imagePicker = await umbracoApi.dataType.getByName('Image Media Picker');
const contentPicker = await umbracoApi.dataType.getByName('Content Picker');
const tabId = crypto.randomUUID();
const groupId = crypto.randomUUID();

const documentType = new DocumentTypeBuilder()
  .withName('Landing Page')
  .addContainer()
    .withId(tabId)
    .withName('Content')
    .withType('Tab')
    .done()
  .addContainer()
    .withId(groupId)
    .withParentId(tabId) // Group inside the tab
    .withName('Hero')
    .withType('Group')
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Title')
    .withAlias('title')
    .withDescription('Enter the page title')
    .withDataTypeId(textstring.id)
    .withMandatory(true)
    .withRegEx('^[A-Z]')
    .withRegExMessage('Start with a capital letter')
    .withVariesByCulture(true)
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Featured Image')
    .withAlias('featuredImage')
    .withDataTypeId(imagePicker.id)
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Related Page')
    .withAlias('relatedPage')
    .withDataTypeId(contentPicker.id)
    .done()
  .build();
```

For a custom data type, use the ID returned by `umbracoApi.dataType.save()` as the `withDataTypeId` value.

---

## Block List / Block Grid Builders

### BlockListDataTypeBuilder

```typescript
import { BlockListDataTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const blockList = new BlockListDataTypeBuilder()
  .withName('Content Blocks')
  .addBlock()
    .withContentElementTypeKey(heroBlockId) // element type ID
    .withLabel('Hero Block')
    .done()
  .addBlock()
    .withContentElementTypeKey(textBlockId)
    .withLabel('Text Block')
    .done()
  .withMinValue(1)
  .withMaxValue(10)
  .withLiveEditing(true)
  .build();

const blockListDataTypeId = await umbracoApi.dataType.save(blockList);
```

### BlockGridDataTypeBuilder

```typescript
import { BlockGridDataTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const blockGrid = new BlockGridDataTypeBuilder()
  .withName('Page Grid')
  .withGridColumns(12)
  .addBlock()
    .withContentElementTypeKey(rowBlockId)
    .withLabel('Row')
    .withAllowAtRoot(true)
    .addColumnSpanOptions(6)
    .addColumnSpanOptions(12)
    .done()
  .addBlock()
    .withContentElementTypeKey(imageBlockId)
    .withLabel('Image')
    .withAllowAtRoot(true)
    .done()
  .build();

const blockGridDataTypeId = await umbracoApi.dataType.save(blockGrid);
```

### Block values (for content)

Block values are added through `DocumentBuilder.addValue()`. Each block needs a `contentData` entry, an `expose` entry and a `layout` entry sharing the same content key:

```typescript
import { DocumentBuilder } from '@umbraco-cms/acceptance-test-helpers';

const heroKey = crypto.randomUUID();

const document = new DocumentBuilder()
  .withDocumentTypeId(pageDocumentTypeId)
  .addVariant()
    .withName('Home')
    .done()
  .addValue()
    .withAlias('blocks')
    .addBlockListValue()
      .addContentData()
        .withContentTypeKey(heroBlockId) // element type ID
        .withKey(heroKey)
        .addContentDataValue()
          .withAlias('heading')
          .withEditorAlias('Umbraco.TextBox')
          .withValue('Welcome')
          .done()
        .done()
      .addExpose()
        .withContentKey(heroKey)
        .done()
      .addLayout()
        .withContentKey(heroKey)
        .done()
      .done()
    .done()
  .build();
```

`addBlockGridValue()` works the same way; its `addLayout()` also takes `withColumnSpan(n)`, `withRowSpan(n)` and `addArea()`.

---

## User and Permission Builders

### UserBuilder

```typescript
import { UserBuilder } from '@umbraco-cms/acceptance-test-helpers';

const editors = await umbracoApi.userGroup.getByName('Editors');

const user = new UserBuilder()
  .withName('Test User')
  .withEmail('test@example.com') // also used as the username unless withUsername() is set
  .addUserGroupId(editors.id)
  .build();

const userId = await umbracoApi.user.create(user);
```

### UserGroupBuilder

The alias is generated from the name. Sections use the section aliases from `ConstantHelper.sectionAliases`:

```typescript
import { UserGroupBuilder, ConstantHelper } from '@umbraco-cms/acceptance-test-helpers';

const builder = new UserGroupBuilder()
  .withName('Content Editors')
  .withIcon('icon-users')
  .addSection(ConstantHelper.sectionAliases.content)
  .addSection(ConstantHelper.sectionAliases.media)
  .withDocumentRootAccess(true)
  .withMediaRootAccess(true);

// Default (fallback) permissions for all documents
builder.addFallbackPermission()
  .withReadDocumentPermission(true)
  .withCreateDocumentPermission(true)
  .withUpdateDocumentPermission(true)
  .withPublishDocumentPermission(true);

const userGroup = builder.build();
const userGroupId = await umbracoApi.userGroup.create(userGroup);
```

### Granular Permissions

Per-document permissions override the fallback for one node:

```typescript
import { UserGroupBuilder } from '@umbraco-cms/acceptance-test-helpers';

const builder = new UserGroupBuilder().withName('Restricted Editors');

builder.addPermissions()
  .addDocumentPermission()
    .withDocumentId(documentId)
    .addVerbs()
      .withReadDocumentPermission(true)
      .withUpdateDocumentPermission(true)
      .withDeleteDocumentPermission(true)
      .withPublishDocumentPermission(true)
      .withUnpublishDocumentPermission(true);

const userGroup = builder.build();
```

`addPermissions()` also offers `addElementPermission()` and `addPropertyValuePermission()`. The verb builder's `done()` is typed `any`, so keep the outer builder in a variable (as above) rather than chaining back through it.

---

## Templates, Stylesheets, Scripts and Partial Views

There are no builders for these: create them with the API helpers, which return the new item's ID (template) or path (file-based items):

```typescript
const templateId = await umbracoApi.template.create(
  'Article Template',
  'articleTemplate',
  `@inherits Umbraco.Cms.Web.Common.Views.UmbracoViewPage
<h1>@Model.Name</h1>`,
);

const stylesheetPath = await umbracoApi.stylesheet.create('main.css', 'body { font-family: sans-serif; }');
const scriptPath = await umbracoApi.script.create('main.js', 'console.log("Hello");');
const partialViewPath = await umbracoApi.partialView.create(
  'Footer.cshtml',
  '@inherits Umbraco.Cms.Web.Common.Views.UmbracoViewPage\n<footer>Footer</footer>',
);
```

Stylesheets, scripts and partial views take an optional `parentPath` (create folders with `createFolder(name, parentPath?)`). Clean up with `ensureNameNotExists(name)` on each helper.

---

## AliasHelper Utility

Generate safe aliases from names:

```typescript
import { AliasHelper } from '@umbraco-cms/acceptance-test-helpers';

// Convert to camelCase alias
AliasHelper.toAlias('My Page Type');
// Returns: "myPageType"

// Wrap an alias in an "a" prefix/suffix (does not strip spaces)
AliasHelper.toSafeAlias('myPageType');
// Returns: "amyPageTypea"

// Capitalize first character
AliasHelper.capitalize('hello');
// Returns: "Hello"

// Convert sentence to camelCase
AliasHelper.toCamelCase('My Awesome Example');
// Returns: "myAwesomeExample"

// Convert UUID to alias (removes dashes)
AliasHelper.uuidToAlias('123e4567-e89b-12d3-a456-426614174000');
// Returns: "123e4567e89b12d3a456426614174000"
```

---

## Complete Examples

### Create Document Type with Properties

```typescript
import { DocumentTypeBuilder, AliasHelper } from '@umbraco-cms/acceptance-test-helpers';

const name = 'Blog Post';
const textstring = await umbracoApi.dataType.getByName('Textstring');
const richText = await umbracoApi.dataType.getByName('Richtext editor');
const imagePicker = await umbracoApi.dataType.getByName('Image Media Picker');
const contentGroupId = crypto.randomUUID();
const mediaGroupId = crypto.randomUUID();

const blogPost = new DocumentTypeBuilder()
  .withName(name)
  .withAlias(AliasHelper.toAlias(name))
  .withAllowedAsRoot(true)
  .withVariesByCulture(true)
  .addContainer()
    .withId(contentGroupId)
    .withName('Content')
    .withType('Group')
    .done()
  .addContainer()
    .withId(mediaGroupId)
    .withName('Media')
    .withType('Group')
    .withSortOrder(1)
    .done()
  .addProperty()
    .withContainerId(contentGroupId)
    .withName('Title')
    .withAlias('title')
    .withDataTypeId(textstring.id)
    .withMandatory(true)
    .done()
  .addProperty()
    .withContainerId(contentGroupId)
    .withName('Author')
    .withAlias('author')
    .withDataTypeId(textstring.id)
    .done()
  .addProperty()
    .withContainerId(contentGroupId)
    .withName('Body')
    .withAlias('body')
    .withDataTypeId(richText.id)
    .done()
  .addProperty()
    .withContainerId(mediaGroupId)
    .withName('Featured Image')
    .withAlias('featuredImage')
    .withDataTypeId(imagePicker.id)
    .done()
  .build();

// Use in test
await umbracoApi.documentType.ensureNameNotExists(name);
const blogPostId = await umbracoApi.documentType.create(blogPost);
```

### Create Element Type for Blocks

```typescript
import { DocumentTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const textstring = await umbracoApi.dataType.getByName('Textstring');
const imagePicker = await umbracoApi.dataType.getByName('Image Media Picker');
const groupId = crypto.randomUUID();

const heroBlock = new DocumentTypeBuilder()
  .withName('Hero Block')
  .withAlias('heroBlock')
  .withIsElement(true) // Important for blocks!
  .addContainer()
    .withId(groupId)
    .withName('Content')
    .withType('Group')
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Heading')
    .withAlias('heading')
    .withDataTypeId(textstring.id)
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Subheading')
    .withAlias('subheading')
    .withDataTypeId(textstring.id)
    .done()
  .addProperty()
    .withContainerId(groupId)
    .withName('Background Image')
    .withAlias('backgroundImage')
    .withDataTypeId(imagePicker.id)
    .done()
  .build();

const heroBlockId = await umbracoApi.documentType.create(heroBlock);
```

### Create Content with Block List

Continues from the element type above: a block list data type, a page type that uses it, and a published page with one block.

```typescript
import { BlockListDataTypeBuilder, DocumentBuilder, DocumentTypeBuilder } from '@umbraco-cms/acceptance-test-helpers';

const blockListDataTypeId = await umbracoApi.dataType.save(
  new BlockListDataTypeBuilder()
    .withName('Landing Blocks')
    .addBlock()
      .withContentElementTypeKey(heroBlockId)
      .withLabel('Hero')
      .done()
    .build(),
);

const groupId = crypto.randomUUID();
const landingPageTypeId = await umbracoApi.documentType.create(
  new DocumentTypeBuilder()
    .withName('Landing Page')
    .withAllowedAsRoot(true)
    .addContainer()
      .withId(groupId)
      .withName('Content')
      .withType('Group')
      .done()
    .addProperty()
      .withContainerId(groupId)
      .withName('Content Blocks')
      .withAlias('contentBlocks')
      .withDataTypeId(blockListDataTypeId)
      .done()
    .build(),
);

const heroKey = crypto.randomUUID();
const pageContent = new DocumentBuilder()
  .withDocumentTypeId(landingPageTypeId)
  .addVariant()
    .withName('Landing Page')
    .done()
  .addValue()
    .withAlias('contentBlocks')
    .addBlockListValue()
      .addContentData()
        .withContentTypeKey(heroBlockId)
        .withKey(heroKey)
        .addContentDataValue()
          .withAlias('heading')
          .withEditorAlias('Umbraco.TextBox')
          .withValue('Welcome to Our Site')
          .done()
        .addContentDataValue()
          .withAlias('subheading')
          .withEditorAlias('Umbraco.TextBox')
          .withValue('Discover what we offer')
          .done()
        .done()
      .addExpose()
        .withContentKey(heroKey)
        .done()
      .addLayout()
        .withContentKey(heroKey)
        .done()
      .done()
    .done()
  .build();

const pageId = await umbracoApi.document.create(pageContent);
await umbracoApi.document.publish(pageId);
```

---

## All Available Builders (85 Total)

These are all the `*Builder` classes exported from `@umbraco-cms/acceptance-test-helpers` 19.0.0. Child builders reached only through `addXxx()` (e.g. `BlockListValueBuilder`, `BlockGridLayoutBuilder`, `TiptapToolbarRowBuilder`) are not exported and are not counted.

### Content
- DocumentBuilder, DocumentValueBuilder, DocumentVariantBuilder, DocumentDomainBuilder
- DocumentBlueprintsBuilder, DocumentBlueprintsValueBuilder, DocumentBlueprintsVariantBuilder
- ElementBuilder, ElementValueBuilder, ElementVariantBuilder
- MediaBuilder, MediaValueBuilder, MediaValueDataBuilder, MediaVariantBuilder
- MemberBuilder, MemberValueBuilder, MemberVariantBuilder

### Content Types
- DocumentTypeBuilder, DocumentTypeContainerBuilder, DocumentTypePropertyBuilder
- DocumentTypeAllowedDocumentTypeBuilder, DocumentTypeAllowedTemplateBuilder, DocumentTypeCompositionBuilder
- MediaTypeBuilder, MediaTypeContainerBuilder, MediaTypePropertyBuilder
- MediaTypeAllowedMediaTypeBuilder, MediaTypeCompositionBuilder
- MemberTypeBuilder, MemberTypeContainerBuilder, MemberTypePropertyBuilder, MemberTypeCompositionBuilder

### Data Types
- DataTypeBuilder (abstract base)
- Text: TextStringDataTypeBuilder, TextAreaDataTypeBuilder, EmailAddressDataTypeBuilder, MultipleTextStringDataTypeBuilder, LabelDataTypeBuilder, CodeEditorDataTypeBuilder, MarkdownEditorDataTypeBuilder
- Rich text: TiptapDataTypeBuilder, TinyMCEDataTypeBuilder
- Blocks: BlockListDataTypeBuilder, BlockGridDataTypeBuilder
- Numbers and toggles: NumericDataTypeBuilder, DecimalDataTypeBuilder, SliderDataTypeBuilder, RangeSliderDataTypeBuilder, TrueFalseDataTypeBuilder
- Lists: CheckboxListDataTypeBuilder, RadioboxDataTypeBuilder, DropdownDataTypeBuilder, SingleDropdownDataTypeBuilder, TagsDataTypeBuilder, ApprovedColorDataTypeBuilder
- Dates: DatePickerDataTypeBuilder, DateOnlyPickerDataTypeBuilder, DateTimePickerDataTypeBuilder, DateTimeWithTimeZonePickerDataTypeBuilder, TimeOnlyPickerDataTypeBuilder
- Pickers: ContentPickerDataTypeBuilder, MultipleDocumentPickerDataTypeBuilder, MultiNodeTreePickerDataTypeBuilder, ElementPickerDataTypeBuilder, EntityDataPickerDataTypeBuilder, MediaPickerDataTypeBuilder, SingleMediaPickerDataTypeBuilder, MemberPickerDataTypeBuilder, MultipleMemberPickerDataTypeBuilder, MemberGroupPickerDataTypeBuilder, UserPickerDataTypeBuilder, MultiUrlPickerDataTypeBuilder, SingleUrlPickerDataTypeBuilder
- Media: ImageCropperDataTypeBuilder, UploadFieldDataTypeBuilder
- Collections: ListViewDataTypeBuilder

### Users and Permissions
- UserBuilder, UserGroupBuilder
- UserGroupPermissionBuilder, UserGroupsPermissionsBaseBuilder
- UserGroupDocumentPermissionBuilder, UserGroupElementPermissionBuilder, UserGroupPropertyValuePermissionBuilder

### Other
- PackageBuilder, WebhookBuilder
