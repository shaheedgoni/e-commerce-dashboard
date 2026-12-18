"use client";

import Button from "@/components/ui/button";
import Card from "@/components/ui/card";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/state";
import { Table, Td, Th, Tr } from "@/components/ui/table";
import { TextArea } from "@/components/ui/text-area";
import Toggle from "@/components/ui/toggle";
import {
  DeleteCategory,
  GetCategories,
  SaveCategory,
  SetCategoryActive,
} from "@/lib/services/category";
import { ToastContext } from "@/lib/toastContext";
import { categoryProps } from "@/types/categoriesTypes";
import axios from "axios";
import {
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";

export default function CategoriesPage() {
  const { showToast } = useContext(ToastContext);
  const [categories, setCategories] = useState<categoryProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [pageError, setPageError] = useState("");
  const [closedIds, setClosedIds] = useState<string[]>([]);

  // side panel
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState("");
  const [positionText, setPositionText] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [nameError, setNameError] = useState("");
  const [slugError, setSlugError] = useState("");
  const [parentError, setParentError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await GetCategories();
        setCategories(data.data);
      } catch {
        setError(true);
      }
      setLoading(false);
    }
    load();
  }, []);

  function getChildren(parentId: string) {
    const children: categoryProps[] = [];
    for (let i = 0; i < categories.length; i++) {
      if (categories[i].parentId === parentId) {
        children.push(categories[i]);
      }
    }
    return children;
  }

  function isClosed(categoryId: string) {
    for (let i = 0; i < closedIds.length; i++) {
      if (closedIds[i] === categoryId) {
        return true;
      }
    }
    return false;
  }

  function toggleOpen(categoryId: string) {
    const newList: string[] = [];

    if (isClosed(categoryId)) {
      for (let i = 0; i < closedIds.length; i++) {
        if (closedIds[i] !== categoryId) {
          newList.push(closedIds[i]);
        }
      }
    } else {
      for (let i = 0; i < closedIds.length; i++) {
        newList.push(closedIds[i]);
      }
      newList.push(categoryId);
    }

    setClosedIds(newList);
  }

  async function handleActiveChange(categoryId: string, isActive: boolean) {
    setPageError("");
    try {
      await SetCategoryActive(categoryId, isActive);
      const data = await GetCategories(); // reload so the table is correct
      setCategories(data.data);
    } catch {
      showToast("Couldn't update the category. Try again.", "error");
    }
  }

  function clearErrors() {
    setNameError("");
    setSlugError("");
    setParentError("");
    setFormError("");
  }

  function openNew() {
    setEditingId("");
    setName("");
    setSlug("");
    setDescription("");
    setParentId("");
    setPositionText("0");
    setIsActive(true);
    clearErrors();
    setPanelOpen(true);
  }

  function openEdit(category: categoryProps) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setDescription(category.description || "");
    setParentId(category.parentId || ""); // null -> "" = top level
    setPositionText(String(category.position));
    setIsActive(category.isActive);
    clearErrors();
    setPanelOpen(true);
  }

  async function handleSaveCategory() {
    clearErrors();
    const position = Number(positionText);

    if (name.trim() === "") {
      setNameError("Name is required");
      return;
    }
    if (positionText === "" || !Number.isInteger(position) || position < 0) {
      setFormError("Position must be a whole number, 0 or more");
      return;
    }

    setSaving(true);
    try {
      await SaveCategory(
        editingId,
        name,
        slug,
        description,
        parentId,
        position,
        isActive,
      );
      const data = await GetCategories(); // reload the tree
      setCategories(data.data);
      setPanelOpen(false);
      showToast("Category saved");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const errorData = err.response.data;

        if (errorData.code === "SLUG_TAKEN") {
          setSlugError("This slug is already used");
        } else if (
          errorData.code === "VALIDATION_FAILED" &&
          errorData.details
        ) {
          // put each message under the field it belongs to
          const fields = errorData.details.fields;
          for (let i = 0; i < fields.length; i++) {
            if (fields[i].field === "name") {
              setNameError(fields[i].message);
            } else if (fields[i].field === "slug") {
              setSlugError(fields[i].message);
            } else if (fields[i].field === "parentId") {
              setParentError(fields[i].message);
            } else {
              setFormError(fields[i].message);
            }
          }
        } else {
          setFormError(errorData.message);
        }
      } else {
        setFormError("Something went wrong");
      }
    }
    setSaving(false);
  }

  async function handleDeleteCategory() {
    if (!window.confirm("Delete " + name + "? This can't be undone.")) {
      return;
    }

    setDeleting(true);
    setPageError("");
    try {
      await DeleteCategory(editingId);
      const data = await GetCategories(); // reload the tree without it
      setCategories(data.data);
      setPanelOpen(false);
      showToast("Category deleted");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        if (err.response.data.code === "IN_USE") {
          // it still has products or sub-categories -> red banner at the top
          setPageError(
            "Can't delete a category that still has products or sub-categories.",
          );
        } else {
          setPageError(err.response.data.message);
        }
      } else {
        setPageError("Something went wrong");
      }
    }
    setDeleting(false);
  }

  function renderRow(
    category: categoryProps,
    isParent: boolean,
    hasChildren: boolean,
  ) {
    return (
      <Tr key={category.id}>
        <Td>
          {isParent ? (
            <div className="flex items-center gap-2">
              {hasChildren ? (
                <button
                  onClick={() => toggleOpen(category.id)}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  {isClosed(category.id) ? (
                    <ChevronRight size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </button>
              ) : (
                <span className="w-4" />
              )}
              <span className="font-semibold text-ink">{category.name}</span>
            </div>
          ) : (
            <span className="pl-10 text-ink">{category.name}</span>
          )}
        </Td>
        <Td className="font-mono text-xs text-ink-secondary">
          {category.slug}
        </Td>
        <Td>
          <Toggle
            checked={category.isActive}
            onChange={(checked) => handleActiveChange(category.id, checked)}
          />
        </Td>
        <Td className="text-right tabular-nums">{category.productCount}</Td>
        <Td className="text-right tabular-nums">{category.position}</Td>
        <Td className="text-right">
          <button
            onClick={() => openEdit(category)}
            className="text-ink-muted hover:text-ink cursor-pointer"
          >
            <Pencil size={16} />
          </button>
        </Td>
      </Tr>
    );
  }

  const rows = [];
  for (let i = 0; i < categories.length; i++) {
    const parent = categories[i];
    if (parent.parentId !== null) {
      continue; // skip children here, they're added under their parent
    }
    const children = getChildren(parent.id);
    rows.push(renderRow(parent, true, children.length > 0));

    if (!isClosed(parent.id)) {
      for (let j = 0; j < children.length; j++) {
        rows.push(renderRow(children[j], false, false));
      }
    }
  }

  let content;

  if (loading) {
    content = (
      <Card className="p-5 flex flex-col gap-3">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </Card>
    );
  } else if (error) {
    content = (
      <Card>
        <ErrorState
          message="We couldn't load categories."
          onReentry={() => window.location.reload()}
        />
      </Card>
    );
  } else if (categories.length === 0) {
    content = (
      <Card>
        <EmptyState
          title="No categories yet"
          message="Create one to start grouping your products."
        />
      </Card>
    );
  } else {
    content = (
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Slug</Th>
            <Th>Active</Th>
            <Th className="text-right">Products</Th>
            <Th className="text-right">Position</Th>
            <Th />
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </Table>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={openNew}>
          <Plus size={16} />
          New category
        </Button>
      </div>

      {pageError ? (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
          <CircleAlert size={18} />
          {pageError}
        </div>
      ) : null}

      {content}

      {panelOpen ? (
        <div className="fixed top-0 right-0 h-full w-110 bg-surface border-l border-line shadow-lg z-40 flex flex-col">
          {/* header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-line">
            <h2 className="font-semibold text-ink">
              {editingId === "" ? "New category" : "Edit category"}
            </h2>
            <button
              onClick={() => setPanelOpen(false)}
              className="text-ink-muted hover:text-ink cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* form (scrolls if too tall) */}
          <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
            {formError ? (
              <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-lg px-4 py-3">
                {formError}
              </div>
            ) : null}

            <Input
              label="Name"
              value={name}
              error={nameError}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Slug"
              value={slug}
              error={slugError}
              onChange={(e) => setSlug(e.target.value)}
            />
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-ink">Description</span>
              <TextArea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <Select
                label="Parent category"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">None (top level)</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
              {parentError ? (
                <p className="text-xs text-danger">{parentError}</p>
              ) : null}
            </div>

            <div className="flex items-end gap-4">
              <div className="w-32">
                <Input
                  label="Position"
                  type="number"
                  value={positionText}
                  onChange={(e) => setPositionText(e.target.value)}
                />
              </div>
              <div className="pb-2.5">
                <Toggle
                  label="Active"
                  checked={isActive}
                  onChange={setIsActive}
                />
              </div>
            </div>
          </div>

          {/* footer */}
          <div className="flex items-center gap-2 px-6 py-4 border-t border-line">
            {/* Delete only when editing an existing category */}
            {editingId !== "" ? (
              <button
                onClick={handleDeleteCategory}
                disabled={deleting}
                className="text-sm font-medium text-danger hover:underline cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            ) : null}
            <div className="ml-auto flex gap-2">
              <Button variant="secondary" onClick={() => setPanelOpen(false)}>
                Cancel
              </Button>
              <Button loading={saving} onClick={handleSaveCategory}>
                Save
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
