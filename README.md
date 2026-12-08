# portal-datatable

Advanced, feature-rich DataTable component for React + Tailwind CSS. Comes with sorting, filtering, grouping, pagination, Excel export and **built-in modal forms**.

## Features

- 🔍 **Global Search** - Instant search across the whole table
- 📊 **Column Sorting** - Ascending / descending / disabled (3 states)
- 🔎 **Column Filtering** - Text (contains, equals, starts/ends with) and Numeric (=, ≠, >, <, ≥, ≤) operators
- 📂 **Grouping** - Multi-column hierarchical group structure (expand/collapse)
- 📄 **Pagination** - 10/20/50/100 records, page navigation
- 📈 **Summary Rows** - Sum, Average, Min, Max, Count (footer)
- 📤 **Excel Export** - Formatted (number/date/currency) .xlsx output
- 🎨 **Full Tailwind** - Dark mode, responsive, customizable styles
- ⌨️ **TypeScript** - Full type support
- 📦 **Tree-shaking** - Only used parts are included in the bundle
- 🪟 **Built-in Modal Forms** - New record, edit, delete confirmation modals
- 👁️ **Detail / Master-Detail** - Row-based detail modal (opens with eye icon, data fetched via `onDetailFetch`)
- ✅ **Form Validation** - Simple function-based validation
- 📝 **Rich Form Fields** - Text, number, select, textarea, date, checkbox, email, password

## Installation

```bash
npm i portal-datatable@1.1.0-stage.2
```

> **Peer Dependencies** (must already be in your project):
> - `react` >= 18
> - `react-dom` >= 18

### Tailwind Configuration

Add `portal-datatable` sources to your `tailwind.config.js`:

```js
// tailwind.config.js
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/portal-datatable/src/**/*.{js,ts,jsx,tsx}"  // ← ADD THIS LINE
  ],
  // ...
}
```

Make sure Tailwind imports exist in your CSS file:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Quick Start

### With Modal Editing (New - Recommended)

```tsx
import { DataTable, type TableColumn } from 'portal-datatable'

// 1. Column definition (specify form field type with editType)
const columns: TableColumn[] = [
  { key: 'name', label: 'Name', editType: 'text', required: true },
  { key: 'email', label: 'E-mail', editType: 'email', required: true },
  { key: 'role', label: 'Role', editType: 'select', options: [
    { label: 'Admin', value: 'admin' },
    { label: 'User', value: 'user' },
    { label: 'Editor', value: 'editor' }
  ]},
  { key: 'birthDate', label: 'Birth Date', editType: 'date' },
  { key: 'active', label: 'Active', editType: 'checkbox' },
  { key: 'notes', label: 'Notes', editType: 'textarea' },
]

// 2. Data
const data = [
  { id: 1, name: 'Ahmet', email: 'ahmet@example.com', role: 'admin', birthDate: '1990-01-15', active: true, notes: 'Note 1' },
  { id: 2, name: 'Ayşe', email: 'ayse@example.com', role: 'user', birthDate: '1995-03-22', active: true, notes: 'Note 2' },
]

// 3. Component - Modal editing active
export function UserList() {
  return (
    <DataTable
      columns={columns}
      data={data}
      title="User Management"
      description="List, add, edit and delete users."
      enableSorting={true}
      enableFiltering={true}
      enableGrouping={true}
      enablePagination={true}
      enableExcelExport={true}
      showHeader={true}
      editMode="modal"                    // Modal editing active
      onSave={async (values) => await api.createUser(values)}     // New record
      onUpdate={async (values) => await api.updateUser(values)}   // Update
      onDelete={async (id) => await api.deleteUser(id)}           // Delete
      modalConfig={{ 
        createTitle: 'New User', 
        editTitle: 'Edit User',
        width: 'lg' 
      }}
    />
  )
}
```

### With Manual Actions Column (Old Method - Still Supported)

