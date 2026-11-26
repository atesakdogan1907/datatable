# portal-datatable

React + Tailwind CSS için gelişmiş, özellik zengin DataTable bileşeni. Sıralama, filtreleme, gruplama, sayfalama, Excel export ve **built-in modal form** özellikleriyle gelir.

## Özellikler

- 🔍 **Global Arama** - Tüm tabloda anlık arama
- 📊 **Kolon Sıralama** - Artan/azalan/kapalı (3 durum)
- 🔎 **Kolon Filtreleme** - Metin (içerir, eşittir, başlar/bitir) ve Sayısal (=, ≠, >, <, ≥, ≤) operatörler
- 📂 **Gruplama** - Çoklu kolon ile hiyerarşik grup yapısı (aç/kapa)
- 📄 **Sayfalama** - 10/20/50/100 kayıt, sayfa navigasyonu
- 📈 **Özet Satırları** - Toplam, Ortalama, Min, Max, Sayım (footer)
- 📤 **Excel Export** - Formatlı (sayı/tarih/para birimi) .xlsx çıktısı
- 🎨 **Tam Tailwind** - Dark mode, responsive, özelleştirilebilir stiller
- ⌨️ **TypeScript** - Tam tip desteği
- 📦 **Tree-shaking** - Sadece kullanılanları bundle'a dahil eder
- 🪟 **Built-in Modal Formlar** - Yeni kayıt, düzenleme, silme onayı modalleri
- ✅ **Form Validasyonu** - Basit fonksiyon tabanlı validasyon
- 📝 **Zengin Form Alanları** - Text, number, select, textarea, date, checkbox, email, password

## Kurulum

```bash
npm i portal-datatable lucide-react clsx tailwind-merge
```

> **Peer Dependencies** (projenizde zaten olmalı):
> - `react` >= 18
> - `react-dom` >= 18

### Tailwind Konfigürasyonu

`tailwind.config.js` dosyanıza `portal-datatable` kaynaklarını ekleyin:

```js
// tailwind.config.js
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/portal-datatable/src/**/*.{js,ts,jsx,tsx}"  // ← BU SATIRI EKLEYİN
  ],
  // ...
}
```

CSS dosyanızda Tailwind importları olduğundan emin olun:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Hızlı Başlangıç

### Modal Editing ile (Yeni - Önerilen)

```tsx
import { DataTable, type TableColumn } from 'portal-datatable'

// 1. Kolon tanımı (editType ile form alanı tipi belirtin)
const columns: TableColumn[] = [
  { key: 'name', label: 'Ad', editType: 'text', required: true },
  { key: 'email', label: 'E-posta', editType: 'email', required: true },
  { key: 'role', label: 'Rol', editType: 'select', options: [
    { label: 'Admin', value: 'admin' },
    { label: 'User', value: 'user' },
    { label: 'Editor', value: 'editor' }
  ]},
  { key: 'birthDate', label: 'Doğum Tarihi', editType: 'date' },
  { key: 'active', label: 'Aktif', editType: 'checkbox' },
  { key: 'notes', label: 'Notlar', editType: 'textarea' },
]

// 2. Veri
const data = [
  { id: 1, name: 'Ahmet', email: 'ahmet@example.com', role: 'admin', birthDate: '1990-01-15', active: true, notes: 'Not 1' },
  { id: 2, name: 'Ayşe', email: 'ayse@example.com', role: 'user', birthDate: '1995-03-22', active: true, notes: 'Not 2' },
]

// 3. Bileşen - Modal editing aktif
export function UserList() {
  return (
    <DataTable
      columns={columns}
      data={data}
      title="Kullanıcı Yönetimi"
      description="Kullanıcıları listeleyin, ekleyin, düzenleyin ve silin."
      enableSorting={true}
      enableFiltering={true}
      enableGrouping={true}
      enablePagination={true}
      enableExcelExport={true}
      showHeader={true}
      editMode="modal"                    // Modal editing aktif
      onSave={async (values) => await api.createUser(values)}     // Yeni kayıt
      onUpdate={async (values) => await api.updateUser(values)}   // Düzenleme
      onDelete={async (id) => await api.deleteUser(id)}           // Silme
      modalConfig={{ 
        createTitle: 'Yeni Kullanıcı', 
        editTitle: 'Kullanıcıyı Düzenle',
        width: 'lg' 
      }}
    />
  )
}
```

### Manuel Actions Kolonu ile (Eski Yöntem - Hala Desteklenir)

