"use client";

import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { TextArea } from "@/components/ui/text-area";
import { formatNaira } from "@/lib/format";
import { GetCategories } from "@/lib/services/category";
import { GetProduct, UpdateProduct } from "@/lib/services/product";
import { productStatusMap, variantStatusMap } from "@/lib/statusMap";
import { TitleContext } from "@/lib/titleContext";
import { categoryProps } from "@/types/categoriesTypes";
import { productDetailProps } from "@/types/productTypes";
import axios from "axios";
import { Check } from "lucide-react";
import { useParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const { setTitle } = useContext(TitleContext);

  const [product, setProduct] = useState<productDetailProps | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("draft");
  const [allCategories, setAllCategories] = useState<categoryProps[]>([]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [slugError, setSlugError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await GetProduct(id);
        setProduct(data);
        setName(data.name);
        setSlug(data.slug);
        setDescription(data.description || "");
        setStatus(data.status);
        setPickedIds(data.categories.map((category) => category.id));
        setTitle(data.name);
      } catch {
        setLoadError(true);
      }
    }
    load();
  }, [id, setTitle]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await GetCategories();
        setAllCategories(data.data);
      } catch {}
    }
    loadCategories();
  }, []);

  function toggleCategory(categoryId: string) {
    if (pickedIds.includes(categoryId)) {
      setPickedIds(pickedIds.filter((pickedId) => pickedId !== categoryId)); // remove it
    } else {
      setPickedIds(pickedIds.concat(categoryId)); // add it
    }
  }

  async function handleSave(newStatus: string) {
    setSaving(true);
    setSaveError("");
    setSlugError("");
    setSaved(false);
    try {
      const data = await UpdateProduct(
        id,
        name,
        slug,
        description,
        newStatus,
        pickedIds,
      );
      setProduct(data);
      setStatus(data.status);
      setTitle(data.name);
      setSaved(true);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.data.code === "SLUG_TAKEN") {
          setSlugError("This slug is already used");
        } else {
          setSaveError(err.response.data.message);
        }
      } else {
        setSaveError("Something went wrong");
      }
    }
    setSaving(false);
  }

  if (loadError) {
    return (
      <Card>
        <ErrorState
          message="We couldn't load this product."
          onReentry={() => window.location.reload()}
        />
      </Card>
    );
  }

  if (!product) {
    return (
      <Card className="p-5 flex flex-col gap-4">
        <Skeleton className="h-6 w-60" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold text-ink">{product.name}</h1>
          <Badge variant={productStatusMap[product.status].variant}>
            {productStatusMap[product.status].label}
          </Badge>
        </div>
        <div className="flex items-center text-accent gap-2">
          {saved ? (
            <div className="flex items-center gap-1">
              <Check size={18} />
              <span className="text-sm">Saved</span>
            </div>
          ) : null}
          <Button
            variant="secondary"
            loading={saving}
            onClick={() => handleSave(status)}
          >
            Save
          </Button>
          {product.status !== "active" ? (
            <Button loading={saving} onClick={() => handleSave("active")}>
              Publish
            </Button>
          ) : null}
        </div>
      </div>

      {saveError ? (
        <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
          {saveError}
        </div>
      ) : null}

      <Card className="p-5 flex flex-col gap-4">
        <p className="font-medium text-ink">Details</p>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            error={slugError}
          />
        </div>

        <TextArea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-ink-secondary">Categories</span>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className={`h-8 px-3 rounded-full border text-sm cursor-pointer ${
                    pickedIds.includes(category.id)
                      ? "bg-accent-soft border-accent text-accent"
                      : "bg-surface border-line text-ink-secondary hover:text-ink"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="font-medium text-ink">Variants</p>

        {product.variants.length === 0 ? (
          <Card>
            <EmptyState
              title="No variants yet"
              message="Add a variant to give this product a price and stock."
            />
          </Card>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>SKU</Th>
                <Th>Variant</Th>
                <Th className="text-right">Price</Th>
                <Th className="text-right">Stock</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {product.variants.map((variant) => (
                <Tr key={variant.id}>
                  <Td className="font-mono text-xs">{variant.sku}</Td>
                  <Td>{variant.name}</Td>
                  <Td className="text-right tabular-nums">
                    {formatNaira(variant.priceMinor)}
                  </Td>
                  <Td className="text-right tabular-nums">
                    {variant.stockQuantity}
                  </Td>
                  <Td>
                    <Badge variant={variantStatusMap[variant.status].variant}>
                      {variantStatusMap[variant.status].label}
                    </Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
}
