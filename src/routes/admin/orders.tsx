import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute('/admin/orders')({
  component: AdminOrders,
});

function AdminOrders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-4xl font-display uppercase tracking-wider">Orders</h2>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading orders...</div>
        ) : orders?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-black/40">
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Order ID</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Date</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Customer ID</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Items</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground">Status</th>
                  <th className="p-4 font-bold uppercase tracking-wider text-xs text-muted-foreground text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((order: any) => {
                  // Ensure products is an array
                  const products = Array.isArray(order.products) ? order.products : [];
                  
                  return (
                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4 font-mono text-sm">{order.id}</td>
                      <td className="p-4 text-sm">{new Date(order.created_at).toLocaleString()}</td>
                      <td className="p-4 text-sm text-muted-foreground">{order.user_id || 'Guest'}</td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {products.length} items
                        <span className="block text-xs opacity-50 truncate max-w-[200px]">
                          {products.map((p: any) => `${p.quantity}x ${p.name}`).join(', ')}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          order.status === 'paid' ? 'bg-green-500/20 text-green-500' :
                          order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                          'bg-red-500/20 text-red-500'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4 text-right font-bold text-primary">₹{order.total_amount.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