```tsx
import { DataTable, type TableColumn } from 'portal-datatable'
import { Edit, Trash2 } from 'lucide-react'

const columns: TableColumn[] = [
  { key: 'StokKodu', label: 'Stok Kodu', width: 'w-[120px]', align: 'left' },
  { key: 'StokAdi', label: 'Stok Adı', width: 'w-auto', align: 'left' },
  { key: 'PaletM2', label: 'Palet M2', width: 'w-[100px]', align: 'right', format: 'number' },
  { key: 'PaletMiktar', label: 'Miktar', width: 'w-[100px]', align: 'right', format: 'number' },
  {
    key: 'actions',
    label: 'İşlemler',
    width: 'w-[140px]',
    align: 'center',
    actions: (row) => (
      <div className="flex gap-2 justify-center">
        <button className="text-indigo-600 hover:text-indigo-800" onClick={() => edit(row)}>
          <Edit size={14} /> Düzenle
        </button>
        <button className="text-red-600 hover:text-red-800" onClick={() => deleteRow(row.Id)}>
          <Trash2 size={14} /> Sil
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
      title="Stok Yönetimi"
      description="Stok kartlarını listeleyin, ekleyin, güncelleyin ve silin."
      enableSorting={true}
      enableFiltering={true}
      enableGrouping={true}
      enablePagination={true}
      enableExcelExport={true}
      showHeader={true}
      onReload={() => console.log('Yenile')}
      onAdd={() => console.log('Yeni kayıt')}
      addButtonLabel="Yeni Stok"
    />
  )
}
```

## API Referansı

### `<DataTable>` Props

| Prop | Tip | Varsayılan | Açıklama |
|------|-----|------------|----------|
| `columns` | `TableColumn[]` | **Zorunlu** | Kolon tanımları |
| `data` | `TableData[]` | **Zorunlu** | Tablo verisi (objeler dizisi) |
| `isLoading` | `boolean` | `false` | Yüklenme durumu |
| `error` | `string` | `undefined` | Hata mesajı |
| `onReload` | `() => void` | - | Yenile butonu callback'i |
| `onAdd` | `() => void` | - | Yeni kayıt butonu callback'i (eski yöntem) |
| `addButtonLabel` | `string` | `'Yeni Kayıt'` | Ekle butonu metni |
| `enableSorting` | `boolean` | `true` | Sıralama aktif/pasif |
| `enableFiltering` | `boolean` | `true` | Filtreleme aktif/pasif |
| `enableGrouping` | `boolean` | `false` | Gruplama aktif/pasif |
| `initialGroupingKeys` | `string[]` | `[]` | Başlangıçta gruplanacak kolonlar |
| `enablePagination` | `boolean` | `true` | Sayfalama aktif/pasif |
| `enableExcelExport` | `boolean` | `false` | Excel export butonu |
| `showHeader` | `boolean` | `false` | Başlık/toolbar göster |
| `title` | `string` | - | Toolbar başlığı |
| `description` | `string` | - | Toolbar açıklaması |
| `globalSearchPlaceholder` | `string` | `'Tabloda hızlı ara...'` | Arama input placeholder |
| `detailColumns` | `TableColumn[]` | - | Detay satırı kolonları (görünüm butonu ile) |
| `editMode` | `'modal' \| 'inline' \| 'none'` | `'none'` | **Yeni** Düzenleme modu: modal, inline veya kapalı |
| `onSave` | `(data: TableData) => Promise<void>` | - | **Yeni** Yeni kayıt oluşturma callback'i |
| `onUpdate` | `(data: TableData) => Promise<void>` | - | **Yeni** Kayıt güncelleme callback'i |
| `onDelete` | `(id: string \| number) => Promise<void>` | - | **Yeni** Kayıt silme callback'i |
| `modalConfig` | `ModalConfig` | - | **Yeni** Modal yapılandırması |

### `ModalConfig` Tipi

```ts
interface ModalConfig {
  createTitle?: string      // Yeni kayıt modal başlığı
  editTitle?: string        // Düzenleme modal başlığı
  width?: 'sm' | 'md' | 'lg' | 'xl'  // Modal genişliği (default: 'lg')
}
```

### `TableColumn` Tipi (Güncellendi)