```tsx
import { DataTable, type TableColumn } from 'portal-datatable'
import { Edit, Trash2 } from 'lucide-react'

const columns: TableColumn[] = [
  { key: 'StokKodu', label: 'Stok Code', width: 'w-[120px]', align: 'left' },
  { key: 'StokAdi', label: 'Stok Name', width: 'w-auto', align: 'left' },
  { key: 'PaletM2', label: 'Palet M2', width: 'w-[100px]', align: 'right', format: 'number' },
  { key: 'PaletMiktar', label: 'Quantity', width: 'w-[100px]', align: 'right', format: 'number' },
  {
    key: 'actions',
    label: 'Actions',
    width: 'w-[140px]',
    align: 'center',
    actions: (row) => (
      <div className="flex gap-2 justify-center">
        <button className="text-indigo-600 hover:text-indigo-800" onClick={() => edit(row)}>
          <Edit size={14} /> Edit
        </button>
        <button className="text-red-600 hover:text-red-800" onClick={() => deleteRow(row.Id)}>
          <Trash2 size={14} /> Delete
        </button>
      </div>
    )
  }
]

const data = [
  { Id: 1, StokKodu: 'STK-001', StokAdi: 'Demir Çelik', PaletM2: 2.5, PaletMiktar: 100 },
  { Id: 2, StokKodu: 'STK-002', StokAdi: 'Alüminyum', PaletM2: 1.8, PaletMiktar: 150 },
]

export function StokListesi() {
  return (
    <DataTable
      columns={columns}
      data={data}
      title="Stok Management"
      description="List, add, update and delete stock cards."
      enableSorting={true}
      enableFiltering={true}
      enableGrouping={true}
      enablePagination={true}
      enableExcelExport={true}
      showHeader={true}
      onReload={() => console.log('Refresh')}
      onAdd={() => console.log('New record')}
      addButtonLabel="New Stok"
    />
  )
}
```

## API Reference

### `<DataTable>` Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `TableColumn[]` | **Required** | Column definitions |
| `data` | `TableData[]` | **Required** | Table data (array of objects) |
| `isLoading` | `boolean` | `false` | Loading state |
| `error` | `string` | `undefined` | Error message |
| `onReload` | `() => void` | - | Reload button callback |
| `onAdd` | `() => void` | - | New record button callback (old method) |
| `addButtonLabel` | `string` | `'New Record'` | Add button text |
| `enableSorting` | `boolean` | `true` | Sorting active/inactive |
| `enableFiltering` | `boolean` | `true` | Filtering active/inactive |
| `enableGrouping` | `boolean` | `false` | Grouping active/inactive |
| `initialGroupingKeys` | `string[]` | `[]` | Columns to group by initially |
| `enablePagination` | `boolean` | `true` | Pagination active/inactive |
| `enableExcelExport` | `boolean` | `false` | Excel export button |
| `showHeader` | `boolean` | `false` | Show title/toolbar |
| `title` | `string` | - | Toolbar title |
| `description` | `string` | - | Toolbar description |
| `globalSearchPlaceholder` | `string` | `'Search quickly in table...'` | Search input placeholder |
| `detailColumns` | `TableColumn[]` | - | Detail row columns (shown with view button) |
| `detailEndpoint` | `string` | - | Detail endpoint (for API compatibility, e.g. `'stokdetail'`) |
| `detailKey` | `string` | - | Key column used for detail on master row (e.g. `'stok_Kodu'`) |
| `onDetailFetch` | `(id: string \| number) => Promise<any[]>` | - | Callback that fetches detail data (provided by consuming app, e.g. `id => apiService.fetchData('stokdetail/' + id)`) |
| `editMode` | `'modal' \| 'inline' \| 'none'` | `'none'` | **New** Editing mode: modal, inline or disabled |
| `onSave` | `(data: TableData) => Promise<void>` | - | **New** New record creation callback |
| `onUpdate` | `(data: TableData) => Promise<void>` | - | **New** Record update callback |
| `onDelete` | `(id: string \| number) => Promise<void>` | - | **New** Record delete callback |
| `modalConfig` | `ModalConfig` | - | **New** Modal configuration |

### `ModalConfig` Type

```ts
interface ModalConfig {
  createTitle?: string      // New record modal title
  editTitle?: string        // Edit modal title
  width?: 'sm' | 'md' | 'lg' | 'xl'  // Modal width (default: 'lg')
}
```

### `TableColumn` Type (Updated)

