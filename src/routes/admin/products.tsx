import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";
import { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

export const Route = createFileRoute('/admin/products')({
  component: AdminProducts,
});

function AdminProducts() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  
  const { data: products, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      console.log("Fetched Products Data:", data);
      if (error) console.log("Fetched Products Error:", error);

      if (error) {
        console.error("Error fetching products:", error);
        throw error;
      }

      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw new Error('Failed to delete product: ' + error.message);
    },
    onSuccess: () => {
      toast.success('Product deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
    onError: (error: any) => {
      toast.error(error.message);
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      let imageUrl = data.image;
      
      if (data.imageFile && data.imageFile.size > 0) {
        const file = data.imageFile;
        const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("products")
          .upload(fileName, file, { upsert: true });
          
        if (uploadError) {
          console.error("Upload Error:", uploadError);
          throw new Error("Image upload failed: " + uploadError.message);
        }
        
        const { data: { publicUrl } } = supabase.storage.from("products").getPublicUrl(fileName);
        imageUrl = publicUrl;
        console.log("UPLOAD:", imageUrl);
      }

      const isEdit = !!data.id;
      
      const payload: any = {
        name: data.name,
        category: data.category,
        price: data.price,
        mrp: data.mrp,
        stock: data.stock,
        image: imageUrl || "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop",
        description: data.description,
        is_active: data.is_active,
        is_featured: data.is_featured,
      };

      if (!data.slug && payload.name) {
        payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }

      if (isEdit) {
        const { error } = await supabase.from('products').update(payload).eq('id', data.id);
        if (error) throw new Error('Failed to update product: ' + error.message);
        return { ...payload, id: data.id };
      } else {
        const { data: newProduct, error } = await supabase.from('products').insert([payload]).select().single();
        if (error) {
          console.log("Insert Error:", error);
          throw new Error('Failed to create product: ' + error.message);
        }
        console.log("Insert result:", newProduct, error);
        return newProduct;
      }
    },
    onSuccess: () => {
      toast.success('Product saved successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setIsModalOpen(false);
      setEditingProduct(null);
    },
    onError: (error: any) => {
      toast.error(error.message);
    }
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      ...(editingProduct?.id ? { id: editingProduct.id } : {}),
      name: formData.get('name'),
      category: formData.get('category'),
      price: parseInt(formData.get('price') as string, 10),
      mrp: parseInt(formData.get('mrp') as string, 10) || null,
      stock: parseInt(formData.get('stock') as string, 10),
      imageFile: formData.get('imageFile') as File,
      image: editingProduct?.image, // Fallback applied on server
      description: formData.get('description'),
      is_active: editingProduct ? formData.get('is_active') === 'on' : true,
      is_featured: formData.get('is_featured') === 'on',
    };
    saveMutation.mutate(data);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-4xl font-display uppercase tracking-wider">Products</h2>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="bg-primary text-primary-foreground font-bold tracking-widest uppercase text-sm px-6 py-3 rounded hover:bg-primary-glow shadow-glow transition-all flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add Product
        </button>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading products...</div>
        ) : (products ?? []).length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No products found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-black/40">
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Image</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Product</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Category</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Price</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Stock</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(products ?? []).map((product: any) => (
                  <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="w-12 h-12 bg-black/50 rounded overflow-hidden border border-white/10">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="p-4 font-bold">{product.name}</td>
                    <td className="p-4 text-sm text-muted-foreground">{product.category}</td>
                    <td className="p-4 font-bold text-primary">₹{product.price.toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${product.stock > 0 ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(product)}
                          className="p-2 text-muted-foreground hover:text-white transition-colors bg-black/40 rounded border border-white/10 hover:border-white/30"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-muted-foreground hover:text-red-500 transition-colors bg-black/40 rounded border border-white/10 hover:border-red-500/30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-ink border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-white/10 flex items-center justify-between shrink-0">
              <h3 className="text-2xl font-display uppercase tracking-wider">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Name</label>
                  <input required name="name" defaultValue={editingProduct?.name} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                  <input required name="category" defaultValue={editingProduct?.category} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Price (₹)</label>
                  <input required type="number" min="0" name="price" defaultValue={editingProduct?.price} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">MRP (Optional)</label>
                  <input type="number" min="0" name="mrp" defaultValue={editingProduct?.mrp} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Stock</label>
                  <input required type="number" min="0" name="stock" defaultValue={editingProduct?.stock ?? 10} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Product Image</label>
                <input type="file" accept="image/*" name="imageFile" className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" />
                {editingProduct?.image && (
                   <p className="text-xs text-muted-foreground mt-2">Current: <a href={editingProduct.image} target="_blank" rel="noreferrer" className="text-primary hover:underline line-clamp-1">{editingProduct.image}</a></p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</label>
                <textarea name="description" rows={3} defaultValue={editingProduct?.description} className="w-full bg-black/50 border border-white/10 rounded px-4 py-2 text-white focus:outline-none focus:border-primary transition-colors"></textarea>
              </div>

              <div className="flex gap-6 py-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="is_active" defaultChecked={editingProduct ? editingProduct.is_active : true} className="w-4 h-4 accent-primary" />
                  <span className="text-sm font-bold uppercase tracking-wider">Active</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="is_featured" defaultChecked={editingProduct?.is_featured} className="w-4 h-4 accent-primary" />
                  <span className="text-sm font-bold uppercase tracking-wider">Featured</span>
                </label>
              </div>

              <div className="pt-6 border-t border-white/10 flex justify-end gap-4 shrink-0">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded font-bold uppercase tracking-wider text-sm hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={saveMutation.isPending}
                  className="bg-primary text-primary-foreground font-bold tracking-widest uppercase text-sm px-6 py-2 rounded hover:bg-primary-glow shadow-glow transition-all disabled:opacity-50"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
