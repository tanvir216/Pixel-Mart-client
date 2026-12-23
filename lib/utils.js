export function formatPrice(value) {
  const n = Number(value) || 0;
  return `$${n.toFixed(2)}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function isFlashActive(product, now = Date.now()) {
  if (!product) return false;
  const price = Number(product.price) || 0;
  const flash = Number(product.flashPrice) || 0;
  if (!(flash > 0 && flash < price)) return false;
  if (!product.flashEndsAt) return false;
  const ends = new Date(product.flashEndsAt).getTime();
  return !Number.isNaN(ends) && ends > now;
}

export function formatTimeLeft(endsAt, now = Date.now()) {
  const ends = new Date(endsAt).getTime();
  if (Number.isNaN(ends) || ends <= now) return "";
  const mins = Math.ceil((ends - now) / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export function effectivePrice(product) {
  if (!product) return 0;
  const price = Number(product.price) || 0;
  const discount = Number(product.discountPrice) || 0;
  if (isFlashActive(product)) return Number(product.flashPrice) || 0;
  // A product carrying flash fields may also carry a server-computed
  // effectivePrice from when the flash sale was live; once it expires,
  // fall back to the regular discount instead of that stale value.
  if (product.flashPrice !== undefined && product.flashPrice !== null) {
    return discount > 0 && discount < price ? discount : price;
  }
  if (product.effectivePrice !== undefined)
    return Number(product.effectivePrice) || 0;
  return discount > 0 && discount < price ? discount : price;
}

export function dashboardPathForRole(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export const FILE_TYPES = [
  "ZIP",
  "PDF",
  "FIG",
  "PSD",
  "AI",
  "SKETCH",
  "XD",
  "EPUB",
  "MP4",
  "PNG",
  "SVG",
  "DOCX",
  "PPTX",
  "OTHER",
];

export function validatePassword(password) {
  if (!password || password.length < 6)
    return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter.";
  return "";
}

export async function uploadToImgbb(file) {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) {
    throw new Error(
      "imgbb upload is not configured. Paste a direct image link instead, or add NEXT_PUBLIC_IMGBB_API_KEY.",
    );
  }
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.data?.url) {
    throw new Error(
      data?.error?.message ||
        "Image upload failed. Please paste an image link instead.",
    );
  }
  return data.data.url;
}