```ts
interface TableColumn {
  key: string                                    // Field name in the data object
  label: string                                  // Header text
  width?: string                                 // Tailwind width class (e.g. 'w-[120px]', 'w-auto')
  align?: 'left' | 'right' | 'center'            // Cell alignment
  headerAlign?: 'left' | 'right' | 'center'      // Header alignment
  format?: 'number' | 'currency' | 'date'        // Excel export format
  aggregate?: 'count' | 'sum' | 'avg' | 'min' | 'max'  // Footer summary
  className?: string                             // Extra class for cell
  sortable?: boolean                             // Is this column sortable?
  filterable?: boolean                           // Is this column filterable?
  groupable?: boolean                            // Can group by this column?
  render?: (row: TableData, level?: number) => React.ReactNode  // Custom render
  actions?: (row: TableData) => React.ReactNode  // Action buttons (old method)
  
  // --- NEW: Form/Editing Fields ---
  editType?: 'text' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox' | 'email' | 'password'
  required?: boolean                             // Is field required?
  validation?: (value: any, row?: TableData) => string | undefined  // Custom validation function
  options?: { label: string; value: any }[]      // Select options
  editable?: boolean                             // Editable in form? (default: true)
  hiddenInForm?: boolean                         // Hide in form (default: false)
  placeholder?: string                           // Input placeholder
  helpText?: string                              // Help text below
}
```

### `useDataTable` Hook

You can use the hook directly for manual control:

```tsx
import { useDataTable, type TableData } from 'portal-datatable'

function CustomTable({ data }: { data: TableData[] }) {
  const dt = useDataTable(data, ['Sehir']) // ['Sehir'] to group initially

  // dt contains:
  // - globalSearch, setGlobalSearch
  // - sortConfig, setSortConfig
  // - columnFilters, setColumnFilters
  // - itemsPerPage, setItemsPerPage
  // - currentPage, setCurrentPage
  // - groupingKeys, setGroupingKeys
  // - filteredData, sortedData, groupedOrSortedData
  // - displayData (paginated data)
  // - totalItems, totalPages, indexOfFirstItem, indexOfLastItem

  return (
    <table>
      <thead>
        <tr>
          {columns.map(col => (
            <th key={col.key} onClick={() => dt.setSortConfig({key: col.key, direction: 'asc'})}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {dt.displayData.map(row => (
          <tr key={row.Id}>
            {columns.map(col => <td key={col.key}>{row[col.key]}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

### `useTableForm` Hook (New)

Can be used for form state management:

```tsx
import { useTableForm, type FormFieldConfig } from 'portal-datatable'

const fields: FormFieldConfig[] = [
  { key: 'name', required: true },
  { key: 'email', required: true, validation: (v) => v.includes('@') ? undefined : 'Invalid email' },
  { key: 'age', validation: (v) => v >= 18 ? undefined : 'Must be 18+' },
]

const form = useTableForm({
  initialValues: { name: '', email: '', age: '' },
  fields,
  onSubmit: async (values) => { await api.save(values) },
  validateOnChange: true,
  validateOnBlur: true,
})

// form.values, form.errors, form.touched, form.dirty, form.isSubmitting
// form.handleChange, form.handleBlur, form.handleSubmit, form.validateField, form.validateAll
// form.getFieldProps('name') -> { value, onChange, onBlur, error, 'aria-invalid' }
```

### UI Components (New - Exported)

```tsx
import { 
  Button, Input, Select, Textarea, DateInput, Checkbox,
  FormModal, ConfirmModal 
} from 'portal-datatable'

// Button
<Button variant="default | destructive | outline | secondary | ghost" size="sm | default | lg" loading={false}>
  Button
</Button>

// Input
<Input label="Name" placeholder="Your name" error={errors.name} required />

// Select
<Select label="Role" options={[{label: 'Admin', value: 'admin'}]} placeholder="Select..." />

// Textarea
<Textarea label="Notes" rows={4} />

// DateInput (native HTML5 date picker)
<DateInput label="Birth Date" />

// Checkbox
<Checkbox label="Active" checked={true} onChange={...} />

// FormModal
<FormModal 
  open={true} 
  onClose={...} 
  title="New Record" 
  mode="create | edit" 
  width="lg"
  onSubmit={...}
>
  {formFields}
</FormModal>

// ConfirmModal
<ConfirmModal 
  open={true} 
  onClose={...} 
  onConfirm={...} 
  title="Delete Confirmation" 
  message="Are you sure?" 
  variant="danger | warning | info"
