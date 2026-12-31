import api from "../api";

export async function uploadToCloudinary(file, kind = "listing") {
  if (!file) throw new Error("Choose a file first.");
  const { data: signed } = await api.post("/uploads/signature", { kind });
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signed.apiKey);
  body.append("timestamp", signed.timestamp);
  body.append("folder", signed.folder);
  if (signed.type === "authenticated") body.append("type", signed.type);
  body.append("signature", signed.signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/auto/upload`, { method: "POST", body });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Cloudinary upload failed.");
  return { url: result.secure_url, publicId: result.public_id, resourceType: result.resource_type };
}
