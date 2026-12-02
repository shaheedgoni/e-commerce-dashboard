"use client";

import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import { ErrorState, Skeleton } from "@/components/ui/state";
import { TextArea } from "@/components/ui/text-area";
import { GetProduct, UpdateProduct } from "@/lib/services/product";
import { productStatusMap } from "@/lib/statusMap";
import { TitleContext } from "@/lib/titleContext";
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
        setTitle(data.name);
      } catch {
        setLoadError(true);
      }
    }
    load();
  }, [id, setTitle]);

  async function handleSave(newStatus: string) {
    setSaving(true);
    setSaveError("");
    setSlugError("");
    setSaved(false);
    try {
      const data = await UpdateProduct(id, name, slug, description, newStatus);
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
        <label className="flex flex-col gap-1.5">
          <span className="text-xs text-ink-secondary">Description</span>

          <TextArea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <div className="w-1/2 pr-2">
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
    </div>
  );
}