/>
```

## Data Formats

### Number Format (`format: 'number'`)

```ts
{ key: 'Tutar', label: 'Amount', format: 'number', align: 'right' }
```
- Thousand separator: `1,234.56`
- Exported as `#,##0.00` format in Excel

### Currency Format (`format: 'currency'`)

```ts
{ key: 'Fiyat', label: 'Price', format: 'currency', align: 'right' }
```
- Same as number format, exported as currency format in Excel

### Date (`format: 'date'`)

```ts
{ key: 'Tarih', label: 'Date', format: 'date', align: 'center' }
```
- Input: ISO string (`'2024-01-15'`) or `Date` object
- Exported as `dd/mm/yyyy` format in Excel

## Grouping Usage

```tsx
<DataTable
  columns={columns}
  data={data}
  enableGrouping={true}
  initialGroupingKeys={['Sehir', 'Ilce']}  // Group by City, then District
/>
```

- User can add columns via the **🔗 Group** button in the header
- Groups can be expanded/collapsed (chevron)
- Multi-level hierarchy supported

## Detail / Master-Detail Usage

You can open a separate detail modal for each row of a master table. An eye icon appears on the left of each row in the table; when clicked, the `detailKey` value is sent to the `onDetailFetch` callback and the returned data is displayed in a table using `detailColumns`.

```tsx
import { DataTable, type TableColumn } from 'portal-datatable'
import { apiService } from '../services/apiService'

const columns: TableColumn[] = [
  { key: 'stok_Kodu', label: 'Product Code', width: 'w-[120px]', align: 'left' },
  { key: 'stok_Adi', label: 'Product Name', width: 'w-auto', align: 'left' },
  { key: 'toplam_Bakiye', label: 'Total Balance', width: 'w-[120px]', align: 'right', format: 'number' },
]

const detailColumns: TableColumn[] = [
  { key: 'kalite', label: 'Quality', width: 'w-[100px]', align: 'left' },
  { key: 'kalibre', label: 'Calibre', width: 'w-[100px]', align: 'left' },
  { key: 'renk_Tonu', label: 'Tone', width: 'w-[100px]', align: 'left' },
  { key: 'paletM2', label: 'Palet M2', width: 'w-[100px]', align: 'right', format: 'number' },
  { key: 'palet_Miktar', label: 'Palet Count', width: 'w-[100px]', align: 'right', format: 'number' },
  { key: 'toplam_Bakiye', label: 'Quantity', width: 'w-[120px]', align: 'right', format: 'number' },
]

export function StoklarPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    setLoading(true)
    try {
      const result = await apiService.fetchData('stoklar')
      setData(Array.isArray(result) ? result : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={loading}
      title="Stock List"
      description="Current stock list and details"
      enableSorting={true}
      enableFiltering={true}
      enableGrouping={true}
      enableExcelExport={true}
      // Detail settings
      detailColumns={detailColumns}
      detailEndpoint="stokdetail"      // For API compatibility / documentation
      detailKey="stok_Kodu"            // Key column on master row
      onDetailFetch={(id) => apiService.fetchData(`stokdetail/${id}`)} // Actual data fetch
    />
  )
}
```

**How it works:**
1. User clicks the eye icon on a table row.
2. The `id` is extracted from the `detailKey` value (e.g. `stok_Kodu`).
3. `onDetailFetch(id)` is called (consuming app fetches data via `apiService`).
4. The returned array is displayed in a modal table according to `detailColumns`.
5. The detail table can be sorted by clicking column headers.

> **Note:** The library is HTTP-agnostic; the data fetching layer such as `apiService` stays on the consuming app side and connects via the `onDetailFetch` prop.
>
> **Response format:** `onDetailFetch` can return responses in the following formats — all are supported:
> - Array directly: `[{ kalite: 'A', ... }, ...]`
> - Wrapped: `{ recordset: [...] }`, `{ data: [...] }`, `{ items: [...] }` or `{ results: [...] }`
> - Single object: `{ kalite: 'A', ... }` (single-row detail)

## Filtering Operators

### Text Columns
- `contains` - Contains
- `equals` - Equals
- `starts_with` - Starts with
- `ends_with` - Ends with

### Numeric Columns
- `equals` - =
- `not_equals` - ≠
- `gt` - >
- `lt` - <
- `gte` - ≥
- `lte` - ≤

## Footer Summaries (Aggregate)

