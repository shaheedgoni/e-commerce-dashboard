"use client";

import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import Pagination from "@/components/ui/pagination";
import SearchInput from "@/components/ui/search-input";
import Select from "@/components/ui/select";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { formatDate, formatNaira } from "@/lib/format";
import { GetCategories } from "@/lib/services/category";
import { CreateProduct, GetProducts } from "@/lib/services/product";
import { productStatusMap } from "@/lib/statusMap";
import { categoryProps } from "@/types/categoriesTypes";
import { productsProps } from "@/types/productTypes";
import axios from "axios";
import { ImageIcon, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProductsPage() {
  const router = useRouter();

  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [nameError, setNameError] = useState("");

  const [products, setProducts] = useState<productsProps[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<categoryProps[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await GetProducts(page, search, status, categoryId);
        setProducts(data.data);
        setTotal(data.meta.total);
        setError(false);
      } catch {
        setError(true);
      }
      setLoading(false);
    }
    load();
  }, [page, search, status, categoryId]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await GetCategories();
        setCategories(data.data);
      } catch {}
    }
    loadCategories();
  }, []);

  async function handleCreate() {
    if (newName.trim() === "") {
      setNameError("Name is required");
      return;
    }

    setCreating(true);
    setNameError("");
    try {
      const data = await CreateProduct(newName);
      router.push(`/products/${data.id}`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.data.code === "SLUG_TAKEN") {
          setNameError("A product with this name already exists");
        } else {
          setNameError(err.response.data.message);
        }
      } else {
        setNameError("Something went wrong");
      }
      setCreating(false);
    }
  }

  const filters = (
    <div className="flex items-end gap-3">
      <div className="w-90">
        <SearchInput
          placeholder="search products"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="w-48">
        <Select
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </Select>
      </div>

      <div className="w-56">
        <Select
          label="Category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="ml-auto">
        <Button
          onClick={() => {
            setNewName("");
            setNameError("");
            setShowNew(true);
          }}
        >
          <Plus size={16} />
          New product
        </Button>
      </div>
    </div>
  );

  let content;

  if (loading) {
    content = (
      <div className="bg-surface border border-line rounded-xl p-5 flex flex-col gap-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="flex items-center gap-6">
            <Skeleton className="size-10" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
    );
  } else if (error) {
    content = (
      <div className="bg-surface border border-line rounded-xl">
        <ErrorState
          message="We couldn't load the products."
          onReentry={() => window.location.reload()}
        />
      </div>
    );
  } else if (total === 0) {
    content = (
      <div className="bg-surface border border-line rounded-xl">
        <EmptyState
          title="No products found"
          message="Try a different search or filter."
        />
      </div>
    );
  } else {
    content = (
      <Table
        footer={
          <Pagination
            page={page}
            limit={20}
            total={total}
            onPageChange={setPage}
          />
        }
      >
        <thead>
          <tr>
            <Th />
            <Th>Product</Th>
            <Th>Status</Th>
            <Th className="text-right">Price</Th>
            <Th className="text-right">Variants</Th>
            <Th className="text-right">Total stock</Th>
            <Th>Last updated</Th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <Tr key={product.id}>
              <Td className="px-0">
                {product.primaryImageUrl ? (
                  <Image
                    src={product.primaryImageUrl}
                    unoptimized
                    width={40}
                    height={40}
                    alt=""
                    className="rounded-md object-cover"
                  />
                ) : (
                  <div className="size-10 rounded-md bg-stone-100 flex items-center justify-center">
                    <ImageIcon size={16} className="text-ink-muted" />
                  </div>
                )}
              </Td>
              <Td className="font-medium text-ink">
                <Link
                  href={`/products/${product.id}`}
                  className="hover:underline hover:text-accent"
                >
                  {product.name}
                </Link>
              </Td>
              <Td>
                <Badge variant={productStatusMap[product.status].variant}>
                  {productStatusMap[product.status].label}
                </Badge>
              </Td>
              <Td className="text-right tabular-nums">
                {product.priceFromMinor === null ? (
                  "—"
                ) : (
                  <>
                    <span className="text-xs text-ink-muted">From </span>
                    {formatNaira(product.priceFromMinor)}
                  </>
                )}
              </Td>
              <Td className="text-right tabular-nums">
                {product.variantCount}
              </Td>
              <Td className="text-right tabular-nums">{product.totalStock}</Td>
              <Td className="text-ink-secondary">
                {formatDate(product.updatedAt)}
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {filters}
      {content}
      {showNew ? (
        <Modal
          title="New product"
          subtitle="It starts as a draft. You'll add details and variants next."
          onClose={() => setShowNew(false)}
        >
          <div className="flex flex-col gap-3">
            <Input
              label="Name"
              placeholder="Classic Tee"
              value={newName}
              error={nameError}
              onChange={(e) => {
                setNewName(e.target.value);
                setNameError("");
              }}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setShowNew(false)}>
                Cancel
              </Button>
              <Button loading={creating} onClick={handleCreate}>
                Create
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