```ts
interface TableColumn {
  key: string                                    // Veri objesindeki alan adı
  label: string                                  // Başlık metni
  width?: string                                 // Tailwind width class (örn: 'w-[120px]', 'w-auto')
  align?: 'left' | 'right' | 'center'            // Hücre hizalama
  headerAlign?: 'left' | 'right' | 'center'      // Başlık hizalama
  format?: 'number' | 'currency' | 'date'        // Excel export formatı
  aggregate?: 'count' | 'sum' | 'avg' | 'min' | 'max'  // Footer özeti
  className?: string                             // Hücreye ek class
  sortable?: boolean                             // Bu kolon sıralanabilir mi?
  filterable?: boolean                           // Bu kolon filtrelenebilir mi?
  groupable?: boolean                            // Bu kolona göre gruplanabilir mi?
  render?: (row: TableData, level?: number) => React.ReactNode  // Özel render
  actions?: (row: TableData) => React.ReactNode  // İşlem butonları (eski yöntem)
  
  // --- YENİ: Form/Editing Alanları ---
  editType?: 'text' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox' | 'email' | 'password'
  required?: boolean                             // Zorunlu alan mu?
  validation?: (value: any, row?: TableData) => string | undefined  // Custom validasyon fonksiyonu
  options?: { label: string; value: any }[]      // Select için seçenekler
  editable?: boolean                             // Formda düzenlenebilir mi? (default: true)
  hiddenInForm?: boolean                         // Formda gizle (default: false)
  placeholder?: string                           // Input placeholder
  helpText?: string                              // Altında gösterilecek yardım metni
}
```

### `useDataTable` Hook

Manuel kontrol için hook'u doğrudan kullanabilirsiniz:

```tsx
import { useDataTable, type TableData } from 'portal-datatable'

function CustomTable({ data }: { data: TableData[] }) {
  const dt = useDataTable(data, ['Sehir']) // ['Sehir'] ile başlangıçta grupla

  // dt içindekiler:
  // - globalSearch, setGlobalSearch
  // - sortConfig, setSortConfig
  // - columnFilters, setColumnFilters
  // - itemsPerPage, setItemsPerPage
  // - currentPage, setCurrentPage
  // - groupingKeys, setGroupingKeys
  // - filteredData, sortedData, groupedOrSortedData
  // - displayData (sayfalanmış veri)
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

### `useTableForm` Hook (Yeni)

Form state yönetimi için kullanılabilir:

```tsx
import { useTableForm, type FormFieldConfig } from 'portal-datatable'

