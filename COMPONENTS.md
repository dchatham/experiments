# Component Documentation

## Base Components

### Button
A versatile button component with multiple variants and sizes.

**Props:**
- `variant`: 'primary' | 'secondary' | 'tertiary' | 'link' | 'destructive'
- `size`: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
- `fullWidth`: boolean

**Example:**
```tsx
<Button variant="primary" size="md">
  Click me
</Button>
```

### Input
Text input with label, icons, and validation states.

**Props:**
- `label`: string
- `placeholder`: string
- `helperText`: string
- `error`: string
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode
- `size`: 'sm' | 'md' | 'lg'

**Example:**
```tsx
<Input
  label="Email"
  placeholder="Enter your email"
  leftIcon={<Mail size={16} />}
/>
```

### Badge
Status indicators and labels.

**Props:**
- `variant`: 'primary' | 'gray' | 'error' | 'warning' | 'success'
- `size`: 'sm' | 'md' | 'lg'
- `dot`: boolean
- `outline`: boolean

**Example:**
```tsx
<Badge variant="success" dot>Active</Badge>
```

### Avatar
User profile images with status indicators.

**Props:**
- `src`: string
- `alt`: string
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
- `initials`: string
- `status`: 'online' | 'offline' | 'away' | 'busy'

**Example:**
```tsx
<Avatar size="md" initials="JD" status="online" />
```

### Checkbox
Checkbox input with label and description.

**Props:**
- `label`: string
- `description`: string
- `size`: 'sm' | 'md'

**Example:**
```tsx
<Checkbox label="Accept terms" description="Read our terms and conditions" />
```

### Toggle
Switch/toggle component.

**Props:**
- `label`: string
- `description`: string
- `size`: 'sm' | 'md'

**Example:**
```tsx
<Toggle label="Enable notifications" />
```

## Application UI Components

### Alert
Contextual feedback messages.

**Props:**
- `variant`: 'info' | 'success' | 'warning' | 'error'
- `title`: string
- `onClose`: () => void
- `icon`: ReactNode

**Example:**
```tsx
<Alert variant="success" title="Success" onClose={() => {}}>
  Your changes have been saved.
</Alert>
```

### Modal
Dialog overlay component.

**Props:**
- `isOpen`: boolean
- `onOpenChange`: (isOpen: boolean) => void
- `title`: string
- `description`: string
- `size`: 'sm' | 'md' | 'lg' | 'xl' | 'full'
- `showCloseButton`: boolean

**Example:**
```tsx
<Modal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  title="Confirm Action"
  size="md"
>
  <p>Are you sure?</p>
</Modal>
```

### Table
Data table with header, body, and rows.

**Components:**
- `Table`
- `TableHeader`
- `TableBody`
- `TableRow`
- `TableHead`
- `TableCell`

**Example:**
```tsx
<Table striped hoverable>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Tabs
Tabbed navigation component.

**Components:**
- `Tabs`
- `TabsList`
- `TabItem`
- `TabContent`

**Example:**
```tsx
<Tabs defaultSelectedKey="tab1">
  <TabsList variant="line">
    <TabItem id="tab1" variant="line">Tab 1</TabItem>
    <TabItem id="tab2" variant="line">Tab 2</TabItem>
  </TabsList>
  <TabContent id="tab1">Content 1</TabContent>
  <TabContent id="tab2">Content 2</TabContent>
</Tabs>
```

### Breadcrumb
Navigation breadcrumbs.

**Props:**
- `items`: BreadcrumbItem[]
- `separator`: ReactNode

**Example:**
```tsx
<Breadcrumb
  items={[
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'Details' }
  ]}
/>
```

### Pagination
Page navigation component.

**Props:**
- `currentPage`: number
- `totalPages`: number
- `onPageChange`: (page: number) => void
- `showFirstLast`: boolean
- `siblingCount`: number

**Example:**
```tsx
<Pagination
  currentPage={1}
  totalPages={10}
  onPageChange={(page) => setPage(page)}
/>
```

## Design Tokens

### Colors
- **Brand accent**: `candosa-orange` (#FF4D06) — active states, CTAs, highlights
- **Gray**: Neutral scale for text and backgrounds
- **Error**: Red scale for errors and destructive actions
- **Warning**: Amber/orange scale for warnings
- **Success**: Emerald/green scale for success states

### Typography
- **Font Family**: Inter
- **Font Sizes**: xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl
- **Font Weights**: regular (400), medium (500), semibold (600), bold (700)

### Spacing
Consistent spacing scale from 0 to 32 (0rem to 8rem)

### Shadows
Box shadow scale from xs to 3xl for depth and elevation
