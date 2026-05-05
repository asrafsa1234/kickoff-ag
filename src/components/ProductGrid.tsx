
import { ProductCard } from "./ProductCard";
import { featuredProductsQueryOptions } from "@/lib/products";

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="aspect-[3/4] rounded-2xl bg-card border border-border animate-pulse"
        />
      ))}
    </div>
  );
}

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

function FeaturedProducts() {
  const queryClient = useQueryClient();
  const { data: products, isLoading, isError } = useQuery(featuredProductsQueryOptions());

  useEffect(() => {
    const channel = supabase
      .channel('products-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        queryClient.invalidateQueries({ queryKey: ['products'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  if (isLoading) {
    return <GridSkeleton />;
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive font-bold mb-2">Failed to load products.</p>
        <p className="text-muted-foreground text-sm">Please try refreshing the page.</p>
      </div>
    );
  }

  if (!products || !products.length) {
    return (
      <p className="text-center text-muted-foreground py-12">
        No products found
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ProductGrid() {
  return (
    <section id="bestsellers" className="bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-end justify-between gap-6 mb-10 md:mb-14">
          <div>
            <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-3">
              Bestsellers
            </p>
            <h2 className="font-display text-4xl md:text-6xl uppercase leading-none">
              Fan <span className="text-primary">favourites</span>
            </h2>
          </div>
        </div>

        <FeaturedProducts />
      </div>
    </section>
  );
}
