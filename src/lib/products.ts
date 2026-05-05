import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];

export const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export async function fetchFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*");

  console.log("Supabase products:", data, error);

  if (error) {
    console.error("Supabase fetch error:", error);
    throw error;
  }

  const products = data || [];
  return products.map(p => ({
    ...p,
    image: p.image || "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop"
  }));
}

export async function fetchAllActiveProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*");

  console.log("Supabase products:", data, error);

  if (error) {
    console.error("Supabase fetch error:", error);
    throw error;
  }

  const products = data || [];
  return products.map(p => ({
    ...p,
    image: p.image || "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop"
  }));
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  console.log("Supabase product by slug:", data, error);

  if (error) {
    console.error("Supabase fetch error:", error);
    throw error;
  }

  if (!data) return null;
  
  return {
    ...data,
    image: data.image || "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop"
  };
}

export const featuredProductsQueryOptions = () =>
  queryOptions({
    queryKey: ["products", "featured"],
    queryFn: fetchFeaturedProducts,
    staleTime: 60_000,
  });

export const allActiveProductsQueryOptions = () =>
  queryOptions({
    queryKey: ["products", "all"],
    queryFn: fetchAllActiveProducts,
    staleTime: 60_000,
  });

export const productBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["products", "slug", slug],
    queryFn: () => fetchProductBySlug(slug),
    staleTime: 60_000,
  });
