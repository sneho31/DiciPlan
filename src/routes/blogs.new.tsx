import { useState, useRef } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Upload, FileText, CheckCircle, Trash2, Eye, AlertCircle } from "lucide-react";
import { z } from "zod";
import { TopHeader } from "@/components/dashboard/TopHeader";
import { MobileTabBar } from "@/components/dashboard/MobileTabBar";
import { CATALOGUE } from "@/data/mockCatalogue";
import { ROUTINE_DATA } from "@/data/mockRoutine";
import { addPost, encodeCourseCode, ME } from "@/lib/blog";
import { toast } from "sonner";
import mammoth from "mammoth/mammoth.browser";

// Simple markdown-to-HTML helper parser
function parseMarkdownToHTML(md: string): string {
  let html = md;
  // Convert code blocks
  html = html.replace(/```([\s\S]*?)```/gm, (_, code) => {
    return `<div class="my-5 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 font-mono text-xs text-zinc-200"><div class="flex items-center justify-between bg-zinc-900 px-4 py-2 text-zinc-400 border-b border-zinc-800"><span>Imported Code Code</span></div><pre class="p-4 overflow-x-auto leading-relaxed"><code>${code.trim()}</code></pre></div>`;
  });
  // Convert headers
  html = html.replace(/^### (.*$)/gim, '<h3 class="font-display font-semibold text-lg mt-4 mb-2">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="font-display font-semibold text-xl mt-5 mb-2 border-b border-border pb-1">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="font-display font-bold text-2xl mt-6 mb-3">$1</h1>');
  // Convert bold
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  // Convert italic
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  // Convert links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-rose-600 underline">$1</a>');
  // Convert blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote class="my-4 pl-4 border-l-4 border-rose-500 italic bg-muted/20 py-2 rounded-r-lg">$1</blockquote>');
  // Convert horizontal rules
  html = html.replace(/^---$/gim, '<hr class="my-6 border-t-2 border-dashed border-border" />');
  // Convert split paragraphs
  html = html.split(/\n{2,}/).map(p => {
    const trimmed = p.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("<h") || trimmed.startsWith("<div") || trimmed.startsWith("<blockquote") || trimmed.startsWith("<hr") || trimmed.startsWith("<table") || trimmed.startsWith("<p")) {
      return trimmed;
    }
    return `<p class="leading-relaxed my-3">${trimmed.replace(/\n/g, "<br/>")}</p>`;
  }).join("\n");
  return html;
}

const searchSchema = z.object({
  course: z.string().optional(),
});

export const Route = createFileRoute("/blogs/new")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "DisciPlan — Import blog post" },
      { name: "description", content: "Upload a Word document or Markdown file to create a blog post." },
      { property: "og:title", content: "DisciPlan — Import blog post" },
      { property: "og:description", content: "Publish documents easily from MS Word or Markdown." },
    ],
  }),
  component: NewBlogPage,
});

