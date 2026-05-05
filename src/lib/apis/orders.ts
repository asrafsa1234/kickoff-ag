import { supabase } from "@/integrations/supabase/client";

export interface Order {
  id: string;
  userId: string | null;
  total_amount: number;
  payment_id: string;
  status: string;
  products: any;
  created_at: string;
}

export async function createOrder(
  cartItems: any[],
  userId: string | null,
  totalAmount: number,
  paymentId: string
): Promise<Order> {
  const { data, error } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      total_amount: totalAmount,
      payment_id: paymentId,
      status: "paid",
      products: cartItems,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating order:", error);
    throw error;
  }

  return data as Order;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Order[];
}
