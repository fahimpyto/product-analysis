"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Package } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

export default function EditProductPage() {
  const hydrated = useHydrated();
  const params = useParams<{ id: string }>();
  const { products } = useStore();
  const product = products.find((item) => item.id === params.id);

  if (!hydrated) {
    return (
      <>
        <PageHeader title="Edit product" back="/products" />
        <div className="px-5">
          <div className="aspect-[16/11] animate-pulse rounded-3xl bg-stone-200/60" />
          <div className="mt-4 h-64 animate-pulse rounded-3xl bg-stone-200/60" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <PageHeader title="Edit product" back="/products" />
        <div className="px-5">
          <EmptyState
            icon={<Package size={24} />}
            title="Product not found"
            description="It may have been deleted already."
          >
            <Link
              href="/products"
              className="press flex h-12 w-full items-center justify-center rounded-2xl bg-brand-600 text-sm font-semibold text-white"
            >
              Back to products
            </Link>
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Edit product"
        subtitle={product.name}
        back={`/products/${product.id}`}
      />
      <ProductForm product={product} />
    </>
  );
}
