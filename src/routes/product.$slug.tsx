import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight, Plus, ShieldCheck, Star, Truck, Award } from "lucide-react";
import { inr, productBySlugQueryOptions } from "@/lib/products";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params, context: { queryClient } }) => {
    const product = await queryClient.ensureQueryData(productBySlugQueryOptions(params.slug));
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Product — KICKOFF" }] };
    const title = `${loaderData.name} — KICKOFF`;
    const description =
      loaderData.description?.slice(0, 155) ??
      `Shop ${loaderData.name} on KICKOFF. Premium, lab-tested supplement for serious athletes.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: loaderData.image },
        { name: "twitter:image", content: loaderData.image },
      ],
    };
  },
  component: ProductPage,
  errorComponent: ProductErrorComponent,
  notFoundComponent: ProductNotFound,
});

function ProductErrorComponent({ error }: { error: Error }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl uppercase">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => router.invalidate()}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold tracking-[0.2em] uppercase"
          >
            Retry
          </button>
          <Link
            to="/"
            className="rounded-full border border-border px-5 py-2 text-xs font-bold tracking-[0.2em] uppercase"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ProductNotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-3">404</p>
        <h1 className="font-display text-4xl uppercase">Product not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This product is unavailable or no longer in our catalogue.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 text-xs font-bold tracking-[0.2em] uppercase"
        >
          Shop bestsellers
        </Link>
      </div>
    </div>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productBySlugQueryOptions(slug));
  const { addToCart } = useCart();

  if (!product) return <ProductNotFound />;

  const discount = product.mrp
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const inStock = product.stock > 0;

  return (
    <main className="mx-auto max-w-7xl px-4 md:px-8 pt-28 md:pt-32 pb-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-foreground transition-base">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="uppercase tracking-[0.2em]">{product.category}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary border border-border">
          <img
            src={product.image}
            alt={product.name}
            width={1200}
            height={1200}
            className="h-full w-full object-cover"
          />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-ink text-ink-foreground px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="absolute right-4 top-4 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
              -{discount}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-primary mb-3">
            {product.category}
          </p>
          <h1 className="font-display text-4xl md:text-5xl uppercase leading-none">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(Number(product.rating))
                      ? "fill-primary text-primary"
                      : "text-muted-foreground/40"
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold">{Number(product.rating).toFixed(1)}</span>
            <span className="text-muted-foreground">({product.reviews} reviews)</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl">{inr.format(product.price)}</span>
            {product.mrp && product.mrp > product.price && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {inr.format(product.mrp)}
                </span>
                <span className="text-sm font-bold text-primary">Save {discount}%</span>
              </>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes</p>

          {product.description && (
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          {/* Stock */}
          <div className="mt-6 flex items-center gap-2 text-sm">
            <span
              className={`h-2 w-2 rounded-full ${inStock ? "bg-emerald-500" : "bg-destructive"}`}
            />
            <span className="font-semibold">
              {inStock ? `In stock — ${product.stock} available` : "Out of stock"}
            </span>
          </div>

          {/* CTA */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              disabled={!inStock}
              onClick={() => {
                addToCart(product, 1);
                toast.success(`${product.name} added to cart`);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-4 text-xs font-bold tracking-[0.2em] uppercase shadow-glow hover:bg-primary-glow transition-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" /> Add to Cart
            </button>
            <button
              disabled={!inStock}
              className="flex-1 inline-flex items-center justify-center rounded-full bg-ink text-ink-foreground py-4 text-xs font-bold tracking-[0.2em] uppercase hover:opacity-90 transition-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Buy Now
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3 pt-6 border-t border-border">
            <div className="flex flex-col items-center text-center gap-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">100% Authentic</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Free over ₹999</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Award className="h-6 w-6 text-primary" />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Lab Tested</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
