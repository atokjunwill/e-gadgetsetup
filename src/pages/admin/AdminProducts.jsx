import { useState, useEffect } from 'react'
import { Trash2, ImagePlus, X } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useProducts } from '../../context/ProductsContext'
import { categories } from '../../data/categories'
import usePageTitle from '../../hooks/usePageTitle'

const asText = (v) => (v == null ? '' : String(v))

function AdminRow({ product, onChanged }) {
  const [price, setPrice] = useState(asText(product.price))
  const [oldPrice, setOldPrice] = useState(asText(product.oldPrice))
  const [stock, setStock] = useState(asText(product.stock))
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  const changed =
    price !== asText(product.price) ||
    oldPrice !== asText(product.oldPrice) ||
    stock !== asText(product.stock)

  const save = async () => {
    const p = Number(price)
    const o = oldPrice === '' ? null : Number(oldPrice)
    const s = Number(stock)

    if (!Number.isInteger(p) || p < 1 || !Number.isInteger(s) || s < 0) {
      setNote('Price must be 1 or more, stock 0 or more.')
      return
    }
    if (o !== null && (!Number.isInteger(o) || o <= p)) {
      setNote('Old price must be higher than the price, or empty.')
      return
    }

    setBusy(true)
    setNote('')
    const { data, error } = await supabase
      .from('products')
      .update({ price: p, old_price: o, stock: s })
      .eq('id', product.id)
      .select('id')
    setBusy(false)

    if (error || !data?.length) {
      setNote(error?.message ?? 'Not allowed. Are you logged in as admin?')
      return
    }
    setNote('Saved ✓')
    onChanged()
  }

  const remove = async () => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return

    setBusy(true)
    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)
      .select('id')
    setBusy(false)

    if (error || !data?.length) {
      setNote(error?.message ?? 'Not allowed.')
      return
    }
    onChanged()
  }

  const numberInput = 'w-24 rounded border border-navy/20 px-2 py-1'

  return (
    <tr className="border-t border-navy/10">
      <td className="p-3">
        <div className="flex items-center gap-3">
          <img
            src={product.image || '/images/placeholder.svg'}
            alt=""
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/images/placeholder.svg'
            }}
            className="h-10 w-10 rounded object-cover"
          />
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="text-xs text-muted">
              #{product.id} · {product.category}
            </p>
          </div>
        </div>
      </td>
      <td className="p-3">
        <input
          type="number"
          min="1"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label={`Price of ${product.name}`}
          className={numberInput}
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          min="0"
          value={oldPrice}
          onChange={(e) => setOldPrice(e.target.value)}
          aria-label={`Old price of ${product.name}`}
          placeholder="none"
          className={numberInput}
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          aria-label={`Stock of ${product.name}`}
          className="w-20 rounded border border-navy/20 px-2 py-1"
        />
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!changed || busy}
            className="rounded-lg bg-cyan px-3 py-1 text-sm font-semibold text-navy disabled:bg-gray-200 disabled:text-gray-500"
          >
            Save
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            aria-label={`Delete ${product.name}`}
            className="text-muted hover:text-red-500"
          >
            <Trash2 size={18} />
          </button>
        </div>
        {note && <p className="mt-1 text-xs text-muted">{note}</p>}
      </td>
    </tr>
  )
}

const blankForm = {
  name: '',
  category: categories[0].name,
  brand: '',
  price: '',
  oldPrice: '',
  stock: '',
  description: '',
  isNew: false,
}

