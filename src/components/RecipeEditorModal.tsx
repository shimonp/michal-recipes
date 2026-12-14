"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { CATEGORIES, type Category } from "@/data/recipes";
import type { MergedRecipe } from "@/lib/recipe-store";

interface RecipeEditorModalProps {
  mode: "edit" | "create";
  recipe?: MergedRecipe;
  onClose: () => void;
  onSaved: (saved: MergedRecipe) => void;
  onResetOrDeleted?: (action: "reset" | "deleted") => void;
}

interface EditableGroup {
  id: string;
  title: string;
  linesText: string;
}

const ALL_EDITOR_CATEGORIES: Category[] = [...CATEGORIES, "Drinks"];

export function RecipeEditorModal({
  mode,
  recipe,
  onClose,
  onSaved,
  onResetOrDeleted,
}: RecipeEditorModalProps) {
  const [title, setTitle] = useState(recipe?.title ?? "");
  const [category, setCategory] = useState<Category>(
    recipe?.category ?? "Mains"
  );
  const [description, setDescription] = useState(recipe?.description ?? "");
  const [image, setImage] = useState(
    recipe?.image ?? "/images/recipes/artisan-bread.jpg"
  );
  const [servingsLabel, setServingsLabel] = useState(
    recipe?.servingsLabel ?? "4 servings"
  );
  const [prepTime, setPrepTime] = useState(recipe?.prepTime ?? "15 min");
  const [cookTime, setCookTime] = useState(recipe?.cookTime ?? "20 min");
  const [tagsText, setTagsText] = useState((recipe?.tags ?? []).join(", "));

  const [groups, setGroups] = useState<EditableGroup[]>(() => {
    if (recipe?.ingredients && recipe.ingredients.length > 0) {
      return recipe.ingredients.map((g, idx) => ({
        id: `grp-${idx}-${Date.now()}`,
        title: g.title ?? "",
        linesText: g.items.join("\n"),
      }));
    }
    return [{ id: `grp-0-${Date.now()}`, title: "", linesText: "" }];
  });

  const [steps, setSteps] = useState<string[]>(() =>
    recipe?.directions && recipe.directions.length > 0
      ? [...recipe.directions]
      : [""]
  );

  const [notesText, setNotesText] = useState((recipe?.notes ?? []).join("\n"));

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("slug", recipe?.slug ?? (title || "new-recipe"));

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Photo upload failed.");
      } else {
        setImage(data.url);
      }
    } catch {
      setError("Network error while uploading photo.");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const addGroup = () => {
    setGroups((prev) => [
      ...prev,
      { id: `grp-${prev.length}-${Date.now()}`, title: "", linesText: "" },
    ]);
  };

  const updateGroup = (id: string, field: "title" | "linesText", val: string) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, [field]: val } : g))
    );
  };

  const removeGroup = (id: string) => {
    setGroups((prev) => (prev.length > 1 ? prev.filter((g) => g.id !== id) : prev));
  };

  const updateStep = (idx: number, val: string) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? val : s)));
  };

  const addStep = () => setSteps((prev) => [...prev, ""]);

  const removeStep = (idx: number) => {
    setSteps((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    setSteps((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);

    const parsedIngredients = groups
      .map((g) => ({
        ...(g.title.trim() ? { title: g.title.trim() } : {}),
        items: g.linesText
          .split("\n")
          .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
          .filter(Boolean),
      }))
      .filter((g) => g.items.length > 0);

    const parsedDirections = steps.map((s) => s.trim()).filter(Boolean);
    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedNotes = notesText
      .split("\n")
      .map((n) => n.trim())
      .filter(Boolean);

    if (!title.trim()) {
      setError("Please enter a recipe title.");
      return;
    }
    if (parsedIngredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }
    if (parsedDirections.length === 0) {
      setError("Please add at least one direction step.");
      return;
    }

    setSaving(true);
    try {
      const endpoint =
        mode === "edit" && recipe
          ? `/api/recipes/${recipe.slug}`
          : "/api/recipes";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          description: description.trim(),
          image: image.trim(),
          servingsLabel: servingsLabel.trim(),
          prepTime: prepTime.trim(),
          cookTime: cookTime.trim(),
          tags: parsedTags,
          ingredients: parsedIngredients,
          directions: parsedDirections,
          notes: parsedNotes,
        }),
      });

      const data = (await res.json()) as {
        recipe?: MergedRecipe;
        error?: string;
      };

      if (!res.ok || !data.recipe) {
        setError(data.error ?? "Failed to save recipe.");
        setSaving(false);
        return;
      }

      onSaved(data.recipe);
    } catch {
      setError("Network error while saving changes.");
      setSaving(false);
    }
  };

  const handleResetOrDelete = async (action: "reset" | "delete") => {
    if (!recipe || resetting) return;
    const msg =
      action === "reset"
        ? `Reset "${recipe.title}" back to the original Canva cookbook version?`
        : `Permanently delete "${recipe.title}" from the family cookbook?`;
    if (!window.confirm(msg)) return;

    setResetting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/recipes/${recipe.slug}?mode=${action}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error ?? "Action failed.");
        setResetting(false);
        return;
      }
      onResetOrDeleted?.(action === "reset" ? "reset" : "deleted");
    } catch {
      setError("Network error.");
      setResetting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-2 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-navy-800/30 bg-navy-900 px-5 py-4 text-white sm:px-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-saffron-400">
              {mode === "edit" ? "Edit Family Recipe" : "New Family Recipe"}
            </p>
            <h2 className="font-serif text-2xl font-semibold">
              {mode === "edit" ? recipe?.title || "Edit Recipe" : "Add a Recipe"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="cursor-pointer rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="recipe-editor-form"
          onSubmit={handleSave}
          className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7"
        >
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Dish Photo Section */}
          <section className="rounded-2xl border border-cream-200 bg-cream-50 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-cream-200 sm:w-44">
                {image ? (
                  <Image
                    src={image}
                    alt="Recipe preview"
                    fill
                    unoptimized={image.startsWith("http")}
                    sizes="176px"
                    className="object-cover"
                  />
                ) : null}
              </div>

              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-50"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5 text-saffron-400" />
                    )}
                    <span>
                      {uploadingPhoto ? "Uploading Photo..." : "Upload New Photo"}
                    </span>
                  </button>
                  <span className="text-xs text-navy-700/65">
                    JPG, PNG, or WebP up to 6 MB
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-navy-700/70">
                    Or Photo Path / URL
                  </label>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="/images/recipes/..."
                    className="mt-1 w-full rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs text-navy-950 focus:border-navy-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Basics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Recipe Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Grandma's Honey Cake"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm font-medium text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="mt-1.5 w-full cursor-pointer rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm font-medium text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              >
                {ALL_EDITOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Servings
              </label>
              <input
                type="text"
                value={servingsLabel}
                onChange={(e) => setServingsLabel(e.target.value)}
                placeholder="e.g. 6 servings or 12 cookies"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Prep Time
              </label>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="e.g. 15 min"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Cook Time
              </label>
              <input
                type="text"
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                placeholder="e.g. 30 min or No cook"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A quick mouth-watering summary shown on recipe cards..."
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="e.g. Quick, Vegetarian, Make-Ahead, Holiday Classic"
                className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Ingredients Groups */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-navy-950">
                  Ingredients
                </h3>
                <p className="text-xs text-navy-700/70">
                  Write one ingredient per line (e.g. &quot;2 cloves garlic, minced&quot;).
                </p>
              </div>
              <button
                type="button"
                onClick={addGroup}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
              >
                <Plus className="h-3.5 w-3.5 text-saffron-600" />
                <span>Add Section</span>
              </button>
            </div>

            {groups.map((grp, idx) => (
              <div
                key={grp.id}
                className="rounded-2xl border border-cream-200 bg-cream-50/70 p-4"
              >
                <div className="mb-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={grp.title}
                    onChange={(e) => updateGroup(grp.id, "title", e.target.value)}
                    placeholder={
                      groups.length === 1
                        ? "Section name (optional, e.g. Marinade or Sauce)"
                        : `Section ${idx + 1} name (e.g. Sauce, Dough, Topping)`
                    }
                    className="flex-1 rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-navy-900 focus:outline-none"
                  />
                  {groups.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeGroup(grp.id)}
                      aria-label="Remove ingredient section"
                      className="cursor-pointer rounded-lg p-1.5 text-navy-700/60 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <textarea
                  rows={Math.min(12, Math.max(4, grp.linesText.split("\n").length + 1))}
                  value={grp.linesText}
                  onChange={(e) =>
                    updateGroup(grp.id, "linesText", e.target.value)
                  }
                  placeholder={"2 cups all-purpose flour\n1 tsp baking powder\n½ tsp salt"}
                  className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 font-sans text-sm leading-relaxed text-navy-950 focus:border-navy-900 focus:outline-none"
                />
              </div>
            ))}
          </section>

          {/* Directions Steps */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-navy-950">
                  Directions
                </h3>
                <p className="text-xs text-navy-700/70">
                  Add, edit, or reorder cooking steps.
                </p>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
              >
                <Plus className="h-3.5 w-3.5 text-saffron-600" />
                <span>Add Step</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl border border-cream-200 bg-cream-50/70 p-3"
                >
                  <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-saffron-400">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={step}
                    onChange={(e) => updateStep(idx, e.target.value)}
                    placeholder={`Describe step ${idx + 1}...`}
                    className="flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm leading-relaxed text-navy-950 focus:border-navy-900 focus:outline-none"
                  />
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveStep(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move step up"
                      className="cursor-pointer rounded-md p-1 text-navy-700/65 hover:bg-cream-200 hover:text-navy-950 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStep(idx, 1)}
                      disabled={idx === steps.length - 1}
                      aria-label="Move step down"
                      className="cursor-pointer rounded-md p-1 text-navy-700/65 hover:bg-cream-200 hover:text-navy-950 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label="Remove step"
                        className="cursor-pointer rounded-md p-1 text-navy-700/65 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section>
            <label className="block text-xs font-semibold uppercase tracking-wider text-navy-800">
              Kitchen Notes &amp; Tips (optional, one per line)
            </label>
            <textarea
              rows={2}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Freezing tips, substitutions, or serving ideas..."
              className="mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
            />
          </section>
        </form>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 bg-cream-50 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2">
            {mode === "edit" && recipe?.isCustomized && !recipe.isCustomNew && (
              <button
                type="button"
                disabled={resetting}
                onClick={() => handleResetOrDelete("reset")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-800 transition hover:bg-cream-100 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset to Original</span>
              </button>
            )}

            {mode === "edit" && recipe?.isCustomNew && (
              <button
                type="button"
                disabled={resetting}
                onClick={() => handleResetOrDelete("delete")}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Recipe</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-cream-300 bg-white px-4 py-2 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="recipe-editor-form"
              disabled={saving || uploadingPhoto}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-navy-900 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5 text-saffron-400" />
              )}
              <span>
                {saving
                  ? "Saving..."
                  : mode === "edit"
                  ? "Save Changes"
                  : "Publish Recipe"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
