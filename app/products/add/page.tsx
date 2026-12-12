import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";

export const metadata = { title: "New product" };

export default function AddProductPage() {
  return (
    <>
      <PageHeader
        title="New product"
        subtitle="Add a dress to start tracking"
        back="/products"
      />
      <ProductForm />
    </>
  );
}