const fields: FormFieldConfig[] = [
  { key: 'name', required: true },
  { key: 'email', required: true, validation: (v) => v.includes('@') ? undefined : 'Geçersiz email' },
  { key: 'age', validation: (v) => v >= 18 ? undefined : '18+ olmalı' },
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

### UI Bileşenleri (Yeni - Export Edilir)

```tsx
import { 
  Button, Input, Select, Textarea, DateInput, Checkbox,
  FormModal, ConfirmModal 
} from 'portal-datatable'

// Button
<Button variant="default | destructive | outline | secondary | ghost" size="sm | default | lg" loading={false}>
  Buton
</Button>

// Input
<Input label="Ad" placeholder="Adınız" error={errors.name} required />

// Select
<Select label="Rol" options={[{label: 'Admin', value: 'admin'}]} placeholder="Seçiniz..." />

// Textarea
<Textarea label="Notlar" rows={4} />

// DateInput (native HTML5 date picker)
<DateInput label="Doğum Tarihi" />

// Checkbox
<Checkbox label="Aktif" checked={true} onChange={...} />

// FormModal
<FormModal 
  open={true} 
  onClose={...} 
  title="Yeni Kayıt" 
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
  title="Silme Onayı" 
  message="Emin misiniz?" 
  variant="danger | warning | info"
/>
```

## Veri Formatları

### Sayı Formatı (`format: 'number'`)

```ts
{ key: 'Tutar', label: 'Tutar', format: 'number', align: 'right' }
```
- Binlik ayırıcı: `1,234.56`
- Excel'de `#,##0.00` formatında çıkar

### Para Birimi (`format: 'currency'`)

```ts
{ key: 'Fiyat', label: 'Fiyat', format: 'currency', align: 'right' }
```
- Sayı formatı ile aynı, Excel'de para birimi formatında

### Tarih (`format: 'date'`)

```ts
{ key: 'Tarih', label: 'Tarih', format: 'date', align: 'center' }
```
- Girdi: ISO string (`'2024-01-15'`) veya `Date` objesi
- Excel'de `dd/mm/yyyy` formatında çıkar

## Gruplama Kullanımı

```tsx
<DataTable
  columns={columns}
  data={data}
  enableGrouping={true}
  initialGroupingKeys={['Sehir', 'Ilce']}  // Önce Şehir, sonra İlçe
/>
```

- Kullanıcı başlıktaki **🔗 Grupla** butonuyla kolon ekleyebilir
- Gruplar açılıp kapanabilir (chevron ile)
- Çok seviyeli hiyerarşi desteklenir

## Filtreleme Operatörleri

### Metin Kolonları
- `contains` - İçerir
- `equals` - Eşittir
- `starts_with` - İle başlar
- `ends_with` - İle biter

### Sayısal Kolonlar
- `equals` - =
- `not_equals` - ≠
- `gt` - >
- `lt` - <
- `gte` - ≥
- `lte` - ≤

## Footer Özetleri (Aggregate)

```ts
const columns: TableColumn[] = [
  { key: 'Adet', label: 'Adet', aggregate: 'sum', format: 'number' },
  { key: 'Fiyat', label: 'Fiyat', aggregate: 'avg', format: 'currency' },
  { key: 'Tarih', label: 'En Eski', aggregate: 'min', format: 'date' },
  { key: 'StokKodu', label: 'Kayıt Sayısı', aggregate: 'count' },
]
```

- `sum` - Toplam
- `avg` - Ortalama
- `min` - Minimum
- `max` - Maximum
- `count` - Kayıt sayısı

## Özelleştirme

### Hücre Render

```ts
{
  key: 'Durum',
  label: 'Durum',
  render: (row) => (
    <span className={row.Durum === 'Aktif' ? 'text-green-600' : 'text-red-600'}>
      {row.Durum}
    </span>
  )
}
```

### İşlem Kolonu (Eski Yöntem)

```ts
{
  key: 'actions',
  label: 'İşlemler',
  width: 'w-[160px]',
  align: 'center',
  actions: (row) => (
    <div className="flex items-center justify-center gap-1">
      <Button variant="outline" size="sm" onClick={() => edit(row)}>
        <Edit className="mr-1 h-3 w-3" /> Düzenle
      </Button>
      <Button variant="destructive" size="sm" onClick={() => deleteRow(row.Id)}>
        <Trash2 className="mr-1 h-3 w-3" /> Sil
      </Button>
    </div>
  )
}
```

### Sütun Bazlı Özellikleri Kapatma

```ts
{
  key: 'StokKodu',
  label: 'Stok Kodu',
  sortable: false,      // Bu kolon sıralanamaz
  filterable: false,    // Bu kolon filtrelenemez
  groupable: false      // Bu kolona göre gruplanamaz
}
```

### Formda Kolon Gizleme / Düzenleme

```ts
// Formda görünmesin (sadece tabloda gösterilsin)
{ key: 'internalId', label: 'Internal ID', hiddenInForm: true }

// Formda düzenlenemesin (sadece okunabilir)
{ key: 'createdAt', label: 'Oluşturma', editable: false, editType: 'date' }

// Custom validasyon
{ 
  key: 'email', 
  label: 'E-posta', 
  editType: 'email', 
  required: true,
  validation: (value, row) => {
    if (!value.includes('@')) return 'Geçersiz e-posta'
    if (row?.role === 'admin' && !value.endsWith('@company.com')) return 'Admin şirket maili olmalı'
  }
}
```

## Dark Mode

Tailwind `dark:` prefix'i ile tam desteklenir. Projenizde `darkMode: 'class'` veya `darkMode: 'media'` ayarlıysa otomatik çalışır.

## Tarayıcı Desteği

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobil tarayıcılar

## Bundle Boyutu

| Format | Boyut (gzipped) |
|--------|-----------------|
| ESM    | ~129 KB         |
| CJS    | ~110 KB         |

> `xlsx` kütüphanesi bundle'a dahil edilir (~80 KB gzipped). Sadece `enableExcelExport` kullanıyorsanız yük eklenir.
> Yeni modal/form bileşenleri ~15 KB ek yük getirir.

## TypeScript

Paket tam TypeScript desteğiyle gelir. Tüm tipler export edilir:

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

## Yaygın Sorunlar

### Tailwind stilleri uygulanmıyor
`tailwind.config.js` content dizinine `./node_modules/portal-datatable/src/**/*.{js,ts,jsx,tsx}` eklediğinizden emin olun.

### `lucide-react` ikonlar görünmüyor
`lucide-react` peer dependency olarak gereklidir. Projenize kurulu olmalı.

### Excel export çalışmıyor
`enableExcelExport={true}` prop'unu geçtiğinizden emin olun. `xlsx` bundle'a dahil edilmiştir.

### TypeScript hataları
`"moduleResolution": "bundler"` veya `"moduleResolution": "node"` tsconfig.json'da ayarlı olmalı.

### Modal form validation çalışmıyor
`editType`, `required`, `validation` alanlarını `TableColumn` tanımında doğru belirttiğinizden emin olun. `validation` fonksiyonu `string | undefined` dönmelidir (hata varsa string, yoksa undefined).

## Lisans

MIT License - Serbest kullanım, değiştirme ve dağıtım.

---

## Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -am 'Yeni özellik eklendi'`)
4. Push yapın (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

## Destek

Sorularınız için Issue açabilir veya mevcut issue'ları inceleyebilirsiniz.