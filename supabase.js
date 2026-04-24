import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// ── Products ──────────────────────────────────────────────
export async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name')
  if (error) throw error
  return data
}

export async function upsertProduct(product) {
  const { data, error } = await supabase
    .from('products')
    .upsert(product, { onConflict: 'barcode' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateProductQty(id, qty) {
  const { error } = await supabase
    .from('products')
    .update({ qty })
    .eq('id', id)
  if (error) throw error
}

// ── Operations (receive / ship / inventory) ───────────────
export async function saveOperation({ type, user_name, items }) {
  const { data: op, error: opErr } = await supabase
    .from('operations')
    .insert({ type, user_name })
    .select()
    .single()
  if (opErr) throw opErr

  const lines = items.map(i => ({
    operation_id: op.id,
    product_id: i.id,
    qty: i.qty,
    qty_before: i.qty_before ?? null,
    qty_after: i.qty_after ?? null,
  }))
  const { error: lineErr } = await supabase.from('operation_items').insert(lines)
  if (lineErr) throw lineErr
  return op
}

export async function getOperations(limit = 50) {
  const { data, error } = await supabase
    .from('operations')
    .select('*, operation_items(qty, qty_before, qty_after, products(name, sku, barcode))')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}
