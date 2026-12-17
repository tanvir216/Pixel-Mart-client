"use client";
import { useParams } from "next/navigation";
import { SellerEditProduct } from "@/components/SellerPages";
export default function Page() {
  const { id } = useParams();
  return <SellerEditProduct productId={id} />;
}
