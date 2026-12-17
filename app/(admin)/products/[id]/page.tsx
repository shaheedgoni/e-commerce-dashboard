"use client";

import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import Input from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import Select from "@/components/ui/select";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { TextArea } from "@/components/ui/text-area";
import { formatNaira } from "@/lib/format";
import { GetCategories } from "@/lib/services/category";
import {
  AddVariant,
  DeleteProduct,
  GetProduct,
  SetProductImages,
  SetVariantStock,
  UpdateProduct,
  UpdateVariantPrice,
  UploadImage,
} from "@/lib/services/product";
import { productStatusMap, variantStatusMap } from "@/lib/statusMap";
import { TitleContext } from "@/lib/titleContext";
import { categoryProps } from "@/types/categoriesTypes";
import { productDetailProps, variantProps } from "@/types/productTypes";
import axios from "axios";
import { Check, CircleAlert, ImageIcon, Plus, Upload, X } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const { setTitle } = useContext(TitleContext);
  const router = useRouter();

  // Values
  const [product, setProduct] = useState<productDetailProps | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("draft");
  const [allCategories, setAllCategories] = useState<categoryProps[]>([]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [priceText, setPriceText] = useState("");
  const [stockText, setStockText] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("0");

  // Miscellaneous
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [slugError, setSlugError] = useState("");
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState<variantProps | null>(null);
  const [variantSaving, setVariantSaving] = useState(false);
  const [variantError, setVariantError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");
  const [skuError, setSkuError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await GetProduct(id);
        setProduct(data);
        setName(data.name);
        setSlug(data.slug);
        setDescription(data.description || "");
        setStatus(data.status);

        // pull out just the ids of the product's categories
        const ids: string[] = [];
        for (let i = 0; i < data.categories.length; i++) {
          ids.push(data.categories[i].id);
        }
        setPickedIds(ids);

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

  // is this category picked? true or false
  function isPicked(categoryId: string) {
    for (let i = 0; i < pickedIds.length; i++) {
      if (pickedIds[i] === categoryId) {
        return true;
      }
    }
    return false;
  }

  // same idea as toggleOpen on the categories page
  function toggleCategory(categoryId: string) {
    const newList: string[] = [];

    if (isPicked(categoryId)) {
      // copy every id EXCEPT this one -> it gets unpicked
      for (let i = 0; i < pickedIds.length; i++) {
        if (pickedIds[i] !== categoryId) {
          newList.push(pickedIds[i]);
        }
      }
    } else {
      // copy every id, then add this one -> it gets picked
      for (let i = 0; i < pickedIds.length; i++) {
        newList.push(pickedIds[i]);
      }
      newList.push(categoryId);
    }

    setPickedIds(newList);
  }

  async function handleDeleteProduct() {
    if (!window.confirm("Delete " + name + "? This can't be undone.")) {
      return;
    }

    setDeleting(true);
    setSaveError("");
    try {
      await DeleteProduct(id);
      router.push("/products"); // it's gone, go back to the list
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.data.code === "IN_USE") {
          setSaveError(
            "Can't delete: it's still in use or has been ordered. Archive it instead.",
          );
        } else {
          setSaveError(err.response.data.message);
        }
      } else {
        setSaveError("Something went wrong");
      }
      setDeleting(false); // only here: on success we leave the page
    }
  }

  // ---------- Images ----------

  // the ids of the product's current images, in order
  function getImageIds() {
    const ids: string[] = [];
    if (product) {
      for (let i = 0; i < product.images.length; i++) {
        ids.push(product.images[i].assetId);
      }
    }
    return ids;
  }

  // runs when a file is picked with "browse" OR dropped on the box
  async function handleFile(file: File) {
    if (!product) {
      return;
    }
    setImageError("");

    if (file.size > 5 * 1024 * 1024) {
      // 5 MB in bytes
      setImageError(file.name + " wasn't added: it's larger than 5 MB.");
      return;
    }
    if (
      file.type !== "image/jpeg" &&
      file.type !== "image/png" &&
      file.type !== "image/webp" &&
      file.type !== "image/gif"
    ) {
      setImageError(file.name + " wasn't added: use JPEG, PNG, WebP or GIF.");
      return;
    }

    setUploading(true);
    try {
      // 1. upload the file -> we get back { id, url }
      const asset = await UploadImage(file);

      // 2. attach it: old ids + the new one
      const ids = getImageIds();
      ids.push(asset.id);

      // the first image a product gets becomes "Main"
      let mainId = product.primaryAssetId;
      if (!mainId) {
        mainId = asset.id;
      }

      const data = await SetProductImages(id, ids, mainId);
      setProduct(data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setImageError(file.name + " wasn't added: " + err.response.data.message);
      } else {
        setImageError(file.name + " wasn't added. Try again.");
      }
    }
    setUploading(false);
  }

  async function handleSetMain(assetId: string) {
    setImageError("");
    try {
      const data = await SetProductImages(id, getImageIds(), assetId);
      setProduct(data);
    } catch {
      setImageError("Couldn't change the main image. Try again.");
    }
  }

  async function handleRemoveImage(assetId: string) {
    if (!product) {
      return;
    }
    setImageError("");

    // copy every id EXCEPT the one being removed
    const ids: string[] = [];
    for (let i = 0; i < product.images.length; i++) {
      if (product.images[i].assetId !== assetId) {
        ids.push(product.images[i].assetId);
      }
    }

    // if we removed the main image, the next one becomes main (or none)
    let mainId = product.primaryAssetId;
    if (mainId === assetId) {
      if (ids.length > 0) {
        mainId = ids[0];
      } else {
        mainId = null;
      }
    }

    try {
      const data = await SetProductImages(id, ids, mainId);
      setProduct(data);
    } catch {
      setImageError("Couldn't remove the image. Try again.");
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

  function openEdit(variant: variantProps) {
    setEditing(variant);
    setPriceText(String(variant.priceMinor / 100));
    setStockText(String(variant.stockQuantity));
    setVariantError("");
  }

  async function handleSaveVariant() {
    if (!editing) {
      return;
    }

    const priceMinor = Math.round(Number(priceText) * 100);
    const stock = Number(stockText);

    if (priceText === "" || isNaN(priceMinor) || priceMinor < 0) {
      setVariantError("Enter a valid price");
      return;
    }
    if (stockText === "" || !Number.isInteger(stock) || stock < 0) {
      setVariantError("Stock must be a whole number, 0 or more");
      return;
    }

    setVariantSaving(true);
    setVariantError("");
    try {
      if (priceMinor !== editing.priceMinor) {
        await UpdateVariantPrice(editing.id, priceMinor);
      }
      if (stock !== editing.stockQuantity) {
        await SetVariantStock(editing.id, stock);
      }
      const data = await GetProduct(id);
      setProduct(data);
      setEditing(null);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setVariantError(err.response.data.message);
      } else {
        setVariantError("Something went wrong");
      }
    }
    setVariantSaving(false);
  }

  function openAdd() {
    setNewSku("");
    setNewName("");
    setNewPrice("");
    setNewStock("0");
    setAddError("");
    setSkuError("");
    setShowAdd(true);
  }

  async function handleAddVariant() {
    const priceMinor = Math.round(Number(newPrice) * 100);
    const stock = Number(newStock);

    if (newSku.trim() === "") {
      setSkuError("SKU is required");
      return;
    }
    if (newPrice === "" || isNaN(priceMinor) || priceMinor < 0) {
      setAddError("Enter a valid price");
      return;
    }
    if (newStock === "" || !Number.isInteger(stock) || stock < 0) {
      setAddError("Stock must be a whole number, 0 or more");
      return;
    }

    setAdding(true);
    setAddError("");
    setSkuError("");
    try {
      const data = await AddVariant(id, newSku, newName, priceMinor, stock);
      setProduct(data);
      setShowAdd(false);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.data.code === "SKU_TAKEN") {
          setSkuError("This SKU is already used");
        } else {
          setAddError(err.response.data.message);
        }
      } else {
        setAddError("Something went wrong");
      }
    }
    setAdding(false);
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
          <button
            onClick={handleDeleteProduct}
            disabled={deleting}
            className="px-3 text-sm font-medium text-danger hover:underline cursor-pointer disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
          <Button
            variant="secondary"
            loading={saving}
            onClick={() => handleSave(status)}
          >
            {product.status === "active" ? "Save" : "Save draft"}
          </Button>
          {product.status !== "active" ? (
            <Button loading={saving} onClick={() => handleSave("active")}>
              Publish
            </Button>
          ) : null}
        </div>
      </div>

      {saveError ? (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
          <CircleAlert size={18} />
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

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-ink">Description</span>
          <TextArea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-ink-secondary">Categories</span>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className={`h-8 px-3 rounded-full border text-sm cursor-pointer ${
                    isPicked(category.id)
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

        {/* Images: saved straight away, no need to press Save */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Images</span>
          <div className="flex flex-wrap gap-3">
            {product.images.map((image) => (
              <div key={image.assetId} className="flex flex-col items-center gap-1">
                <div
                  className={`relative size-24 rounded-lg border-2 overflow-hidden bg-canvas ${
                    image.assetId === product.primaryAssetId
                      ? "border-accent"
                      : "border-line"
                  }`}
                >
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    unoptimized // the image comes from our API, not from Next
                    className="object-cover"
                  />
                  {image.assetId === product.primaryAssetId ? (
                    <span className="absolute top-1.5 left-1.5 bg-ink text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                      Main
                    </span>
                  ) : null}
                  <button
                    onClick={() => handleRemoveImage(image.assetId)}
                    className="absolute top-1.5 right-1.5 size-5 rounded-full bg-white shadow flex items-center justify-center text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
                {image.assetId !== product.primaryAssetId ? (
                  <button
                    onClick={() => handleSetMain(image.assetId)}
                    className="text-xs text-accent hover:underline cursor-pointer"
                  >
                    Set as main
                  </button>
                ) : null}
              </div>
            ))}

            {uploading ? (
              <div className="size-24 rounded-lg border border-line bg-canvas flex items-center justify-center text-xs text-ink-secondary">
                Uploading...
              </div>
            ) : null}

            {/* drop zone: drag a file here, or click "browse" */}
            <div
              onDragOver={(e) => e.preventDefault()} // "yes, you can drop here"
              onDrop={(e) => {
                e.preventDefault(); // stop the browser opening the image itself
                if (e.dataTransfer.files.length > 0) {
                  handleFile(e.dataTransfer.files[0]);
                }
              }}
              className="flex-1 min-w-60 h-24 rounded-lg border border-dashed border-line-strong flex flex-col items-center justify-center gap-1 text-sm text-ink"
            >
              <Upload size={16} className="text-ink-muted" />
              <p>
                Drag images here or{" "}
                {/* a label wrapped around a hidden file input: clicking it opens the file picker */}
                <label className="text-accent underline cursor-pointer">
                  browse
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFile(e.target.files[0]);
                      }
                      e.target.value = ""; // so the same file can be picked again
                    }}
                  />
                </label>
              </p>
              <p className="text-xs text-ink-muted">
                JPEG, PNG, WebP or GIF, up to 5 MB
              </p>
            </div>
          </div>

          {product.images.length === 0 && !uploading ? (
            <p className="flex items-center gap-1 text-xs text-ink-muted">
              <ImageIcon size={12} />
              No images yet. The first one you add becomes the main image.
            </p>
          ) : null}
          {imageError ? (
            <p className="text-xs text-danger">{imageError}</p>
          ) : null}
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="font-medium text-ink">Variants</p>
          <Button variant="secondary" onClick={openAdd}>
            <Plus size={16} />
            Add variant
          </Button>
        </div>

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
                <Th />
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
                  <Td className="text-right">
                    <button
                      onClick={() => openEdit(variant)}
                      className="text-accent text-sm font-medium cursor-pointer hover:underline"
                    >
                      Edit
                    </button>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      {editing ? (
        <Modal
          title="Edit variant"
          subtitle={editing.sku + " · " + editing.name}
          onClose={() => setEditing(null)}
        >
          <div className="flex flex-col gap-3">
            {variantError ? (
              <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
                {variantError}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Price (₦)"
                type="number"
                value={priceText}
                onChange={(e) => setPriceText(e.target.value)}
              />
              <Input
                label="Stock"
                type="number"
                value={stockText}
                onChange={(e) => setStockText(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button loading={variantSaving} onClick={handleSaveVariant}>
                Save
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}

      {showAdd ? (
        <Modal title="Add variant" onClose={() => setShowAdd(false)}>
          <div className="flex flex-col gap-3">
            {addError ? (
              <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
                {addError}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="SKU"
                placeholder="TEE-BLK-M"
                value={newSku}
                error={skuError}
                onChange={(e) => {
                  setNewSku(e.target.value);
                  setSkuError("");
                }}
              />
              <Input
                label="Name (optional)"
                placeholder="Black / M"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <Input
                label="Price (₦)"
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
              <Input
                label="Opening stock"
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
              <Button loading={adding} onClick={handleAddVariant}>
                Add variant
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