function NewBlogPage() {
  const { course } = useSearch({ from: "/blogs/new" });
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Build select options
  const enrolledCodes = new Set(ROUTINE_DATA.map((c) => c.course_code));
  const enrolledOpts = ROUTINE_DATA.map((c) => ({ code: c.course_code, title: c.title }));
  const restOpts = CATALOGUE.filter((c) => !enrolledCodes.has(c.code)).map((c) => ({
    code: c.code,
    title: c.title,
  }));

  const [courseCode, setCourseCode] = useState<string>(
    course && [...enrolledOpts, ...restOpts].some((o) => o.code === course)
      ? course
      : enrolledOpts[0]?.code ?? CATALOGUE[0].code,
  );
  const [title, setTitle] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [curated, setCurated] = useState(false);
  const [importedFile, setImportedFile] = useState<{ name: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const canSubmit = title.trim().length > 0 && bodyHtml.trim().length > 0;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processUploadedFile(e.target.files[0]);
    }
  };

  const processUploadedFile = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    
    if (ext === "docx") {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        try {
          toast.loading("Converting Word Document...", { id: "docx-convert" });
          const result = await mammoth.convertToHtml({ arrayBuffer });
          let cleanHTML = result.value
            .replace(/<table>/g, '<table class="my-5 w-full border-collapse border border-border text-sm">')
            .replace(/<td>/g, '<td class="border border-border p-2">')
            .replace(/<th>/g, '<th class="border border-border p-2 bg-muted font-semibold">');
          
          setBodyHtml(cleanHTML);
          setImportedFile({ name: file.name, size: file.size });
          toast.success("Word document successfully imported!", { id: "docx-convert" });
        } catch (err) {
          toast.error("Failed to parse Word file: " + String(err), { id: "docx-convert" });
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (ext === "md" || ext === "markdown") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const html = parseMarkdownToHTML(text);
        setBodyHtml(html);
        setImportedFile({ name: file.name, size: file.size });
        toast.success("Markdown document successfully imported!");
      };
      reader.readAsText(file);
    } else {
      toast.error("Invalid file type. Please upload a Microsoft Word (.docx) or Markdown (.md) file.");
    }
  };

  const removeFile = () => {
    setBodyHtml("");
    setImportedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast.info("Document cleared");
  };

  const submit = () => {
    if (!canSubmit) return;
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim().replace(/^#/, "").toLowerCase())
      .filter(Boolean);
    addPost({
      courseCode,
      title: title.trim(),
      body: bodyHtml.trim(),
      tags,
      author: ME,
      isAdminCurated: curated,
    });
    toast.success("Document published successfully");
    navigate({ to: "/blogs/$courseCode", params: { courseCode: encodeCourseCode(courseCode) } });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-background text-foreground">
      <TopHeader />
      <main className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto px-5 md:px-8 py-8 space-y-8">
          <div>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to blogs
            </Link>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mt-4">
              Publish a Document
            </h1>
            <p className="text-muted-foreground mt-2">
              Skip typing. Simply upload your Microsoft Word (.docx) or Markdown (.md) file, preview it, and publish instantly.
            </p>
          </div>

          <div className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Course">
                <select
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                >
                  <optgroup label="Your trimester">
                    {enrolledOpts.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o.code} — {o.title}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Catalogue">
                    {restOpts.map((o) => (
                      <option key={o.code} value={o.code}>
                        {o.code} — {o.title}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </Field>

              <Field label="Tags (comma separated)">
                <input
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="oop, midterm, study-tips"
                  className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
              </Field>
            </div>

            <Field label="Blog Post Title">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="A clear, specific title for your imported post"
                maxLength={140}
                className="w-full h-11 px-3 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
            </Field>

            {/* Document Uploader Area */}
            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                Import Document File
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,.md,.markdown"
                onChange={handleFileChange}
                className="hidden"
              />

              {!importedFile ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                    isDragging
                      ? "border-rose-500 bg-rose-500/5"
                      : "border-border hover:border-rose-500 hover:bg-muted/30"
                  }`}
                >
                  <Upload className="w-10 h-10 text-muted-foreground mb-3" />
                  <p className="font-medium text-sm text-foreground">
                    Drag and drop your file here, or <span className="text-rose-600 font-semibold underline">browse files</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Supports Microsoft Word (.docx) or Markdown (.md, .markdown)
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground truncate max-w-md">{importedFile.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(importedFile.size)} · Ready to publish</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
                      <CheckCircle className="w-3 h-3" /> Loaded
                    </span>
                    <button
                      onClick={removeFile}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Read-Only Interactive Preview Card */}
            {bodyHtml && (
              <div className="space-y-3">
                <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                  <Eye className="w-3.5 h-3.5 text-rose-500" />
                  Document Preview (Read Only)
                </span>
                <div className="border border-border rounded-2xl bg-background p-6 md:p-8 max-h-[350px] overflow-y-auto outline-none">
                  <article className="prose prose-neutral max-w-none dark:prose-invert">
                    {title && <h1 className="font-display font-bold text-2xl md:text-3xl mt-0 mb-4">{title}</h1>}
                    <div
                      className="rich-content text-sm md:text-base leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: bodyHtml }}
                    />
                  </article>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-sm pt-2">
              <input
                type="checkbox"
                checked={curated}
                onChange={(e) => setCurated(e.target.checked)}
                className="accent-rose-600"
              />
              <span className="text-foreground">Mark as Admin Curated</span>
              <span className="text-xs text-muted-foreground">(demo only)</span>
            </label>

            <div className="flex justify-end gap-2 pt-4 border-t border-border">
              <Link
                to="/blogs"
                className="px-4 h-10 inline-flex items-center rounded-full text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </Link>
              <button
                onClick={submit}
                disabled={!canSubmit}
                className="px-6 h-10 rounded-full bg-rose-600 text-white text-sm font-semibold disabled:opacity-40 hover:bg-rose-700 transition"
              >
                Publish Blog
              </button>
            </div>
          </div>
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-[0.18em] text-muted-foreground mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}