```ts
const columns: TableColumn[] = [
  { key: 'Adet', label: 'Count', aggregate: 'sum', format: 'number' },
  { key: 'Fiyat', label: 'Price', aggregate: 'avg', format: 'currency' },
  { key: 'Tarih', label: 'Oldest', aggregate: 'min', format: 'date' },
  { key: 'StokKodu', label: 'Record Count', aggregate: 'count' },
]
```

- `sum` - Total
- `avg` - Average
- `min` - Minimum
- `max` - Maximum
- `count` - Record count

## Customization

### Cell Render

```ts
{
  key: 'Durum',
  label: 'Status',
  render: (row) => (
    <span className={row.Durum === 'Aktif' ? 'text-green-600' : 'text-red-600'}>
      {row.Durum}
    </span>
  )
}
```

### Actions Column (Old Method)

```ts
{
  key: 'actions',
  label: 'Actions',
  width: 'w-[160px]',
  align: 'center',
  actions: (row) => (
    <div className="flex items-center justify-center gap-1">
      <Button variant="outline" size="sm" onClick={() => edit(row)}>
        <Edit className="mr-1 h-3 w-3" /> Edit
      </Button>
      <Button variant="destructive" size="sm" onClick={() => deleteRow(row.Id)}>
        <Trash2 className="mr-1 h-3 w-3" /> Delete
      </Button>
    </div>
  )
}
```

### Disable Column Features Per Column

```ts
{
  key: 'StokKodu',
  label: 'Stok Code',
  sortable: false,      // This column cannot be sorted
  filterable: false,    // This column cannot be filtered
  groupable: false      // Cannot group by this column
}
```

### Hide / Edit Column in Form

```ts
// Do not show in form (only show in table)
{ key: 'internalId', label: 'Internal ID', hiddenInForm: true }

// Do not edit in form (read-only)
{ key: 'createdAt', label: 'Created', editable: false, editType: 'date' }

// Custom validation
{ 
  key: 'email', 
  label: 'E-mail', 
  editType: 'email', 
  required: true,
  validation: (value, row) => {
    if (!value.includes('@')) return 'Invalid e-mail'
    if (row?.role === 'admin' && !value.endsWith('@company.com')) return 'Admin must use company e-mail'
  }
}
```

## Dark Mode

Fully supported with Tailwind `dark:` prefix. Works automatically if your project has `darkMode: 'class'` or `darkMode: 'media'` configured.

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

## Bundle Size

| Format | Size (gzipped) |
|--------|----------------|
| ESM    | ~129 KB        |
| CJS    | ~110 KB        |

> The `xlsx` library is included in the bundle (~80 KB gzipped). Load is added only if you use `enableExcelExport`.
> New modal/form components add ~15 KB extra.

## TypeScript

The package comes with full TypeScript support. All types are exported:

```ts
import { 
  DataTable, 
  FormModal, 
  ConfirmModal, 
  Button, 
  Input, 
  Select, 
  Textarea, 
  DateInput, 
  Checkbox,
  useDataTable, 
  useTableForm,
  type TableColumn, 
  type TableData, 
  type ColumnFilter, 
  type FilterOperator,
  type EditType,
  type SelectOption,
  type EditMode,
  type ModalConfig,
  type FormFieldConfig,
  type UseTableFormReturn
} from 'portal-datatable'
```

## Common Issues

### Tailwind styles not applied
Make sure `./node_modules/portal-datatable/src/**/*.{js,ts,jsx,tsx}` is added to the content array in `tailwind.config.js`.

### `lucide-react` icons not showing
`lucide-react` is required as a peer dependency. It must be installed in your project.

### Excel export not working
Make sure you passed the `enableExcelExport={true}` prop. `xlsx` is included in the bundle.

### TypeScript errors
`"moduleResolution": "bundler"` or `"moduleResolution": "node"` must be set in tsconfig.json.

### Modal form validation not working
Make sure `editType`, `required`, `validation` fields are set correctly in the `TableColumn` definition. The `validation` function must return `string | undefined` (string if error, undefined if none).

## License

MIT License - Free to use, modify and distribute.

---

## Contributing

1. Fork it
2. Create feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'New feature added'`)
4. Push (`git push origin feature/new-feature`)
5. Open Pull Request

## Support

You can open an Issue for your questions or review existing issues.