export default function AdminProducts() {
  usePageTitle('Admin: Products')
  const { products, loading, refresh } = useProducts()

  const [form, setForm] = useState(blankForm)
  const [formError, setFormError] = useState('')
  const [adding, setAdding] = useState(false)

  // Photo picker
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [fileKey, setFileKey] = useState(0)

  // Free the preview image from memory when it changes or the page closes
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleFile = (e) => {
    const chosen = e.target.files?.[0] ?? null
    setFormError('')

    if (chosen && (!chosen.type.startsWith('image/') || chosen.size > 2 * 1024 * 1024)) {
      setFormError('Choose an image file under 2 MB.')
      e.target.value = ''
      return
    }
    setFile(chosen)
    setPreview(chosen ? URL.createObjectURL(chosen) : '')
  }

  const clearFile = () => {
    setFile(null)
    setPreview('')
    setFileKey((k) => k + 1) // resets the file input
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    const price = Number(form.price)
    const oldPrice = form.oldPrice === '' ? null : Number(form.oldPrice)
    const stock = Number(form.stock)

    if (form.name.trim().length < 3) {
      setFormError('Please enter a product name.')
      return
    }
    if (!Number.isInteger(price) || price < 1 || !Number.isInteger(stock) || stock < 0) {
      setFormError('Price must be 1 or more and stock 0 or more.')
      return
    }
    if (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice <= price)) {
      setFormError('Old price must be higher than the price, or empty.')
      return
    }
    if (!file) {
      setFormError('Please choose a product photo.')
      return
    }

    setAdding(true)
    setFormError('')

    // Upload the photo, then save its public link
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
    const path = `${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file)

    if (uploadError) {
      setAdding(false)
      setFormError(uploadError.message)
      return
    }
    const imagePath = supabase.storage
      .from('product-images')
      .getPublicUrl(path).data.publicUrl

    const { error } = await supabase.from('products').insert({
      name: form.name.trim(),
      category: form.category,
      brand: form.brand.trim() || null,
      price,
      old_price: oldPrice,
      stock,
      is_new: form.isNew,
      description: form.description.trim() || null,
      image: imagePath,
    })
    setAdding(false)

    if (error) {
      setFormError(error.message)
      return
    }
    setForm(blankForm)
    clearFile()
    refresh()
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 outline-none focus:border-cyan'

  return (
    <>
      {/* Add product */}
      <form
        onSubmit={handleAdd}
        noValidate
        className="rounded-xl bg-white p-6 shadow-sm"
      >
        <h2 className="font-heading text-xl font-bold">Add a product</h2>

        <div className="mt-4 grid gap-4 md:grid-cols-3 md:items-start">
          <label className="text-sm font-medium md:col-span-2">
            Name
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Category
            <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
              {categories.map(({ name }) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium">
            Brand
            <input name="brand" value={form.brand} onChange={handleChange} className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Price (₱)
            <input name="price" type="number" min="1" value={form.price} onChange={handleChange} className={inputClass} />
          </label>
          <label className="text-sm font-medium">
            Old price (₱, for sale items)
            <input name="oldPrice" type="number" min="0" value={form.oldPrice} onChange={handleChange} className={inputClass} />
          </label>

          <label className="text-sm font-medium">
            Stock
            <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className={inputClass} />
          </label>

          {/* Product photo: fills the space to the right of Stock */}
          <div className="md:col-span-2">
            <span className="text-sm font-medium">Product photo</span>

            <div className="mt-1 flex items-center gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-navy/20 bg-cool text-muted">
                {preview ? (
                  <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus size={28} />
                )}
              </div>

              <div>
                <input
                  key={fileKey}
                  id="product-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="peer sr-only"
                />
                <label
                  htmlFor="product-photo"
                  className="inline-block cursor-pointer rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:brightness-125 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-cyan"
                >
                  {file ? 'Change photo' : 'Choose photo'}
                </label>

                {file && (
                  <button
                    type="button"
                    onClick={clearFile}
                    className="ml-3 inline-flex items-center gap-1 text-sm text-muted hover:text-red-500"
                  >
                    <X size={14} /> Remove
                  </button>
                )}

                <p className="mt-2 text-xs text-muted">
                  {file ? file.name : 'Square photo (800×800), JPG or PNG, under 2 MB.'}
                </p>
              </div>
            </div>
          </div>

          <label className="text-sm font-medium md:col-span-3">
            Description
            <textarea name="description" rows={2} value={form.description} onChange={handleChange} className={inputClass} />
          </label>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input name="isNew" type="checkbox" checked={form.isNew} onChange={handleChange} />
            Show in New Arrivals
          </label>
        </div>

        {formError && <p className="mt-3 text-sm text-red-500">{formError}</p>}

        <button
          type="submit"
          disabled={adding}
          className="mt-4 rounded-lg bg-cyan px-6 py-2 font-semibold text-navy hover:brightness-110 disabled:opacity-60"
        >
          {adding ? 'Adding...' : 'Add product'}
        </button>
      </form>

      {/* Product table */}
      <h2 className="mb-3 mt-10 font-heading text-xl font-bold">
        All products ({products.length})
      </h2>

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="p-3 font-medium">Product</th>
                <th className="p-3 font-medium">Price</th>
                <th className="p-3 font-medium">Old price</th>
                <th className="p-3 font-medium">Stock</th>
                <th className="p-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <AdminRow key={p.id} product={p} onChanged={refresh} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}